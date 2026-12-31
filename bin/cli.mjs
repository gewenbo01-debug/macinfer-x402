#!/usr/bin/env node
import os from "node:os";
import readline from "node:readline";
import { handleMcpRequest } from "../src/mcp.js";
import {
  calculateMacBreakeven,
  calculateMacFit,
  getSampleAudit,
  scanLocalMacWorkspace,
} from "../src/macEngine.js";

const args = process.argv.slice(2);

function getArg(flag, fallback = null) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("--")) return args[idx + 1];
  return fallback;
}

if (args.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const reply = await handleMcpRequest(rpc);
      if (reply !== null) process.stdout.write(`${JSON.stringify(reply)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
} else if (args.includes("--scan-local")) {
  const homeDir = getArg("--home", os.homedir());
  const res = scanLocalMacWorkspace(homeDir);
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.verdict === "BLOCK" ? 2 : 0);
} else if (args.includes("--audit")) {
  const scenario = getArg("--scenario", "swap_thrashing_64gb_mac");
  const res = getSampleAudit(scenario);
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.verdict === "BLOCK" ? 2 : 0);
} else if (args.includes("--fit")) {
  const chip = getArg("--chip", "m4-max");
  const memoryGb = Number(getArg("--ram", "128"));
  const model = getArg("--model", "mistral-5-nano-95b-a7b");
  const quant = getArg("--quant", "MLX-4bit");
  console.log(JSON.stringify(calculateMacFit({ chip, memoryGb, model, quant }), null, 2));
} else if (args.includes("--breakeven")) {
  const hardwareUsd = Number(getArg("--hw", "1999"));
  const monthlyCloudUsd = Number(getArg("--cloud", "380"));
  console.log(JSON.stringify(calculateMacBreakeven({ hardwareUsd, monthlyCloudUsd }), null, 2));
} else {
  console.log(
    JSON.stringify(
      {
        name: "macinfer-x402",
        usage: [
          "macinfer-x402 --stdio",
          "macinfer-x402 --scan-local",
          "macinfer-x402 --fit --chip m4-max --ram 128 --model mistral-5-nano-95b-a7b --quant MLX-4bit",
          "macinfer-x402 --audit --scenario swap_thrashing_64gb_mac",
          "macinfer-x402 --breakeven --hw 1999 --cloud 380",
        ],
      },
      null,
      2
    )
  );
}
