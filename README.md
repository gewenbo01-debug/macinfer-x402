# MacInfer x402 · Apple Silicon Unified-Memory LLM Sizing, Swap-Guard & Cloud Break-Even Oracle

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-macinfer-x402-b0ddacfc/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-macinfer-x402-b0ddacfc)

Zero-dependency M1–M5 Apple Silicon unified-memory headroom calculator, 10-rule Ollama/MLX swap-thrashing & `Q2_K` quantization auditor (`MAC-01..MAC-10`), roofline `tok/s` estimator, and local vs cloud API break-even oracle over REST, x402 Base USDC (`$0.01`), Streamable HTTP MCP, and local `stdio` CLI.

## Links

- **Live:** [macinfer.psyverse.fun](https://macinfer.psyverse.fun)
- **Remote MCP:** `https://macinfer.psyverse.fun/mcp`
- **Glama MCP Connector:** [glama.ai/mcp/connectors/io.github.gewenbo01-debug/macinfer-x402](https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/macinfer-x402)
- **GitHub:** [github.com/gewenbo01-debug/macinfer-x402](https://github.com/gewenbo01-debug/macinfer-x402)
- **Sovereign AI Hub:** [sovereign-ai.psyverse.fun](https://sovereign-ai.psyverse.fun)

## Paid x402 Endpoints (Base USDC `eip155:8453`)

| Endpoint | Price | Output |
| :--- | :--- | :--- |
| `POST /api/mac/audit` | `$0.01` | 10-rule Ollama/MLX/Modelfile audit (`MAC-01..MAC-10`), `iogpu.wired_limit_mb` & swap-thrashing guard |
| `POST /api/mac/fit` | `$0.01` | Unified-memory weights, KV-cache GB, wired-limit headroom & roofline decode `tok/s` across M1–M5 |
| `POST /api/mac/breakeven` | `$0.01` | Payback months & 12-month net savings vs Cloud APIs (post-2027 Gemini Flash 2x hike) |
| `GET /api/mac/fixtures` | `$0.01` | Calibrated swap-thrashing, `Q2_K` collapse & hardened MLX test fixtures |

## Local CLI & stdio MCP

```bash
npx -y github:gewenbo01-debug/macinfer-x402 --fit --chip m4-max --ram 128 --model mistral-5-nano-95b-a7b --quant MLX-4bit
npx -y github:gewenbo01-debug/macinfer-x402 --audit --scenario swap_thrashing_64gb_mac
npx -y github:gewenbo01-debug/macinfer-x402 --breakeven --hw 1999 --cloud 380
npx -y github:gewenbo01-debug/macinfer-x402 --stdio
```

## MacInfer Apple Silicon Guard Kit ($19)

Eight zero-dependency MIT files (`macinfer-engine.mjs`, `macinfer-sysctl-guard.sh`, `ollama-launchd-hardened.plist`, `mlx-server-guard.mjs`, `cloud-fallback-router.mjs`, `x402-paywall.mjs`, `stdio-mcp-server.mjs`, `README.md`) — verifiable across 5 EVM chains (USDC/USDT) or included in the **$59 Sovereign AI All-125-Kit Bundle**.
