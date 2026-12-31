import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  GITHUB_REPO_URL,
  HUB_URL,
  MACINFER_GUIDES,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import {
  SAMPLE_SWAP_THRASH_CONFIG,
  auditMacConfig,
  calculateMacBreakeven,
  calculateMacFit,
  getSampleAudit,
} from "./macEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      maxAmountRequired: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      resource: resourceUrl,
      description,
      mimeType: "application/json",
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "POST",
      url: `${baseUrl}/api/mac/audit`,
      pricing: "$0.01 USDC (Base)",
      description:
        "10-rule Apple Silicon Ollama/MLX/llama.cpp config audit (MAC-01..MAC-10: swap thrashing, Q2_K collapse, sysctl wired limit, fp16 KV waste) ($0.01 Base USDC)",
      accepts: buildAccept(
        PRICING.auditAtomic,
        "Apple Silicon Ollama/MLX Config & Swap-Risk Audit ($0.01 Base USDC)",
        `${baseUrl}/api/mac/audit`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/mac/fit`,
      pricing: "$0.01 USDC (Base)",
      description:
        "Calculate unified-memory fit, KV-cache footprint, iogpu.wired_limit_mb headroom & roofline tok/s across M1-M5 chips ($0.01 Base USDC)",
      accepts: buildAccept(
        PRICING.fitAtomic,
        "Apple Silicon Unified Memory Fit & Roofline tok/s Oracle ($0.01 Base USDC)",
        `${baseUrl}/api/mac/fit`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/mac/breakeven`,
      pricing: "$0.01 USDC (Base)",
      description:
        "Calculate Mac hardware + electricity payback months & Year-1 savings vs Cloud LLM APIs (post-2027 Gemini Flash 2x hike) ($0.01 Base USDC)",
      accepts: buildAccept(
        PRICING.breakevenAtomic,
        "Local Mac vs Cloud LLM API Break-Even Calculator ($0.01 Base USDC)",
        `${baseUrl}/api/mac/breakeven`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/mac/fixtures`,
      pricing: "$0.01 USDC (Base)",
      description:
        "Calibrated Apple Silicon swap-thrash, Q2_K collapse & hardened MLX test fixtures ($0.01 Base USDC)",
      accepts: buildAccept(
        PRICING.fixturesAtomic,
        "Calibrated Apple Silicon Inference Test Fixtures ($0.01 Base USDC)",
        `${baseUrl}/api/mac/fixtures`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — Apple Silicon Local LLM Sizing & Swap-Guard Auditor`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/audit`,
    resources: endpoints.map((e) => e.url),
    accepts: endpoints[0].accepts,
    endpoints,
    discovery: {
      mcp: `${baseUrl}/mcp`,
      mcpManifest: `${baseUrl}/.well-known/mcp.json`,
      openapi: `${baseUrl}/openapi.json`,
      llms: `${baseUrl}/llms.txt`,
    },
    hub: HUB_URL,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_ID,
    displayName: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "Audit Apple Silicon LLM memory headroom, Ollama/MLX swap thrashing, Q2_K quality risk, tok/s & cloud break-even via x402 ($0.01), MCP & CLI.",
    url: baseUrl,
    mcpEndpoint: `${baseUrl}/mcp`,
    transport: "streamable-http",
    repository: GITHUB_REPO_URL,
    paymentPortal: PAYMENT_PORTAL,
    payTo: PAY_TO_ADDRESS,
    hub: HUB_URL,
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  const sample = getSampleAudit("swap_thrashing_64gb_mac");
  const fitSample = calculateMacFit({ chip: "m4-max", memoryGb: 128, model: "mistral-5-nano-95b-a7b", quant: "MLX-4bit" });
  const beSample = calculateMacBreakeven({});

  return {
    openapi: "3.1.0",
    info: {
      title: `${SERVICE_NAME} API`,
      version: SERVICE_VERSION,
      description:
        "10-rule Apple Silicon local inference auditor (MAC-01..MAC-10), unified-memory tok/s roofline estimator & cloud API break-even calculator.",
      "x-guidance":
        "Use free GET /api/sample/audit for calibrated demos. Call POST /api/mac/audit, /api/mac/fit, or /api/mac/breakeven ($0.01 Base USDC) for paid x402 workflows, or connect Streamable HTTP MCP at /mcp.",
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: { summary: "Service health & pricing metadata", responses: { 200: { description: "Healthy JSON payload" } } },
      },
      "/api/sample/audit": {
        get: {
          summary: "Free calibrated Apple Silicon inference sample audit",
          parameters: [{ name: "scenario", in: "query", schema: { type: "string" } }],
          responses: { 200: { description: "Sample Mac inference audit output" } },
        },
      },
      "/api/mac/audit": {
        post: {
          summary: "10-rule Ollama/MLX/llama.cpp config & swap-thrashing audit",
          "x-payment-info": {
            payable: true,
            amountUsd: PRICING.auditUsd,
            network: "eip155:8453",
            asset: BASE_USDC_ADDRESS,
            payTo: PAY_TO_ADDRESS,
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    text: { type: "string" },
                    chip: { type: "string" },
                    memoryGb: { type: "number" },
                    model: { type: "string" },
                    quant: { type: "string" },
                  },
                },
                example: {
                  text: SAMPLE_SWAP_THRASH_CONFIG,
                  chip: "m4-pro",
                  memoryGb: 64,
                },
              },
            },
          },
          responses: {
            200: { description: "Mac inference audit findings", content: { "application/json": { example: sample } } },
            402: { description: "Payment Required (x402 Base USDC)" },
          },
        },
      },
      "/api/mac/fit": {
        post: {
          summary: "Calculate unified-memory fit, KV cache footprint, wired limit & tok/s",
          "x-payment-info": {
            payable: true,
            amountUsd: PRICING.fitUsd,
            network: "eip155:8453",
            asset: BASE_USDC_ADDRESS,
            payTo: PAY_TO_ADDRESS,
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    chip: { type: "string" },
                    memoryGb: { type: "number" },
                    model: { type: "string" },
                    quant: { type: "string" },
                    contextTokens: { type: "number" },
                    backend: { type: "string" },
                  },
                },
                example: { chip: "m4-max", memoryGb: 128, model: "mistral-5-nano-95b-a7b", quant: "MLX-4bit" },
              },
            },
          },
          responses: {
            200: { description: "Unified memory fit and decode speed estimate", content: { "application/json": { example: fitSample } } },
            402: { description: "Payment Required (x402 Base USDC)" },
          },
        },
      },
      "/api/mac/breakeven": {
        post: {
          summary: "Calculate Mac hardware payback months & Year-1 savings vs Cloud APIs",
          "x-payment-info": {
            payable: true,
            amountUsd: PRICING.breakevenUsd,
            network: "eip155:8453",
            asset: BASE_USDC_ADDRESS,
            payTo: PAY_TO_ADDRESS,
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    hardwareUsd: { type: "number" },
                    monthlyCloudUsd: { type: "number" },
                    dailyActiveHours: { type: "number" },
                    macWatts: { type: "number" },
                  },
                },
                example: { hardwareUsd: 1999, monthlyCloudUsd: 380, dailyActiveHours: 6 },
              },
            },
          },
          responses: {
            200: { description: "Break-even analysis report", content: { "application/json": { example: beSample } } },
            402: { description: "Payment Required (x402 Base USDC)" },
          },
        },
      },
      "/api/mac/fixtures": {
        get: {
          summary: "Fetch calibrated Apple Silicon swap-thrash & Q2_K collapse fixtures",
          "x-payment-info": {
            payable: true,
            amountUsd: PRICING.fixturesUsd,
            network: "eip155:8453",
            asset: BASE_USDC_ADDRESS,
            payTo: PAY_TO_ADDRESS,
          },
          parameters: [{ name: "scenario", in: "query", required: false, schema: { type: "string", default: "all" } }],
          responses: {
            200: { description: "Calibrated fixture pack" },
            402: { description: "Payment Required (x402 Base USDC)" },
          },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Zero-dependency Apple Silicon unified-memory LLM sizing, Ollama/MLX swap-thrashing auditor, roofline tok/s & cloud break-even oracle.

- Home & Interactive Calculator: ${baseUrl}/
- Remote MCP (Streamable HTTP): ${baseUrl}/mcp
- x402 Catalog: ${baseUrl}/.well-known/x402.json
- OpenAPI 3.1: ${baseUrl}/openapi.json
- Shareable Report: ${baseUrl}/report?scenario=swap_thrashing_64gb_mac
- Paid x402 Endpoints (Base USDC -> ${PAY_TO_ADDRESS}):
  - POST ${baseUrl}/api/mac/audit ($0.01)
  - POST ${baseUrl}/api/mac/fit ($0.01)
  - POST ${baseUrl}/api/mac/breakeven ($0.01)
  - GET ${baseUrl}/api/mac/fixtures ($0.01)
- $19 MIT Apple Silicon Kit: ${baseUrl}/#kit-checkout
- Sovereign AI All-125-Kit Bundle ($59): ${HUB_URL}/
- Guides:
${MACINFER_GUIDES.map((g) => `  - ${baseUrl}/guides/${g.slug} — ${g.title}`).join("\n")}
`;
}
