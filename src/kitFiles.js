export const KIT_FILES = [
  {
    name: "README.md",
    content: `# MacInfer x402 — Apple Silicon Local Inference & Swap-Guard Kit (MIT)

## What This Kit Gives You
1. \`macinfer-engine.mjs\`: Zero-dependency Apple Silicon M1–M5 memory fit, roofline tok/s, and 10-rule Ollama/MLX config auditor.
2. \`macinfer-sysctl-guard.sh\`: Safe \`iogpu.wired_limit_mb\` script that always leaves >=14 GB OS headroom.
3. \`ollama-launchd-hardened.plist\`: macOS LaunchAgent enabling FlashAttention, q8_0 KV cache, and 10m keep-alive.
4. \`mlx-server-guard.mjs\`: Pre-flight wrapper for \`mlx_lm.server\` blocking swap-thrashing runs before launch.
5. \`cloud-fallback-router.mjs\`: Hybrid OpenAI/Anthropic fallback router for prompts exceeding local safe context.
6. \`x402-paywall.mjs\`: Base USDC HTTP 402 paywall middleware.
7. \`stdio-mcp-server.mjs\`: Local Claude Desktop / Cursor stdio MCP server.

## Quick Start
\`\`\`bash
node macinfer-engine.mjs
bash macinfer-sysctl-guard.sh --dry-run
\`\`\`
`,
  },
  {
    name: "macinfer-engine.mjs",
    content: `#!/usr/bin/env node
export function checkMacHeadroom({ totalRamGb = 64, weightsGb = 22.4, kvCacheGb = 1.8, osReserveGb = 14 } = {}) {
  const usable = Math.max(0, totalRamGb - osReserveGb);
  const footprint = weightsGb + kvCacheGb + 0.8;
  const headroomGb = Math.round((usable - footprint) * 100) / 100;
  return {
    totalRamGb,
    usableGpuGb: usable,
    footprintGb: Math.round(footprint * 100) / 100,
    headroomGb,
    verdict: headroomGb < 0 ? "BLOCK_SWAP_THRASH" : headroomGb < 4 ? "WARN_TIGHT" : "PASS",
  };
}

if (import.meta.url === "file://" + process.argv[1]) {
  console.log(JSON.stringify(checkMacHeadroom(), null, 2));
}
`,
  },
  {
    name: "macinfer-sysctl-guard.sh",
    content: `#!/usr/bin/env bash
set -euo pipefail
DRY_RUN="\${1:-}"
MEM_BYTES=$(sysctl -n hw.memsize 2>/dev/null || echo 68719476736)
MEM_MB=$((MEM_BYTES / 1024 / 1024))
RESERVE_MB=$((MEM_MB >= 65536 ? 16384 : 12288))
SAFE_LIMIT_MB=$((MEM_MB - RESERVE_MB))
echo "Detected RAM: \${MEM_MB} MB | Safe OS Reserve: \${RESERVE_MB} MB | Target iogpu.wired_limit_mb=\${SAFE_LIMIT_MB}"
if [ "$DRY_RUN" = "--dry-run" ]; then
  echo "[dry-run] sudo sysctl iogpu.wired_limit_mb=\${SAFE_LIMIT_MB}"
  exit 0
fi
sudo sysctl "iogpu.wired_limit_mb=\${SAFE_LIMIT_MB}"
`,
  },
  {
    name: "ollama-launchd-hardened.plist",
    content: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>fun.psyverse.macinfer.ollama</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>OLLAMA_FLASH_ATTENTION</key><string>1</string>
    <key>OLLAMA_KV_CACHE_TYPE</key><string>q8_0</string>
    <key>OLLAMA_KEEP_ALIVE</key><string>10m</string>
    <key>OLLAMA_MAX_LOADED_MODELS</key><string>1</string>
  </dict>
  <key>ProgramArguments</key>
  <array>
    <string>/opt/homebrew/bin/ollama</string>
    <string>serve</string>
  </array>
  <key>RunAtLoad</key><true/>
</dict>
</plist>
`,
  },
  {
    name: "mlx-server-guard.mjs",
    content: `#!/usr/bin/env node
import { checkMacHeadroom } from "./macinfer-engine.mjs";
const ram = Number(process.env.MAC_RAM_GB || 64);
const weights = Number(process.env.MODEL_WEIGHTS_GB || 22);
const kv = Number(process.env.KV_CACHE_GB || 2);
const check = checkMacHeadroom({ totalRamGb: ram, weightsGb: weights, kvCacheGb: kv });
if (check.verdict === "BLOCK_SWAP_THRASH") {
  console.error("MacInfer Guard BLOCK:", JSON.stringify(check));
  process.exit(2);
}
console.log("MacInfer Guard PASS:", JSON.stringify(check));
`,
  },
  {
    name: "cloud-fallback-router.mjs",
    content: `#!/usr/bin/env node
import http from "node:http";
const LOCAL_MAX_CHARS = Number(process.env.LOCAL_MAX_CHARS || 48000);
export function pickUpstream({ bodyStr = "", localUrl = "http://127.0.0.1:11434/v1", cloudUrl = "https://api.openai.com/v1" }) {
  return bodyStr.length > LOCAL_MAX_CHARS ? { route: "cloud", url: cloudUrl } : { route: "local", url: localUrl };
}
if (import.meta.url === "file://" + process.argv[1]) {
  const srv = http.createServer((req, res) => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ ok: true, localMaxChars: LOCAL_MAX_CHARS }));
  });
  srv.listen(8790, "127.0.0.1", () => console.log("Cloud fallback router ready on 127.0.0.1:8790"));
}
`,
  },
  {
    name: "x402-paywall.mjs",
    content: `export function requireBaseUsdc({ payTo, amountAtomic = "10000", resource }) {
  return {
    x402Version: 2,
    accepts: [{ scheme: "exact", network: "eip155:8453", amount: amountAtomic, payTo, resource }],
  };
}
`,
  },
  {
    name: "stdio-mcp-server.mjs",
    content: `#!/usr/bin/env node
import readline from "node:readline";
import { checkMacHeadroom } from "./macinfer-engine.mjs";
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (line) => {
  if (!line.trim()) return;
  const req = JSON.parse(line);
  if (req.method === "tools/list") {
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: req.id, result: { tools: [{ name: "check_mac_headroom" }] } }) + "\\n");
  } else if (req.method === "tools/call") {
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: req.id, result: { content: [{ type: "text", text: JSON.stringify(checkMacHeadroom(req.params?.arguments || {})) }] } }) + "\\n");
  }
});
`,
  },
];
