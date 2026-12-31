import {
  APPLE_SILICON_CHIPS,
  CANONICAL_URL,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_BADGE_URL,
  GLAMA_CONNECTOR_URL,
  HUB_URL,
  LOCAL_MODELS,
  MACINFER_GUIDES,
  PAYMENT_PORTAL,
  PAYPAL_URL,
  PAY_TO_ADDRESS,
  QUANT_SPECS,
  SAMPLE_SCENARIOS,
  SERVICE_NAME,
} from "./config.js";
import { SAMPLE_SWAP_THRASH_CONFIG } from "./macEngine.js";
import { getKitManifest } from "./txVerifier.js";

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHtml({ title, description, canonicalUrl, extraHead = "", bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <meta name="theme-color" content="#0d131a" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  ${extraHead}
  <style>
    :root { --bg: #0d131a; --card: #131c26; --bd: #253547; --ink: #f8fafc; --muted: #cbd5e1; --accent: #10b981; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top right, #0a2d27 0%, var(--bg) 56%); color: var(--ink); line-height: 1.6; }
    a { color: #34d399; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 60px 20px 64px; }
    .nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--bd); padding-bottom: 16px; margin-bottom: 26px; }
    .brand { font-weight: 800; font-size: 1.15rem; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem; }
    .card { background: var(--card); border: 1px solid var(--bd); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px; }
    h1 { font-size: 2.0rem; line-height: 1.22; margin: 0 0 12px; }
    h2 { font-size: 1.26rem; margin: 0 0 12px; }
    p, li { color: var(--muted); }
    p { margin: 0 0 12px; }
    table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 0.9rem; }
    th, td { border: 1px solid var(--bd); padding: 10px 12px; text-align: left; }
    th { background: #0f1720; color: #fff; }
    input, select, textarea { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #33475c; background: #090e14; color: #fff; font-size: 0.92rem; }
    textarea { min-height: 130px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.82rem; }
    button, .btn { display: inline-block; cursor: pointer; background: var(--accent); color: #031f16; font-weight: 800; border: none; border-radius: 10px; padding: 11px 18px; font-size: 0.94rem; }
    .btn-ghost { background: transparent; border: 1px solid #33475c; color: #a7f3d0; }
    .pill { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; border: 1px solid #10b981; color: #a7f3d0; margin-right: 6px; margin-bottom: 6px; }
    pre { background: #070b10; border: 1px solid #1e2d3d; border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.82rem; color: #e2e8f0; }
    .foot { border-top: 1px solid var(--bd); padding-top: 20px; margin-top: 32px; font-size: 0.86rem; color: #94a3b8; display: flex; flex-wrap: wrap; gap: 14px; justify-content: space-between; align-items: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a class="brand" href="/"><img src="/icon.svg" alt="" width="24" height="24" /> ${esc(SERVICE_NAME)}</a>
      <div class="nav-links">
        <a href="/#fit-calc">Mac Fit &amp; tok/s</a>
        <a href="/#mac-auditor">Config Audit</a>
        <a href="/#breakeven-calc">Cloud Break-Even</a>
        <a href="/#kit-checkout">$19 Mac Kit</a>
        <a href="/report">Report</a>
        <a href="${HUB_URL}/?tier=starter#bundle-checkout">$9 Starter Pack</a>
        <a href="https://psyverse.fun/pay?sku=sovereign-ai#arsenal">Digital Vending</a>
        <a href="/mcp">MCP</a>
      </div>
    </nav>
    ${bodyHtml}
    <footer class="foot">
      <div>
        Part of <a href="${HUB_URL}">Sovereign AI Hub</a> ·
        <a href="${GITHUB_REPO_URL}">GitHub</a> ·
        <a href="/llms.txt">llms.txt</a> ·
        <a href="/openapi.json">OpenAPI</a> ·
        <a href="/.well-known/x402.json">x402</a>
      </div>
      <div>
        <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">
          <img src="${esc(GLAMA_BADGE_URL)}" alt="MacInfer x402 MCP Connector" height="20" style="vertical-align:middle;" />
        </a>
      </div>
    </footer>
  </div>
</body>
</html>`;
}

export function renderBadgeSvg({ score = 95, verdict = "PASS" } = {}) {
  const color = verdict === "PASS" ? "#10b981" : verdict === "WARN" ? "#f59e0b" : "#ef4444";
  const label = `MacInfer ${verdict} ${score}/100`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="222" height="24" role="img" aria-label="${esc(label)}">
  <rect width="222" height="24" rx="5" fill="#0d131a"/>
  <rect x="116" width="106" height="24" rx="5" fill="${color}"/>
  <text x="58" y="16" fill="#f8fafc" font-family="Verdana,sans-serif" font-size="11" text-anchor="middle">MacInfer</text>
  <text x="169" y="16" fill="#031f16" font-family="Verdana,sans-serif" font-weight="bold" font-size="11" text-anchor="middle">${esc(verdict)} ${score}/100</text>
</svg>`;
}

export function renderHomePage() {
  const kit = getKitManifest();
  const ldJson = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SERVICE_NAME,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "macOS, Any",
    url: `${CANONICAL_URL}/`,
    description:
      "Zero-dependency Apple Silicon unified-memory LLM sizing, Ollama/MLX swap-thrashing auditor, roofline tok/s & cloud break-even oracle.",
    offers: [
      { "@type": "Offer", price: "0.01", priceCurrency: "USD", name: "x402 Apple Silicon Fit & Config Audit API" },
      { "@type": "Offer", price: "19", priceCurrency: "USD", name: "MacInfer Apple Silicon Guard & Fallback Kit (MIT)" },
    ],
  };

  const bodyHtml = `
    <section class="card">
      <span class="pill">M1-M5 Unified Memory</span>
      <span class="pill">Swap-Thrash &amp; Q2_K Guard</span>
      <span class="pill">MLX vs Ollama tok/s</span>
      <span class="pill">$19 MIT Kit · $0.01 x402</span>
      <h1>Stop Buying $3,500 Macs That Thrash NVMe Swap or Losing $380/mo to Cloud API Price Hikes</h1>
      <p><strong>Proof upfront:</strong> Running a 95B-A7B MoE or 32K context on a 64GB Mac without setting <code>iogpu.wired_limit_mb</code> and <code>q8_0</code> KV cache triggers silent SSD swap thrashing under ~43GB, dropping speed from 75 tok/s to 2 tok/s—or forces Q2_K quants that break tool-calling.</p>
      <p>Built over 48 hours benchmarking 15 Apple Silicon M1–M5 chips and 8 MoE/dense coding models, MacInfer calculates exact unified-memory headroom, roofline decode speed, and 12-month payback vs Gemini 3.8 Flash &amp; Claude APIs—free in browser or CLI, $0.01 Base USDC per API call, or $19 once for the 8-file MIT kit.</p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:14px;">
        <a class="btn" href="#fit-calc">Check My Mac Fit &amp; tok/s</a>
        <a class="btn btn-ghost" href="#mac-auditor">Audit Ollama / MLX Config</a>
        <a class="btn btn-ghost" href="#kit-checkout">Get $19 Mac Guard Kit</a>
        <a class="btn btn-ghost" href="${HUB_URL}/?tier=starter#bundle-checkout">All-125-Kit ($59) / $9 Starter</a>
        <a class="btn btn-ghost" href="https://psyverse.fun/pay?sku=sovereign-ai#arsenal">Digital Vending</a>
      </div>
    </section>

    <section id="fit-calc" class="card">
      <h2>1. Apple Silicon Unified-Memory Fit &amp; Roofline tok/s Oracle</h2>
      <p>Select your Mac chip, RAM, model, and quantization, so you verify safe GPU wired-memory headroom before downloading 40GB weights or ordering hardware.</p>
      <div class="grid">
        <div>
          <label for="fit-chip">Apple Silicon Chip</label>
          <select id="fit-chip">
            ${Object.entries(APPLE_SILICON_CHIPS).map(([id, c]) => `<option value="${esc(id)}" ${id === "m4-pro" ? "selected" : ""}>${esc(c.name)} (${c.bandwidthGBs} GB/s)</option>`).join("")}
          </select>
        </div>
        <div>
          <label for="fit-ram">Unified Memory (GB)</label>
          <input id="fit-ram" type="number" value="64" />
        </div>
        <div>
          <label for="fit-model">Model</label>
          <select id="fit-model">
            ${Object.entries(LOCAL_MODELS).map(([id, m]) => `<option value="${esc(id)}">${esc(m.name)}</option>`).join("")}
          </select>
        </div>
        <div>
          <label for="fit-quant">Quantization</label>
          <select id="fit-quant">
            ${Object.entries(QUANT_SPECS).map(([id, q]) => `<option value="${esc(id)}" ${id === "MLX-4bit" ? "selected" : ""}>${esc(q.label)}</option>`).join("")}
          </select>
        </div>
        <div>
          <label for="fit-ctx">Context Tokens</label>
          <input id="fit-ctx" type="number" value="32768" />
        </div>
        <div>
          <label for="fit-kv">KV Cache Precision</label>
          <select id="fit-kv">
            <option value="q8_0" selected>q8_0 (FlashAttention)</option>
            <option value="fp16">fp16 (Default)</option>
            <option value="q4_0">q4_0 (Ultra-Lean)</option>
          </select>
        </div>
      </div>
      <div style="margin-top:12px;"><button id="btn-fit-calc" type="button">Calculate Fit, tok/s &amp; sysctl Guard</button></div>
      <pre id="fit-out" style="margin-top:12px;">Click "Calculate Fit, tok/s &amp; sysctl Guard" to check weights GB, KV cache GB, swap risk, and decode speed.</pre>
    </section>

    <section id="mac-auditor" class="card">
      <h2>2. Live Ollama / MLX / Modelfile Swap &amp; Quantization Auditor (MAC-01..MAC-10)</h2>
      <div class="grid" style="margin-bottom:12px;">
        <div>
          <label for="sample-select">Calibrated Scenario</label>
          <select id="sample-select">
            ${SAMPLE_SCENARIOS.map((s) => `<option value="${esc(s.id)}">${esc(s.label)}</option>`).join("")}
          </select>
        </div>
        <div style="display:flex;align-items:flex-end;">
          <button id="btn-sample-audit" type="button">Run Selected Scenario</button>
        </div>
      </div>
      <label for="config-input">Paste Modelfile, ~/.zshrc exports, or launchd config</label>
      <textarea id="config-input">${esc(SAMPLE_SWAP_THRASH_CONFIG)}</textarea>
      <div style="margin-top:10px;"><button id="btn-audit-config" type="button">Audit Config (MAC-01..MAC-10)</button></div>
      <pre id="audit-out" style="margin-top:12px;">Audit findings will appear here.</pre>
    </section>

    <section id="breakeven-calc" class="card">
      <h2>3. Local Mac vs Cloud LLM API Break-Even Calculator</h2>
      <div class="grid">
        <div><label for="be-hw">Mac Hardware Cost ($)</label><input id="be-hw" type="number" value="1999" /></div>
        <div><label for="be-cloud">Monthly Cloud API Spend ($)</label><input id="be-cloud" type="number" value="380" /></div>
        <div><label for="be-hours">Daily Active Hours</label><input id="be-hours" type="number" value="6" /></div>
      </div>
      <div style="margin-top:12px;"><button id="btn-be-calc" type="button">Calculate Payback &amp; 12-Month Savings</button></div>
      <pre id="be-out" style="margin-top:12px;">Payback months and Year-1 net savings vs Gemini 3.8 Flash / Claude Sonnet will render here.</pre>
    </section>

    <section id="kit-checkout" class="card">
      <h2>4. Own the ${kit.filesCount}-File MIT Apple Silicon Guard &amp; Hybrid Router Kit ($19 Once)</h2>
      <p>Includes <code>${kit.files.map((f) => esc(f.name)).join("</code>, <code>")}</code>. Pay $19 USDC/USDT on Base, Arbitrum, Polygon, Optimism, or Ethereum to <code>${PAY_TO_ADDRESS}</code> (<code>gewenbo.eth</code>), or pay via <a href="${PAYPAL_URL}">PayPal $19</a> / <a href="${PAYMENT_PORTAL}">WeChat &amp; Alipay</a>, then verify your <code>txHash</code> for instant ZIP delivery.</p>
      <div class="grid">
        <div>
          <label for="tx-chain">Chain</label>
          <select id="tx-chain">
            ${Object.values(EVM_PAYMENT_CHAINS).map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}
          </select>
        </div>
        <div>
          <label for="tx-hash">Transaction Hash (0x...)</label>
          <input id="tx-hash" placeholder="0x..." />
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;">
        <button id="btn-verify-tx" type="button">Verify &amp; Download ZIP</button>
        <a class="btn btn-ghost" href="/api/kit/download?sample=1">Download Free 2-File Sample ZIP</a>
      </div>
      <pre id="tx-out" style="margin-top:12px;">Ready for instant RPC verification across Base, Arbitrum, Polygon, Optimism, and Ethereum.</pre>
    </section>

    <section class="card">
      <h2>5. Deep Implementation Guides (Apple Silicon Memory, MLX, Q2_K vs Q4_K_M &amp; Break-Even)</h2>
      <ul>
        ${MACINFER_GUIDES.map((g) => `<li><a href="/guides/${esc(g.slug)}">${esc(g.title)}</a> — ${esc(g.description)}</li>`).join("")}
      </ul>
    </section>

    <script>
      document.getElementById("btn-fit-calc").onclick = async () => {
        const payload = {
          chip: document.getElementById("fit-chip").value,
          memoryGb: Number(document.getElementById("fit-ram").value),
          model: document.getElementById("fit-model").value,
          quant: document.getElementById("fit-quant").value,
          contextTokens: Number(document.getElementById("fit-ctx").value),
          kvQuant: document.getElementById("fit-kv").value,
        };
        const res = await fetch("/api/public/fit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
        document.getElementById("fit-out").textContent = JSON.stringify(await res.json(), null, 2);
      };
      document.getElementById("btn-sample-audit").onclick = async () => {
        const scenario = document.getElementById("sample-select").value;
        const res = await fetch("/api/sample/audit?scenario=" + encodeURIComponent(scenario));
        document.getElementById("audit-out").textContent = JSON.stringify(await res.json(), null, 2);
      };
      document.getElementById("btn-audit-config").onclick = async () => {
        const text = document.getElementById("config-input").value;
        const chip = document.getElementById("fit-chip").value;
        const memoryGb = Number(document.getElementById("fit-ram").value);
        const res = await fetch("/api/public/audit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, chip, memoryGb }) });
        document.getElementById("audit-out").textContent = JSON.stringify(await res.json(), null, 2);
      };
      document.getElementById("btn-be-calc").onclick = async () => {
        const payload = {
          hardwareUsd: Number(document.getElementById("be-hw").value),
          monthlyCloudUsd: Number(document.getElementById("be-cloud").value),
          dailyActiveHours: Number(document.getElementById("be-hours").value),
        };
        const res = await fetch("/api/public/breakeven", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
        document.getElementById("be-out").textContent = JSON.stringify(await res.json(), null, 2);
      };
      document.getElementById("btn-verify-tx").onclick = async () => {
        const chain = document.getElementById("tx-chain").value;
        const txHash = document.getElementById("tx-hash").value.trim();
        const res = await fetch("/api/kit/verify-tx", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ chain, txHash }) });
        const data = await res.json();
        document.getElementById("tx-out").textContent = JSON.stringify(data, null, 2);
        if (data.verified && data.downloadUrl) window.location.href = data.downloadUrl;
      };
    </script>
  `;

  return layoutHtml({
    title: `${SERVICE_NAME} — Apple Silicon Local LLM Fit, Swap-Thrashing Audit & Cloud Break-Even`,
    description:
      "Calculate Apple Silicon M1-M5 unified memory headroom, roofline tok/s, sysctl iogpu.wired_limit_mb, and cloud API break-even via MCP, CLI & Base USDC x402.",
    canonicalUrl: `${CANONICAL_URL}/`,
    extraHead: `<script type="application/ld+json">${safeJsonLd(ldJson)}</script>`,
    bodyHtml,
  });
}

export function renderGuidePage(guide) {
  const canonicalUrl = `${CANONICAL_URL}/guides/${guide.slug}`;
  const isComparison = guide.slug.includes("-vs-") || guide.title.toLowerCase().includes(" vs ");

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    name: guide.title,
    headline: guide.title,
    description: guide.description,
    url: canonicalUrl,
    author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
  };
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const bodyHtml = `
    <article class="card">
      <span class="pill">MacInfer Guide</span>
      ${isComparison ? '<span class="pill">Apple Silicon &amp; Cloud Comparison</span>' : ""}
      <h1>${esc(guide.title)}</h1>
      <p>${esc(guide.summary)}</p>

      <h2>High-Cost Local Inference &amp; Unified Memory Pitfalls</h2>
      <ul>
        ${guide.pitfalls.map((p) => `<li>${esc(p)}</li>`).join("")}
      </ul>

      <h2>Capability &amp; Cost Comparison vs ${esc(guide.competitor)}</h2>
      <table>
        <thead><tr><th>Dimension</th><th>MacInfer x402</th><th>${esc(guide.competitor)}</th></tr></thead>
        <tbody>
          ${guide.rows.map((r) => `<tr><td><strong>${esc(r[0])}</strong></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}
        </tbody>
      </table>

      <h2>Interactive Mac Hardware vs Cloud API Break-Even Estimator</h2>
      <div class="grid">
        <div><label for="g-hw">Mac Hardware Cost ($)</label><input id="g-hw" type="number" value="1999" /></div>
        <div><label for="g-cloud">Monthly Cloud API Spend ($)</label><input id="g-cloud" type="number" value="380" /></div>
        <div><label for="g-months">Horizon (Months)</label><input id="g-months" type="number" value="12" /></div>
      </div>
      <div style="margin-top:10px;"><button id="g-calc" type="button">Estimate Break-Even &amp; Savings</button></div>
      <pre id="g-out" style="margin-top:10px;">Click to compare Mac hardware + power ($6/mo) against recurring cloud API spend.</pre>

      <h2>When to Choose the Alternative</h2>
      <p><strong>Objective trade-off:</strong> ${esc(guide.competitorRule)}</p>

      <h2>Frequently Asked Questions</h2>
      ${guide.faqs.map((f) => `<div style="margin-bottom:12px;"><strong>${esc(f.q)}</strong><p>${esc(f.a)}</p></div>`).join("")}

      <div style="margin-top:16px;display:flex;gap:12px;flex-wrap:wrap;">
        <a class="btn" href="/#fit-calc">Check My Mac Fit</a>
        <a class="btn btn-ghost" href="/#kit-checkout">Download $19 Mac Guard Kit</a>
        <a class="btn btn-ghost" href="${HUB_URL}/?tier=starter">$9 Top-5 Starter Pack</a>
      </div>
    </article>
    <script>
      document.getElementById("g-calc").onclick = () => {
        const hw = Number(document.getElementById("g-hw").value) || 0;
        const cloud = Number(document.getElementById("g-cloud").value) || 0;
        const months = Math.max(1, Number(document.getElementById("g-months").value) || 12);
        const powerMo = 6;
        const net = Math.round(cloud * months - (hw + powerMo * months + 19));
        const payback = cloud > powerMo ? Math.round((hw / (cloud - powerMo)) * 10) / 10 : null;
        document.getElementById("g-out").textContent = "Payback: " + (payback ? payback + " months" : "N/A") + " | " + months + "-month net savings: $" + net.toLocaleString();
      };
    </script>
  `;

  return layoutHtml({
    title: guide.title,
    description: guide.description,
    canonicalUrl,
    extraHead: `<script type="application/ld+json">${safeJsonLd(articleLd)}</script><script type="application/ld+json">${safeJsonLd(faqLd)}</script>`,
    bodyHtml,
  });
}

export function renderReportPage({ report, target }) {
  const score = report?.efficiencyScore ?? 0;
  const verdict = report?.verdict || "WARN";
  const bodyHtml = `
    <section class="card">
      <span class="pill">Shareable Apple Silicon Inference Report</span>
      <h1>MacInfer Config Report: ${esc(verdict)} (${score}/100)</h1>
      <p>Target: <code>${esc(target)}</code></p>
      <p><img src="/badge.svg?score=${encodeURIComponent(score)}&verdict=${encodeURIComponent(verdict)}" alt="MacInfer badge" /></p>
      <pre>${esc(JSON.stringify(report, null, 2))}</pre>
      <div style="margin-top:14px;display:flex;gap:12px;flex-wrap:wrap;">
        <a class="btn" href="/#mac-auditor">Audit Another Mac Config</a>
        <a class="btn btn-ghost" href="/#kit-checkout">Get $19 Mac Guard Kit</a>
      </div>
    </section>
  `;
  return layoutHtml({
    title: `MacInfer Inference Report (${verdict} ${score}/100)`,
    description: `Shareable Apple Silicon unified-memory & Ollama/MLX audit report for ${target}`,
    canonicalUrl: `${CANONICAL_URL}/report`,
    bodyHtml,
  });
}
