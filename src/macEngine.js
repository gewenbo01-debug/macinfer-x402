import fs from "node:fs";
import path from "node:path";
import { APPLE_SILICON_CHIPS, LOCAL_MODELS, QUANT_SPECS } from "./config.js";

export const SAMPLE_SWAP_THRASH_CONFIG = `# ~/.zshrc & Ollama Modelfile on 64GB M4 Pro Mac
FROM mistral-5-nano:95b-a7b-q4_K_M
PARAMETER num_ctx 65536
export OLLAMA_KEEP_ALIVE=-1
export OLLAMA_KV_CACHE_TYPE=fp16
`;

export const SAMPLE_Q2_COLLAPSE_CONFIG = `# 32GB M2 Pro trying to squeeze large weights
FROM qwen3.6:35b-a3b-Q2_K
PARAMETER num_ctx 65536
PARAMETER num_gpu 0
export OLLAMA_KV_CACHE_TYPE=fp16
`;

export const SAMPLE_UNOPTIMIZED_OLLAMA_CONFIG = `# 48GB M4 Pro Ollama baseline
FROM qwen3-coder:30b-a3b-q4_K_M
PARAMETER num_ctx 32768
export OLLAMA_HOST=127.0.0.1:11434
`;

export const SAMPLE_HARDENED_MLX_CONFIG = `# 128GB M4 Max Hardened Local Inference Stack
# sysctl iogpu.wired_limit_mb=114688 (leaves ~16 GB for macOS)
BACKEND=mlx-lm
MODEL=mlx-community/Mistral-5-Nano-95B-A7B-4bit
export OLLAMA_FLASH_ATTENTION=1
export OLLAMA_KV_CACHE_TYPE=q8_0
export OLLAMA_KEEP_ALIVE=10m
export MACINFER_FALLBACK_ROUTER=http://127.0.0.1:8790/v1
# PARAMETER num_ctx 32768
`;

function round2(n) {
  return Math.round(n * 100) / 100;
}

export function calculateMacFit({
  chip = "m4-pro",
  memoryGb,
  model = "qwen3.6-35b-a3b",
  quant = "Q4_K_M",
  contextTokens = 32768,
  backend = "mlx",
  kvQuant = "q8_0",
  wiredLimitPct = 75,
} = {}) {
  const chipKey = String(chip || "m4-pro").toLowerCase();
  const chipSpec = APPLE_SILICON_CHIPS[chipKey] || APPLE_SILICON_CHIPS["m4-pro"];
  const modelKey = String(model || "qwen3.6-35b-a3b").toLowerCase();
  const modelSpec = LOCAL_MODELS[modelKey] || LOCAL_MODELS["qwen3.6-35b-a3b"];
  const quantSpec = QUANT_SPECS[quant] || QUANT_SPECS.Q4_K_M;

  const totalRamGb = Math.max(8, Number(memoryGb) || chipSpec.defaultMemoryGb);
  const ctx = Math.max(2048, Number(contextTokens) || 32768);
  const safeWiredPct = Math.min(90, Math.max(50, Number(wiredLimitPct) || 75));
  const osReserveGb = round2(Math.max(6, totalRamGb * (1 - safeWiredPct / 100)));
  const usableGpuGb = round2(Math.max(0, totalRamGb - osReserveGb));

  const weightsGb = round2((modelSpec.totalParamsB * quantSpec.bpw) / 8 * quantSpec.overheadRatio);
  const activeWeightsGb = round2((modelSpec.activeParamsB * quantSpec.bpw) / 8 * quantSpec.overheadRatio);

  const kvFactor = kvQuant === "q4_0" ? 0.32 : kvQuant === "q8_0" ? 0.54 : 1.0;
  const kvCacheGb = round2((ctx / 1000) * modelSpec.kvPer1kFp16Gb * kvFactor);
  const runtimeOverheadGb = backend === "mlx" ? 0.7 : 1.1;
  const totalFootprintGb = round2(weightsGb + kvCacheGb + runtimeOverheadGb);
  const headroomGb = round2(usableGpuGb - totalFootprintGb);

  const backendEfficiency = backend === "mlx" ? 0.78 : backend === "llama.cpp" ? 0.68 : 0.64;
  const activeBandwidthBytesGb = Math.max(0.5, activeWeightsGb + kvCacheGb * 0.15);
  let estimatedDecodeTokSec = round2((chipSpec.bandwidthGBs / activeBandwidthBytesGb) * backendEfficiency);

  let swapRisk = "SAFE";
  let verdict = "PASS";
  if (headroomGb < 0) {
    swapRisk = "SWAP_THRASH";
    verdict = "BLOCK";
    estimatedDecodeTokSec = round2(Math.min(estimatedDecodeTokSec, 3.2));
  } else if (headroomGb < 4 || quantSpec.qualityRisk === "HIGH") {
    swapRisk = headroomGb < 4 ? "TIGHT" : "SAFE";
    verdict = quantSpec.qualityRisk === "HIGH" ? "BLOCK" : "WARN";
  }

  const recommendedSysctlMb = Math.max(8192, Math.round((totalRamGb - Math.max(8, totalRamGb * 0.15)) * 1024));

  return {
    ok: true,
    chip: chipKey,
    chipName: chipSpec.name,
    bandwidthGBs: chipSpec.bandwidthGBs,
    totalRamGb,
    usableGpuGb,
    osReserveGb,
    model: modelKey,
    modelName: modelSpec.name,
    architecture: modelSpec.architecture,
    quant,
    kvQuant,
    backend,
    contextTokens: ctx,
    weightsGb,
    activeWeightsGb,
    kvCacheGb,
    totalFootprintGb,
    headroomGb,
    swapRisk,
    verdict,
    qualityRisk: quantSpec.qualityRisk,
    estimatedDecodeTokSec,
    recommendedSysctlCommand: `sudo sysctl iogpu.wired_limit_mb=${recommendedSysctlMb}`,
  };
}

export function auditMacConfig({
  text = "",
  configText = "",
  chip = "m4-pro",
  memoryGb = 48,
  model = "qwen3.6-35b-a3b",
  quant = "Q4_K_M",
  contextTokens = 32768,
  target = "local-mac-stack",
} = {}) {
  const combined = `${text || ""}\n${configText || ""}`.trim();
  const lines = combined.split(/\r?\n/);
  const activeLines = lines.filter((l) => !/^\s*#/.test(l)).join("\n");
  const findings = [];

  const detectedRam = (() => {
    const m = combined.match(/\b(16|24|32|36|48|64|96|128|192|256|512)\s*GB\b/i);
    return m ? Number(m[1]) : Number(memoryGb) || 48;
  })();

  const detectedCtx = (() => {
    const m = activeLines.match(/num_ctx\s+(\d+)/i) || activeLines.match(/--ctx-size\s+(\d+)/i);
    return m ? Number(m[1]) : Number(contextTokens) || 32768;
  })();

  const detectedModel = (() => {
    if (/95b/i.test(combined)) return "mistral-5-nano-95b-a7b";
    if (/109b/i.test(combined)) return "llama-4-scout-109b-a17b";
    if (/70b/i.test(combined)) return "llama-3.3-70b";
    if (/35b/i.test(combined)) return "qwen3.6-35b-a3b";
    if (/32b/i.test(combined)) return "deepseek-r1-distill-32b";
    if (/30b/i.test(combined)) return "qwen3-coder-30b-a3b";
    if (/27b/i.test(combined)) return "gemma-3-27b";
    if (/20b/i.test(combined)) return "gpt-oss-20b";
    return model;
  })();

  const detectedQuant = (() => {
    if (/Q2_K|IQ2/i.test(activeLines)) return "Q2_K";
    if (/IQ3|Q3_K/i.test(activeLines)) return "IQ3_M";
    if (/mlx.*4bit|4bit/i.test(activeLines)) return "MLX-4bit";
    if (/Q8_0/i.test(activeLines)) return "Q8_0";
    if (/Q6_K/i.test(activeLines)) return "Q6_K";
    return quant;
  })();

  const detectedBackend = /mlx/i.test(activeLines) ? "mlx" : /llama-server|llama\.cpp/i.test(activeLines) ? "llama.cpp" : "ollama";
  const detectedKv = /OLLAMA_KV_CACHE_TYPE\s*=\s*q8_0|--cache-type-k\s+q8_0/i.test(activeLines)
    ? "q8_0"
    : /OLLAMA_KV_CACHE_TYPE\s*=\s*q4_0/i.test(activeLines)
    ? "q4_0"
    : "fp16";

  const hasSysctl = /iogpu\.wired_limit_mb/i.test(combined);
  const fit = calculateMacFit({
    chip,
    memoryGb: detectedRam,
    model: detectedModel,
    quant: detectedQuant,
    contextTokens: detectedCtx,
    backend: detectedBackend,
    kvQuant: detectedKv,
    wiredLimitPct: hasSysctl ? 85 : 70,
  });

  if (fit.qualityRisk === "HIGH" || /Q2_K|IQ2/i.test(activeLines)) {
    findings.push({
      ruleId: "MAC-01",
      severity: "HIGH",
      title: "Sub-3.5 bpw quantization (Q2_K/IQ2) causes silent coding & tool-call collapse",
      evidence: `Detected ${detectedQuant} on ${detectedModel}`,
      remediation: "Switch to Q4_K_M or native MLX 4-bit (~4.5–4.85 bpw) on an MoE model like Qwen3.6-35B-A3B.",
    });
  }

  if (fit.swapRisk === "SWAP_THRASH") {
    findings.push({
      ruleId: "MAC-02",
      severity: "HIGH",
      title: "Unified memory overflow triggers silent macOS SSD swap thrashing",
      evidence: `${fit.totalFootprintGb} GB footprint exceeds ${fit.usableGpuGb} GB wired GPU budget on ${detectedRam} GB Mac`,
      remediation: "Lower model footprint, compress KV cache to q8_0, or raise iogpu.wired_limit_mb with 14–16 GB OS reserve.",
    });
  }

  if (detectedBackend === "ollama" && !/OLLAMA_FLASH_ATTENTION\s*=\s*1/i.test(activeLines)) {
    findings.push({
      ruleId: "MAC-03",
      severity: "MEDIUM",
      title: "Ollama FlashAttention disabled (higher KV memory & slower long-context prefill)",
      evidence: "Missing OLLAMA_FLASH_ATTENTION=1",
      remediation: "Set export OLLAMA_FLASH_ATTENTION=1 in launchd plist / shell environment.",
    });
  }

  if (detectedKv === "fp16" && /OLLAMA|llama-server|num_ctx/i.test(activeLines)) {
    findings.push({
      ruleId: "MAC-04",
      severity: "MEDIUM",
      title: "Uncompressed fp16 KV cache wastes ~2x unified memory across multi-turn sessions",
      evidence: `KV cache uses ${fit.kvCacheGb} GB at ${detectedCtx} context`,
      remediation: "Set OLLAMA_KV_CACHE_TYPE=q8_0 (or --cache-type-k q8_0 --cache-type-v q8_0).",
    });
  }

  if (detectedCtx >= 65536 && detectedRam <= 48) {
    findings.push({
      ruleId: "MAC-05",
      severity: "HIGH",
      title: "Excessive context window (>=65K) on <=48GB Mac risks OOM / swap freeze",
      evidence: `num_ctx ${detectedCtx} on ${detectedRam} GB RAM`,
      remediation: "Cap local num_ctx to 16384–32768 and route >32K prompts to cloud fallback.",
    });
  }

  if (/OLLAMA_KEEP_ALIVE\s*=\s*-1/i.test(activeLines)) {
    findings.push({
      ruleId: "MAC-06",
      severity: "MEDIUM",
      title: "OLLAMA_KEEP_ALIVE=-1 permanently pins weights in unified memory",
      evidence: "OLLAMA_KEEP_ALIVE=-1",
      remediation: "Use OLLAMA_KEEP_ALIVE=10m so idle models unload before auxiliary tools spawn.",
    });
  }

  if (detectedBackend === "ollama" && !/mlx/i.test(combined)) {
    findings.push({
      ruleId: "MAC-07",
      severity: "LOW",
      title: "Running GGUF via Ollama instead of native MLX 4-bit leaves ~15–22% Metal tok/s on the table",
      evidence: `Backend=${detectedBackend}`,
      remediation: "Benchmark mlx_lm.server with 4-bit quantized weights for Apple Silicon-only workloads.",
    });
  }

  if (detectedRam >= 64 && !hasSysctl) {
    findings.push({
      ruleId: "MAC-08",
      severity: "MEDIUM",
      title: "Default macOS wired limit leaves 20–30 GB idle on >=64GB Macs",
      evidence: `No iogpu.wired_limit_mb override found for ${detectedRam} GB Mac`,
      remediation: fit.recommendedSysctlCommand,
    });
  }

  if (/num_gpu\s+0|--n-gpu-layers\s+0/i.test(activeLines)) {
    findings.push({
      ruleId: "MAC-09",
      severity: "HIGH",
      title: "Metal GPU acceleration disabled (forced CPU fallback)",
      evidence: "num_gpu 0 / --n-gpu-layers 0",
      remediation: "Remove CPU-only layer caps so Metal unified memory bandwidth is utilized.",
    });
  }

  if (!/FALLBACK_ROUTER|cloud-fallback|OPENROUTER|ANTHROPIC_API_KEY/i.test(combined)) {
    findings.push({
      ruleId: "MAC-10",
      severity: "LOW",
      title: "No hybrid cloud-fallback circuit-breaker configured for oversized prompts",
      evidence: "Missing local-to-cloud overflow routing",
      remediation: "Route >32K context or schema-critical tasks through cloud-fallback-router.mjs.",
    });
  }

  const penalty = findings.reduce(
    (acc, f) => acc + (f.severity === "HIGH" ? 28 : f.severity === "MEDIUM" ? 12 : 5),
    0
  );
  const efficiencyScore = Math.max(0, 100 - penalty);
  const hasHigh = findings.some((f) => f.severity === "HIGH");
  const hasMed = findings.some((f) => f.severity === "MEDIUM");
  const verdict = hasHigh ? "BLOCK" : hasMed ? "WARN" : "PASS";

  return {
    ok: true,
    target,
    verdict,
    efficiencyScore,
    swapRisk: fit.swapRisk,
    findingsCount: findings.length,
    findings,
    sizingSummary: fit,
  };
}

export function calculateMacBreakeven({
  hardwareUsd = 1999,
  monthlyCloudUsd = 380,
  dailyActiveHours = 6,
  macWatts = 52,
  electricityKwhUsd = 0.18,
  months = 12,
} = {}) {
  const hw = Math.max(0, Number(hardwareUsd) || 1999);
  const cloudMo = Math.max(1, Number(monthlyCloudUsd) || 380);
  const hours = Math.max(0.5, Number(dailyActiveHours) || 6);
  const watts = Math.max(10, Number(macWatts) || 52);
  const kwh = Math.max(0.01, Number(electricityKwhUsd) || 0.18);
  const horizon = Math.max(1, Number(months) || 12);

  const monthlyPowerUsd = round2((watts / 1000) * hours * 30 * kwh);
  const monthlySavingsUsd = round2(cloudMo - monthlyPowerUsd);
  const paybackMonths = monthlySavingsUsd > 0 ? round2(hw / monthlySavingsUsd) : null;
  const horizonCloudSpendUsd = round2(cloudMo * horizon);
  const horizonLocalSpendUsd = round2(hw + monthlyPowerUsd * horizon);
  const netHorizonSavingsUsd = round2(horizonCloudSpendUsd - horizonLocalSpendUsd);

  // Post-Jan-1 Gemini 3.8 Flash ($1.50/$7.50) blended ~ $3.50 per 1M tokens (70% in / 30% out)
  const equivalentMillionsTokensPerMonth = round2(cloudMo / 3.3);

  return {
    ok: true,
    hardwareUsd: hw,
    monthlyCloudUsd: cloudMo,
    monthlyPowerUsd,
    monthlySavingsUsd,
    paybackMonths,
    horizonMonths: horizon,
    horizonCloudSpendUsd,
    horizonLocalSpendUsd,
    netHorizonSavingsUsd,
    equivalentMillionsTokensPerMonth,
    recommendation:
      paybackMonths !== null && paybackMonths <= 8
        ? "LOCAL_RECOMMENDED"
        : cloudMo < 90
        ? "CLOUD_CHEAPER"
        : "HYBRID_LOCAL_PLUS_FALLBACK",
  };
}

export function scanLocalMacWorkspace(homeDir = process.env.HOME || "/tmp") {
  const candidateFiles = [
    path.join(homeDir, ".zshrc"),
    path.join(homeDir, ".bash_profile"),
    path.join(homeDir, ".ollama", "Modelfile"),
    path.join(homeDir, "Modelfile"),
  ];
  const existing = [];
  const pieces = [];
  for (const fp of candidateFiles) {
    if (fs.existsSync(fp)) {
      existing.push(fp);
      try {
        pieces.push(fs.readFileSync(fp, "utf8").slice(0, 16384));
      } catch {
        // ignore unreadable files
      }
    }
  }
  const audit = auditMacConfig({
    text: pieces.join("\n"),
    target: homeDir,
  });
  return { ...audit, scannedFiles: existing };
}

export function getSampleAudit(scenario = "swap_thrashing_64gb_mac") {
  if (scenario === "q2_reasoning_collapse") {
    return auditMacConfig({
      text: SAMPLE_Q2_COLLAPSE_CONFIG,
      chip: "m2-pro",
      memoryGb: 32,
      target: "32gb-m2-pro-q2",
    });
  }
  if (scenario === "unoptimized_ollama_gguf") {
    return auditMacConfig({
      text: SAMPLE_UNOPTIMIZED_OLLAMA_CONFIG,
      chip: "m4-pro",
      memoryGb: 48,
      target: "48gb-m4-pro-ollama",
    });
  }
  if (scenario === "hardened_mlx_128gb_setup") {
    return auditMacConfig({
      text: SAMPLE_HARDENED_MLX_CONFIG,
      chip: "m4-max",
      memoryGb: 128,
      target: "128gb-m4-max-mlx",
    });
  }
  return auditMacConfig({
    text: SAMPLE_SWAP_THRASH_CONFIG,
    chip: "m4-pro",
    memoryGb: 64,
    target: "64gb-m4-pro-swap-thrash",
  });
}

export function generateFixtures() {
  return {
    ok: true,
    generatedAt: new Date().toISOString(),
    scenarios: {
      swap_thrashing_64gb_mac: getSampleAudit("swap_thrashing_64gb_mac"),
      q2_reasoning_collapse: getSampleAudit("q2_reasoning_collapse"),
      unoptimized_ollama_gguf: getSampleAudit("unoptimized_ollama_gguf"),
      hardened_mlx_128gb_setup: getSampleAudit("hardened_mlx_128gb_setup"),
    },
  };
}
