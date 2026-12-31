import { CANONICAL_URL, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import {
  auditMacConfig,
  calculateMacBreakeven,
  calculateMacFit,
} from "./macEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "audit_mac_inference_config",
    description:
      "Audit Ollama Modelfile, shell env vars, or MLX/llama.cpp configs against 10 Apple Silicon rules (MAC-01..MAC-10) for SSD swap thrashing, Q2_K collapse, and missing q8_0 KV compression.",
    annotations: {
      title: "Apple Silicon Local Inference Config Auditor",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        text: { type: "string", maxLength: 262144, description: "Modelfile, shell exports, or launchd plist text" },
        chip: { type: "string", description: "Apple Silicon chip slug (e.g. m4-pro, m4-max, m3-ultra)" },
        memoryGb: { type: "number", minimum: 8, maximum: 512, description: "Unified memory size in GB" },
        model: { type: "string", description: "Model key (e.g. qwen3.6-35b-a3b, mistral-5-nano-95b-a7b)" },
        quant: { type: "string", description: "Quantization format (e.g. Q4_K_M, MLX-4bit, Q2_K)" },
      },
    },
  },
  {
    name: "calculate_apple_silicon_fit",
    description:
      "Compute exact unified-memory weights, KV-cache GB, macOS wired limit headroom, swap risk, and roofline decode tok/s across M1-M5 Macs.",
    annotations: {
      title: "Apple Silicon Unified Memory & tok/s Calculator",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        chip: { type: "string", description: "Apple Silicon chip slug (m1-pro .. m5-max)" },
        memoryGb: { type: "number", minimum: 8, maximum: 512, description: "Unified memory in GB" },
        model: { type: "string", description: "Local model key" },
        quant: { type: "string", description: "Quantization (Q2_K, IQ3_M, Q4_K_M, MLX-4bit, Q6_K, Q8_0, FP16)" },
        contextTokens: { type: "number", minimum: 2048, maximum: 262144, description: "Target context length" },
        backend: { type: "string", description: "Inference runtime (mlx, ollama, llama.cpp)" },
        kvQuant: { type: "string", description: "KV cache precision (fp16, q8_0, q4_0)" },
      },
    },
  },
  {
    name: "calculate_local_vs_cloud_breakeven",
    description:
      "Calculate payback months and Year-1 net savings for buying an Apple Silicon Mac vs recurring Cloud LLM API spend.",
    annotations: {
      title: "Local Mac vs Cloud LLM Break-Even Calculator",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        hardwareUsd: { type: "number", minimum: 0, description: "Mac hardware purchase cost in USD" },
        monthlyCloudUsd: { type: "number", minimum: 1, description: "Current monthly cloud API spend in USD" },
        dailyActiveHours: { type: "number", minimum: 0.5, maximum: 24, description: "Hours/day under inference load" },
        macWatts: { type: "number", minimum: 10, maximum: 400, description: "Average power draw in watts" },
        months: { type: "number", minimum: 1, maximum: 60, description: "Analysis horizon in months" },
      },
    },
  },
  {
    name: "get_macinfer_health",
    description: "Return MacInfer x402 service metadata, Base USDC settlement address, and supported chips/models.",
    annotations: {
      title: "MacInfer Service Health",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id, result };
}

function jsonRpcError(id, code, message, data) {
  return { jsonrpc: "2.0", id, error: data ? { code, message, data } : { code, message } };
}

export async function handleMcpRequest(rpc, req = null, deps = {}) {
  if (!rpc || typeof rpc !== "object") {
    return jsonRpcError(null, -32600, "Invalid JSON-RPC payload");
  }
  const { id = null, method, params = {} } = rpc;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }

  if (method === "initialize") {
    const requestedVersion = params?.protocolVersion || "2026-07-28";
    return jsonRpcResult(id, {
      protocolVersion: requestedVersion,
      capabilities: { tools: { listChanged: false } },
      serverInfo: {
        name: SERVICE_ID,
        title: SERVICE_NAME,
        version: SERVICE_VERSION,
      },
      instructions:
        "Use calculate_apple_silicon_fit and audit_mac_inference_config to prevent unified-memory SSD swap thrashing and Q2_K collapse on M1-M5 Macs.",
    });
  }

  if (method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: TOOL_LIST });
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};

    if (toolName === "get_macinfer_health") {
      return jsonRpcResult(id, {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                ok: true,
                service: SERVICE_NAME,
                version: SERVICE_VERSION,
                canonicalUrl: CANONICAL_URL,
                rules: ["MAC-01..MAC-10"],
                paidX402PricingUsd: PRICING.auditUsd,
              },
              null,
              2
            ),
          },
        ],
      });
    }

    const requiresPayment = process.env.MCP_REQUIRE_X402 === "1" && req !== null;
    if (requiresPayment) {
      const resourceUrl = `${CANONICAL_URL}/mcp`;
      const payHeader = extractPaymentHeader(req);
      if (!payHeader) {
        return jsonRpcError(
          id,
          -32002,
          "Payment Required",
          buildPaymentRequiredBody({
            amountAtomic: PRICING.auditAtomic,
            resourceUrl,
            description: `${SERVICE_NAME} MCP tool call ($0.01 Base USDC)`,
          })
        );
      }
      const settle = await verifyAndSettleX402({
        req,
        amountAtomic: PRICING.auditAtomic,
        resourceUrl,
        description: `${SERVICE_NAME} MCP tool call`,
        fetchFn: deps.fetchFn,
      });
      if (!settle.paid) {
        return jsonRpcError(id, -32002, settle.reason || "Payment settlement failed");
      }
    }

    if (toolName === "audit_mac_inference_config") {
      const out = auditMacConfig(args);
      return jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] });
    }
    if (toolName === "calculate_apple_silicon_fit") {
      const out = calculateMacFit(args);
      return jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] });
    }
    if (toolName === "calculate_local_vs_cloud_breakeven") {
      const out = calculateMacBreakeven(args);
      return jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify(out, null, 2) }] });
    }

    return jsonRpcError(id, -32601, `Unknown tool: ${toolName}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
