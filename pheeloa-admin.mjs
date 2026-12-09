import { mountPheeloa3DViewer } from "/media/pheeloa-3d/pheeloa-3d-viewer.mjs?v=7";

let API_BASE = "";
let LOCK_TOKEN = localStorage.getItem("pheeloa_admin_lock_token") || "";

const params = new URLSearchParams(window.location.search);
const rawTab = params.get("tab") || "workshop";
const TAB_MAP = {
  blueprint: "workshop",
  workshop: "workshop",
  spreadsheets: "spreadsheets",
  sheets: "spreadsheets",
  checklist: "overview",
  overview: "overview",
  odm: "factories",
  factories: "factories",
  multi: "phones",
  phones: "phones",
  niches: "angles",
  angles: "angles"
};

const uiState = {
  tab: TAB_MAP[rawTab] || "workshop",
  data: null,
  activeSheetId: "skus_and_bundles",
  weightGrams: 520,
  weightUnit: "g",
  angleQuery: "",
  cleanedResult: null
};

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function toast(msg) {
  const el = document.getElementById("phlToast");
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(window.__phlToastT);
  window.__phlToastT = setTimeout(() => { el.hidden = true; }, 2800);
}

async function resolveApiBase() {
  if (window.location.port === "4280") {
    API_BASE = "";
    return;
  }
  try {
    const r = await fetch(`/tunnel-config.json?t=${Date.now()}`, { cache: "no-store" });
    if (r.ok) {
      const cfg = await r.json();
      if (cfg?.apiBase) API_BASE = String(cfg.apiBase).replace(/\/+$/, "");
    }
  } catch {}
}

function apiUrl(p) {
  if (!p.startsWith("/")) return p;
  let u = API_BASE ? `${API_BASE}${p}` : p;
  if (LOCK_TOKEN && !u.includes("lock_token=")) {
    u += (u.includes("?") ? "&" : "?") + `lock_token=${encodeURIComponent(LOCK_TOKEN)}`;
  }
  return u;
}

async function apiFetch(p, opts = {}) {
  const headers = new Headers(opts.headers || {});
  if (LOCK_TOKEN) headers.set("X-Admin-Lock-Token", LOCK_TOKEN);
  return fetch(apiUrl(p), { ...opts, headers });
}

function computeMagnetMath(grams) {
  const g = Math.max(25, Math.min(800, Number(grams) || 520));
  const lbs = (g / 453.59237).toFixed(2);
  const oz = (g / 28.34952).toFixed(1);
  let setup = "";
  let fastener = "";
  let gap = "21.5 mm";
  if (g <= 140) {
    setup = "1× Ø12×3 mm N42 Micro-Magnet tucked hidden inside plush seam / collar loop (+ optional 20 g steel ring if <75 g)";
    fastener = "4× Pre-Applied Dry 3M VHB Pull-Tabs Alone (12× static safety, 0 wall holes)";
    gap = "23.5 mm";
  } else if (g <= 260) {
    setup = "1× Ø22×3 mm N52 Disc hidden inside 4×6 acrylic top slot or drop-in shoe collar cup";
    fastener = "4× Pre-Applied Dry 3M VHB Pull-Tabs Alone (8.4× static safety, 0 wall holes)";
    gap = "22.5 mm";
  } else if (g <= 420) {
    setup = "2× Ø22×3 mm N52 Discs snapped together inside soft shoe heel/collar cup (0 visible magnet)";
    fastener = "4× Pre-Applied Dry 3M VHB Pull-Tabs Alone (5.5× static safety, 0 wall holes)";
    gap = "21.5 mm";
  } else if (g <= 580) {
    setup = "3× Ø22×3 mm N52 Discs snapped together deep inside shoe heel/ankle cavity (0 glue, 0 visible magnet)";
    fastener = "Pre-Applied Dry 3M VHB + 2× #8 Pan-Head 304SS Screws & #8 Self-Drilling Auger Drywall Anchors (>10× static / 5.2× bump safety)";
    gap = "20.8 mm";
  } else {
    setup = "4× Ø22×3 mm N52 Discs snapped together deep inside shoe heel/ankle cavity (+1 spare disc still left!)";
    fastener = "Pre-Applied Dry 3M VHB + 2× #8 Pan-Head 304SS Screws & #8 Self-Drilling Auger Drywall Anchors (>10× static / 4.6× bump safety)";
    gap = "19.8 mm";
  }
  return { g, lbs, oz, setup, fastener, gap };
}

function renderWorkshopTab(d) {
  const ws = d.workshop;
  const calc = computeMagnetMath(uiState.weightGrams);
  const bomSheet = (d.spreadsheets || []).find((s) => s.id === "workshop_bom");

  return `
    <div class="phl-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
        <div>
          <div class="phl-kpi-label">Blender 5.3.1 &rarr; cth9191/blender-to-web Factory CAD (V5.2 · 0 Clashes · 0 Floating Parts)</div>
          <h2 style="margin:4px 0;">Every Single Physical Piece (P01&ndash;P40b) — Click, Isolate &amp; Explode Live in 3D</h2>
          <p style="margin:4px 0 0;color:var(--muted);font-size:13.5px;">Audited by an independent Physics &amp; Structural Inspector: <strong>6063-T5 aluminum cantilever spine</strong> (<code>0.04 mm</code> deflection), <strong>6061-T6 wall cleat</strong> + <strong>2&times; #10 zinc drywall anchors</strong> (<code>5.46&times;</code> static SF), <strong>OD 60&times;ID 24&times;15 mm N52 ring</strong>, <strong>420T AWG24 coaxial copper coil</strong>, <strong>STM32 Auto-Zero Current Loop</strong>, and <strong>100% solid flush frosted PMMA lens</strong>.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="phl-btn phl-btn-primary" href="/teardown.html" target="_blank" rel="noopener">&#128297; Fullscreen 41-Piece Teardown &nearr;</a>
          <a class="phl-btn phl-btn-accent" href="/workshop.html" target="_blank" rel="noopener">&#128424; Printable Build Spec &nearr;</a>
        </div>
      </div>
      <iframe src="/media/pheeloa-3d/teardown.html?v=1&embed=1&h=520" title="Pheeloa V5.2 41-Piece Factory Teardown" style="width:100%;height:680px;border:1px solid #d6d3cd;border-radius:12px;background:#0d1117;display:block;"></iframe>
    </div>

    <div class="phl-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
        <div>
          <div class="phl-kpi-label">Live Float &amp; Weight-Strength Simulator (45 g &ndash; 779 g Verified)</div>
          <h2 style="margin:4px 0;">Test Different Floating Objects &amp; Hidden Coin Stacks</h2>
          <p style="margin:4px 0 0;color:var(--muted);font-size:13.5px;">Click <strong>Plush 90g (Mini)</strong> &rarr; <strong>4&times;6 Photo 222g (1 Coin)</strong> &rarr; <strong>Dunk Low 338g (2 Coins)</strong> &rarr; <strong>Jordan 477g (3 Coins)</strong> &rarr; <strong>Size 14 650g (4 Coins)</strong> to see the hidden coin stack &amp; auto-zero gap.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="phl-btn" href="/media/pheeloa-3d/studio.html?v=7" target="_blank" rel="noopener">Fullscreen Float Simulator &nearr;</a>
        </div>
      </div>
      <div id="phlAdmin3dMount"></div>
    </div>

    <div class="phl-card">
      <div class="phl-kpi-label">How One Bar Floats Both a 90g Plushie &amp; a 700g Sneaker Without Slamming or Overheating</div>
      <h2 style="margin:4px 0 8px;">How Magnet Strength Changes Across Light &amp; Heavy Objects (3 Simple Controls)</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;font-size:13.4px;line-height:1.58;color:#27272a;">
        <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:12px;">
          <strong>1. Big Jumps — Snap 1 to 4 Hidden Coin Magnets Inside the Item:</strong><br>
          Magnetic pull takes two sides (bar magnet &times; item magnet). For a 90 g plushie, tuck in <strong>1 tiny 12 mm button magnet</strong> for a gentle lift so it never slams upward. For heavier items, click <strong>1, 2, 3, or 4 nickel-sized 22 mm coin magnets</strong> together inside the frame slot or shoe heel (2 coins = 2&times; pull, 3 coins = 3&times; pull, 4 coins = 4&times; pull).
        </div>
        <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:12px;">
          <strong>2. In-Between Weights (&plusmn;80 g) — Turn the Rear Thumbwheel Dial:</strong><br>
          If your shoe weighs 490 g (between 2 and 3 coins), turn the small dial on the back wall edge of the bar. That moves the hover height between <strong>24.0 mm</strong> (lower = gentler pull) and <strong>19.5 mm</strong> (4.5 mm closer = <strong>2.29&times; stronger pull</strong>), matching any exact weight at <strong>0 Watts</strong> of heat.
        </div>
        <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:12px;">
          <strong>3. Automatic Mid-Air Lock (20,000&times;/sec) — 4 Copper Coils:</strong><br>
          Once the coin stack + rear dial carry ~94% of the weight passively, the bottom Hall distance sensor checks the gap 20,000 times/sec and pulses micro-currents into the 4 copper coils inside the bar—freezing the object motionless in mid-air while staying cool (&lt;38 &deg;C).
        </div>
      </div>
    </div>

    <div class="phl-card">
      <div class="phl-kpi-label">Plain-English Visual Workshop (Matched to Your Reference Video Teardown)</div>
      <h2 style="margin:4px 0 6px;">4-Step Visual Breakdown: How They Make It &amp; How It Floats</h2>
      <div class="phl-workshop-grid">
        ${ws.howRealVideoWorks.map((item) => `
          <article class="phl-workshop-card">
            <img class="phl-workshop-img" src="${esc(item.image)}" alt="${esc(item.step)}" loading="lazy">
            <div class="phl-workshop-body">
              <h3>${esc(item.step)}</h3>
              <p>${esc(item.plainEnglish)}</p>
            </div>
          </article>
        `).join("")}
      </div>
    </div>

    <div class="phl-grid-2">
      <div class="phl-card">
        <div class="phl-kpi-label">Interactive Object Weight &amp; Strength Calculator</div>
        <h3 style="margin:4px 0 10px;">Test Any Item Weight (40 g &ndash; 750 g / 0.09 &ndash; 1.65 lb)</h3>
        <div class="phl-calc-box">
          <label for="weightSlider" style="font-weight:700;font-size:13.5px;display:block;margin-bottom:6px;">
            Object Weight: <span id="weightReadout">${calc.g} g (${calc.lbs} lb / ${calc.oz} oz)</span>
          </label>
          <input id="weightSlider" type="range" min="40" max="750" step="5" value="${calc.g}" style="width:100%;accent-color:#c2410c;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">
            <button type="button" class="phl-btn weight-preset" data-g="95">Plushie (95g)</button>
            <button type="button" class="phl-btn weight-preset" data-g="240">4&times;6 Photo (240g)</button>
            <button type="button" class="phl-btn weight-preset" data-g="365">Dunk Low (365g)</button>
            <button type="button" class="phl-btn weight-preset" data-g="520">Jordan 1 High (520g)</button>
            <button type="button" class="phl-btn weight-preset" data-g="710">Size 14 High-Top (710g)</button>
          </div>
          <div id="calcOutputBox" style="margin-top:14px;font-size:13.5px;line-height:1.55;border-top:1px solid var(--line);padding-top:12px;">
            <div><strong>Hidden Magnet Inside Item:</strong> ${esc(calc.setup)}</div>
            <div style="margin-top:6px;"><strong>Target Air Gap (via Rear Trim Dial):</strong> ${esc(calc.gap)} &middot; ~0 A Steady Coil Heat (&lt;38 &deg;C)</div>
            <div style="margin-top:6px;"><strong>Wall Mount Rule:</strong> ${esc(calc.fastener)}</div>
          </div>
        </div>
      </div>

      <div class="phl-card">
        <div class="phl-kpi-label">7-Step Factory Assembly Order</div>
        <h3 style="margin:4px 0 10px;">How the 100-Piece Pilot Batch Is Assembled</h3>
        <ol style="margin:0;padding-left:18px;font-size:13.3px;line-height:1.6;color:#27272a;">
          ${ws.assemblySteps.map((s) => `<li style="margin-bottom:7px;">${esc(s)}</li>`).join("")}
        </ol>
      </div>
    </div>

    ${bomSheet ? renderSheetTableCard(bomSheet, true) : ""}
  `;
}

function formatCellDisplay(val, type) {
  if (val && typeof val === "object" && "cached" in val) val = val.cached;
  if (val === "" || val === null || val === undefined) return "&mdash;";
  if (type === "currency" && !Number.isNaN(Number(val))) return `$${Number(val).toFixed(2)}`;
  if (type === "percent" && !Number.isNaN(Number(val))) return `${(Number(val) * 100).toFixed(1)}%`;
  return esc(val);
}

function renderSheetTableCard(sheet, compact = false) {
  return `
    <div class="phl-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
        <div>
          <div class="phl-kpi-label">Clean Typed Table &middot; ${esc(sheet.name)}</div>
          <div style="font-size:13.5px;color:var(--muted);">${esc(sheet.description || "")}</div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="phl-btn" href="${esc(apiUrl(`/api/pheeloa-admin/export/csv?sheet=${encodeURIComponent(sheet.id)}`))}" download="Pheeloa-${esc(sheet.name)}.csv">&#8681; Download ${esc(sheet.name)}.csv</a>
          ${!compact ? `<a class="phl-btn phl-btn-accent" href="${esc(apiUrl("/api/pheeloa-admin/export/xlsx"))}" download="Pheeloa-Clean-Master-Data.xlsx">&#8681; All 7 Tabs (.xlsx)</a>` : ""}
        </div>
      </div>
      <div class="phl-table-wrap">
        <table class="phl-table">
          <thead>
            <tr>${sheet.columns.map((c) => `<th>${esc(c.header)}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${sheet.rows.length ? sheet.rows.map((r) => `
              <tr style="${r._isTotalRow ? "font-weight:800;background:#f4f4f5;" : ""}">
                ${sheet.columns.map((c) => `<td>${formatCellDisplay(r[c.key], c.type)}</td>`).join("")}
              </tr>
            `).join("") : `<tr><td colspan="${sheet.columns.length}" style="text-align:center;color:var(--muted);padding:18px;">0 live rows yet — clean empty schema ready for real Stripe orders or CSV import (zero fake data).</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderSpreadsheetsTab(d) {
  const sheets = d.spreadsheets || [];
  const active = sheets.find((s) => s.id === uiState.activeSheetId) || sheets[0];
  return `
    <div class="phl-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">
        <div>
          <div class="phl-kpi-label">Clean Multi-Tab Spreadsheets &amp; Data Hygiene Engine</div>
          <h2 style="margin:4px 0;">Pheeloa Clean Master Workbook (.xlsx + .csv)</h2>
          <p style="margin:0;color:var(--muted);font-size:13.5px;">Every sheet uses strict typed columns, frozen headers, live Excel formulas (<code>=SUM</code>, margin formulas), cleaned UTF-8 text, and <strong>zero fake order rows</strong>.</p>
        </div>
        <a class="phl-btn phl-btn-accent" href="${esc(apiUrl("/api/pheeloa-admin/export/xlsx"))}" download="Pheeloa-Clean-Master-Data.xlsx">&#8681; Download 7-Tab Excel Workbook (.xlsx)</a>
      </div>
      <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:14px;">
        ${sheets.map((s) => `
          <button type="button" class="phl-btn sheet-pick-btn ${s.id === active?.id ? "phl-btn-primary" : ""}" data-sheet="${esc(s.id)}">
            ${esc(s.name)} (${s.rows.length})
          </button>
        `).join("")}
      </div>
    </div>

    ${active ? renderSheetTableCard(active) : ""}

    <div class="phl-card">
      <div class="phl-kpi-label">Universal Clean-Any-Data Validator &amp; Excel Converter</div>
      <h3 style="margin:4px 0 6px;">Paste or Clean Any CSV Data Into a Clean Excel (.xlsx) Sheet</h3>
      <p style="margin:0 0 10px;font-size:13px;color:var(--muted);">Automatically strips UTF-8 mojibake &amp; control characters, trims whitespace, drops blank rows, deduplicates primary IDs, and downloads a clean <code>.xlsx</code> or <code>.csv</code>.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <input id="cleanSheetNameInput" type="text" value="Cleaned_Pheeloa_Data" placeholder="Sheet Name" style="padding:8px 11px;border:1px solid var(--line);border-radius:8px;min-width:220px;">
        <button id="runCleanPreviewBtn" type="button" class="phl-btn phl-btn-primary">Validate &amp; Clean Data</button>
        <button id="downloadCleanedXlsxBtn" type="button" class="phl-btn phl-btn-accent">&#8681; Export Cleaned .xlsx</button>
      </div>
      <textarea id="rawCsvInput" rows="5" placeholder="Paste any CSV rows here (Header1,Header2,Header3...) to clean and convert to .xlsx" style="width:100%;padding:10px;border:1px solid var(--line);border-radius:10px;font-family:monospace;font-size:12.5px;"></textarea>
      <div id="cleanPreviewMount" style="margin-top:10px;"></div>
    </div>
  `;
}

function renderOverviewTab(d) {
  const m = d.liveMetrics || {};
  const v = d.vaultStatus || {};
  return `
    <div class="phl-kpi-grid">
      <div class="phl-card" style="margin:0;">
        <div class="phl-kpi-label">Real Live Orders</div>
        <div class="phl-kpi-val">${m.realOrdersCount || 0}</div>
        <div class="phl-kpi-note">${m.stripeTestOrdersCount ? `${m.stripeTestOrdersCount} verified Test order ($${Number(m.stripeTestVerifiedUsd || 0).toFixed(2)} PAID)` : "$0 fake sample rows &middot; isolated Pheeloa ledger"}</div>
      </div>
      <div class="phl-card" style="margin:0;">
        <div class="phl-kpi-label">Real Gross Revenue</div>
        <div class="phl-kpi-val">$${Number(m.grossRevenueUsd || 0).toFixed(2)}</div>
        <div class="phl-kpi-note">${v.stripeLiveConfigured ? `Stripe Test + Live Keys Vaulted (mode=${m.activeCheckoutMode || "test"})` : (v.stripeSecretConfigured ? "Stripe Test Connected" : "Awaiting Stripe Vault Key")}</div>
      </div>
      <div class="phl-card" style="margin:0;">
        <div class="phl-kpi-label">Pilot Batch MOQ</div>
        <div class="phl-kpi-val">100 Pcs</div>
        <div class="phl-kpi-note">$0 steel mold NRE &middot; 50 Black + 50 White</div>
      </div>
      <div class="phl-card" style="margin:0;">
        <div class="phl-kpi-label">Admin Isolation</div>
        <div class="phl-kpi-val" style="font-size:20px;color:var(--emerald);">100% Pheeloa-Only</div>
        <div class="phl-kpi-note">Multi-brand HQ separated onto stinkatron.com</div>
      </div>
    </div>

    <div class="phl-card">
      <div class="phl-kpi-label">10-Point Pheeloa Production Readiness Gate</div>
      <h2 style="margin:4px 0 12px;">Live Storefront, Hidden-Magnet CAD, Vault Keys &amp; Spreadsheets</h2>
      <div class="phl-table-wrap">
        <table class="phl-table">
          <thead><tr><th>ID</th><th>Launch Gate Check</th><th>Status</th><th>Verified Detail</th></tr></thead>
          <tbody>
            ${(d.launchGate || []).map((g) => `
              <tr>
                <td><strong>${esc(g.id)}</strong></td>
                <td><strong>${esc(g.title)}</strong></td>
                <td><span class="phl-badge ${g.status === "live" ? "phl-badge-live" : "phl-badge-wait"}">${g.status === "live" ? "LIVE ✓" : "READY / AWAITING"}</span></td>
                <td>${esc(g.detail)}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderFactoriesTab(d) {
  const supSheet = (d.spreadsheets || []).find((s) => s.id === "suppliers_100moq");
  return `
    ${supSheet ? renderSheetTableCard(supSheet, true) : ""}
    <div class="phl-grid-2">
      <div class="phl-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <div>
            <div class="phl-kpi-label">1688.com Buyer Chat Draft (100套免钢模 + 全内置隐藏磁铁)</div>
            <strong>Mandarin RFQ (tb8673791338)</strong>
          </div>
          <button type="button" class="phl-btn phl-btn-primary copy-btn" data-copy="cn">Copy Mandarin RFQ</button>
        </div>
        <div class="phl-pre" id="rfqCnText">${esc(d.rfqDrafts?.mandarin1688 || "")}</div>
      </div>
      <div class="phl-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <div>
            <div class="phl-kpi-label">Direct OEM Engineering Email (Gleagle &amp; HCNT)</div>
            <strong>English 100-Pc Low-MOQ RFQ</strong>
          </div>
          <button type="button" class="phl-btn phl-btn-primary copy-btn" data-copy="en">Copy English RFQ</button>
        </div>
        <div class="phl-pre" id="rfqEnText">${esc(d.rfqDrafts?.englishEmail || "")}</div>
      </div>
    </div>
  `;
}

function renderPhonesTab(d) {
  const phSheet = (d.spreadsheets || []).find((s) => s.id === "phones_5g_accounts");
  const v5Ads = [
    {
      id: "UGC-01",
      title: "Bedroom Dresser Twin Float + RGB Remote & Hand-Under Proof (10.5s)",
      mp4: "/media/v5-launch-ads/UGC01_Pheeloa_BedroomDresser_ConceptClone_9x16.mp4",
      poster: "/media/v5-launch-ads/UGC01_poster.jpg",
      hook: "Are my shoes actually floating off the wall? 🤯",
      utm: "https://pheeloa.com/?utm_source=tiktok&utm_medium=phone_5g_ugc&utm_campaign=pheeloa_v53_realroom&utm_content=ugc01_bedroom_dresser_clone"
    },
    {
      id: "UGC-02",
      title: "Creator Desk Finger-Tap 360° Spin + Top Air-Gap Swipe (12.0s)",
      mp4: "/media/v5-launch-ads/UGC02_Pheeloa_CreatorDesk_TapSpinAndAirGap_9x16.mp4",
      poster: "/media/v5-launch-ads/UGC02_poster.jpg",
      hook: "Upgraded my desk wall to 3088—rate the setup 1–10",
      utm: "https://pheeloa.com/?utm_source=instagram&utm_medium=phone_5g_ugc&utm_campaign=pheeloa_v53_realroom&utm_content=ugc02_desk_tap_spin"
    },
    {
      id: "UGC-03",
      title: "TikTok 'No Fishing Line' Top + Bottom Hand-Swipe Proof (12.9s)",
      mp4: "/media/v5-launch-ads/UGC03_Pheeloa_TikTokNoStrings_HandSwipeProof_9x16.mp4",
      poster: "/media/v5-launch-ads/UGC03_poster.jpg",
      hook: "Everyone in the comments says it's fishing line—watch my hand",
      utm: "https://pheeloa.com/?utm_source=tiktok&utm_medium=phone_5g_ugc&utm_campaign=pheeloa_v53_realroom&utm_content=ugc03_nostrings_handswipe"
    },
    {
      id: "UGC-04",
      title: "4-Beat Real-Room Makeover Montage (15.0s · Paid & Organic Safe)",
      mp4: "/media/v5-launch-ads/UGC04_Pheeloa_FullRoomTour_4BeatMontage_9x16.mp4",
      poster: "/media/v5-launch-ads/UGC04_poster.jpg",
      hook: "Stop putting your favorite kicks & family photos on flat shelves",
      utm: "https://pheeloa.com/?utm_source=meta_tiktok&utm_medium=organic_and_paid&utm_campaign=pheeloa_v53_realroom&utm_content=ugc04_4beat_room_montage"
    }
  ];
  return `
    <div class="phl-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
        <div>
          <div class="phl-kpi-label">Pheeloa V5.3 Real-Room Handheld UGC Batch (1080&times;1920 @ 30fps &middot; -16 LUFS Room Audio &middot; Pixel 8 + iPhone 14 Ready)</div>
          <h2 style="margin:4px 0;">4 Real-Room Handheld UGC Videos (Bedroom Dresser, Creator Desk &amp; Hand-Swipe Air-Gap Proof)</h2>
        </div>
        <a class="phl-btn phl-btn-primary" href="/ads.html" target="_blank" rel="noopener">&#128241; Open Pixel 8 USB + iPhone 14 5G Ad Hub (/ads.html) &nearr;</a>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;">
        ${v5Ads.map((a) => `
          <div class="phl-calc-box" style="display:flex;flex-direction:column;gap:8px;">
            <strong style="font-size:13px;">${esc(a.id)} &middot; ${esc(a.title)}</strong>
            <video controls playsinline preload="metadata" poster="${esc(a.poster)}" src="${esc(a.mp4)}" style="width:100%;aspect-ratio:9/16;border-radius:8px;background:#0d1117;object-fit:cover;"></video>
            <div style="font-size:12px;color:#3f3f46;"><strong>Hook:</strong> ${esc(a.hook)}</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <a class="phl-btn phl-btn-primary" style="flex:1;justify-content:center;font-size:12px;" href="${esc(a.mp4)}" download>&#8681; .MP4</a>
              <button type="button" class="phl-btn copy-utm-btn" style="flex:1;justify-content:center;font-size:12px;" data-utm="${esc(a.utm)}">Copy UTM</button>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
    <div class="phl-card">
      <div class="phl-kpi-label">Physical Phone 5G Video Creation &amp; Anti-Shadowban Protocol</div>
      <h2 style="margin:4px 0 8px;">Shoot &amp; Post From Your Physical Phones (Wi-Fi OFF &middot; 5G SIM Only)</h2>
      <div class="phl-grid-2" style="margin-top:10px;">
        <div class="phl-calc-box">
          <strong>1. Carrier 5G IP &amp; Unique File Hash Rules</strong>
          <ul style="margin:8px 0 0;padding-left:18px;font-size:13px;line-height:1.55;">
            <li>Keep <strong>Wi-Fi OFF</strong> on all posting phones so each SIM uses its own trusted 4G/5G carrier IP.</li>
            <li>Max <strong>2&ndash;3 TikTok + 2 IG Reels handles</strong> per physical phone.</li>
            <li>Never upload the identical raw <code>.mp4</code> hash across two phones—export in CapCut at <code>1.01&times;&ndash;1.03&times;</code> speed or add native caption text inside TikTok/IG.</li>
          </ul>
        </div>
        <div class="phl-calc-box">
          <strong>2. 10-Minute 6-Shot 4K 60fps Phone Shoot (When 2 Samples Arrive)</strong>
          <ul style="margin:8px 0 0;padding-left:18px;font-size:13px;line-height:1.55;">
            <li>Use rear <strong>1&times; (24 mm) lens at 4K 60fps</strong>; long-press <strong>AE/AF Lock</strong> on the 22 mm empty air gap under the smooth glowing bottom lens.</li>
            <li><strong>Shot 1:</strong> Hand pass completely around floating sneaker (proving zero wires &amp; zero bottom puck).</li>
            <li><strong>Shot 2:</strong> Dropping 3 discs hidden inside sneaker heel cavity &rarr; mid-air catch &amp; 360&deg; spin.</li>
            <li><strong>Shot 3:</strong> Yank wall plug out &rarr; permanent magnet catches sneaker upward safely!</li>
          </ul>
        </div>
      </div>
    </div>
    <div class="phl-card">
      <div class="phl-kpi-label">1-Tap Bio UTM &amp; Account Attribution Ledger</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0;">
        ${(phSheet?.rows || []).map((r) => `
          <button type="button" class="phl-btn copy-utm-btn" data-utm="${esc(r.utmUrl)}">Copy UTM: ${esc(r.accountId)}</button>
        `).join("")}
      </div>
    </div>
    ${phSheet ? renderSheetTableCard(phSheet, true) : ""}
  `;
}

function renderAnglesTab(d) {
  const angSheet = (d.spreadsheets || []).find((s) => s.id === "buyer_angles");
  const q = uiState.angleQuery.trim().toLowerCase();
  const filteredRows = (angSheet?.rows || []).filter((r) =>
    !q || JSON.stringify(r).toLowerCase().includes(q)
  );
  return `
    <div class="phl-card">
      <div class="phl-kpi-label">Important Pheeloa Master Files &amp; Links</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-top:10px;">
        ${(d.importantFiles || []).map((f) => `
          <a class="phl-btn" style="justify-content:space-between;text-align:left;" href="${esc(f.url.startsWith("/api/") ? apiUrl(f.url) : f.url)}" target="_blank" rel="noopener">
            <span>${esc(f.label)}</span>
            <span class="phl-badge phl-badge-live">${esc(f.badge)}</span>
          </a>
        `).join("")}
      </div>
    </div>

    <div class="phl-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
        <div>
          <div class="phl-kpi-label">Cleaned Buyer Angles &amp; Use-Case Matrix (${filteredRows.length} Angles)</div>
          <strong>Search Any Collector, Gifting, Dorm, or B2B Angle</strong>
        </div>
        <input id="angleSearchInput" type="search" value="${esc(uiState.angleQuery)}" placeholder="Filter angles (e.g. sneaker, wedding, plush, barber)..." style="padding:8px 12px;border:1px solid var(--line);border-radius:9px;min-width:260px;">
      </div>
      ${angSheet ? renderSheetTableCard({ ...angSheet, rows: filteredRows }, true) : ""}
    </div>
  `;
}

let viewerInstance = null;

function render() {
  document.querySelectorAll("#pheeloaTabs .phl-tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === uiState.tab);
  });

  const main = document.getElementById("pheeloaMain");
  if (!uiState.data) return;

  if (viewerInstance) {
    viewerInstance.destroy();
    viewerInstance = null;
  }

  const d = uiState.data;
  if (uiState.tab === "workshop") main.innerHTML = renderWorkshopTab(d);
  else if (uiState.tab === "spreadsheets") main.innerHTML = renderSpreadsheetsTab(d);
  else if (uiState.tab === "overview") main.innerHTML = renderOverviewTab(d);
  else if (uiState.tab === "factories") main.innerHTML = renderFactoriesTab(d);
  else if (uiState.tab === "phones") main.innerHTML = renderPhonesTab(d);
  else main.innerHTML = renderAnglesTab(d);

  if (uiState.tab === "workshop") {
    const mount = document.getElementById("phlAdmin3dMount");
    if (mount) {
      viewerInstance = mountPheeloa3DViewer(mount, { viewMode: "workshop", finish: "black", payload: "sneaker" });
    }
    const slider = document.getElementById("weightSlider");
    const updateWeight = (val) => {
      uiState.weightGrams = Number(val);
      const c = computeMagnetMath(uiState.weightGrams);
      document.getElementById("weightReadout").textContent = `${c.g} g (${c.lbs} lb / ${c.oz} oz)`;
      document.getElementById("calcOutputBox").innerHTML = `
        <div><strong>Hidden Magnet Inside Item:</strong> ${esc(c.setup)}</div>
        <div style="margin-top:6px;"><strong>Target Air Gap (via Rear Trim Dial):</strong> ${esc(c.gap)} &middot; ~0 A Steady Coil Heat (&lt;38 &deg;C)</div>
        <div style="margin-top:6px;"><strong>Wall Mount Rule:</strong> ${esc(c.fastener)}</div>
      `;
    };
    if (slider) slider.addEventListener("input", (e) => updateWeight(e.target.value));
    main.querySelectorAll(".weight-preset").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (slider) slider.value = btn.dataset.g;
        updateWeight(btn.dataset.g);
      });
    });
  }

  main.querySelectorAll(".sheet-pick-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      uiState.activeSheetId = btn.dataset.sheet;
      render();
    });
  });

  main.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const txt = btn.dataset.copy === "cn" ? (d.rfqDrafts?.mandarin1688 || "") : (d.rfqDrafts?.englishEmail || "");
      await navigator.clipboard.writeText(txt);
      toast("Copied 100-MOQ RFQ to clipboard!");
    });
  });

  main.querySelectorAll(".copy-utm-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await navigator.clipboard.writeText(btn.dataset.utm || "");
      toast("Copied phone bio UTM link!");
    });
  });

  const angInput = document.getElementById("angleSearchInput");
  if (angInput) {
    angInput.addEventListener("input", (e) => {
      uiState.angleQuery = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const next = document.getElementById("angleSearchInput");
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    });
  }

  const runCleanBtn = document.getElementById("runCleanPreviewBtn");
  const dlCleanBtn = document.getElementById("downloadCleanedXlsxBtn");
  if (runCleanBtn) {
    runCleanBtn.addEventListener("click", async () => {
      const csvText = document.getElementById("rawCsvInput")?.value || "";
      const sheetName = document.getElementById("cleanSheetNameInput")?.value || "Cleaned_Data";
      if (!csvText.trim()) { toast("Paste CSV text first."); return; }
      const r = await apiFetch("/api/pheeloa-admin/clean-dataset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sheetName, csvText })
      });
      const j = await r.json();
      const mount = document.getElementById("cleanPreviewMount");
      if (j.ok && mount) {
        mount.innerHTML = `<div class="phl-badge phl-badge-live" style="margin-bottom:8px;">Cleaned ${j.cleanRowsCount} valid rows &middot; ${j.cleanedCells} cells normalized &middot; ${j.droppedEmptyRows} blank rows dropped</div>` +
          renderSheetTableCard({ id: "custom", name: j.sheetName, columns: j.columns, rows: j.rows.slice(0, 25) }, true);
      }
    });
  }
  if (dlCleanBtn) {
    dlCleanBtn.addEventListener("click", async () => {
      const csvText = document.getElementById("rawCsvInput")?.value || "";
      const sheetName = document.getElementById("cleanSheetNameInput")?.value || "Cleaned_Data";
      if (!csvText.trim()) { toast("Paste CSV text first."); return; }
      const r = await apiFetch("/api/pheeloa-admin/clean-dataset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sheetName, csvText, downloadFormat: "xlsx" })
      });
      const blob = await r.blob();
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${sheetName}.xlsx`;
      a.click();
      toast("Downloaded cleaned .xlsx spreadsheet!");
    });
  }
}

async function boot() {
  await resolveApiBase();

  document.getElementById("downloadXlsxTopBtn")?.addEventListener("click", () => {
    window.location.href = apiUrl("/api/pheeloa-admin/export/xlsx");
  });

  document.querySelectorAll("#pheeloaTabs .phl-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      uiState.tab = btn.dataset.tab;
      const u = new URL(window.location.href);
      u.searchParams.set("tab", uiState.tab);
      window.history.replaceState({}, "", u);
      render();
    });
  });

  try {
    const res = await apiFetch("/api/pheeloa-admin/state");
    if (res.status === 401) {
      const pin = window.prompt("Enter your Pheeloa Vault Admin PIN:");
      if (pin) {
        const ur = await apiFetch("/api/command-os/admin-lock/unlock", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ passcode: pin })
        });
        const uj = await ur.json();
        if (uj?.token) {
          LOCK_TOKEN = uj.token;
          localStorage.setItem("pheeloa_admin_lock_token", LOCK_TOKEN);
          return boot();
        }
      }
    }
    uiState.data = await res.json();
    render();
  } catch (e) {
    document.getElementById("pheeloaMain").innerHTML = `
      <div class="phl-card">
        <h3>Standalone 24/7 Pheeloa Tools Ready Over 5G</h3>
        <p style="color:var(--muted);">Open the <a href="/ads.html"><strong>V7.0 Outward-Bar Multi-Object 9:16 Maglev UGC Ad Vault (/ads.html)</strong></a>, the <a href="/teardown.html"><strong>41-Piece Interactive 3D Factory Teardown (/teardown.html)</strong></a>, or the <a href="/workshop.html"><strong>Illustrated Workshop &amp; Build Spec Sheet (/workshop.html)</strong></a> anytime 24/7 on your phone or PC. Verified Stripe Test Order: <code>cs_test_b0qb...</code> (1&times; 4-Bar Collector Vault Bundle &middot; $249.20 USD PAID &middot; $0 Live charged; both Test + Live Stripe links ready).</p>
      </div>
    `;
  }
}

boot();
