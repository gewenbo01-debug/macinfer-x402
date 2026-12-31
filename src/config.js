export const PORT = Number(process.env.PORT || 3000);
export const SERVICE_ID = "io.github.gewenbo01-debug/macinfer-x402";
export const SERVICE_NAME = "MacInfer x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://macinfer.psyverse.fun";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/macinfer-x402";
export const GLAMA_CONNECTOR_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/macinfer-x402";
export const GLAMA_BADGE_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/macinfer-x402/badges/score.svg";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payapi.network";

export const MACINFER_SIGNING_SECRET =
  process.env.MACINFER_SIGNING_SECRET || "macinfer-x402-v1-hmac-signing-key-gewenbo";

export const PRICING = {
  auditUsd: 0.01,
  auditAtomic: "10000",
  fitUsd: 0.01,
  fitAtomic: "10000",
  breakevenUsd: 0.01,
  breakevenAtomic: "10000",
  fixturesUsd: 0.01,
  fixturesAtomic: "10000",
  kitUsd: 19,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    id: "base",
    chainId: 8453,
    name: "Base Mainnet",
    rpc: process.env.BASE_RPC_URL || "https://base-rpc.publicnode.com",
    tokens: { USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
    decimals: 6,
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    id: "arbitrum",
    chainId: 42161,
    name: "Arbitrum One",
    rpc: process.env.ARBITRUM_RPC_URL || "https://arbitrum-one-rpc.publicnode.com",
    tokens: {
      USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    },
    decimals: 6,
    explorer: "https://arbiscan.io/tx/",
  },
  polygon: {
    id: "polygon",
    chainId: 137,
    name: "Polygon PoS",
    rpc: process.env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com",
    tokens: {
      USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    },
    decimals: 6,
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    id: "ethereum",
    chainId: 1,
    name: "Ethereum Mainnet",
    rpc: process.env.ETH_RPC_URL || "https://ethereum-rpc.publicnode.com",
    tokens: {
      USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    },
    decimals: 6,
    explorer: "https://etherscan.io/tx/",
  },
  optimism: {
    id: "optimism",
    chainId: 10,
    name: "Optimism",
    rpc: process.env.OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
    tokens: {
      USDC: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    },
    decimals: 6,
    explorer: "https://optimistic.etherscan.io/tx/",
  },
};

export const APPLE_SILICON_CHIPS = {
  "m1-pro": { name: "Apple M1 Pro", bandwidthGBs: 200, defaultMemoryGb: 32, maxMemoryGb: 32, wattsUnderLoad: 38 },
  "m1-max": { name: "Apple M1 Max", bandwidthGBs: 400, defaultMemoryGb: 64, maxMemoryGb: 64, wattsUnderLoad: 58 },
  "m1-ultra": { name: "Apple M1 Ultra", bandwidthGBs: 800, defaultMemoryGb: 128, maxMemoryGb: 128, wattsUnderLoad: 110 },
  "m2-pro": { name: "Apple M2 Pro", bandwidthGBs: 200, defaultMemoryGb: 32, maxMemoryGb: 32, wattsUnderLoad: 40 },
  "m2-max": { name: "Apple M2 Max", bandwidthGBs: 400, defaultMemoryGb: 64, maxMemoryGb: 96, wattsUnderLoad: 62 },
  "m2-ultra": { name: "Apple M2 Ultra", bandwidthGBs: 800, defaultMemoryGb: 128, maxMemoryGb: 192, wattsUnderLoad: 115 },
  "m3-pro": { name: "Apple M3 Pro", bandwidthGBs: 150, defaultMemoryGb: 36, maxMemoryGb: 36, wattsUnderLoad: 36 },
  "m3-max": { name: "Apple M3 Max", bandwidthGBs: 400, defaultMemoryGb: 64, maxMemoryGb: 128, wattsUnderLoad: 68 },
  "m3-ultra": { name: "Apple M3 Ultra", bandwidthGBs: 819, defaultMemoryGb: 256, maxMemoryGb: 512, wattsUnderLoad: 135 },
  "m4": { name: "Apple M4", bandwidthGBs: 120, defaultMemoryGb: 24, maxMemoryGb: 32, wattsUnderLoad: 28 },
  "m4-pro": { name: "Apple M4 Pro", bandwidthGBs: 273, defaultMemoryGb: 48, maxMemoryGb: 64, wattsUnderLoad: 52 },
  "m4-max": { name: "Apple M4 Max", bandwidthGBs: 546, defaultMemoryGb: 128, maxMemoryGb: 128, wattsUnderLoad: 78 },
  "m5": { name: "Apple M5", bandwidthGBs: 153, defaultMemoryGb: 24, maxMemoryGb: 32, wattsUnderLoad: 30 },
  "m5-pro": { name: "Apple M5 Pro", bandwidthGBs: 307, defaultMemoryGb: 64, maxMemoryGb: 64, wattsUnderLoad: 56 },
  "m5-max": { name: "Apple M5 Max", bandwidthGBs: 614, defaultMemoryGb: 128, maxMemoryGb: 128, wattsUnderLoad: 84 },
};

export const LOCAL_MODELS = {
  "qwen3.6-35b-a3b": {
    name: "Qwen3.6-35B-A3B (MoE)",
    totalParamsB: 35,
    activeParamsB: 3.3,
    kvPer1kFp16Gb: 0.048,
    architecture: "MoE",
    recommendedMinQuant: "Q4_K_M",
  },
  "qwen3-coder-30b-a3b": {
    name: "Qwen3-Coder-30B-A3B (MoE)",
    totalParamsB: 30,
    activeParamsB: 3.0,
    kvPer1kFp16Gb: 0.044,
    architecture: "MoE",
    recommendedMinQuant: "MLX-4bit",
  },
  "mistral-5-nano-95b-a7b": {
    name: "Mistral 5 Nano 95B-A7B (MoE)",
    totalParamsB: 95,
    activeParamsB: 7.2,
    kvPer1kFp16Gb: 0.072,
    architecture: "MoE",
    recommendedMinQuant: "Q4_K_M",
  },
  "llama-4-scout-109b-a17b": {
    name: "Llama 4 Scout 109B-A17B (MoE)",
    totalParamsB: 109,
    activeParamsB: 17.0,
    kvPer1kFp16Gb: 0.088,
    architecture: "MoE",
    recommendedMinQuant: "MLX-4bit",
  },
  "deepseek-r1-distill-32b": {
    name: "DeepSeek-R1-Distill-32B (Dense)",
    totalParamsB: 32,
    activeParamsB: 32.0,
    kvPer1kFp16Gb: 0.125,
    architecture: "Dense",
    recommendedMinQuant: "Q4_K_M",
  },
  "gemma-3-27b": {
    name: "Gemma 3 27B (Dense)",
    totalParamsB: 27,
    activeParamsB: 27.0,
    kvPer1kFp16Gb: 0.095,
    architecture: "Dense",
    recommendedMinQuant: "Q4_K_M",
  },
  "gpt-oss-20b": {
    name: "GPT-OSS-20B (MoE)",
    totalParamsB: 20.9,
    activeParamsB: 3.6,
    kvPer1kFp16Gb: 0.042,
    architecture: "MoE",
    recommendedMinQuant: "MLX-4bit",
  },
  "llama-3.3-70b": {
    name: "Llama 3.3 70B (Dense)",
    totalParamsB: 70,
    activeParamsB: 70.0,
    kvPer1kFp16Gb: 0.16,
    architecture: "Dense",
    recommendedMinQuant: "Q4_K_M",
  },
};

export const QUANT_SPECS = {
  Q2_K: { label: "Q2_K (~2.7 bpw)", bpw: 2.75, overheadRatio: 1.04, qualityRisk: "HIGH" },
  IQ3_M: { label: "IQ3_M (~3.4 bpw)", bpw: 3.45, overheadRatio: 1.05, qualityRisk: "MEDIUM" },
  Q4_K_M: { label: "Q4_K_M (~4.85 bpw)", bpw: 4.85, overheadRatio: 1.05, qualityRisk: "LOW" },
  "MLX-4bit": { label: "MLX 4-bit (~4.5 bpw)", bpw: 4.5, overheadRatio: 1.03, qualityRisk: "LOW" },
  Q6_K: { label: "Q6_K (~6.56 bpw)", bpw: 6.56, overheadRatio: 1.05, qualityRisk: "NONE" },
  Q8_0: { label: "Q8_0 (~8.5 bpw)", bpw: 8.5, overheadRatio: 1.05, qualityRisk: "NONE" },
  FP16: { label: "FP16 (16 bpw)", bpw: 16.0, overheadRatio: 1.06, qualityRisk: "NONE" },
};

export const SAMPLE_SCENARIOS = [
  { id: "swap_thrashing_64gb_mac", label: "64GB Mac Running Mistral-95B Q4 + 64K Context Without sysctl Guard (BLOCK)" },
  { id: "q2_reasoning_collapse", label: "32GB Mac Forced to Q2_K + FP16 KV Cache + CPU Fallback (BLOCK)" },
  { id: "unoptimized_ollama_gguf", label: "Ollama Missing FlashAttention, q8_0 KV Cache & MLX Bandwidth Gains (WARN)" },
  { id: "hardened_mlx_128gb_setup", label: "128GB M4 Max Running MLX-4bit + q8_0 KV + Safe sysctl Wired Limit (PASS)" },
];

export const MACINFER_GUIDES = [
  {
    slug: "macinfer-vs-cloud-api-local-inference-breakeven",
    title: "MacInfer vs Cloud APIs: Exact Apple Silicon Break-Even After 2027 Gemini Flash 2x Price Hikes",
    description:
      "Calculate exact unified-memory headroom, roofline tok/s, and payback months for M4/M5 Mac mini and Mac Studio vs Claude Sonnet and Gemini 3.8 Flash.",
    summary:
      "When cloud APIs double rates overnight—like Gemini 3.8 Flash jumping to $1.50/$7.50 per 1M tokens—developers rush to buy Mac Studios without calculating active MoE memory bandwidth or macOS wired-memory caps, causing either $3,500 hardware regret or silent SSD swap thrashing.",
    competitor: "Cloud LLM APIs (Claude Sonnet / Gemini 3.8 Flash / GPT-4.1)",
    competitorRule:
      "Choose Cloud APIs if your team runs sporadic burst traffic under $90/month, requires frontier 200K+ context reasoning, or cannot maintain local hardware; choose a tuned M4/M5 Mac with MacInfer when sustained coding, agent loops, or sensitive repos exceed $250/month.",
    pitfalls: [
      "Assuming a 64GB Mac gives local LLMs 64GB of VRAM—default macOS caps GPU wired memory around 67–75%, triggering violent SSD swap thrashing above ~43GB.",
      "Dropping a 35B MoE model down to Q2_K (~2.7 bpw) to squeeze into 16GB RAM ruins tool-calling and JSON schema reliability even though token speed looks fast.",
      "Sizing decode speed by total parameters instead of active parameters (Mistral 95B-A7B reads ~5.5 GB per token vs ~45 GB for a dense 70B model).",
    ],
    rows: [
      ["Marginal Cost per 1M Tokens", "$0.00 API fee (~$0.004 electricity)", "$1.50-$3.00 input / $7.50-$15.00 output"],
      ["Unified Memory & Swap Guard", "Pre-calculates wired limit + KV cache GB", "N/A (vendor-managed clusters)"],
      ["Data Privacy & Zero Egress", "100% offline localhost / 127.0.0.1", "External TLS endpoint subject to logging policy"],
      ["Upfront Capital Commitment", "$599-$3,999 Mac hardware + $19 kit", "$0 upfront, pure variable usage bill"],
    ],
    faqs: [
      {
        q: "How fast does an M4 Max 128GB run a 95B-A7B MoE model locally?",
        a: "At 546 GB/s memory bandwidth and Q4_K_M (~4.85 bpw), active weights are ~4.4 GB plus KV cache overhead, yielding roughly 75–95 tokens/second in native MLX.",
      },
      {
        q: "Why does macOS freeze or thrash SSD swap at 70% RAM usage?",
        a: "macOS reserves roughly 25–33% of unified memory for the OS and window server unless you raise iogpu.wired_limit_mb carefully, leaving headroom for system processes.",
      },
      {
        q: "Should I run Q2_K or a smaller Q4_K_M / MLX-4bit model?",
        a: "Always prefer a smaller parameter or MoE model at Q4_K_M or MLX-4bit over Q2_K. Below ~3.5 bits per weight, structured JSON output and coding accuracy degrade sharply.",
      },
      {
        q: "Does MacInfer audit my local Ollama Modelfile and launchd config offline?",
        a: "Yes. Run npx -y github:gewenbo01-debug/macinfer-x402 --audit to inspect Modelfile, shell env vars, and Mac unified-memory headroom with zero network calls.",
      },
      {
        q: "When is it smarter to keep using cloud APIs instead of buying a Mac Studio?",
        a: "If your monthly API spend is below $90 or you rely on frontier multi-file reasoning at 128K+ context, cloud APIs remain cheaper and more accurate than local 30B-class models.",
      },
    ],
  },
  {
    slug: "fix-macos-iogpu-wired-limit-mb-ollama-swap-thrashing",
    title: "Fix macOS iogpu.wired_limit_mb & Stop Silent Ollama SSD Swap Thrashing",
    description:
      "Prevent macOS from hitting default GPU wired memory ceilings during 32K+ context runs and burning NVMe write endurance.",
    summary:
      "On 64GB, 96GB, and 128GB Macs, macOS limits Metal GPU allocations by default so large GGUF or MLX weights spill into compressed memory and NVMe swap, collapsing decode speed from 60 tok/s to 2 tok/s.",
    competitor: "Manual sysctl Trial-and-Error & Activity Monitor Guessing ($0 DIY)",
    competitorRule:
      "Choose manual sysctl commands if you only test one fixed model on a dedicated headless Mac mini; choose MacInfer when developers switch models, context windows, and quantization formats and need automated pre-flight memory and KV-cache guards.",
    pitfalls: [
      "Setting iogpu.wired_limit_mb too close to physical RAM starves macOS WindowServer and causes hard kernel panics under concurrent browser or Xcode load.",
      "Leaving OLLAMA_KV_CACHE_TYPE at default fp16 doubles KV-cache memory pressure across 32K-64K coding sessions.",
      "Keeping OLLAMA_KEEP_ALIVE=-1 pins stale weights in unified memory so loading a second embedding or reranker model forces instant swap thrashing.",
    ],
    rows: [
      ["Wired Limit Safety Margin", "Enforces 12–16 GB OS reserve automatically", "Easy to over-allocate and freeze macOS"],
      ["KV Cache Compression Check", "Flags missing q8_0 & FlashAttention flags", "Often forgotten in launchd plists"],
      ["Multi-Model Zombie Pinning", "Audits OLLAMA_KEEP_ALIVE & concurrency", "Silent background OOM / swap spikes"],
      ["CI / Pre-Flight Integration", "JSON exit codes via CLI, MCP & x402", "Manual Activity Monitor inspection"],
    ],
    faqs: [
      {
        q: "What is the safest iogpu.wired_limit_mb value on a 64GB or 128GB Mac?",
        a: "Leave at least 12 GB (64GB Mac -> ~52,000 MB) to 16 GB (128GB Mac -> ~112,000 MB) unpinned for macOS, Spotlight, and your IDE so Metal allocations never wedge the kernel.",
      },
      {
        q: "Does sysctl iogpu.wired_limit_mb persist across macOS reboots?",
        a: "No. Standard sysctl settings reset on reboot unless loaded by a LaunchDaemon plist. The $19 MacInfer kit includes a guarded script and launchd template.",
      },
      {
        q: "How much memory does q8_0 KV cache save compared to fp16?",
        a: "Switching KV cache from fp16 to q8_0 cuts context memory roughly in half with minimal perplexity impact, especially when paired with FlashAttention.",
      },
      {
        q: "How do I know if Ollama is swapping to my Mac SSD?",
        a: "If token generation suddenly drops below 8 tok/s on a Pro/Max/Ultra chip or Activity Monitor shows Swap Used rising during inference, unified memory headroom was exceeded.",
      },
      {
        q: "Can MacInfer verify both Ollama and mlx-lm setups?",
        a: "Yes. Both the REST API and local CLI evaluate Ollama environment variables, Modelfile parameters, llama-server flags, and MLX 4-bit sizing.",
      },
    ],
  },
  {
    slug: "mlx-vs-llama-cpp-ollama-apple-silicon-speed",
    title: "MLX vs llama.cpp vs Ollama on Apple Silicon: Real Memory Bandwidth Efficiency",
    description:
      "Compare unified-memory bandwidth utilization, quantization formats (MLX 4-bit vs Q4_K_M), and KV cache overhead across M1-M5 chips.",
    summary:
      "Why do two tools running the exact same 35B MoE model on the same M4 Pro show a 25% decode speed gap? Native MLX eliminates GGUF translation layers and keeps active expert weights tightly packed for Metal memory controllers.",
    competitor: "Default Ollama GGUF Packaging (Zero Config)",
    competitorRule:
      "Choose Ollama if you want single-command cross-platform Modelfile portability across Linux Nvidia servers and macOS laptops; choose MLX (and MacInfer sizing) when running exclusively on Apple Silicon and squeezing every GB/s out of unified memory.",
    pitfalls: [
      "Assuming Ollama uses MLX kernels automatically—standard Ollama builds rely on llama.cpp Metal shaders with slightly lower bandwidth efficiency on MoE models.",
      "Benchmarking empty 128-token prompts instead of 32K context coding turns where KV-cache bandwidth dominates decode latency.",
      "Comparing Q4_K_M (~4.85 bpw) directly against MLX 4-bit (~4.5 bpw) without accounting for the ~7% footprint difference on tight 24GB/32GB Macs.",
    ],
    rows: [
      ["Apple Silicon Metal Efficiency", "~0.78x roofline on MLX vs ~0.64x on GGUF", "~0.64x roofline with default settings"],
      ["MoE Active-Weight Sizing", "Exact active-param tok/s prediction", "No built-in roofline estimator"],
      ["Hybrid Cloud Fallback", "Included circuit-breaker router in $19 kit", "Local-only unless externally wrapped"],
      ["Setup Friction", "Instant CLI, MCP & LaunchAgent templates", "1-command brew install"],
    ],
    faqs: [
      {
        q: "How do I estimate maximum tokens per second on any Apple Silicon Mac?",
        a: "Decode generation is memory-bandwidth bound: divide chip bandwidth (GB/s) by active model bytes plus KV cache per token, multiplied by backend efficiency (~0.78 for MLX, ~0.65 for llama.cpp).",
      },
      {
        q: "Is MLX always better than Ollama on Mac?",
        a: "MLX is faster and slightly leaner on Apple Silicon, while Ollama has wider cross-platform Modelfile tooling and GGUF ecosystem compatibility.",
      },
      {
        q: "Why do MoE models like Qwen3.6-35B-A3B or Mistral 95B-A7B feel so fast on Mac?",
        a: "Only the active experts (3B–7B parameters) are read from unified memory per generated token, even though all 35B–95B parameters must fit in RAM.",
      },
      {
        q: "What happens if my prompt exceeds local context memory?",
        a: "Instead of crashing or thrashing swap, the MacInfer cloud-fallback router transparently routes prompts exceeding your local safe context threshold to a cloud API.",
      },
      {
        q: "Does MacInfer require installing Python or native dependencies?",
        a: "No. MacInfer runs on zero-dependency Node.js 20+ for instant CLI, MCP, and x402 API execution.",
      },
    ],
  },
  {
    slug: "q2-k-vs-q4-k-m-vs-q8-0-quantization-quality-mac",
    title: "Q2_K vs Q4_K_M vs Q8_0 on Mac: Avoiding Silent Tool-Call & Coding Collapse",
    description:
      "Measure the exact memory savings and accuracy risks of 2-bit, 3-bit, 4-bit, and 8-bit quantization for local coding agents.",
    summary:
      "Trying to cram a huge model into a 24GB or 32GB Mac by picking Q2_K or IQ2_XS creates deceptive benchmarks: tokens stream quickly, yet JSON tool schemas, regex edits, and multi-step diffs silently fail.",
    competitor: "Cloud Frontier Models or Unquantized FP16 Servers ($15-$300+/mo)",
    competitorRule:
      "Choose cloud frontier models or FP8 endpoints if you need maximum reasoning reliability on massive monorepos; choose Q4_K_M or MLX-4bit MoE models locally on Mac for fast, private inner-loop coding without Q2_K degradation.",
    pitfalls: [
      "Shipping coding agents on Q2_K (~2.7 bpw) produces syntactically plausible but broken imports, hallucinated flags, and malformed JSON tool calls.",
      "Running Q8_0 on a 32B dense model (~34 GB weights) pushes a 36GB M3 Pro directly into swap thrashing before any KV cache is allocated.",
      "Ignoring embedding and reranker memory footprints when computing total unified memory budget for local RAG pipelines.",
    ],
    rows: [
      ["Minimum Safe Quantization Gate", "Blocks <3.5 bpw (Q2_K/IQ2) in CI & CLI", "No guardrails against bad quants"],
      ["Bits-Per-Weight Precision", "Models exact bpw (2.75 to 16.0)", "Fixed vendor precision"],
      ["KV Cache Quant Auditing", "Verifies q8_0 / q4_0 + FlashAttention", "Not applicable"],
      ["Cost", "$0 CLI/Web or $19 MIT Kit", "Recurring per-token API spend"],
    ],
    faqs: [
      {
        q: "Is Q2_K ever 'good enough' for local coding agents on Mac?",
        a: "Usually no. While chat summaries may look acceptable at Q2_K, structured JSON tool calls, multi-file diffs, and subtle logic checks break far more often than at Q4_K_M or MLX-4bit.",
      },
      {
        q: "How much RAM does a 32B model need at Q4_K_M?",
        a: "At ~4.85 bpw plus ~5% metadata overhead, weights alone need ~20.4 GB, meaning a 24GB Mac leaves almost no room for macOS and 32K context, while 32GB–48GB handles it safely.",
      },
      {
        q: "Does Q8_0 improve coding quality noticeably over Q4_K_M?",
        a: "Q8_0 recovers near-FP16 precision, which helps on dense 7B–14B models, whereas on 30B–109B MoE models Q4_K_M or MLX-4bit already hits the optimal speed-vs-quality frontier.",
      },
      {
        q: "How can I enforce quantization safety in team repos?",
        a: "Add macinfer-x402 --audit to your repo pre-commit or CI script to reject Modelfiles pointing to Q2/IQ2 tags or oversized num_ctx values.",
      },
      {
        q: "Can I verify a ModelPulse or MacInfer kit purchase with Base USDC?",
        a: "Yes. Pay $19 USDC or USDT across Base, Arbitrum, Polygon, Ethereum, or Optimism and verify the txHash directly on-page for instant ZIP download.",
      },
    ],
  },
  {
    slug: "mac-mini-m4-pro-vs-mac-studio-m3-ultra-local-llm-sizing",
    title: "Mac mini M4 Pro (64GB) vs Mac Studio M3 Ultra (256GB) for Local AI Agents",
    description:
      "Compare exact tok/s, MoE capacity, power draw, and 12-month ROI across Apple Silicon desktops before buying hardware.",
    summary:
      "Before dropping $2,000 on a 64GB Mac mini or $5,500 on a Mac Studio Ultra, run exact roofline math on the models you actually intend to serve—so you never overbuy bandwidth you do not use or underbuy unified memory.",
    competitor: "Renting Cloud GPUs (RunPod / Modal / Lambda H100s)",
    competitorRule:
      "Choose rented cloud GPUs like RunPod or Modal if you run heavy batch inference only a few hours per week or need 70B+ dense models at high concurrency; choose a Mac mini M4 Pro or Mac Studio when you want silent, 24/7 always-on agent inference at 30-135W.",
    pitfalls: [
      "Buying a 32GB Mac expecting to run 70B dense models—even at Q4_K_M, 70B weights require ~44.6 GB before context or OS overhead.",
      "Underestimating multi-user or multi-agent concurrency: running 4 parallel Codex/Claude Code subagents multiplies KV-cache footprint by 4x.",
      "Ignoring idle-to-load power costs: a 50W Mac Studio draws ~$4-$8/month 24/7 vs $180+/month for an always-on cloud GPU.",
    ],
    rows: [
      ["35B MoE (Qwen3.6-A3B) Speed", "~65 tok/s (M4 Pro) vs ~195 tok/s (M3 Ultra)", "Cloud GPUs faster at high batch concurrency"],
      ["95B MoE (Mistral Nano) Fit", "Tight on 64GB (needs sysctl + q8_0 KV)", "Effortless at Q6_K/Q8_0 on 256GB Ultra"],
      ["Monthly Power vs Rental", "~$6/mo wall power", "$400-$1,400/mo 24/7 GPU instance"],
      ["Sizing Verification", "Instant deterministic calculator + API", "Requires manual vLLM benchmarking"],
    ],
    faqs: [
      {
        q: "Can a 64GB M4 Pro Mac mini run 95B-A7B MoE models?",
        a: "At Q4_K_M (~60.5 GB weights), 95B-A7B overflows a 64GB Mac and will swap-thrash; a 64GB Mac is ideal for 30B–35B MoE and 27B–32B dense models, while 95B-A7B needs 96GB–128GB.",
      },
      {
        q: "Which Mac gives the best tok/s per dollar for solo developers?",
        a: "The 64GB M4 Pro or 128GB M4 Max hits the strongest sweet spot for solo developers running 30B–95B MoE coding models without Ultra-tier pricing.",
      },
      {
        q: "How many concurrent agents can a single Mac serve locally?",
        a: "With MLX or llama-server continuous batching and q8_0 KV cache, 2–4 concurrent 16K-context agents fit comfortably if total weights + N*KV stay under the safe wired memory limit.",
      },
      {
        q: "Does MacInfer include a hybrid cloud fallback router?",
        a: "Yes. The $19 MIT kit includes cloud-fallback-router.mjs so heavy 128K-context prompts automatically route to cloud APIs while normal turns stay $0 local.",
      },
      {
        q: "Can AI agents call MacInfer directly via x402 or MCP?",
        a: "Yes. Connect https://macinfer.psyverse.fun/mcp via Streamable HTTP MCP or call /api/mac/fit and /api/mac/audit for $0.01 Base USDC.",
      },
    ],
  },
];
