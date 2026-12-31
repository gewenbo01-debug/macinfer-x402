import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  SAMPLE_HARDENED_MLX_CONFIG,
  SAMPLE_Q2_COLLAPSE_CONFIG,
  SAMPLE_SWAP_THRASH_CONFIG,
  auditMacConfig,
  calculateMacBreakeven,
  calculateMacFit,
  scanLocalMacWorkspace,
} from "../src/macEngine.js";
import { KIT_FILES } from "../src/kitFiles.js";
import { buildZipBuffer, evaluateTransferReceipt, signKitToken, verifyKitToken } from "../src/txVerifier.js";
import { routeRequest } from "../src/router.js";
import { EVM_PAYMENT_CHAINS, MACINFER_GUIDES, PAY_TO_ADDRESS } from "../src/config.js";

// 1. Swap thrashing detection on 64GB Mac with Mistral 95B Q4 + 64K fp16 KV
const thrashRes = auditMacConfig({
  text: SAMPLE_SWAP_THRASH_CONFIG,
  chip: "m4-pro",
  memoryGb: 64,
});
assert.equal(thrashRes.verdict, "BLOCK");
assert.equal(thrashRes.swapRisk, "SWAP_THRASH");
assert.ok(thrashRes.findings.some((f) => f.ruleId === "MAC-02"));
assert.ok(thrashRes.findings.some((f) => f.ruleId === "MAC-04"));
assert.ok(thrashRes.findings.some((f) => f.ruleId === "MAC-08"));

// 2. Q2_K collapse + num_gpu 0 detection
const q2Res = auditMacConfig({
  text: SAMPLE_Q2_COLLAPSE_CONFIG,
  chip: "m2-pro",
  memoryGb: 32,
});
assert.equal(q2Res.verdict, "BLOCK");
assert.ok(q2Res.findings.some((f) => f.ruleId === "MAC-01"));
assert.ok(q2Res.findings.some((f) => f.ruleId === "MAC-05"));
assert.ok(q2Res.findings.some((f) => f.ruleId === "MAC-09"));

// 3. Hardened 128GB M4 Max MLX setup passes cleanly
const cleanRes = auditMacConfig({
  text: SAMPLE_HARDENED_MLX_CONFIG,
  chip: "m4-max",
  memoryGb: 128,
  model: "mistral-5-nano-95b-a7b",
  quant: "MLX-4bit",
});
assert.equal(cleanRes.verdict, "PASS");
assert.equal(cleanRes.efficiencyScore, 100);

// 4. Fit & Break-Even math
const fit128 = calculateMacFit({
  chip: "m4-max",
  memoryGb: 128,
  model: "mistral-5-nano-95b-a7b",
  quant: "MLX-4bit",
  contextTokens: 32768,
  backend: "mlx",
  kvQuant: "q8_0",
});
assert.equal(fit128.swapRisk, "SAFE");
assert.ok(fit128.estimatedDecodeTokSec > 60);

const be = calculateMacBreakeven({ hardwareUsd: 1999, monthlyCloudUsd: 380, dailyActiveHours: 6 });
assert.equal(be.recommendation, "LOCAL_RECOMMENDED");
assert.ok(be.paybackMonths < 6);
assert.ok(be.netHorizonSavingsUsd > 2000);

// 5. Local workspace scan
const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), "macinfer-home-"));
fs.writeFileSync(path.join(tmpHome, ".zshrc"), SAMPLE_SWAP_THRASH_CONFIG);
const localRes = scanLocalMacWorkspace(tmpHome);
assert.equal(localRes.scannedFiles.length, 1);
fs.rmSync(tmpHome, { recursive: true, force: true });

// 6. Kit ZIP + HMAC + 5-chain EVM verification + Kit smoke check
const zip = buildZipBuffer();
assert.equal(zip.readUInt32LE(0), 0x04034b50);
const token = signKitToken({ txHash: "0x" + "d".repeat(64), chain: "base", symbol: "USDC", amountUsd: 19 });
assert.equal(verifyKitToken(token).valid, true);

const paddedTo = `0x000000000000000000000000${PAY_TO_ADDRESS.slice(2).toLowerCase()}`;
const mockReceipt = {
  status: "0x1",
  logs: [
    {
      address: EVM_PAYMENT_CHAINS.base.tokens.USDC,
      topics: ["0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef", paddedTo, paddedTo],
      data: "0x" + (19000000).toString(16),
    },
  ],
};
assert.equal(evaluateTransferReceipt(mockReceipt, EVM_PAYMENT_CHAINS.base, 19).verified, true);

const kitTmp = fs.mkdtempSync(path.join(os.tmpdir(), "macinfer-kit-"));
for (const kf of KIT_FILES) fs.writeFileSync(path.join(kitTmp, kf.name), kf.content);
const kitOut = spawnSync("node", ["mlx-server-guard.mjs"], { cwd: kitTmp, encoding: "utf8" });
assert.equal(kitOut.status, 0);
assert.ok(kitOut.stdout.includes("MacInfer Guard PASS"));
fs.rmSync(kitTmp, { recursive: true, force: true });

// 7. HTTP Router + 402-first + Guides + MCP
const server = http.createServer((req, res) => routeRequest(req, res));
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

const homeRes = await fetch(`http://127.0.0.1:${port}/`);
assert.equal(homeRes.status, 200);
const homeHtml = await homeRes.text();
assert.ok(homeHtml.includes("dashboard.psyverse.fun/tracker.js"));

for (const route of ["/api/mac/audit", "/api/mac/fit", "/api/mac/breakeven"]) {
  const r402 = await fetch(`http://127.0.0.1:${port}${route}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({}),
  });
  assert.equal(r402.status, 402);
  assert.ok(r402.headers.get("payment-required"));
  const g402 = await fetch(`http://127.0.0.1:${port}${route}`);
  assert.equal(g402.status, 402);
}
const fix402 = await fetch(`http://127.0.0.1:${port}/api/mac/fixtures`);
assert.equal(fix402.status, 402);

for (const g of MACINFER_GUIDES) {
  const gr = await fetch(`http://127.0.0.1:${port}/guides/${g.slug}`);
  assert.equal(gr.status, 200);
}

const mcpRes = await fetch(`http://127.0.0.1:${port}/mcp`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
});
assert.equal(mcpRes.status, 200);
const mcpJson = await mcpRes.json();
assert.equal(mcpJson.result.tools.length, 4);
assert.ok(mcpJson.result.tools.every((t) => t.annotations?.readOnlyHint === true));

server.close();

// 8. CLI stdio roundtrip
const cliOut = spawnSync("node", ["bin/cli.mjs", "--stdio"], {
  input: JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/call", params: { name: "get_macinfer_health", arguments: {} } }) + "\n",
  encoding: "utf8",
});
assert.equal(cliOut.status, 0);
assert.ok(cliOut.stdout.includes("MacInfer x402"));

console.log("ALL MACINFER TESTS PASSED");
