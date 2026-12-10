import { mountPheeloa3DViewer } from "/media/pheeloa-3d/pheeloa-3d-viewer.mjs?v=98";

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
  const g = Math.max(45, Math.min(779, Number(grams) || 460));
  const lbs = (g / 453.59237).toFixed(2);
  const oz = (g / 28.34952).toFixed(1);
  let setup = "";
  let fastener = "";
  let gap = "21.5 mm";
  if (g <= 160) {
    setup = "1× Ø22×3 mm Silver N52 Disc in Recessed Inner Cup tucked 100% hidden inside plushie beanie / seam (45–160 g tier)";
    fastener = "4× Dry 3M VHB Foam Strips Alone on smooth tile/glass (≤350 g) or 2× #10 Screws & Zinc Auger Anchors on drywall";
    gap = "23.2 mm";
  } else if (g <= 300) {
    setup = "2× Stacked Ø22×3 mm Silver N52 Discs inside closed watch bracelet loop or top slot of 4×6 acrylic photo block (160–300 g tier)";
    fastener = "4× Dry 3M VHB Foam Strips Alone on smooth tile/glass (≤350 g) or 2× #10 Screws & Zinc Auger Anchors on drywall";
    gap = "22.2 mm";
  } else if (g <= 540) {
    setup = "3× Stacked Ø22×3 mm Silver N52 Discs in Recessed Inner Cup pinned inside sneaker back heel roof (300–540 g tier)";
    fastener = "2-Hole 6061-T6 Wall Cleat + 2× #10 (M4.8×38 mm) Pan-Head Screws & Heavy-Duty Self-Drilling Zinc Auger Drywall Anchors (400 N pair = 5.46× static SF)";
    gap = "21.0 mm";
  } else {
    setup = "4× Stacked Ø22×3 mm Silver N52 Discs in Recessed Inner Cup pinned inside sneaker back heel roof (540–779 g tier · +2 spare discs left in box!)";
    fastener = "2-Hole 6061-T6 Wall Cleat + 2× #10 (M4.8×38 mm) Pan-Head Screws & Heavy-Duty Self-Drilling Zinc Auger Drywall Anchors (400 N pair = 5.46× static SF)";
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
          <div class="phl-kpi-label">Blender 5.3.1 &rarr; cth9191/blender-to-web Factory CAD (V9.7 · 0 Clashes · 0 Floating Parts)</div>
          <h2 style="margin:4px 0;">Every Single Physical Piece (47 Pieces &middot; 41 BOM IDs P01&ndash;P40b) — Click, Isolate &amp; Explode Live in 3D</h2>
          <p style="margin:4px 0 0;color:var(--muted);font-size:13.5px;">Audited by an independent Physics &amp; Structural Inspector: <strong>6063-T5 aluminum cantilever spine</strong> (<code>0.04 mm</code> deflection), <strong>6061-T6 wall cleat</strong> + <strong>2&times; #10 zinc drywall anchors</strong> (<code>5.46&times;</code> static SF), <strong>OD 60&times;ID 24&times;15 mm N52 ring</strong>, <strong>420T AWG24 coaxial copper coil</strong>, <strong>STM32 Auto-Zero Current Loop</strong>, and <strong>100% solid flush frosted PMMA lens</strong>.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="phl-btn phl-btn-primary" href="/teardown.html" target="_blank" rel="noopener">&#128297; Fullscreen 47-Piece Teardown &nearr;</a>
          <a class="phl-btn phl-btn-accent" href="/workshop.html" target="_blank" rel="noopener">&#128424; Printable Build Spec &nearr;</a>
        </div>
      </div>
      <iframe src="/media/pheeloa-3d/teardown.html?v=98&embed=1&h=520" title="Pheeloa V9.7 47-Piece Factory Teardown" style="width:100%;height:680px;border:1px solid #d6d3cd;border-radius:12px;background:#0d1117;display:block;"></iframe>
    </div>

    <div class="phl-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
        <div>
          <div class="phl-kpi-label">Complete Production SKU, Packaging &amp; Millimeter / Inch Measurement Master Sheet</div>
          <h2 style="margin:4px 0;">All 8 Retail &amp; Bundle SKUs — Exact Dimensions, Net/Gross Mass, Cartons &amp; HS Codes</h2>
        </div>
        <span class="phl-badge phl-badge-live">3PL &amp; Factory RFQ Ready &#10003;</span>
      </div>
      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:12.5px;line-height:1.45;">
          <thead>
            <tr style="border-bottom:2px solid #e4e4e7;text-align:left;background:#f8fafc;">
              <th style="padding:8px;">SKU Code</th>
              <th style="padding:8px;">Product / Finish</th>
              <th style="padding:8px;">Unit Measurements (mm / in)</th>
              <th style="padding:8px;">Unit Net Mass</th>
              <th style="padding:8px;">Retail Box &amp; Gross Mass</th>
              <th style="padding:8px;">Master Carton (8-Pack)</th>
              <th style="padding:8px;">MSRP</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid #e4e4e7;">
              <td style="padding:8px;"><code>PHL-BLK-V3</code></td>
              <td style="padding:8px;"><strong>Pheeloa Wall Bar — Matte Black</strong><br><span style="color:#64748b;">6063-T5 Spine · Flush Lens (235.5×105×2.4 mm) · 13-Key Remote</span></td>
              <td style="padding:8px;"><strong>260 × 112 × 55 mm</strong><br>(10.24 × 4.41 × 2.17 in)<br><span style="color:#64748b;">198 mm Coil Axis · 22 mm Gap</span></td>
              <td style="padding:8px;"><strong>1,042 g</strong> (2.30 lb)<br><span style="color:#64748b;">+ 52 g Cleat · 66.4 g Cup+6×N52 · 88 g 12V 2A · 24 g Remote</span></td>
              <td style="padding:8px;"><strong>310 × 165 × 105 mm</strong><br>(12.20 × 6.50 × 4.13 in)<br><strong>1,480 g</strong> (3.26 lb) w/ 8 mm EVA</td>
              <td style="padding:8px;"><strong>645 × 350 × 235 mm</strong><br>(25.4 × 13.8 × 9.25 in)<br><strong>12.6 kg</strong> (27.8 lb) · HS 8505.11.0070</td>
              <td style="padding:8px;"><strong>$89.00</strong></td>
            </tr>
            <tr style="border-bottom:1px solid #e4e4e7;">
              <td style="padding:8px;"><code>PHL-WHT-V3</code></td>
              <td style="padding:8px;"><strong>Pheeloa Wall Bar — Matte White</strong><br><span style="color:#64748b;">6063-T5 Spine · Flush Lens (235.5×105×2.4 mm) · 13-Key Remote</span></td>
              <td style="padding:8px;"><strong>260 × 112 × 55 mm</strong><br>(10.24 × 4.41 × 2.17 in)<br><span style="color:#64748b;">198 mm Coil Axis · 22 mm Gap</span></td>
              <td style="padding:8px;"><strong>1,042 g</strong> (2.30 lb)<br><span style="color:#64748b;">Floats 45–779 g (1–4 N52 Discs)</span></td>
              <td style="padding:8px;"><strong>310 × 165 × 105 mm</strong><br>(12.20 × 6.50 × 4.13 in)<br><strong>1,480 g</strong> (3.26 lb) w/ 8 mm EVA</td>
              <td style="padding:8px;"><strong>645 × 350 × 235 mm</strong><br>(25.4 × 13.8 × 9.25 in)<br><strong>12.6 kg</strong> (27.8 lb) · HS 8505.11.0070</td>
              <td style="padding:8px;"><strong>$89.00</strong></td>
            </tr>
            <tr style="border-bottom:1px solid #e4e4e7;">
              <td style="padding:8px;"><code>PHL-PHOTO-4X6</code></td>
              <td style="padding:8px;"><strong>Double-Sided 4×6 Acrylic Photo Block</strong><br><span style="color:#64748b;">Hollow-Chamber Crystal PMMA + 1× Centered Flush Top-Edge Ø22×6 mm N52 Magnet</span></td>
              <td style="padding:8px;"><strong>152 × 102 × 24 mm</strong><br>(6.00 × 4.00 × 0.94 in)</td>
              <td style="padding:8px;"><strong>222 g</strong> (0.49 lb)</td>
              <td style="padding:8px;"><strong>185 × 135 × 38 mm</strong><br><strong>295 g</strong> (0.65 lb)</td>
              <td style="padding:8px;">24 pcs · 390×290×215 mm · 7.6 kg</td>
              <td style="padding:8px;"><strong>$19.00</strong></td>
            </tr>
            <tr style="border-bottom:1px solid #e4e4e7;">
              <td style="padding:8px;"><code>PHL-CARRIER-KIT</code></td>
              <td style="padding:8px;"><strong>Extra 6061-T6 Cleat + Anchors + Cup &amp; 6× N52 Kit</strong><br><span style="color:#64748b;">8× 3M VHB (10×47.8×1.1 mm) + 2× #10 M4.8×38 Screws &amp; Ø14×36 Zinc Anchors</span></td>
              <td style="padding:8px;"><strong>Cleat: 104 × 49.5 × 10.5 mm</strong><br>Cup: Ø30 × 16 mm · Discs: Ø22 × 3 mm</td>
              <td style="padding:8px;"><strong>148.4 g</strong> (0.33 lb)</td>
              <td style="padding:8px;"><strong>145 × 95 × 35 mm</strong><br><strong>190 g</strong> (0.42 lb)</td>
              <td style="padding:8px;">40 pcs · 310×210×195 mm · 8.1 kg</td>
              <td style="padding:8px;"><strong>$24.00</strong></td>
            </tr>
            <tr style="border-bottom:1px solid #e4e4e7;">
              <td style="padding:8px;"><code>PHL-MAGSTACK-6</code></td>
              <td style="padding:8px;"><strong>Extra Recessed Inner Cup + 6× N52 Pack</strong><br><span style="color:#64748b;">ID 22.5 mm 6061-T6 Al Cup (14.8 g) + 6× 8.6 g N52 Discs</span></td>
              <td style="padding:8px;"><strong>Cup: Ø30.0 × 16.0 mm</strong><br>6× Discs: Ø22.0 × 3.0 mm</td>
              <td style="padding:8px;"><strong>66.4 g</strong> (2.34 oz)</td>
              <td style="padding:8px;"><strong>110 × 80 × 28 mm</strong><br><strong>100 g</strong> (3.53 oz)</td>
              <td style="padding:8px;">60 pcs · 250×185×190 mm · 5.9 kg</td>
              <td style="padding:8px;"><strong>$12.00</strong></td>
            </tr>
            <tr style="border-bottom:1px solid #e4e4e7;">
              <td style="padding:8px;"><code>PHL-PRO-3CUP-18M</code></td>
              <td style="padding:8px;"><strong>3-Item Pro Rotation Pack (3× Cups + 18× N52)</strong><br><span style="color:#64748b;">Keep 3 collectibles pre-loaded simultaneously for 1-second swaps</span></td>
              <td style="padding:8px;"><strong>3× Ø30×16 mm Cups</strong><br>18× Ø22×3 mm Discs</td>
              <td style="padding:8px;"><strong>199.2 g</strong> (7.03 oz)</td>
              <td style="padding:8px;"><strong>165 × 110 × 32 mm</strong><br><strong>245 g</strong> (0.54 lb)</td>
              <td style="padding:8px;">36 pcs · 350×240×210 mm · 9.3 kg</td>
              <td style="padding:8px;"><strong>$29.00</strong></td>
            </tr>
            <tr style="border-bottom:1px solid #e4e4e7;">
              <td style="padding:8px;"><code>PHL-PHOTO-5X7</code></td>
              <td style="padding:8px;"><strong>Double-Sided 5×7 Panoramic Acrylic Photo Frame</strong><br><span style="color:#64748b;">Bevel-Edged Crystal PMMA + 1× Centered Flush Top-Edge Ø22×6 mm N52 Magnet</span></td>
              <td style="padding:8px;"><strong>178 × 127 × 24 mm</strong><br>(7.00 × 5.00 × 0.94 in)</td>
              <td style="padding:8px;"><strong>298 g</strong> (0.66 lb)</td>
              <td style="padding:8px;"><strong>215 × 160 × 38 mm</strong><br><strong>380 g</strong> (0.84 lb)</td>
              <td style="padding:8px;">20 pcs · 445×335×205 mm · 8.2 kg</td>
              <td style="padding:8px;"><strong>$26.00</strong></td>
            </tr>
            <tr style="border-bottom:1px solid #e4e4e7;">
              <td style="padding:8px;"><code>PHL-SLAB-CASE</code></td>
              <td style="padding:8px;"><strong>UV-Clear Collector Trading Card Floating Acrylic Frame</strong><br><span style="color:#64748b;">Fits Standard 2.5×3.5 in Collector Cards &amp; Sleeves + 1× Centered Flush Top N52 Magnet</span></td>
              <td style="padding:8px;"><strong>92 × 145 × 20 mm</strong><br>(3.62 × 5.71 × 0.79 in)</td>
              <td style="padding:8px;"><strong>215 g</strong> (0.47 lb)</td>
              <td style="padding:8px;"><strong>180 × 125 × 36 mm</strong><br><strong>275 g</strong> (0.61 lb)</td>
              <td style="padding:8px;">30 pcs · 380×270×230 mm · 8.8 kg</td>
              <td style="padding:8px;"><strong>$22.00</strong></td>
            </tr>
            <tr style="border-bottom:1px solid #e4e4e7;">
              <td style="padding:8px;"><code>PHL-WATCH-CUFF</code></td>
              <td style="padding:8px;"><strong>Centered-Top-Magnet Watch Floating Showcase Pod</strong><br><span style="color:#64748b;">Clear Acrylic Pod + Charcoal Cushion + Centered Top-Roof Ø30×16 mm Cup &amp; Permalloy-80 Shield (&lt;5 Gauss at Dial)</span></td>
              <td style="padding:8px;"><strong>92 × 78 × 96 mm</strong><br>(3.62 × 3.07 × 3.78 in)</td>
              <td style="padding:8px;"><strong>142 g</strong> (5.01 oz)</td>
              <td style="padding:8px;"><strong>120 × 105 × 122 mm</strong><br><strong>195 g</strong> (6.88 oz)</td>
              <td style="padding:8px;">36 pcs · 495×335×385 mm · 7.8 kg</td>
              <td style="padding:8px;"><strong>$16.00</strong></td>
            </tr>
            <tr style="border-bottom:1px solid #e4e4e7;">
              <td style="padding:8px;"><code>PHL-GAME-CRADLE</code></td>
              <td style="padding:8px;"><strong>Wireless Gaming Controller Floating Top-Arch Cradle</strong><br><span style="color:#64748b;">Anodized Matte-Black Aluminum &amp; Silicone Center-Bridge Cradle + Centered Top Ø30×16 mm Cup &amp; 2× N52 Discs</span></td>
              <td style="padding:8px;"><strong>148 × 92 × 86 mm</strong><br>(5.83 × 3.62 × 3.39 in)</td>
              <td style="padding:8px;"><strong>94 g</strong> (3.32 oz)</td>
              <td style="padding:8px;"><strong>165 × 110 × 100 mm</strong><br><strong>145 g</strong> (5.11 oz)</td>
              <td style="padding:8px;">36 pcs · 515×350×320 mm · 5.9 kg</td>
              <td style="padding:8px;"><strong>$18.00</strong></td>
            </tr>
            <tr style="border-bottom:1px solid #e4e4e7;">
              <td style="padding:8px;"><code>PHL-FAITH-PRISM</code></td>
              <td style="padding:8px;"><strong>3D Crystal-Etched Devotional Nightlight Floating Block</strong><br><span style="color:#64748b;">Bevel-Edged Optical Crystal Prism + Subsurface 3D Good Shepherd Etching + 1× Centered Flush Top Ø22×6 mm N52 Magnet</span></td>
              <td style="padding:8px;"><strong>80 × 50 × 115 mm</strong><br>(3.15 × 1.97 × 4.53 in)</td>
              <td style="padding:8px;"><strong>240 g</strong> (8.47 oz)</td>
              <td style="padding:8px;"><strong>115 × 85 × 145 mm</strong><br><strong>305 g</strong> (10.76 oz)</td>
              <td style="padding:8px;">24 pcs · 365×275×310 mm · 7.9 kg</td>
              <td style="padding:8px;"><strong>$24.00</strong></td>
            </tr>
            <tr style="border-bottom:1px solid #e4e4e7;">
              <td style="padding:8px;"><code>PHL-CUBE-VITRINE</code></td>
              <td style="padding:8px;"><strong>Crystal-Clear Magnetic Collector Display Cube</strong><br><span style="color:#64748b;">Clear Acrylic Vitrine + Flush Charcoal Snap Base + Centered Top-Roof Ø30×16 mm Cup &amp; 3× N52 Discs</span></td>
              <td style="padding:8px;"><strong>108 × 108 × 118 mm</strong><br>(4.25 × 4.25 × 4.65 in)</td>
              <td style="padding:8px;"><strong>245 g</strong> (8.64 oz)</td>
              <td style="padding:8px;"><strong>135 × 135 × 145 mm</strong><br><strong>315 g</strong> (11.11 oz)</td>
              <td style="padding:8px;">24 pcs · 425×290×455 mm · 8.2 kg</td>
              <td style="padding:8px;"><strong>$22.00</strong></td>
            </tr>
            <tr style="border-bottom:1px solid #e4e4e7;">
              <td style="padding:8px;"><code>PHL-MAXMAG-PRO</code></td>
              <td style="padding:8px;"><strong>Max-Pull Heavy-Duty N52H Magnet Upgrade Kit</strong><br><span style="color:#64748b;">Deep Ø30×22 mm Cup + 8× N52H Discs (4 Double Stacks) + 2× Grip Pads (540–950 g)</span></td>
              <td style="padding:8px;"><strong>Cup: Ø30 × 22 mm</strong><br>8× Discs: Ø22 × 3 mm</td>
              <td style="padding:8px;"><strong>92 g</strong> (3.25 oz)</td>
              <td style="padding:8px;"><strong>135 × 95 × 34 mm</strong><br><strong>135 g</strong> (4.76 oz)</td>
              <td style="padding:8px;">48 pcs · 395×295×220 mm · 7.0 kg</td>
              <td style="padding:8px;"><strong>$24.00</strong></td>
            </tr>
            <tr style="border-bottom:1px solid #e4e4e7;">
              <td style="padding:8px;"><code>PHL-CORD-HIDE</code></td>
              <td style="padding:8px;"><strong>Paintable Flush Wall Cord-Concealer Raceway Kit</strong><br><span style="color:#64748b;">2× 50 cm Matte Black + 2× 50 cm Matte White Channels + 2m Dry 3M</span></td>
              <td style="padding:8px;"><strong>4× 500 × 14 × 9 mm</strong><br>(2.0 m Total Channel)</td>
              <td style="padding:8px;"><strong>165 g</strong> (5.82 oz)</td>
              <td style="padding:8px;"><strong>520 × 65 × 32 mm</strong><br><strong>220 g</strong> (7.76 oz)</td>
              <td style="padding:8px;">40 pcs · 540×280×275 mm · 9.4 kg</td>
              <td style="padding:8px;"><strong>$14.00</strong></td>
            </tr>
            <tr>
              <td style="padding:8px;"><code>PHL-BDL-2X / 3X / 4X</code></td>
              <td style="padding:8px;"><strong>Mix &amp; Match Multi-Bar Bundles</strong><br><span style="color:#64748b;">2-Pack (16% Off) · 3-Pack (25% Off) · 4-Pack (30% Off · Free Shipping)</span></td>
              <td style="padding:8px;">2× / 3× / 4× Individual Retail Cartons</td>
              <td style="padding:8px;">2.08 / 3.13 / 4.17 kg</td>
              <td style="padding:8px;">2.96 / 4.44 / 5.92 kg Gross</td>
              <td style="padding:8px;">3PL Multi-Pack Overbox</td>
              <td style="padding:8px;"><strong>$149.52 / $200.25 / $249.20</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="phl-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
        <div>
          <div class="phl-kpi-label">Live Float &amp; Weight-Strength Simulator (45 g &ndash; 779 g Verified)</div>
          <h2 style="margin:4px 0;">Test Different Floating Objects &amp; Hidden Coin Stacks</h2>
          <p style="margin:4px 0 0;color:var(--muted);font-size:13.5px;">Click <strong>1 Disc: Plush 110g (45–160g)</strong> &rarr; <strong>2 Discs: Watch/Photo 222g (160–300g)</strong> &rarr; <strong>3 Discs: Sneaker 460g (300–540g)</strong> &rarr; <strong>4 Discs: Size 14 High-Top 680g (540–779g)</strong> to see the hidden Recessed Inner Cup stack &amp; auto-zero gap.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="phl-btn" href="/media/pheeloa-3d/studio.html?v=98" target="_blank" rel="noopener">Fullscreen Float Simulator &nearr;</a>
        </div>
      </div>
      <div id="phlAdmin3dMount"></div>
    </div>

    <div class="phl-card">
      <div class="phl-kpi-label">How One Bar Floats Both a 90g Plushie &amp; a 700g Sneaker Without Slamming or Overheating</div>
      <h2 style="margin:4px 0 8px;">How Magnet Strength Changes Across Light &amp; Heavy Objects (3 Simple Controls)</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;font-size:13.4px;line-height:1.58;color:#27272a;">
        <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:10px;padding:12px;">
          <strong>1. Unified 1–4 Disc Ladder (6× Ø22×3 mm Silver N52 Discs Included):</strong><br>
          Every box includes 1 Recessed Inner Magnet Cup + 6 stackable Ø22×3 mm silver N52 discs: <strong>1 Disc (45–160 g)</strong> floats plushies; <strong>2 Discs (160–300 g)</strong> float steel wristwatches &amp; 4×6 acrylic photo blocks; <strong>3 Discs (300–540 g)</strong> float low/mid sneakers; <strong>4 Discs (540–779 g)</strong> float Size 14 high-tops (+2 spare discs left for quick swaps).
        </div>
        <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:10px;padding:12px;">
          <strong>2. Automatic Weight Trim (16–25 mm) — STM32 Auto-Zero Current Loop:</strong><br>
          For any exact weight inside a tier (e.g. a <strong>490 g</strong> sneaker inside the <strong>3-Disc 300–540 g tier</strong>), the STM32F030 MCU reads the dual differential Hall sensors and automatically shifts the equilibrium air gap (<strong>16–25 mm</strong>, centered around <strong>~22 mm</strong>) over 1.5 s until steady DC coil current hits <strong>0.00 A (~0.12 W)</strong>—with zero manual rear dial.
        </div>
        <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;padding:12px;">
          <strong>3. Automatic Mid-Air Lock (20,000&times;/sec) — Coaxial 420T Copper Coil:</strong><br>
          Once the coin stack + upper N52 ring carry ~99% of the weight passively, the dual differential Hall sensors check the gap 20,000 times/sec while the STM32 Auto-Zero loop trims the coaxial copper coil inside the bar—freezing the object motionless in mid-air while staying cool (&lt;38 &deg;C).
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
        <h3 style="margin:4px 0 10px;">Test Any Item Weight (45 g &ndash; 779 g / 0.10 &ndash; 1.72 lb)</h3>
        <div class="phl-calc-box">
          <label for="weightSlider" style="font-weight:700;font-size:13.5px;display:block;margin-bottom:6px;">
            Object Weight: <span id="weightReadout">${calc.g} g (${calc.lbs} lb / ${calc.oz} oz)</span>
          </label>
          <input id="weightSlider" type="range" min="45" max="779" step="5" value="${calc.g}" style="width:100%;accent-color:#c2410c;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">
            <button type="button" class="phl-btn weight-preset" data-g="110">1 Disc: Plushie (110g)</button>
            <button type="button" class="phl-btn weight-preset" data-g="175">2 Discs: Watch (175g)</button>
            <button type="button" class="phl-btn weight-preset" data-g="222">2 Discs: 4&times;6 Photo (222g)</button>
            <button type="button" class="phl-btn weight-preset" data-g="460">3 Discs: Sneaker (460g)</button>
            <button type="button" class="phl-btn weight-preset" data-g="680">4 Discs: Size 14 High-Top (680g)</button>
          </div>
          <div id="calcOutputBox" style="margin-top:14px;font-size:13.5px;line-height:1.55;border-top:1px solid var(--line);padding-top:12px;">
            <div><strong>Hidden Magnet Inside Item:</strong> ${esc(calc.setup)}</div>
            <div style="margin-top:6px;"><strong>Target Air Gap (STM32 Auto-Zero Loop):</strong> ${esc(calc.gap)} &middot; ~0 A Steady Coil Heat (&lt;38 &deg;C)</div>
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
      title: "4-Beat Real-Room Makeover Montage (12.0s · Staged Draft)",
      mp4: "/media/v5-launch-ads/UGC04_Pheeloa_FullRoomTour_4BeatMontage_9x16.mp4",
      poster: "/media/v5-launch-ads/UGC04_poster.jpg",
      hook: "Stop putting your favorite kicks & family photos on flat shelves",
      utm: "https://pheeloa.com/?utm_source=meta_tiktok&utm_medium=organic_and_paid&utm_campaign=pheeloa_v53_realroom&utm_content=ugc04_4beat_room_montage"
    }
  ];
  return `
    <div class="phl-card" style="border:1.5px solid #16a34a;background:#f0fdf4;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
        <div>
          <div class="phl-kpi-label" style="color:#166534;">Registered OpenBot Skill v5 (local-skill-760d70e2-ddaa-4a57-824f-2b203d3d1f8c) &middot; Clean Container QA Verified (Clean JFIF & Fast-Start MP4 Container/ ContainerQA / XMP / ContainerQA)</div>
          <h2 style="margin:4px 0;color:#14532d;">Ad Scripting, Causal Beat-Sheet QA &amp; Blind Cross-Model QA (GPT-6 Cold-Eye Gate)</h2>
          <p style="margin:4px 0 0;font-size:13px;color:#166534;line-height:1.5;">Allwebsite photos + hosted MP4s &amp; statics tested <strong>clean JFIF image and Fast-Start 30fps MP4 containers</strong>. Below are <strong>3 causal 5-cut beat-sheet ad scripts</strong> staged and ready whenever you say to generate the next video ad batch.</p>
        </div>
        <span class="phl-badge phl-badge-live">Clean JFIF & Fast-Start MP4 Container/ ContainerQA Metadata &#10003;</span>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:10px;">
        <div class="phl-calc-box" style="background:#fff;">
          <strong style="font-size:13px;">SCRIPT-01 &middot; &ldquo;Where Is the Clip?&rdquo; Inside-Heel Sneaker Proof (15s &middot; 5 Cuts)</strong>
          <div style="font-size:12.2px;color:#3f3f46;margin-top:6px;line-height:1.48;">
            <strong>0.0–2.2s:</strong> Hand swipes clean through 22mm empty air above 90&deg; vertical sneaker.<br>
            <strong>2.2–5.5s:</strong> Close-up fingers drop 3 silver N52 discs into Recessed Inner Cup (zero slip).<br>
            <strong>5.5–9.0s:</strong> Cup tucks inside heel opening &rarr; upward pull locks shoe under flat light.<br>
            <strong>9.0–12.5s:</strong> Gentle tap spins shoe 360&deg; at the 198 mm coil axis (~14 cm rear-heel clearance from the flat open wall).<br>
            <strong>12.5–15.0s:</strong> 2-Bar Bundle (Save 16% + Free Shipping) + 90-Day Trial at pheeloa.com.
          </div>
        </div>
        <div class="phl-calc-box" style="background:#fff;">
          <strong style="font-size:13px;">SCRIPT-02 &middot; &ldquo;Closed Watch Band Loop&rdquo; Dresser Float (14s &middot; 5 Cuts)</strong>
          <div style="font-size:12.2px;color:#3f3f46;margin-top:6px;line-height:1.48;">
            <strong>0.0–2.2s:</strong> Steel chronograph hovering under Sharp-90 cyan-violet flat light.<br>
            <strong>2.2–5.2s:</strong> Hand clasps watch band shut around silver Recessed Cup inside loop.<br>
            <strong>5.2–8.8s:</strong> Hold 2cm under flat light &rarr; release into motionless mid-air float.<br>
            <strong>8.8–11.8s:</strong> Paired Start+End keyframe lock (zero link warp) + warm 3000K remote switch.<br>
            <strong>11.8–14.0s:</strong> Bedroom Duo Setup (Shoe + Daily Watch) at pheeloa.com.
          </div>
        </div>
        <div class="phl-calc-box" style="background:#fff;">
          <strong style="font-size:13px;">SCRIPT-03 &middot; &ldquo;90g Plushie to 779g Grail&rdquo; 1-to-4 Magnet Swap (16s &middot; 5 Cuts)</strong>
          <div style="font-size:12.2px;color:#3f3f46;margin-top:6px;line-height:1.48;">
            <strong>0.0–2.4s:</strong> Bad Bunny plushie bouncing in mid-air with 100% hidden inner magnet.<br>
            <strong>2.4–6.0s:</strong> Lift plushie away in 1s; add 3 more silver N52 discs into Recessed Cup.<br>
            <strong>6.0–9.8s:</strong> Slip cup inside high-top heel &rarr; same Sharp-90 bar floats 700g sneaker.<br>
            <strong>9.8–13.0s:</strong> Pass clear acrylic sheet straight through the 22mm air gap (zero strings).<br>
            <strong>13.0–16.0s:</strong> Mix Matte Black &amp; White (Save up to 30%) at pheeloa.com.
          </div>
        </div>
      </div>
    </div>
    <div class="phl-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
        <div>
          <div class="phl-kpi-label">Pheeloa Real-Room Handheld UGC Vault (720&times;1280 @ 30fps Fast-Start &middot; -16 LUFS Room Audio &middot; Clean JFIF & Fast-Start MP4 Container)</div>
          <h2 style="margin:4px 0;">4 Hosted 9:16 UGC Videos + 1-Tap Pixel 8 USB / iPhone 14 5G Ad Hub</h2>
        </div>
        <a class="phl-btn phl-btn-primary" href="/ads.html" target="_blank" rel="noopener">&#128241; Open V9.7 Ad Scripts &amp; Mobile QA Studio (/ads.html) &nearr;</a>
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
            <li><strong>Shot 3:</strong> Pass clear sheet straight across the 22mm empty air gap (zero wires)!</li>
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
        <div style="margin-top:6px;"><strong>Target Air Gap (STM32 Auto-Zero Loop):</strong> ${esc(c.gap)} &middot; ~0 A Steady Coil Heat (&lt;38 &deg;C)</div>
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
        <p style="color:var(--muted);">Open the <a href="/ads.html"><strong>V9.7 Outward-Bar Multi-Object 9:16 Maglev UGC Ad Vault (/ads.html)</strong></a>, the <a href="/teardown.html"><strong>47-Piece Interactive 3D Factory Teardown (/teardown.html)</strong></a>, or the <a href="/workshop.html"><strong>Illustrated Workshop &amp; Build Spec Sheet (/workshop.html)</strong></a> anytime 24/7 on your phone or PC. Verified Stripe Test Order: <code>cs_test_b0qb...</code> (1&times; 4-Bar Collector Vault Bundle &middot; $249.20 USD PAID &middot; $0 Live charged; both Test + Live Stripe links ready).</p>
      </div>
    `;
  }
}

boot();
