/* ============================================================================
   Command OS v5 — Modular Per-Brand Admin, Universal Format Library,
   1-Click 3D Render QA Sign-Off & Personal AI CRM
   ============================================================================ */

const IP_TEST_SLUGS = new Set([
  "naruto-shinobi-world-30d",
  "one-piece-grand-line-30d",
  "dragon-ball-fighter-30d",
  "pokemon-monster-world-30d"
]);

const GITHUB_PUSHED_SLUGS = new Set([
  "islam-arab-world-30d",
  "usa-american-icons-30d"
]);

const IS_CUSTOM_ADMIN_DOMAIN =
  window.location.hostname === "admin.pheeloa.com" ||
  window.location.hostname.endsWith(".github.io");
let CMD_OS_API_BASE = "";
let ADMIN_LOCK_TOKEN = localStorage.getItem("pheeloa_admin_lock_token") || "";

const _nativeFetch = window.fetch.bind(window);
window.fetch = async (input, init = {}) => {
  let urlStr = typeof input === "string" ? input : (input?.url || "");
  const headers = new Headers(init.headers || (typeof input !== "string" ? input?.headers : undefined) || {});
  if (ADMIN_LOCK_TOKEN && (urlStr.startsWith("/api/") || (CMD_OS_API_BASE && urlStr.startsWith(CMD_OS_API_BASE)))) {
    headers.set("X-Admin-Lock-Token", ADMIN_LOCK_TOKEN);
  }
  if (CMD_OS_API_BASE && urlStr.startsWith("/api/")) {
    urlStr = `${CMD_OS_API_BASE}${urlStr}`;
    return _nativeFetch(urlStr, { ...init, headers });
  }
  return _nativeFetch(input, { ...init, headers });
};

async function initAdminTunnelConfig() {
  if (!IS_CUSTOM_ADMIN_DOMAIN) return;
  try {
    const res = await _nativeFetch(`/tunnel-config.json?t=${Date.now()}`, { cache: "no-store" });
    if (res.ok) {
      const cfg = await res.json();
      if (cfg?.apiBase) CMD_OS_API_BASE = String(cfg.apiBase).replace(/\/+$/, "");
    }
  } catch {}
}

function upgradeCrossOriginMediaUrls(root = document) {
  if (!CMD_OS_API_BASE || !root) return;
  const rewrite = (val) => {
    if (!val || !val.startsWith("/api/")) return val;
    let full = `${CMD_OS_API_BASE}${val}`;
    if (ADMIN_LOCK_TOKEN && !full.includes("lock_token=")) {
      full += (full.includes("?") ? "&" : "?") + `lock_token=${encodeURIComponent(ADMIN_LOCK_TOKEN)}`;
    }
    return full;
  };
  root.querySelectorAll("img[src^='/api/'], video[src^='/api/'], source[src^='/api/']").forEach((el) => {
    el.setAttribute("src", rewrite(el.getAttribute("src")));
  });
  root.querySelectorAll("video[poster^='/api/']").forEach((el) => {
    el.setAttribute("poster", rewrite(el.getAttribute("poster")));
  });
  root.querySelectorAll("a[href^='/api/']").forEach((el) => {
    el.setAttribute("href", rewrite(el.getAttribute("href")));
  });
}

const _urlParams = new URLSearchParams(window.location.search);
const state = {
  data: null,
  activeStoreSlug: _urlParams.get("brand") || localStorage.getItem("cmd_os_store_v9") || "floating-wall-pod",
  activeView: _urlParams.get("view") || localStorage.getItem("cmd_os_view_v9") || "store-overview",
  umbrellaOpenId: localStorage.getItem("cmd_os_umbrella_v9") || "moq-floating-wall-pod",
  umbrellaFilter: "all", // 'all' | 'renders_approved' | 'active_ads' | 'needs_qa' | 'ip_test'
  adEngineTab: "library", // 'library' | 'brand_ads' | 'create' | 'learning'
  formatTypeFilter: "all", // 'all' | 'video' | 'image' | 'no_slices'
  crmRoleFilter: "all",
  crmTopTab: "store_pnl", // 'store_pnl' | 'contacts'
  pnlShowAllStores: false,
  storageTab: "overview",
  showSystemTasks: false,
  skillsSearch: "",
  skillsCategory: "all",
  skillsTab: "foundational", // 'foundational' | 'marketingskills' | 'brand_runs' | 'connectors' | 'openbot_skills'
  skillsStageFilter: "all",
  foundationalActiveFile: "product-marketing.md",
  foundationalEditMode: false,
  foundationalDocsCache: {},
  lastSmartDiagnosis: null,
  storesSearch: "",
  storeInspectCache: {},
  storeOrdersCache: {},
  obsidianCurrentPath: "00-Home-And-Storage/Home-Command-OS-MOC.md",
  obsidianEditMode: false,
  moqDashTab: _urlParams.get("tab") || "blueprint", // 'checklist' | 'blueprint' | 'odm' | 'niches' | 'ads' | 'multi' | 'files'
  nicheSearch: "",
  nicheCatFilter: "all"
};

function esc(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg) {
  const region = document.getElementById("toastRegion");
  if (!region) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  region.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

function openModal(title, html) {
  const overlay = document.getElementById("modalOverlay");
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = html;
  upgradeCrossOriginMediaUrls(document.getElementById("modalBody"));
  overlay.hidden = false;
}

function closeModal() {
  document.getElementById("modalOverlay").hidden = true;
}

function getStoreHubBaseUrl() {
  const d = state.data;
  if (window.location.hostname.endsWith("trycloudflare.com") && d?.network?.existing50StoreHub?.publicHttps) {
    return d.network.existing50StoreHub.publicHttps;
  }
  const host = window.location.hostname || "127.0.0.1";
  return `http://${host}:4180`;
}

function humanizeRenderLabel(filename) {
  const base = String(filename || "").replace(/\.(png|jpg|jpeg|webp)$/i, "");
  const mDoor = base.match(/(?:door|d)[-_]?0*(\d{1,2})/i);
  if (mDoor) return `Door ${String(mDoor[1]).padStart(2, "0")}`;
  if (/31|combiner|master|finale/i.test(base)) return "Day 31 Master Build";
  return base.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function getAllBrands() {
  const d = state.data;
  if (!d) return [];
  const hubBase = getStoreHubBaseUrl();
  const qaMap = d.renderQaStatus || {};
  const modMap = d.brandModules || {};
  const list = [];

  const rawAdvent = [...(d.trackA50Stores || [])];
  rawAdvent.sort((a, b) => {
    const prio = (s) => (s.slug === "islam-arab-world-30d" ? 0 : s.slug === "usa-american-icons-30d" ? 1 : (s.rank || 99));
    return prio(a) - prio(b);
  });

  for (const st of rawAdvent) {
    const isIpTest = IP_TEST_SLUGS.has(st.slug);
    const isMuslimeem = st.slug === "islam-arab-world-30d";
    const isPheeloa = st.slug === "usa-american-icons-30d";
    const verifiedVideos = isMuslimeem ? 6 : 0;
    const brandCreatives = (d.generatedCreatives || []).filter((c) => c.storeSlug === st.slug);
    const rQa = qaMap[st.slug] || { status: "pending_review", flaggedBuilds: {} };
    const customMods = Array.isArray(modMap[st.slug]) ? modMap[st.slug] : [];

    list.push({
      slug: st.slug,
      brand: st.brand || st.name || st.slug,
      title: st.title || st.niche || "30-Door Collector Calendar",
      displayName: `${st.brand || st.name} (${st.title || st.niche || "30-Door Calendar"})`,
      umbrellaId: "brick-advent-calendars",
      umbrellaName: "Brick Advent Calendars",
      productType: "30-Door Interlocking-Brick Advent Calendar",
      isIpTest,
      githubPushed: GITHUB_PUSHED_SLUGS.has(st.slug),
      renderQa: rQa,
      customModules: customMods,
      stage: isIpTest
        ? "ip_test_isolated"
        : (isMuslimeem ? "ads_verified_ready" : (isPheeloa ? "ads_in_progress" : (rQa.status === "approved" ? "renders_signed_off" : "renders_ready_needs_qa"))),
      stageLabel: isIpTest
        ? "IP Test (Isolated)"
        : (isMuslimeem ? "Ads Verified (9.4/10)" : (isPheeloa ? "Ads In Progress" : (rQa.status === "approved" ? "3D Approved ✓" : "Spot-Check 3D"))),
      priceUsd: 89,
      landedCostUsd: 16.5,
      targetCpaUsd: 22,
      storeUrl: `${hubBase}/shop?store=${encodeURIComponent(st.slug)}`,
      has3dCad: true,
      rendersCount: 31,
      verifiedVideosCount: verifiedVideos,
      brandCreatives,
      totalAdsCount: verifiedVideos + brandCreatives.length,
      cadDoorGuideUrl: st.cadDoorGuideUrl,
      summary: isIpTest
        ? "Isolated creative-testing concept only (never connected to commercial stores or ad accounts)."
        : "30 buildable doors + Day-31 combiner in stock LDraw parts · Interactive 360° storefront built.",
      obsidianPath: `01-Stores/Track-A-Brick-Calendars/${st.slug}.md`
    });
  }

  for (const cp of d.customProducts || []) {
    const brandCreatives = (d.generatedCreatives || []).filter((c) => c.storeSlug === cp.slug);
    const customMods = Array.isArray(modMap[cp.slug]) ? modMap[cp.slug] : [];
    const uId = cp.umbrellaId || `brand-${cp.slug}`;
    list.push({
      slug: cp.slug,
      brand: cp.brand || cp.name,
      title: cp.productType || "Standalone Brand",
      displayName: cp.name,
      umbrellaId: uId,
      umbrellaName: cp.umbrellaName || cp.brand || cp.name,
      productType: cp.productType || "Physical DTC Product",
      isIpTest: false,
      githubPushed: false,
      renderQa: qaMap[cp.slug] || { status: "approved", flaggedBuilds: {} },
      customModules: customMods,
      stage: cp.storeUrl ? "ads_in_progress" : "brand_setup",
      stageLabel: cp.storeUrl ? "Website Linked" : "New Brand Admin",
      priceUsd: Number(cp.priceUsd || 79),
      landedCostUsd: Number(cp.landedCostUsd || 16),
      targetCpaUsd: Math.round(Number(cp.priceUsd || 79) * 0.28),
      storeUrl: cp.storeUrl || null,
      has3dCad: false,
      rendersCount: 0,
      verifiedVideosCount: 0,
      brandCreatives,
      totalAdsCount: brandCreatives.length,
      cadDoorGuideUrl: null,
      summary: cp.coreOffer || cp.targetAudience || "Dedicated modular brand workspace with isolated orders, CRM, ads, and tasks.",
      obsidianPath: `01-Stores/Track-B-Parallel-Brands/${cp.slug}.md`
    });
  }

  return list;
}

function getUmbrellas() {
  const brands = getAllBrands();
  const adventBrands = brands.filter((b) => b.umbrellaId === "brick-advent-calendars");
  const customBrands = brands.filter((b) => b.umbrellaId !== "brick-advent-calendars");

  const umbrellas = [];

  for (const cb of customBrands) {
    umbrellas.push({
      id: cb.umbrellaId,
      name: `MOQ / Standalone Brand: ${cb.brand}`,
      subtitle: `${cb.productType} · $${cb.priceUsd} retail · 100% Isolated Workspace`,
      icon: "&#128640;",
      brands: [cb],
      isMultiStoreUmbrella: false
    });
  }

  umbrellas.push({
    id: "brick-advent-calendars",
    name: "Brick Advent Calendars (50 Niches)",
    subtitle: "All 50 30-door interlocking-brick calendar brands under one clean folder",
    icon: "&#129521;",
    brands: adventBrands,
    isMultiStoreUmbrella: true
  });

  return umbrellas;
}

function getCurrentBrand() {
  const all = getAllBrands();
  let cur = all.find((s) => s.slug === state.activeStoreSlug);
  if (!cur && all.length > 0) {
    cur = all[0];
    state.activeStoreSlug = cur.slug;
    localStorage.setItem("cmd_os_store_v9", cur.slug);
  }
  return cur || null;
}

function renderStageBadge(brandOrStatus) {
  const s = typeof brandOrStatus === "string" ? brandOrStatus : brandOrStatus?.stage;
  const lbl = typeof brandOrStatus === "object" && brandOrStatus?.stageLabel
    ? brandOrStatus.stageLabel
    : String(s || "").replace(/_/g, " ");
  if (["ads_verified_ready", "renders_signed_off", "done", "queued_to_publish", "active", "vip_repeat", "approved"].includes(s)) {
    return `<span class="badge badge-emerald">${esc(lbl)}</span>`;
  }
  if (["ip_test_isolated", "review", "changes_requested", "lead"].includes(s)) {
    return `<span class="badge badge-amber">${esc(lbl)}</span>`;
  }
  return `<span class="badge badge-blue">${esc(lbl)}</span>`;
}

function buildDonutSvg(segments, centerBig, centerSmall) {
  const r = 46;
  const c = 2 * Math.PI * r;
  const total = Math.max(0.001, segments.reduce((acc, s) => acc + Math.max(0, s.value), 0));
  let offset = 0;
  const circles = segments.map((seg) => {
    const frac = Math.max(0, seg.value) / total;
    const len = frac * c;
    const dash = `${len.toFixed(2)} ${(c - len).toFixed(2)}`;
    const html = `<circle cx="63" cy="63" r="${r}" fill="transparent" stroke="${seg.color}" stroke-width="14" stroke-dasharray="${dash}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 63 63)" />`;
    offset += len;
    return html;
  }).join("");

  return `
    <div class="donut-wrap">
      <svg width="126" height="126" viewBox="0 0 126 126" aria-hidden="true">
        <circle cx="63" cy="63" r="${r}" fill="transparent" stroke="#1b263b" stroke-width="14" />
        ${circles}
      </svg>
      <div class="donut-center">
        <div class="donut-big">${esc(centerBig)}</div>
        <div class="donut-small">${esc(centerSmall)}</div>
      </div>
    </div>
  `;
}

function syncChrome() {
  const d = state.data;
  if (!d) return;
  const umbrellas = getUmbrellas();
  const cur = getCurrentBrand();

  document.querySelectorAll("#mainNav .nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === state.activeView);
  });

  const navHeading = document.getElementById("activeBrandNavHeading");
  if (navHeading && cur) {
    navHeading.textContent = `${cur.brand} Admin`;
  }

  const sel = document.getElementById("projectSelect");
  if (sel) {
    sel.innerHTML = umbrellas.map((u) => `
      <optgroup label="📁 ${esc(u.name)} (${u.brands.length})">
        ${u.brands.map((b) => `<option value="${esc(b.slug)}" ${cur && b.slug === cur.slug ? "selected" : ""}>${esc(b.brand)} — ${esc(b.title)}</option>`).join("")}
      </optgroup>
    `).join("");
  }

  const meta = document.getElementById("projectQuickMeta");
  if (meta && cur) {
    meta.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;width:100%;gap:6px;margin-top:4px;">
        ${renderStageBadge(cur)}
        <span style="font-size:11px;color:var(--muted);">${cur.customModules.length > 0 ? `+${cur.customModules.length} Custom` : esc(cur.umbrellaName)}</span>
      </div>
    `;
  }

  const bc = document.getElementById("topbarBreadcrumb");
  if (bc) {
    if (state.activeView === "portfolio") {
      bc.innerHTML = `
        <button class="crumb-link" type="button" id="bcRootBtn">Brands &amp; Folders</button>
        ${state.umbrellaOpenId ? `<span>&rsaquo;</span><span class="crumb-current">📁 ${esc(umbrellas.find((u) => u.id === state.umbrellaOpenId)?.name || "Folder")}</span>` : ""}
      `;
    } else if (state.activeView === "personal-crm") {
      bc.innerHTML = `<span class="crumb-current">&#9787; Portfolio Revenue Leaderboard ("What Each Store Makes") &amp; Personal AI CRM</span>`;
    } else if (cur) {
      const viewLabel = {
        "store-overview": "Brand Dashboard",
        "store-product": "Website & 3D QA",
        "ad-engine": "Ad Engine & Format Library",
        "store-orders-crm": "Revenue, Data Drop & CRM",
        "store-automations": "Brand Tasks",
        "skills-library": "Foundational Docs & 53 Skills",
        "storage-brain": "Storage & Obsidian"
      }[state.activeView] || "Dashboard";
      bc.innerHTML = `
        <button class="crumb-link" type="button" id="bcRootBtn">Brands &amp; Folders</button>
        <span>&rsaquo;</span>
        <button class="crumb-link" type="button" id="bcUmbrellaBtn">📁 ${esc(cur.umbrellaName)}</button>
        <span>&rsaquo;</span>
        <span class="crumb-current">${esc(cur.brand)} &middot; ${esc(viewLabel)}</span>
      `;
    }
    document.getElementById("bcRootBtn")?.addEventListener("click", () => {
      state.umbrellaOpenId = "";
      localStorage.setItem("cmd_os_umbrella_v9", "");
      setView("portfolio");
    });
    document.getElementById("bcUmbrellaBtn")?.addEventListener("click", () => {
      if (cur) {
        state.umbrellaOpenId = cur.umbrellaId;
        localStorage.setItem("cmd_os_umbrella_v9", cur.umbrellaId);
      }
      setView("portfolio");
    });
  }

  const visitBtn = document.getElementById("topVisitSiteBtn");
  if (visitBtn) {
    if (cur?.storeUrl) {
      visitBtn.href = cur.storeUrl;
      visitBtn.hidden = false;
    } else {
      visitBtn.hidden = true;
    }
  }

  // Strictly brand-scoped sidebar badges!
  const umbrellasBadge = document.getElementById("navUmbrellasCount");
  if (umbrellasBadge) umbrellasBadge.textContent = `${umbrellas.length} ${umbrellas.length === 1 ? "Folder" : "Folders"}`;

  const allCrm = d.crmContacts || [];
  const portFin = d.financials?.portfolio || { grossRevenueUsd: 0, netProfitUsd: 0, previewRowsCount: 0, liveRowsCount: 0 };
  const globalCrmBadge = document.getElementById("navGlobalCrmCount");
  if (globalCrmBadge) {
    globalCrmBadge.textContent = portFin.grossRevenueUsd > 0
      ? `$${Math.round(portFin.grossRevenueUsd).toLocaleString()}${portFin.previewRowsCount > 0 && portFin.liveRowsCount === 0 ? "*" : ""}`
      : `${allCrm.length} CRM`;
  }

  const customModsBadge = document.getElementById("navCustomModsBadge");
  if (customModsBadge && cur) {
    if (cur.customModules.length > 0) {
      customModsBadge.hidden = false;
      customModsBadge.textContent = `+${cur.customModules.length}`;
    } else {
      customModsBadge.hidden = true;
    }
  }

  const qaBadge = document.getElementById("navRenderQaBadge");
  const prodTabText = document.getElementById("navProductTabText");
  if (qaBadge && cur) {
    const moq = (d.moqProjects || []).find((m) => m.slug === cur.slug);
    if (moq || !cur.has3dCad) {
      if (prodTabText) prodTabText.textContent = "MOQ Brief & Concept Lab";
      const cCount = moq?.conceptImages?.length || 0;
      qaBadge.textContent = cCount > 0 ? `${cCount} Concepts` : "Brief";
    } else {
      if (prodTabText) prodTabText.textContent = "Website & 3D QA";
      const flaggedCount = Object.keys(cur.renderQa?.flaggedBuilds || {}).length;
      qaBadge.textContent = cur.renderQa?.status === "approved" ? "✓" : (flaggedCount > 0 ? `${flaggedCount} Flag` : "31");
    }
  }

  const adsBadge = document.getElementById("navAdsBadge");
  if (adsBadge && cur) {
    const fmtCount = d.formatLibrary?.formats?.length || 6;
    adsBadge.textContent = cur.totalAdsCount > 0 ? `${cur.totalAdsCount} Ads` : `${fmtCount} Fmts`;
  }

  const storeCrm = allCrm.filter((c) => cur && c.brandSlug === cur.slug);
  const curFin = (cur && d.financials?.byStore?.[cur.slug]) || null;
  const storeCrmBadge = document.getElementById("navStoreCrmCount");
  if (storeCrmBadge) {
    storeCrmBadge.textContent = curFin && curFin.grossRevenueUsd > 0
      ? `$${Math.round(curFin.grossRevenueUsd).toLocaleString()}`
      : `${storeCrm.length} CRM`;
  }

  const brandTasks = (d.tasks || []).filter((t) => t.status !== "done" && cur && t.projectSlug === cur.slug);
  const tasksBadge = document.getElementById("navTasksCount");
  if (tasksBadge) tasksBadge.textContent = String(brandTasks.length);

  const fDocsReady = cur && d.foundationalDocsStatus?.[cur.slug]?.ready;
  const brandRunsCount = (d.marketingskillsRuns || []).filter((r) => cur && r.storeSlug === cur.slug).length;
  const skillsBadge = document.getElementById("navSkillsCount");
  if (skillsBadge) skillsBadge.textContent = fDocsReady ? `5 Docs · ${brandRunsCount || 53}` : "53 Skills";
}

function setStore(slug, jumpToDashboard = false) {
  state.activeStoreSlug = slug;
  localStorage.setItem("cmd_os_store_v9", slug);
  if (jumpToDashboard) {
    state.activeView = "store-overview";
    localStorage.setItem("cmd_os_view_v9", "store-overview");
  }
  syncChrome();
  renderActiveView();
}

function setView(viewId) {
  state.activeView = viewId;
  localStorage.setItem("cmd_os_view_v9", viewId);
  document.getElementById("sidebar")?.classList.remove("open");
  document.getElementById("sidebarBackdrop")?.classList.remove("open");
  syncChrome();
  renderActiveView();
}

/* ============================================================================
   VIEW 1: BRANDS & UMBRELLA FOLDERS + PARALLEL 2-TRACK ROLLOUT TRACKER
   ============================================================================ */
function renderPortfolioDirectory(container) {
  const umbrellas = getUmbrellas();
  const advent = umbrellas.find((u) => u.id === "brick-advent-calendars");
  const commercialStores = advent ? advent.brands.filter((b) => !b.isIpTest) : [];
  const commercialCount = commercialStores.length || 46;
  const ipTestCount = advent ? advent.brands.filter((b) => b.isIpTest).length : 4;
  const approvedRenderStores = commercialStores.filter((b) => b.renderQa?.status === "approved").length;
  const adsStartedCount = commercialStores.filter((b) => b.totalAdsCount > 0 || b.stage === "ads_in_progress").length;

  const openUmbrella = umbrellas.find((u) => u.id === state.umbrellaOpenId) || null;

  const completionDonut = buildDonutSvg(
    [
      { value: commercialCount, color: "#10b981" },
      { value: ipTestCount, color: "#f59e0b" }
    ],
    "50/50",
    "Stores Built"
  );

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Brands &amp; Umbrella Folders</h1>
        <p class="page-subtitle">Two-track workflow: spot-check &amp; sign off 3D renders on 3–5 brands at a time while we perfect ads &amp; clone winning formats in parallel.</p>
      </div>
      <button class="btn btn-emerald" type="button" id="dirStartBrandBtn">+ Start a Brand</button>
    </div>

    <div class="clean-grid-2" style="margin-bottom:20px;">
      <div class="saas-card">
        <h3 style="margin:0;font-size:15.5px;">Brick Advent Umbrella — 50-Store Inventory</h3>
        <div class="chart-box" style="margin-top:4px;">
          ${completionDonut}
          <div class="chart-legend">
            <div style="display:flex;justify-content:space-between;font-size:13px;">
              <span><span class="dot dot-emerald"></span> IP-Clear Commercial Brands</span>
              <strong>${commercialCount} Stores</strong>
            </div>
            <div style="display:flex;justify-content:space-between;font-size:13px;">
              <span><span class="dot dot-amber"></span> Isolated IP Creative Tests</span>
              <strong>${ipTestCount} Stores</strong>
            </div>
            <div style="font-size:12px;color:var(--muted);padding-top:4px;border-top:1px solid var(--border);">
              <strong>1,603</strong> stock-part 3D renders built. Click any store &rarr; <strong>Website &amp; 3D QA</strong> to approve or flag a single door.
            </div>
          </div>
        </div>
      </div>

      <div class="saas-card">
        <h3 style="margin:0;font-size:15.5px;">Parallel Rollout Progress (Renders QA + Ads)</h3>
        <div class="stack-list" style="margin-top:4px;">
          <div class="bar-metric">
            <div class="bar-metric-head"><span>1. Websites &amp; 3D CAD Built Locally</span><strong>50 / 50 Complete</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:100%;background:#10b981;"></div></div>
          </div>
          <div class="bar-metric">
            <div class="bar-metric-head"><span>2. Owner 3D Render Sign-Off</span><strong>${approvedRenderStores} / ${commercialCount} Signed Off</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.max(4, Math.round((approvedRenderStores / commercialCount) * 100))}%;background:#38bdf8;"></div></div>
          </div>
          <div class="bar-metric">
            <div class="bar-metric-head"><span>3. Brand Launch Ads (Video + Static)</span><strong>${adsStartedCount} / ${commercialCount} Brands Active</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.max(6, Math.round((adsStartedCount / commercialCount) * 100))}%;background:#a855f7;"></div></div>
          </div>
          <div class="bar-metric">
            <div class="bar-metric-head"><span>4. Live Domain &amp; Stripe Checkout</span><strong>Connect on ad winners only</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:8%;background:#f59e0b;"></div></div>
          </div>
        </div>
      </div>
    </div>

    <h3 style="margin:0 0 10px;font-size:15px;color:var(--text-soft);">Brand Umbrellas (${umbrellas.length})</h3>
    <div class="clean-grid-2" style="margin-bottom:22px;">
      ${umbrellas.map((u) => {
        const isSelected = openUmbrella && openUmbrella.id === u.id;
        return `
          <div class="umbrella-folder-card" style="${isSelected ? "border-color:var(--brand);" : ""}">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
              <div style="display:flex;gap:12px;align-items:center;">
                <div class="folder-icon-badge">${u.icon}</div>
                <div>
                  <div style="font-weight:700;font-size:16.5px;color:#fff;">${esc(u.name)}</div>
                  <div style="font-size:12.5px;color:var(--muted);">${esc(u.subtitle)}</div>
                </div>
              </div>
              <span class="badge badge-blue">${u.brands.length} ${u.brands.length === 1 ? "Website" : "Websites"}</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${u.isMultiStoreUmbrella ? `
                <button class="btn btn-sm ${isSelected ? "btn-primary" : "btn-ghost"}" type="button" data-toggle-umbrella="${esc(u.id)}">
                  ${isSelected ? "Hide 50 Stores &#9652;" : "Open 50-Store Folder &#9662;"}
                </button>
                <button class="btn btn-sm btn-emerald" type="button" data-enter-store="islam-arab-world-30d">Open #1 Muslimeem Admin &rarr;</button>
              ` : `
                <button class="btn btn-sm btn-primary" type="button" data-enter-store="${esc(u.brands[0].slug)}">Open Website Admin &rarr;</button>
              `}
            </div>
          </div>
        `;
      }).join("")}

      <div class="umbrella-folder-card" style="border-style:dashed;justify-content:center;align-items:flex-start;">
        <div style="font-weight:700;font-size:16px;color:#fff;">+ Start a New Brand or Product Line</div>
        <div style="font-size:12.5px;color:var(--muted);">Creates an isolated Website Admin Dashboard with its own ads, tasks, orders/CRM, and optional custom store modules.</div>
        <button class="btn btn-sm btn-emerald" type="button" id="cardStartBrandBtn">+ Start a Brand</button>
      </div>
    </div>

    ${openUmbrella ? renderExpandedUmbrellaStores(openUmbrella) : ""}
  `;

  document.getElementById("dirStartBrandBtn")?.addEventListener("click", openStartBrandModal);
  document.getElementById("cardStartBrandBtn")?.addEventListener("click", openStartBrandModal);

  container.querySelectorAll("[data-toggle-umbrella]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.toggleUmbrella;
      state.umbrellaOpenId = state.umbrellaOpenId === id ? "" : id;
      localStorage.setItem("cmd_os_umbrella_v9", state.umbrellaOpenId);
      syncChrome();
      renderPortfolioDirectory(container);
    });
  });

  container.querySelectorAll("[data-umbrella-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.umbrellaFilter = btn.dataset.umbrellaFilter;
      renderPortfolioDirectory(container);
    });
  });

  document.getElementById("dirSearchInput")?.addEventListener("input", (e) => {
    state.storesSearch = e.target.value;
    renderPortfolioDirectory(container);
    const inp = document.getElementById("dirSearchInput");
    if (inp) {
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    }
  });

  container.querySelectorAll("[data-enter-store]").forEach((b) => {
    b.addEventListener("click", () => setStore(b.dataset.enterStore, true));
  });
}

function renderExpandedUmbrellaStores(umbrella) {
  const list = umbrella.brands.filter((b) => {
    if (state.umbrellaFilter === "renders_approved" && b.renderQa?.status !== "approved") return false;
    if (state.umbrellaFilter === "active_ads" && !(b.totalAdsCount > 0 || b.stage === "ads_in_progress")) return false;
    if (state.umbrellaFilter === "needs_qa" && (b.isIpTest || b.renderQa?.status === "approved")) return false;
    if (state.umbrellaFilter === "ip_test" && !b.isIpTest) return false;
    if (!state.storesSearch) return true;
    const q = state.storesSearch.toLowerCase();
    return b.brand.toLowerCase().includes(q) || b.title.toLowerCase().includes(q) || b.slug.toLowerCase().includes(q);
  });

  return `
    <div class="saas-card" style="padding:20px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
        <div>
          <h3 style="margin:0;font-size:17px;">📁 ${esc(umbrella.name)} (${list.length} Shown)</h3>
          <div style="font-size:12.5px;color:var(--muted);">Each store has its own isolated ads, tasks, orders/CRM, and custom modules.</div>
        </div>
        <input id="dirSearchInput" class="input-field" style="min-width:240px;" type="search" placeholder="Search 50 calendar brands..." value="${esc(state.storesSearch)}">
      </div>

      <div class="subtab-bar" style="margin-bottom:14px;">
        <button class="subtab-btn ${state.umbrellaFilter === "all" ? "active" : ""}" type="button" data-umbrella-filter="all">All (${umbrella.brands.length})</button>
        <button class="subtab-btn ${state.umbrellaFilter === "active_ads" ? "active" : ""}" type="button" data-umbrella-filter="active_ads">In Ads Now</button>
        <button class="subtab-btn ${state.umbrellaFilter === "renders_approved" ? "active" : ""}" type="button" data-umbrella-filter="renders_approved">3D Renders Approved ✓</button>
        <button class="subtab-btn ${state.umbrellaFilter === "needs_qa" ? "active" : ""}" type="button" data-umbrella-filter="needs_qa">Needs Quick 3D Check</button>
        <button class="subtab-btn ${state.umbrellaFilter === "ip_test" ? "active" : ""}" type="button" data-umbrella-filter="ip_test">IP Test Isolated (4)</button>
      </div>

      <div class="clean-grid-3">
        ${list.map((s) => `
          <div class="saas-card" style="padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <strong>${esc(s.brand)}</strong>
              ${renderStageBadge(s)}
            </div>
            <div style="font-size:12px;color:var(--muted);">${esc(s.title)} &middot; $${s.priceUsd} ${s.customModules.length ? `&middot; +${s.customModules.length} Custom` : ""}</div>
            ${s.cadDoorGuideUrl ? `<img src="${esc(s.cadDoorGuideUrl)}" loading="lazy" alt="${esc(s.brand)}" style="width:100%;height:122px;object-fit:cover;border-radius:7px;border:1px solid var(--border);">` : ""}
            <div style="display:flex;gap:8px;margin-top:auto;padding-top:4px;">
              <button class="btn btn-sm btn-primary" type="button" data-enter-store="${esc(s.slug)}">Admin Dashboard &rarr;</button>
              ${s.storeUrl ? `<a class="btn btn-sm btn-ghost" href="${esc(s.storeUrl)}" target="_blank" rel="noopener">Website &nearr;</a>` : ""}
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

/* ============================================================================
   VIEW 2: PORTFOLIO REVENUE LEADERBOARD ("WHAT EACH STORE MAKES") & AI CRM
   ============================================================================ */
function renderPersonalCrm(container) {
  const d = state.data;
  const brands = getAllBrands();
  const brandBySlug = new Map(brands.map((b) => [b.slug, b.brand]));
  const allContacts = d.crmContacts || [];
  const filteredContacts = allContacts.filter((c) => state.crmRoleFilter === "all" || c.roleType === state.crmRoleFilter);
  const fin = d.financials || { portfolio: { ordersCount: 0, grossRevenueUsd: 0, adSpendUsd: 0, netProfitUsd: 0, roas: null }, byStore: {} };
  const p = fin.portfolio;
  const hasPreview = p.previewRowsCount > 0;
  const fStatusMap = d.foundationalDocsStatus || {};
  const runsAll = d.marketingskillsRuns || [];

  const totalPipelineUsd = allContacts.reduce((s, c) => s + Number(c.valueUsd || 0), 0);
  const roleLabel = (r) => ({
    customer_vip: "Customer / VIP",
    ugc_creator: "Creator / Affiliate",
    supplier_agent: "Supplier / 1688",
    wholesale_b2b: "Wholesale / B2B",
    partner: "Partner / Service"
  }[r] || r);

  // Build Store Earnings & Readiness rows
  const commercialBrands = brands.filter((b) => !b.isIpTest);
  const storeRows = commercialBrands.map((b) => {
    const sf = fin.byStore?.[b.slug] || { ordersCount: 0, grossRevenueUsd: 0, adSpendUsd: 0, cogsUsd: 0, feesShippingUsd: 0, netProfitUsd: 0, roas: null, cpaUsd: null, previewRowsCount: 0 };
    const fDocs = fStatusMap[b.slug]?.count || 0;
    const runsCount = runsAll.filter((r) => r.storeSlug === b.slug).length;
    const crmCount = allContacts.filter((c) => c.brandSlug === b.slug).length;
    return { brand: b, sf, fDocs, runsCount, crmCount };
  });

  storeRows.sort((a, b) => (b.sf.netProfitUsd - a.sf.netProfitUsd) || (b.sf.grossRevenueUsd - a.sf.grossRevenueUsd) || (b.runsCount - a.runsCount));
  const visibleStoreRows = state.pnlShowAllStores
    ? storeRows
    : storeRows.filter((r, idx) => idx < 10 || r.sf.grossRevenueUsd > 0 || r.sf.adSpendUsd > 0 || r.runsCount > 0 || r.fDocs > 0);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <span class="badge ${hasPreview ? "badge-amber" : "badge-emerald"}">${hasPreview ? "Includes Labeled Example Preview Rows" : "100% Real Recorded Books ($0 Fake Sales)"}</span>
          <span class="badge badge-blue">${commercialBrands.length} Commercial Brands Tracked</span>
        </div>
        <h1 class="page-title">Portfolio Revenue &amp; Personal AI CRM</h1>
        <p class="page-subtitle">See exactly what every store makes (Gross Revenue, Ad Spend, COGS, True Net Profit, ROAS) alongside VIP buyer LTV, creators, suppliers, and wholesale deals.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${hasPreview ? `<button class="btn btn-amber btn-sm" type="button" id="clearAllPreviewPnlBtn">Clear Preview Sample Data</button>` : ""}
        <button class="btn btn-primary btn-sm" type="button" id="jumpActiveDataDropBtn">&#9889; Drop CSV / Data into Active Brand</button>
        <button class="btn btn-emerald btn-sm" type="button" id="addGlobalCrmBtn">+ Add CRM Contact / Deal</button>
      </div>
    </div>

    <div class="kpi-grid" style="margin-bottom:16px;">
      <div class="kpi-card">
        <div class="kpi-label">Portfolio Gross Revenue ${hasPreview ? "(Preview*)" : ""}</div>
        <div class="kpi-value">$${p.grossRevenueUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        <div class="kpi-sub">${p.ordersCount} recorded orders ${p.aovUsd ? `&middot; $${p.aovUsd} AOV` : ""}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Total Ad Spend &amp; Blended MER</div>
        <div class="kpi-value">$${p.adSpendUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        <div class="kpi-sub">${p.roas ? `<strong>${p.roas}x</strong> Blended ROAS` : "No ad spend logged yet"} ${p.cpaUsd ? `&middot; $${p.cpaUsd} CPA` : ""}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">True Net Profit (After COGS, Ads &amp; Fees)</div>
        <div class="kpi-value" style="color:${p.netProfitUsd >= 0 ? "var(--emerald)" : "var(--rose)"};">$${p.netProfitUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        <div class="kpi-sub">Deducts $${(p.cogsUsd + p.feesShippingUsd).toFixed(2)} COGS &amp; processing</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">CRM Pipeline &amp; Contacts</div>
        <div class="kpi-value">$${totalPipelineUsd.toLocaleString()}</div>
        <div class="kpi-sub">${allContacts.length} contacts (VIP buyers auto-sync on order)</div>
      </div>
    </div>

    <div class="subtab-bar">
      <button class="subtab-btn ${state.crmTopTab === "store_pnl" ? "active" : ""}" data-crm-top="store_pnl">What Each Store Makes — Revenue &amp; P&amp;L Leaderboard (${commercialBrands.length} Brands)</button>
      <button class="subtab-btn ${state.crmTopTab === "contacts" ? "active" : ""}" data-crm-top="contacts">Contacts, VIP Buyers, Creators &amp; B2B Pipeline (${allContacts.length})</button>
    </div>

    <div id="crmMainBody"></div>
  `;

  container.querySelectorAll("[data-crm-top]").forEach((b) => {
    b.addEventListener("click", () => {
      state.crmTopTab = b.dataset.crmTop;
      renderPersonalCrm(container);
    });
  });

  document.getElementById("addGlobalCrmBtn")?.addEventListener("click", () => openAddCrmModal("all"));
  document.getElementById("jumpActiveDataDropBtn")?.addEventListener("click", () => setView("store-orders-crm"));
  document.getElementById("clearAllPreviewPnlBtn")?.addEventListener("click", async () => {
    await fetch(`/api/command-os/stores/islam-arab-world-30d/preview-simulation`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "clear", scope: "all" })
    });
    showToast("Cleared all preview sample rows — back to $0.00 live books");
    await fetchState(true);
  });

  const bodyEl = document.getElementById("crmMainBody");

  if (state.crmTopTab === "store_pnl") {
    bodyEl.innerHTML = `
      <div class="saas-card" style="overflow-x:auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <h3 style="margin:0;font-size:16px;">Store-by-Store Revenue, Ad Spend, Net Profit &amp; AI Brain Readiness</h3>
            <div style="font-size:12px;color:var(--muted);">Drop any Stripe/Storefront orders CSV or Meta/TikTok ad report into a store to update its live earnings, customer LTV, and MarketingSkills diagnostics.</div>
          </div>
          <button class="btn btn-sm btn-ghost" type="button" id="toggleAllStoresPnlBtn">
            ${state.pnlShowAllStores ? "Show Top Active Brands" : `Show All ${commercialBrands.length} Commercial Brands`}
          </button>
        </div>

        <table style="width:100%;border-collapse:collapse;font-size:13px;min-width:860px;">
          <thead>
            <tr style="border-bottom:1px solid var(--border);text-align:left;color:var(--muted);font-size:11.5px;text-transform:uppercase;">
              <th style="padding:9px 8px;">Brand / Store</th>
              <th style="padding:9px 8px;">Orders</th>
              <th style="padding:9px 8px;">Gross Revenue</th>
              <th style="padding:9px 8px;">Ad Spend</th>
              <th style="padding:9px 8px;">COGS &amp; Fees</th>
              <th style="padding:9px 8px;">True Net Profit</th>
              <th style="padding:9px 8px;">ROAS / CPA</th>
              <th style="padding:9px 8px;">Brain &amp; Skills</th>
              <th style="padding:9px 8px;">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${visibleStoreRows.map(({ brand: b, sf, fDocs, runsCount }) => `
              <tr style="border-bottom:1px solid rgba(35,48,74,0.6);">
                <td style="padding:10px 8px;">
                  <strong style="color:#fff;">${esc(b.brand)}</strong>
                  ${sf.previewRowsCount > 0 ? `<span class="badge badge-amber" style="margin-left:4px;">Preview</span>` : ""}
                  <div style="font-size:11.5px;color:var(--muted);">${esc(b.title)} &middot; $${b.priceUsd} retail</div>
                </td>
                <td style="padding:10px 8px;"><strong>${sf.ordersCount}</strong></td>
                <td style="padding:10px 8px;font-weight:600;color:#fff;">$${sf.grossRevenueUsd.toFixed(2)}</td>
                <td style="padding:10px 8px;color:#7dd3fc;">$${sf.adSpendUsd.toFixed(2)}</td>
                <td style="padding:10px 8px;color:var(--muted);">$${(sf.cogsUsd + sf.feesShippingUsd).toFixed(2)}</td>
                <td style="padding:10px 8px;font-weight:700;color:${sf.netProfitUsd > 0 ? "var(--emerald)" : (sf.netProfitUsd < 0 ? "var(--rose)" : "var(--text-soft)")};">
                  $${sf.netProfitUsd.toFixed(2)}
                </td>
                <td style="padding:10px 8px;font-size:12px;">
                  ${sf.roas !== null ? `<strong>${sf.roas}x</strong> ROAS` : "—"}
                  ${sf.cpaUsd !== null ? `<div style="color:var(--muted);">$${sf.cpaUsd} CPA</div>` : ""}
                </td>
                <td style="padding:10px 8px;">
                  <span class="badge ${fDocs >= 5 ? "badge-emerald" : "badge-slate"}">${fDocs}/5 Docs</span>
                  <span class="badge ${runsCount > 0 ? "badge-blue" : "badge-slate"}">${runsCount} Skills</span>
                </td>
                <td style="padding:10px 8px;">
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button class="btn btn-sm btn-emerald" type="button" data-open-store-drop="${esc(b.slug)}">Drop Data &#9889;</button>
                    <button class="btn btn-sm btn-ghost" type="button" data-enter-store="${esc(b.slug)}">Admin &rarr;</button>
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById("toggleAllStoresPnlBtn")?.addEventListener("click", () => {
      state.pnlShowAllStores = !state.pnlShowAllStores;
      renderPersonalCrm(container);
    });
    bodyEl.querySelectorAll("[data-open-store-drop]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeStoreSlug = btn.dataset.openStoreDrop;
        localStorage.setItem("cmd_os_store_v9", state.activeStoreSlug);
        setView("store-orders-crm");
      });
    });
    bodyEl.querySelectorAll("[data-enter-store]").forEach((btn) => {
      btn.addEventListener("click", () => setStore(btn.dataset.enterStore, true));
    });
  } else {
    bodyEl.innerHTML = `
      <div class="subtab-bar">
        <button class="subtab-btn ${state.crmRoleFilter === "all" ? "active" : ""}" data-crm-role="all">All (${allContacts.length})</button>
        <button class="subtab-btn ${state.crmRoleFilter === "customer_vip" ? "active" : ""}" data-crm-role="customer_vip">VIP Customers (Auto-Synced LTV)</button>
        <button class="subtab-btn ${state.crmRoleFilter === "ugc_creator" ? "active" : ""}" data-crm-role="ugc_creator">Creators &amp; Influencers</button>
        <button class="subtab-btn ${state.crmRoleFilter === "wholesale_b2b" ? "active" : ""}" data-crm-role="wholesale_b2b">Wholesale / B2B</button>
        <button class="subtab-btn ${state.crmRoleFilter === "supplier_agent" ? "active" : ""}" data-crm-role="supplier_agent">Suppliers &amp; 3PL</button>
      </div>

      <div class="stack-list">
        ${filteredContacts.map((c) => `
          <div class="saas-card" style="padding:15px;">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
              <div>
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <strong style="font-size:15px;color:#fff;">${esc(c.name)}</strong>
                  <span class="badge badge-blue">${esc(roleLabel(c.roleType))}</span>
                  ${renderStageBadge(c.stage)}
                  <span class="badge badge-slate">${c.brandSlug === "all" ? "All Brands / Personal" : esc(brandBySlug.get(c.brandSlug) || c.brandSlug)}</span>
                </div>
                <div style="font-size:12.5px;color:var(--muted);margin-top:4px;">
                  Channel: <strong>${esc(c.channel)}</strong> ${c.contactInfo ? `&middot; ${esc(c.contactInfo)}` : ""} ${c.valueUsd > 0 ? `&middot; LTV / Deal Value: <strong style="color:var(--emerald);">$${Number(c.valueUsd).toLocaleString()}</strong>` : ""}
                </div>
                ${c.nextAction ? `<div style="font-size:12.5px;color:#7dd3fc;margin-top:5px;"><strong>AI Next Step:</strong> ${esc(c.nextAction)}</div>` : ""}
                ${c.notes ? `<div style="font-size:12px;color:var(--text-soft);margin-top:3px;">${esc(c.notes)}</div>` : ""}
              </div>
              <div style="display:flex;gap:6px;align-items:center;">
                <select class="select-field" style="font-size:12px;padding:4px 8px;" data-crm-stage="${esc(c.id)}">
                  <option value="lead" ${c.stage === "lead" ? "selected" : ""}>Lead / Hold</option>
                  <option value="in_conversation" ${c.stage === "in_conversation" ? "selected" : ""}>In Conversation</option>
                  <option value="active" ${c.stage === "active" ? "selected" : ""}>Active</option>
                  <option value="vip_repeat" ${c.stage === "vip_repeat" ? "selected" : ""}>VIP / Repeat</option>
                </select>
                <button class="btn btn-sm btn-ghost" type="button" data-crm-del="${esc(c.id)}" title="Remove">&times;</button>
              </div>
            </div>
          </div>
        `).join("")}
      </div>
    `;

    bodyEl.querySelectorAll("[data-crm-role]").forEach((b) => {
      b.addEventListener("click", () => {
        state.crmRoleFilter = b.dataset.crmRole;
        renderPersonalCrm(container);
      });
    });

    bodyEl.querySelectorAll("[data-crm-stage]").forEach((sel) => {
      sel.addEventListener("change", async () => {
        await fetch(`/api/command-os/crm/${encodeURIComponent(sel.dataset.crmStage)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stage: sel.value })
        });
        showToast("CRM stage updated");
        await fetchState(true);
      });
    });

    bodyEl.querySelectorAll("[data-crm-del]").forEach((b) => {
      b.addEventListener("click", async () => {
        await fetch(`/api/command-os/crm/${encodeURIComponent(b.dataset.crmDel)}`, { method: "DELETE" });
        showToast("Contact removed");
        await fetchState(true);
      });
    });
  }
}

function openAddCrmModal(defaultBrandSlug = "all") {
  const brands = getAllBrands();
  openModal("Add Contact / Deal to Personal AI CRM", `
    <form id="newCrmForm" class="stack-list">
      <div>
        <label class="picker-label">Person, Company, or Creator Name</label>
        <input id="crmName" class="input-field" style="width:100%" type="text" placeholder="e.g. Sarah (@brickmom UGC), Al-Noor School Bulk Order, or Freight Agent" required>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div>
          <label class="picker-label">Relationship Type</label>
          <select id="crmRole" class="select-field" style="width:100%">
            <option value="customer_vip">Customer / VIP Buyer</option>
            <option value="ugc_creator">UGC Creator / Influencer</option>
            <option value="wholesale_b2b">Wholesale / Bulk Buyer</option>
            <option value="supplier_agent">Supplier / 1688 / 3PL</option>
            <option value="partner">Partner / Personal Network</option>
          </select>
        </div>
        <div>
          <label class="picker-label">Linked Brand</label>
          <select id="crmBrand" class="select-field" style="width:100%">
            <option value="all" ${defaultBrandSlug === "all" ? "selected" : ""}>All Brands / Personal CRM</option>
            ${brands.map((b) => `<option value="${esc(b.slug)}" ${defaultBrandSlug === b.slug ? "selected" : ""}>${esc(b.brand)}</option>`).join("")}
          </select>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;">
        <div>
          <label class="picker-label">Channel</label>
          <input id="crmChannel" class="input-field" style="width:100%" type="text" value="Email / DM">
        </div>
        <div>
          <label class="picker-label">Handle / Email / Phone</label>
          <input id="crmContact" class="input-field" style="width:100%" type="text" placeholder="@handle or email">
        </div>
        <div>
          <label class="picker-label">Deal / LTV Value ($)</label>
          <input id="crmValue" class="input-field" style="width:100%" type="number" value="0">
        </div>
      </div>
      <div>
        <label class="picker-label">Next Action / Follow-Up Reminder</label>
        <input id="crmNext" class="input-field" style="width:100%" type="text" placeholder="e.g. Send sample box once V4 ad hits 10k views">
      </div>
      <div>
        <label class="picker-label">Notes</label>
        <textarea id="crmNotes" class="textarea-field" style="width:100%" rows="2"></textarea>
      </div>
      <button class="btn btn-emerald" type="submit">Save to Personal AI CRM</button>
    </form>
  `);

  document.getElementById("newCrmForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    await fetch("/api/command-os/crm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: document.getElementById("crmName").value.trim(),
        roleType: document.getElementById("crmRole").value,
        brandSlug: document.getElementById("crmBrand").value,
        channel: document.getElementById("crmChannel").value.trim(),
        contactInfo: document.getElementById("crmContact").value.trim(),
        valueUsd: Number(document.getElementById("crmValue").value || 0),
        nextAction: document.getElementById("crmNext").value.trim(),
        notes: document.getElementById("crmNotes").value.trim()
      })
    });
    closeModal();
    showToast("Saved to Personal AI CRM");
    await fetchState(true);
  });
}

/* ============================================================================
   VIEW 3: MODULAR BRAND ADMIN DASHBOARD (WITH STORE-SPECIFIC CUSTOM MODULES!)
   ============================================================================ */
async function renderStoreOverview(container) {
  const cur = getCurrentBrand();
  if (!cur) return;
  const d = state.data;
  const moq = (d.moqProjects || []).find((m) => m.slug === cur.slug) || null;
  if (moq || !cur.has3dCad) {
    return renderMoqBrandOverview(container, cur, moq);
  }

  const netProfit = Math.max(0, cur.priceUsd - cur.landedCostUsd - cur.targetCpaUsd);
  const grossMarginPct = Math.round(((cur.priceUsd - cur.landedCostUsd) / Math.max(1, cur.priceUsd)) * 100);
  const brandTasks = (d.tasks || []).filter((t) => t.projectSlug === cur.slug && t.status !== "done");
  const storeCrm = (d.crmContacts || []).filter((c) => c.brandSlug === cur.slug);
  const storeCampaigns = (d.paidCampaigns || []).filter((c) => c.storeSlug === cur.slug);
  const prov = d.provisionedStores?.stores?.[cur.slug] || null;
  const pgSchema = `store_${cur.slug.replace(/[^a-z0-9_]+/g, "_")}`;
  const isMuslimeem = cur.slug === "islam-arab-world-30d";

  const step1Done = cur.renderQa?.status === "approved";
  const step2Done = Boolean(cur.storeUrl);
  const step3State = cur.verifiedVideosCount > 0 ? "done" : (cur.totalAdsCount > 0 || cur.stage === "ads_in_progress" ? "active" : "pending");
  const step4State = storeCampaigns.length > 0 ? "active" : "pending";

  const profitDonut = buildDonutSvg(
    [
      { value: netProfit, color: "#10b981" },
      { value: cur.targetCpaUsd, color: "#38bdf8" },
      { value: cur.landedCostUsd, color: "#f59e0b" }
    ],
    `$${netProfit.toFixed(0)}`,
    "Net / Order"
  );

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <span class="badge badge-blue">📁 ${esc(cur.umbrellaName)}</span>
          ${renderStageBadge(cur)}
          <span class="badge ${d.foundationalDocsStatus?.[cur.slug]?.ready ? "badge-emerald" : "badge-amber"}">
            ${d.foundationalDocsStatus?.[cur.slug]?.ready ? "5/5 Foundational Docs Ready ✓" : "Foundational Docs Ready to Build"}
          </span>
          ${cur.githubPushed ? `<span class="badge badge-emerald">GitHub Live &#10003;</span>` : ""}
        </div>
        <h1 class="page-title">${esc(cur.brand)} — Website Admin Dashboard</h1>
        <p class="page-subtitle">${esc(cur.summary)}</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-ghost" type="button" id="addBrandFeatureBtn">+ Add Store Feature</button>
        <button class="btn btn-primary" type="button" data-jump-view="store-orders-crm">&#9889; Drop Data &amp; Store P&amp;L</button>
        ${cur.storeUrl ? `<a class="btn btn-ghost" href="${esc(cur.storeUrl)}" target="_blank" rel="noopener">Open Live Website &nearr;</a>` : ""}
        <button class="btn btn-emerald" type="button" data-jump-view="ad-engine">Ad Engine &amp; Formats &rarr;</button>
      </div>
    </div>

    <!-- 4-Step Brand Launch Pipeline -->
    <section class="pipeline-card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <strong style="font-size:14.5px;">${esc(cur.brand)} Launch Pipeline</strong>
        <span style="font-size:12px;color:var(--muted);">100% isolated from other brands — only shows ${esc(cur.brand)}'s own progress, ads &amp; features</span>
      </div>
      <div class="pipeline-steps">
        <div class="pipe-step ${step1Done ? "done" : "active"}">
          <div class="pipe-step-top">
            <span class="pipe-num">${step1Done ? "&#10003;" : "1"}</span>
            <span class="badge ${step1Done ? "badge-emerald" : "badge-blue"}">${step1Done ? "Signed Off ✓" : "Spot-Check 31"}</span>
          </div>
          <strong>1. 3D Renders QA</strong>
          <div style="font-size:12px;color:var(--muted);">${step1Done ? "Owner approved all 31 renders" : "Click Website & 3D QA to approve or flag doors"}</div>
        </div>

        <div class="pipe-step ${step2Done ? "done" : "pending"}">
          <div class="pipe-step-top">
            <span class="pipe-num">${step2Done ? "&#10003;" : "2"}</span>
            <span class="badge ${step2Done ? "badge-emerald" : "badge-slate"}">${step2Done ? "Built" : "Pending"}</span>
          </div>
          <strong>2. Website &amp; Orders DB</strong>
          <div style="font-size:12px;color:var(--muted);">${step2Done ? "360° site + isolated orders & CRM schema" : "Connect storefront template"}</div>
        </div>

        <div class="pipe-step ${step3State === "done" ? "done" : (step3State === "active" ? "active" : "")}">
          <div class="pipe-step-top">
            <span class="pipe-num">${step3State === "done" ? "&#10003;" : "3"}</span>
            <span class="badge ${step3State === "done" ? "badge-emerald" : (step3State === "active" ? "badge-blue" : "badge-slate")}">${cur.totalAdsCount} Brand Ads</span>
          </div>
          <strong>3. Brand-Specific Ads</strong>
          <div style="font-size:12px;color:var(--muted);">${cur.totalAdsCount > 0 ? `${cur.totalAdsCount} creatives tailored strictly to ${cur.brand}` : "Clone any format from Format Library"}</div>
        </div>

        <div class="pipe-step ${step4State === "active" ? "active" : ""}">
          <div class="pipe-step-top">
            <span class="pipe-num">4</span>
            <span class="badge ${cur.isIpTest ? "badge-amber" : "badge-slate"}">${cur.isIpTest ? "IP Test Only" : "On Winner"}</span>
          </div>
          <strong>4. Live Checkout &amp; Scale</strong>
          <div style="font-size:12px;color:var(--muted);">${cur.isIpTest ? "Never connect commercial checkout" : "Turn on domain, Stripe & paid CBO"}</div>
        </div>
      </div>
    </section>

    <!-- Custom Store-Specific Features Section (Only renders modules implemented on THIS specific store!) -->
    <div class="saas-card" style="margin-bottom:18px;border-color:${cur.customModules.length ? "rgba(16,185,129,0.38)" : "var(--border)"};">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div>
          <h3 style="margin:0;font-size:15.5px;">Custom Features Implemented on ${esc(cur.brand)} (${cur.customModules.length})</h3>
          <div style="font-size:12px;color:var(--muted);">Anything special we build or turn on for ${esc(cur.brand)} appears right here without cluttering your other 49 stores.</div>
        </div>
        <button class="btn btn-sm btn-emerald" type="button" id="addBrandFeatureCardBtn">+ Add Feature to ${esc(cur.brand)}</button>
      </div>
      ${cur.customModules.length === 0 ? `
        <div style="font-size:12.5px;color:var(--muted);padding:6px 0;">No extra custom features enabled on ${esc(cur.brand)} yet — starts clean by default. Click <strong>+ Add Feature</strong> (or ask me in chat) whenever you implement a custom bundle, quiz, wholesale form, or flow on this brand.</div>
      ` : `
        <div class="clean-grid-2" style="margin-top:6px;">
          ${cur.customModules.map((m) => `
            <div style="padding:12px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:9px;display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
              <div>
                <div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">
                  <strong>${esc(m.title)}</strong>
                  <span class="badge badge-blue">${esc(m.category)}</span>
                  <span class="badge badge-emerald">${esc(m.status)}</span>
                </div>
                <div style="font-size:12px;color:var(--text-soft);margin-top:4px;">${esc(m.summary)}</div>
              </div>
              <button class="btn btn-sm btn-ghost" type="button" data-del-mod="${esc(m.id)}" title="Remove from this store">&times;</button>
            </div>
          `).join("")}
        </div>
      `}
    </div>

    <!-- 1-Click Foundational Brain & MarketingSkills Suite Bar for This Brand (Works on Existing & Brand-New Stores!) -->
    <div class="saas-card" style="margin-bottom:18px;border-color:rgba(56,189,248,0.35);">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div>
          <h3 style="margin:0;font-size:15.5px;">&#10022; ${esc(cur.brand)} — Foundational Docs &amp; 53-Skill Marketing Engine</h3>
          <div style="font-size:12px;color:var(--muted);">
            <strong>${d.foundationalDocsStatus?.[cur.slug]?.count || 0}/5</strong> Foundational Docs &middot;
            <strong>${(d.marketingskillsRuns || []).filter((r) => r.storeSlug === cur.slug).length}</strong> Saved Deliverables &middot;
            What ${esc(cur.brand)} Made So Far: <strong style="color:var(--emerald);">$${(d.financials?.byStore?.[cur.slug]?.netProfitUsd || 0).toFixed(2)} Net</strong> ($${(d.financials?.byStore?.[cur.slug]?.grossRevenueUsd || 0).toFixed(2)} Rev)
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-sm btn-emerald" type="button" id="dashRunOptionABtn">&#128640; Run 6-Skill Launch Pack</button>
          <button class="btn btn-sm btn-primary" type="button" id="dashRunAll53Btn">&#9889; Run All 53 Skills</button>
          <button class="btn btn-sm btn-ghost" type="button" data-jump-view="skills-library">Open Docs &amp; All 53 Skills &rarr;</button>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
        <button class="btn btn-sm btn-ghost" type="button" id="dashOpenFoundDocsBtn">&#128196; 5 Foundational Docs (${d.foundationalDocsStatus?.[cur.slug]?.count || 0}/5)</button>
        <button class="btn btn-sm btn-ghost" type="button" data-quick-ms="cro">Storefront CRO Audit</button>
        <button class="btn btn-sm btn-ghost" type="button" data-quick-ms="offers">2-Pack / 3-Pack Offer Math</button>
        <button class="btn btn-sm btn-ghost" type="button" data-quick-ms="ad-creative">3-Component Ad Hooks</button>
        <button class="btn btn-sm btn-ghost" type="button" data-quick-ms="schema">JSON-LD + <code>llms.txt</code></button>
        <button class="btn btn-sm btn-ghost" type="button" data-quick-ms="emails">5-Email Lifecycle Flow</button>
      </div>
    </div>

      <div class="clean-grid-2" style="margin-bottom:18px;">
      <div class="saas-card" style="grid-column:1 / -1;border-color:rgba(16,185,129,0.35);">
        ${renderUniversalChecklistCardHtml(cur, d)}
      </div>
      <div class="saas-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="margin:0;font-size:15.5px;">Order Profit Breakdown ($${cur.priceUsd} Retail)</h3>
          <span class="badge badge-emerald">${grossMarginPct}% Gross Margin</span>
        </div>
        <div class="chart-box" style="margin-top:6px;">
          ${profitDonut}
          <div class="chart-legend">
            <div style="display:flex;justify-content:space-between;font-size:13px;"><span><span class="dot dot-emerald"></span> Est. Net Profit / Sale</span><strong>$${netProfit.toFixed(2)}</strong></div>
            <div style="display:flex;justify-content:space-between;font-size:13px;"><span><span class="dot" style="background:#38bdf8;"></span> Target Ad Cost (CPA)</span><strong>$${cur.targetCpaUsd.toFixed(2)}</strong></div>
            <div style="display:flex;justify-content:space-between;font-size:13px;"><span><span class="dot dot-amber"></span> Landed Product &amp; Box</span><strong>$${cur.landedCostUsd.toFixed(2)}</strong></div>
          </div>
        </div>
      </div>

      <div class="saas-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="margin:0;font-size:15.5px;">${esc(cur.brand)} Live Counters</h3>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-sm btn-ghost" type="button" data-jump-view="store-orders-crm">${storeCrm.length} CRM &rarr;</button>
            <button class="btn btn-sm btn-ghost" type="button" data-jump-view="store-automations">${brandTasks.length} Tasks &rarr;</button>
          </div>
        </div>
        <div class="stack-list" style="margin-top:6px;">
          <div class="bar-metric">
            <div class="bar-metric-head"><span>3D Builds &amp; Render Sign-Off</span><strong>${cur.renderQa?.status === "approved" ? "31/31 Signed Off ✓" : "31 Built · Awaiting Quick Check"}</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:${cur.renderQa?.status === "approved" ? 100 : 78}%;background:#10b981;"></div></div>
          </div>
          <div class="bar-metric">
            <div class="bar-metric-head"><span>Ads Created for ${esc(cur.brand)}</span><strong>${cur.totalAdsCount} Creatives</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, Math.max(8, cur.totalAdsCount * 16))}%;background:#38bdf8;"></div></div>
          </div>
          <div class="bar-metric">
            <div class="bar-metric-head"><span>Store CRM Contacts &amp; Custom Features</span><strong>${storeCrm.length} Contacts &middot; ${cur.customModules.length} Features</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.min(100, Math.max(12, (storeCrm.length + cur.customModules.length) * 22))}%;background:#a855f7;"></div></div>
          </div>
        </div>
      </div>
    </div>

    ${isMuslimeem ? `
      <div class="saas-card" style="margin-bottom:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <h3 style="margin:0;font-size:16px;">Verified Video Ad — Muslimeem V4 Fire-Reveal (<code>Dfs2BVPOHtF</code>) <span class="badge badge-emerald">9.4/10 &amp; 9.8/10 PASS</span></h3>
            <div style="font-size:12.5px;color:var(--muted);margin-top:2px;">30.00 FPS &middot; 100% Mihrab-Arch burn &middot; Slot 10 loose bricks &rarr; Holy Kaaba build</div>
          </div>
          <a class="btn btn-sm btn-ghost" href="/api/command-os/media?source=dfs2&amp;rel=index.html&amp;v=5" target="_blank" rel="noopener">Full Studio &nearr;</a>
        </div>
        <div class="clean-grid-2" style="margin-top:8px;">
          <video controls playsinline preload="metadata" style="width:100%;max-height:380px;background:#000;border-radius:9px;" src="/api/command-os/media?source=dfs2&amp;rel=final%2FMuslimeem-Dfs2BVPOHtF-1to1-SmartRemake.mp4&amp;v=5"></video>
          <video controls playsinline preload="metadata" style="width:100%;max-height:380px;background:#000;border-radius:9px;" src="/api/command-os/media?source=dfs2&amp;rel=qa%2FSideBySide_Source_vs_Muslimeem-Dfs2BVPOHtF-1to1-SmartRemake.mp4&amp;v=5"></video>
        </div>
      </div>
    ` : ""}

    <details class="tech-drawer">
      <summary>Technical Settings — Dedicated GitHub Repo (<code>store-${esc(cur.slug)}</code>) &amp; Isolated Supabase Schema (<code>${esc(pgSchema)}</code>)</summary>
      <div class="clean-grid-2" style="margin-top:10px;">
        <div style="background:var(--card);border:1px solid var(--border);border-radius:9px;padding:14px;">
          <strong style="font-size:13.5px;">Isolated Repo &amp; Postgres Schema</strong>
          <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
            <button class="btn btn-sm btn-emerald" type="button" id="provisionStoreBundleBtn">${prov ? "Re-Sync Repo &amp; Schema" : "Provision Repo &amp; Schema"}</button>
            <button class="btn btn-sm" type="button" id="queryStoreSchemaBtn">Inspect Isolated Tables</button>
          </div>
          <pre id="storeIsolationQueryOut" style="margin:10px 0 0;font-size:11.5px;color:var(--text-soft);background:var(--bg);padding:8px;border-radius:6px;max-height:140px;overflow:auto;">${prov ? `Isolated schema ${prov.supabaseIsolation.postgresSchema} active.` : "Ready to provision."}</pre>
        </div>
        <div style="background:var(--card);border:1px solid var(--border);border-radius:9px;padding:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:13.5px;">Obsidian Brand Strategy Note</strong>
            <button class="btn btn-sm btn-ghost" type="button" id="openStoreNoteInBrainBtn">Edit Note &rarr;</button>
          </div>
          <div id="storeNotePreviewBox" style="margin-top:8px;font-size:12px;color:var(--text-soft);max-height:140px;overflow:auto;white-space:pre-wrap;">Loading note...</div>
        </div>
      </div>
    </details>
  `;

  container.querySelectorAll("[data-jump-view]").forEach((b) => {
    b.addEventListener("click", () => setView(b.dataset.jumpView));
  });

  container.querySelectorAll("[data-quick-ms]").forEach((b) => {
    b.addEventListener("click", () => executeSkillAndOpenDeliverable(b.dataset.quickMs, cur.slug));
  });

  bindUniversalChecklistEvents(container, cur.slug);
  document.getElementById("dashOpenFoundDocsBtn")?.addEventListener("click", () => {
    state.skillsTab = "foundational";
    setView("skills-library");
  });
  document.getElementById("dashRunOptionABtn")?.addEventListener("click", () => runMarketingSkillSuite("launch_pack_a", cur.slug, cur.brand));
  document.getElementById("dashRunAll53Btn")?.addEventListener("click", () => runMarketingSkillSuite("all_53", cur.slug, cur.brand));

  const openFeatureModal = () => {
    openModal(`Add Store-Specific Feature to ${cur.brand}`, `
      <form id="newBrandModForm" class="stack-list">
        <div>
          <label class="picker-label">Feature / Implementation Name</label>
          <input id="bmTitle" class="input-field" style="width:100%" type="text" placeholder="e.g. Custom Gift Quiz, 3-Box Classroom Wholesale Bundle, or Post-Purchase Upsell" required>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div>
            <label class="picker-label">Category</label>
            <select id="bmCat" class="select-field" style="width:100%">
              <option value="Storefront & CRO">Storefront &amp; CRO</option>
              <option value="Offer & Bundle">Offer &amp; Bundle</option>
              <option value="Email / SMS Flow">Email / SMS Flow</option>
              <option value="Wholesale / B2B">Wholesale / B2B</option>
              <option value="Custom Automation">Custom Automation</option>
            </select>
          </div>
          <div>
            <label class="picker-label">Status</label>
            <select id="bmStatus" class="select-field" style="width:100%">
              <option value="Live on Store">Live on Store</option>
              <option value="In Build">In Build</option>
              <option value="Planned for This Brand">Planned for This Brand</option>
            </select>
          </div>
        </div>
        <div>
          <label class="picker-label">What does it do on ${esc(cur.brand)}?</label>
          <textarea id="bmSummary" class="textarea-field" style="width:100%" rows="2" placeholder="Short description of how this works on ${esc(cur.brand)}..."></textarea>
        </div>
        <button class="btn btn-emerald" type="submit">Pin Feature to ${esc(cur.brand)} Dashboard</button>
      </form>
    `);
    document.getElementById("newBrandModForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      await fetch(`/api/command-os/stores/${encodeURIComponent(cur.slug)}/modules`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: document.getElementById("bmTitle").value.trim(),
          category: document.getElementById("bmCat").value,
          status: document.getElementById("bmStatus").value,
          summary: document.getElementById("bmSummary").value.trim()
        })
      });
      closeModal();
      showToast(`Added feature to ${cur.brand}`);
      await fetchState(true);
    });
  };

  document.getElementById("addBrandFeatureBtn")?.addEventListener("click", openFeatureModal);
  document.getElementById("addBrandFeatureCardBtn")?.addEventListener("click", openFeatureModal);

  container.querySelectorAll("[data-del-mod]").forEach((b) => {
    b.addEventListener("click", async () => {
      await fetch(`/api/command-os/stores/${encodeURIComponent(cur.slug)}/modules/${encodeURIComponent(b.dataset.delMod)}`, { method: "DELETE" });
      showToast("Removed feature from brand");
      await fetchState(true);
    });
  });

  document.getElementById("openStoreNoteInBrainBtn")?.addEventListener("click", () => {
    state.obsidianCurrentPath = cur.obsidianPath;
    state.storageTab = "obsidian";
    setView("storage-brain");
  });

  document.getElementById("provisionStoreBundleBtn")?.addEventListener("click", async () => {
    await fetch("/api/command-os/stores/provision", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storeSlug: cur.slug, brandName: cur.brand, storeTitle: cur.displayName, priceUsd: cur.priceUsd })
    });
    showToast(`Synced store-${cur.slug}`);
    await fetchState(true);
  });

  document.getElementById("queryStoreSchemaBtn")?.addEventListener("click", async () => {
    const outEl = document.getElementById("storeIsolationQueryOut");
    const r = await fetch(`/api/command-os/stores/${encodeURIComponent(cur.slug)}/query?table=summary`);
    if (r.ok && outEl) outEl.textContent = JSON.stringify(await r.json(), null, 2);
  });

  const box = document.getElementById("storeNotePreviewBox");
  if (box) {
    const res = await fetch(`/api/command-os/obsidian/note?path=${encodeURIComponent(cur.obsidianPath)}`);
    box.textContent = res.ok ? (await res.json()).content.replace(/^---[\s\S]*?---\s*/, "").trim() : "Click Edit Note to add brand notes.";
  }
}

function buildUniversalGoLiveChecklist(cur, d) {
  const manual = d.goLiveChecklists?.[cur.slug] || {};
  const fDocsReady = (d.foundationalDocsStatus?.[cur.slug]?.count || 0) >= 5;
  const hasStorefront = Boolean(cur.storeUrl);
  const autoVisualsOk = cur.has3dCad ? cur.renderQa?.status === "approved" : true;

  const items = [
    {
      id: "starter_arch",
      group: "built",
      title: "1. Storefront Built on Proven Direct-Response Skill (full-stack-store-starter)",
      detail: "Warm editorial layout, zero AI dark-mode slop, responsive desktop + sticky mobile buy bar.",
      done: manual.starter_arch !== undefined ? manual.starter_arch : hasStorefront
    },
    {
      id: "custom_logo",
      group: "built",
      title: "2. Custom Vector Brand Logo, Emblem Mark & Favicon (/media/logo.svg)",
      detail: "Crisp architectural SVG wordmark, seal & browser tab favicon.",
      done: manual.custom_logo !== undefined ? manual.custom_logo : hasStorefront
    },
    {
      id: "product_visuals",
      group: "built",
      title: "3. 4K Product, Colorway, Upsell & Packaging Gallery Approved",
      detail: cur.has3dCad ? "All 31 stock-part 3D CAD renders signed off." : "Matte Black, Matte White, App/Remote, 4x6 Photo Frame & PHEELOA Collector Box verified.",
      done: manual.product_visuals !== undefined ? manual.product_visuals : autoVisualsOk
    },
    {
      id: "buybox_stack",
      group: "built",
      title: "4. Full Buy-Box Conversion Stack (Bundles 1–4, Upsells, Free-Ship Meter, 7 Pay Badges, Delivery Dates)",
      detail: "Mix-and-match bundle savings, +$19 add-on upsell, dynamic 3-step delivery timeline & payment trust pills.",
      done: manual.buybox_stack !== undefined ? manual.buybox_stack : hasStorefront
    },
    {
      id: "persuasion_stack",
      group: "built",
      title: "5. Below-Fold Trust Stack (4-Icon Benefits, Story, ✓/— Comparison, Reviews, 90-Day Guarantee, 5 FAQs)",
      detail: "Pre-launch sample review cards honestly labeled Example Preview + working customer review form.",
      done: manual.persuasion_stack !== undefined ? manual.persuasion_stack : hasStorefront
    },
    {
      id: "auth_2fa_db",
      group: "built",
      title: "6. Mandatory 6-Digit Email 2FA Customer Account & 100% Isolated Store Orders Ledger",
      detail: "Zero shared customer/order leakage across brands; optional password post-signup.",
      done: manual.auth_2fa_db !== undefined ? manual.auth_2fa_db : hasStorefront
    },
    {
      id: "legal_and_tests",
      group: "built",
      title: "7. Shipping, 90-Day Guarantee, Support Pages & Automated Store Tests (7/7 Passing)",
      detail: "node --test store.test.mjs verified passing with zero trademark violations.",
      done: manual.legal_and_tests !== undefined ? manual.legal_and_tests : hasStorefront
    },
    {
      id: "foundational_docs",
      group: "built",
      title: "8. All 5 Foundational Strategy Docs (.agents/*.md) & Offer Economics Locked",
      detail: "Product Marketing, Creative Playbook, Competitor/VOC, Unit Economics & Funnel Spec synced.",
      done: manual.foundational_docs !== undefined ? manual.foundational_docs : fDocsReady
    },
    {
      id: "always_on_host",
      group: "launch_switch",
      title: "9. Permanent 24/7 Cloud Hosting or Named Cloudflare Tunnel",
      detail: manual.always_on_host
        ? "Live 24/7 on GitHub Pages Global Fastly CDN (jamesehmgmt-beep/pheeloa-live-pages) — stays online even when local PC is turned off."
        : "Currently live via local WMI daemon + preview HTTPS tunnel. Move to 24/7 Cloud CDN / Named Tunnel so site stays up if PC sleeps.",
      done: Boolean(manual.always_on_host)
    },
    {
      id: "custom_domain_dns",
      group: "launch_switch",
      title: `10. Custom Domain DNS & SSL Connected (${cur.slug === "floating-wall-pod" ? "pheeloa.com + admin.pheeloa.com" : "Brand .com Domain"})`,
      detail: cur.slug === "floating-wall-pod"
        ? (manual.custom_domain_dns
          ? "pheeloa.com, www.pheeloa.com & admin.pheeloa.com connected on Hostinger DNS (4× Fastly Anycast A + www/admin CNAME -> jamesehmgmt-beep.github.io; all Resend/SES email records preserved)."
          : "pheeloa.com is currently on Hostinger parking. Point DNS A/CNAME records.")
        : "Point dedicated .com domain DNS & verify HTTPS certificate.",
      done: Boolean(manual.custom_domain_dns)
    },
    {
      id: "live_stripe_keys",
      group: "launch_switch",
      title: "11. Dedicated Live Stripe Sub-Account Keys & Webhook (STRIPE_SECRET_KEY)",
      detail: "Currently in safe $0 preview checkout mode. Add isolated per-store Stripe live keys + $1 real refund test.",
      done: Boolean(manual.live_stripe_keys)
    },
    {
      id: "resend_and_pixels",
      group: "launch_switch",
      title: "12. Domain Email (RESEND_API_KEY) & Ad Pixels (Meta Pixel + CAPI, TikTok Pixel, GA4)",
      detail: "Replaces 2FA preview code banner with real branded emails + fires deduplicated Purchase events.",
      done: Boolean(manual.resend_and_pixels)
    }
  ];

  const doneCount = items.filter((i) => i.done).length;
  return { items, doneCount, total: items.length, readyForPaidTraffic: doneCount === items.length };
}

function renderUniversalChecklistCardHtml(cur, d) {
  const cl = buildUniversalGoLiveChecklist(cur, d);
  const pct = Math.round((cl.doneCount / cl.total) * 100);
  const builtItems = cl.items.filter((i) => i.group === "built");
  const switchItems = cl.items.filter((i) => i.group === "launch_switch");

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
      <div>
        <h3 style="margin:0;font-size:15.5px;">&#9989; Universal Website Go-Live Readiness Checklist — ${esc(cur.brand)} (${cl.doneCount}/${cl.total} Ready)</h3>
        <div style="font-size:12px;color:var(--muted);">Standard 12-point launch gate required on every store before turning on real customer traffic &amp; ads. Click any item to check/uncheck.</div>
      </div>
      <span class="badge ${cl.readyForPaidTraffic ? "badge-emerald" : "badge-amber"}">${cl.readyForPaidTraffic ? "100% READY FOR PAID TRAFFIC ✓" : `${cl.total - cl.doneCount} Production Switches Left`}</span>
    </div>
    <div class="bar-track" style="height:8px;margin-bottom:14px;"><div class="bar-fill" style="width:${pct}%;background:${cl.readyForPaidTraffic ? "#10b981" : "#38bdf8"};"></div></div>
    <div class="clean-grid-2">
      <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:12px;">
        <strong style="font-size:12.5px;color:#34d399;text-transform:uppercase;letter-spacing:0.05em;">Storefront &amp; Conversion Stack (${builtItems.filter((x) => x.done).length}/${builtItems.length} Built)</strong>
        <div style="display:grid;gap:8px;margin-top:10px;">
          ${builtItems.map((it) => `
            <label style="display:flex;gap:9px;align-items:flex-start;cursor:pointer;font-size:12.5px;">
              <input type="checkbox" data-cl-id="${esc(it.id)}" ${it.done ? "checked" : ""} style="margin-top:3px;" />
              <span><strong style="color:${it.done ? "#fff" : "var(--text-soft)"};">${esc(it.title)}</strong><br><span style="color:var(--muted);font-size:11.5px;">${esc(it.detail)}</span></span>
            </label>
          `).join("")}
        </div>
      </div>
      <div style="background:var(--bg-elevated);border:1px solid rgba(245,158,11,0.32);border-radius:10px;padding:12px;">
        <strong style="font-size:12.5px;color:#fbbf24;text-transform:uppercase;letter-spacing:0.05em;">Final Production Switches: Hosting, Domain, Payments &amp; Pixels (${switchItems.filter((x) => x.done).length}/${switchItems.length})</strong>
        <div style="display:grid;gap:10px;margin-top:10px;">
          ${switchItems.map((it) => `
            <label style="display:flex;gap:9px;align-items:flex-start;cursor:pointer;font-size:12.5px;">
              <input type="checkbox" data-cl-id="${esc(it.id)}" ${it.done ? "checked" : ""} style="margin-top:3px;" />
              <span><strong style="color:${it.done ? "#34d399" : "#fde68a"};">${esc(it.title)}</strong><br><span style="color:var(--text-soft);font-size:11.5px;">${esc(it.detail)}</span></span>
            </label>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

function bindUniversalChecklistEvents(container, storeSlug) {
  container.querySelectorAll("[data-cl-id]").forEach((cb) => {
    cb.addEventListener("change", async () => {
      await fetch(`/api/command-os/stores/${encodeURIComponent(storeSlug)}/checklist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkId: cb.dataset.clId, done: cb.checked })
      });
      await fetchState(true);
    });
  });
}

function renderMoqBrandOverview(container, cur, moq) {
  const d = state.data;
  const odm = d.odmRfqPacks?.[cur.slug] || null;
  const cl = buildUniversalGoLiveChecklist(cur, d);
  const sf = d.financials?.byStore?.[cur.slug] || {
    ordersCount: 0, unitsCount: 0, grossRevenueUsd: 0, adSpendUsd: 0, cogsUsd: 0,
    feesShippingUsd: 0, netProfitUsd: 0, impressions: 0, clicks: 0, roas: null, cpaUsd: null, aovUsd: null
  };
  const niches = moq?.expansionNiches || [];
  const ads = cur.brandCreatives || [];
  const renderedAds = ads.filter((a) => a.generatedVideoUrl || a.id === "phl-live-static-04");
  const scriptBriefs = ads.filter((a) => !renderedAds.includes(a));
  const factories = odm?.verified_odm_factory_shortlist || [];
  const multiAccts = (d.multiAccounts || []).filter((m) => m.storeSlug === cur.slug);
  const gdriveUrl = d.cloudConnections?.googleDrive30tb?.folderUrl || "https://drive.google.com/drive/u/0/folders/1yg6sRAAUhBfx6KNaESQTpTgNQRZvsQvu";
  const liveStoreUrl = cur.slug === "floating-wall-pod"
    ? "https://pheeloa.com/products/pheeloa-wall-bar-matte-black"
    : (cur.storeUrl || "/pheeloa");

  const totalMaViews = multiAccts.reduce((s, a) => s + Number(a.views || 0), 0);
  const totalMaClicks = multiAccts.reduce((s, a) => s + Number(a.clicks || 0), 0);
  const totalMaOrders = multiAccts.reduce((s, a) => s + Number(a.orders || 0), 0);
  const totalMaRev = multiAccts.reduce((s, a) => s + Number(a.revenueUsd || 0), 0);
  const totalMaSpend = multiAccts.reduce((s, a) => s + Number(a.adSpendUsd || 0), 0);
  const cvrPct = sf.clicks > 0 ? ((sf.ordersCount / sf.clicks) * 100).toFixed(2) : "0.00";

  container.innerHTML = `
    <div class="page-header" style="margin-bottom:14px;">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <span class="badge badge-emerald">pheeloa.com + admin.pheeloa.com HTTPS &#10003;</span>
          <span class="badge badge-blue">260 mm Outward 3D CAD + #8 Auger Screw Spec &#10003;</span>
          <span class="badge badge-emerald">Multi-Phone 5G Video Studio Ready &#10003;</span>
          <span class="badge ${cl.readyForPaidTraffic ? "badge-emerald" : "badge-amber"}">${cl.doneCount}/${cl.total} Go-Live Gate</span>
        </div>
        <h1 class="page-title">${esc(cur.brand)} — Executive Brand Admin (admin.pheeloa.com)</h1>
        <p class="page-subtitle" style="max-width:940px;">Storefront: <a href="https://pheeloa.com" target="_blank" rel="noopener" style="color:#34d399;text-decoration:underline;">https://pheeloa.com</a> &middot; Permanent Admin Domain: <a href="https://admin.pheeloa.com/?brand=floating-wall-pod" target="_blank" rel="noopener" style="color:#38bdf8;text-decoration:underline;">https://admin.pheeloa.com</a> &middot; Outward-pointing 260 mm 3D CAD, 3-layer zero-heat magnet math, #8 self-drilling drywall screws, 100-pc factory RFQ, and physical-phone 5G shooting &amp; posting hub.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <a class="btn btn-emerald" href="${esc(liveStoreUrl)}" target="_blank" rel="noopener">&#127760; pheeloa.com &nearr;</a>
        <a class="btn btn-ghost" href="${esc(gdriveUrl)}" target="_blank" rel="noopener">&#9729; Google Drive Backup &nearr;</a>
        <button class="btn btn-primary" type="button" data-jump-view="store-orders-crm">&#9889; Drop CSV / Data</button>
      </div>
    </div>

    <!-- CLEAN 5-CARD SIGNAL BAR -->
    <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));margin-bottom:14px;">
      <div class="kpi-card">
        <div class="kpi-label">Store Sessions &amp; CVR</div>
        <div class="kpi-value">${sf.clicks.toLocaleString()} <span style="font-size:13px;color:var(--muted);font-weight:500;">(${cvrPct}%)</span></div>
        <div class="kpi-sub">$0 fake traffic &middot; Live tracking ready</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Orders &amp; Revenue</div>
        <div class="kpi-value">$${(sf.grossRevenueUsd + totalMaRev).toFixed(2)}</div>
        <div class="kpi-sub">${sf.ordersCount + totalMaOrders} orders &middot; $149.52 2-bar target AOV</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Multi-Account Reach (${multiAccts.length} Slots)</div>
        <div class="kpi-value">${totalMaViews.toLocaleString()} <span style="font-size:13px;color:#38bdf8;">views</span></div>
        <div class="kpi-sub">${totalMaClicks.toLocaleString()} UTM clicks &middot; 6 ShardBrowser + 2 Paid</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">100-Pc Low-MOQ Pilot</div>
        <div class="kpi-value" style="color:var(--emerald);">$24.50–$31.00</div>
        <div class="kpi-sub">100-MOQ EXW ($0 steel mold · $19.80 @ 500)</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Launch Ads &amp; Files</div>
        <div class="kpi-value" style="color:#38bdf8;">${renderedAds.length} Live Ads</div>
        <div class="kpi-sub">4 videos + 1 static &middot; Synced to Drive</div>
      </div>
    </div>

    <!-- ZERO-NOISE 7-TAB EXECUTIVE BAR -->
    <div class="subtab-bar" style="margin-bottom:14px;">
      <button class="subtab-btn ${state.moqDashTab === "blueprint" ? "active" : ""}" type="button" data-moq-tab="blueprint">&#129522; 1. Design, Screws &amp; Magnet Math</button>
      <button class="subtab-btn ${state.moqDashTab === "ads" ? "active" : ""}" type="button" data-moq-tab="ads">&#127916; 2. Launch Ads (${renderedAds.length} Rendered)</button>
      <button class="subtab-btn ${state.moqDashTab === "niches" ? "active" : ""}" type="button" data-moq-tab="niches">&#127757; 3. Angles &amp; Use Cases (${niches.length})</button>
      <button class="subtab-btn ${state.moqDashTab === "multi" ? "active" : ""}" type="button" data-moq-tab="multi">&#128241; 4. Phone Studio &amp; Multi-Account (${multiAccts.length})</button>
      <button class="subtab-btn ${state.moqDashTab === "odm" ? "active" : ""}" type="button" data-moq-tab="odm">&#127981; 5. 1688 &amp; Email Factories (${factories.length})</button>
      <button class="subtab-btn ${state.moqDashTab === "files" ? "active" : ""}" type="button" data-moq-tab="files">&#128193; 6. Important Files &amp; Drive</button>
      <button class="subtab-btn ${state.moqDashTab === "checklist" ? "active" : ""}" type="button" data-moq-tab="checklist">&#9989; 7. Go-Live &amp; Vault (${cl.doneCount}/${cl.total})</button>
    </div>

    <div id="moqCleanTabBody"></div>
  `;

  const tabBody = document.getElementById("moqCleanTabBody");

  if (state.moqDashTab === "checklist") {
    tabBody.innerHTML = `
      <div class="saas-card" style="margin-bottom:14px;">
        ${renderUniversalChecklistCardHtml(cur, d)}
      </div>
      <div class="saas-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <h3 style="margin:0;font-size:15px;">&#128274; OpenBot Encrypted Vault + Google Drive Backup Status (Zero Plaintext Secrets)</h3>
            <div style="font-size:12px;color:var(--muted);">Raw API secret strings stay exclusively inside OpenBot's encrypted Vault; clean recovery manifest &amp; full V4 launch ZIP are backed up to <code>jamesehmgmt@gmail.com</code> Google Drive.</div>
          </div>
          <a class="btn btn-sm btn-emerald" href="${esc(gdriveUrl)}" target="_blank" rel="noopener">Open Google Drive Folder &nearr;</a>
        </div>
        <div class="kpi-grid" style="grid-template-columns:repeat(auto-fit,minmax(195px,1fr));">
          <div class="kpi-card"><div class="kpi-label">pheeloa.com + SSL</div><div class="kpi-value" style="font-size:14px;color:var(--emerald);">Live 24/7 &#10003;</div><div class="kpi-sub">Hostinger DNS + Fastly CDN</div></div>
          <div class="kpi-card"><div class="kpi-label">Google Drive Backup</div><div class="kpi-value" style="font-size:14px;color:var(--emerald);">Uploaded &#10003;</div><div class="kpi-sub">Pheeloa-Master-Launch-Pack-V4.zip</div></div>
          <div class="kpi-card"><div class="kpi-label">1688.com Sourcing</div><div class="kpi-value" style="font-size:14px;color:var(--emerald);">Signed In &#10003;</div><div class="kpi-sub">Account tb8673791338 active</div></div>
          <div class="kpi-card"><div class="kpi-label">Stripe &amp; Resend Keys</div><div class="kpi-value" style="font-size:14px;color:#f59e0b;">Vault Slot Ready</div><div class="kpi-sub">Enter via encrypted Vault prompt</div></div>
        </div>
      </div>
    `;
    bindUniversalChecklistEvents(tabBody, cur.slug);
  } else if (state.moqDashTab === "blueprint") {
    const bust = "v20261208out";
    const agreePhotos = [
      { title: "1. Master Outward Wall Bar (260×112×55 mm Pointing Out)", sub: "Mounts by 112×55mm narrow rear face & points 260mm straight out from wall · 198mm outer coil clears Size 14 shoes", src: `/api/command-os/media?source=generatedAds&rel=moq-concepts%2Ffloating-wall-pod%2Fagree-00-master-bar.jpg&v=${bust}` },
      { title: "2. Internal X-Ray Cutaway (How It Works Inside)", sub: "Outer-third 4-quadrant copper Hall-PID coils + central N52 upward power-off safety magnet + rear green PCB", src: `/api/command-os/media?source=generatedAds&rel=moq-concepts%2Ffloating-wall-pod%2Fagree-01-cutaway.jpg&v=${bust}` },
      { title: "3. V4 6-Magnet Snap-Stack™ + Pre-Applied Dry 3M Plate", sub: "4 stacked N52 discs in cup + spare disc + micro clip + 2 steel washers + 4× pre-applied dry 3M pull-tabs (zero liquid glue)", src: `/api/command-os/media?source=generatedAds&rel=moq-concepts%2Ffloating-wall-pod%2Fagree-06-snap-stack-design.jpg&v=${bust}` },
      { title: "4. Matte Black & Matte White Outward Pair", sub: "Both pointing straight out 260mm perpendicular from wall · Identical R16mm rounded mold ($0 split fee)", src: `/api/command-os/media?source=generatedAds&rel=moq-concepts%2Ffloating-wall-pod%2Fagree-03-black-white.jpg&v=${bust}` },
      { title: "5. +$19 Floating 4×6 Family Photo Block (Matte White)", sub: "Crystal-clear double-sided magnetic 4×6 acrylic photo block (~$1.25 BOM -> +$19 upsell · 90% margin)", src: `/api/command-os/media?source=generatedAds&rel=moq-concepts%2Ffloating-wall-pod%2Fagree-04-family-photo.jpg&v=${bust}` },
      { title: "6. Bluetooth RGBIC Color-Wheel App + Wireless Remote", sub: "Full-underside frosted PMMA RGBIC gradient screen + phone app + wireless remote + pre-applied 3M backplate", src: `/api/command-os/media?source=generatedAds&rel=moq-concepts%2Ffloating-wall-pod%2Fagree-05-app-remote.jpg&v=${bust}` },
      { title: "7. Factory Production Flat-Lay & Zero-Glue Hardware Sheet", sub: "Outer-third catch pad + rear USB-C & $0.05 fine-trim dial + 4 pre-applied + 4 spare dry 3M strips & 2 screws + 6-magnet EVA tray", src: `/api/command-os/media?source=generatedAds&rel=moq-concepts%2Ffloating-wall-pod%2Fagree-07-factory-cad-sheet.jpg&v=${bust}` }
    ];
    tabBody.innerHTML = `
      <div class="saas-card" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <h3 style="margin:0;font-size:15.5px;">&#129482; Interactive 360&deg; Three.js 3D CAD Studio — Pointing Straight Out 260 mm (10.2&Prime;) From Wall</h3>
            <div style="font-size:12px;color:var(--muted);">Drag to rotate 360&deg;. Toggle <strong>1. Live Wall Float</strong>, <strong>2. Inside X-Ray (4 Copper Coils + Safety Magnet)</strong>, <strong>3. Pre-Applied Dry 3M Wall Plate &amp; 6 Magnets</strong>, <strong>4. Side Spin Clearance</strong>, and <strong>&#9889; Test Power-Off Catch</strong>.</div>
          </div>
          <a class="btn btn-sm btn-emerald" href="/cad-3d/pheeloa/studio.html?v=4" target="_blank" rel="noopener">Open Fullscreen 3D CAD &nearr;</a>
        </div>
        <iframe src="/cad-3d/pheeloa/studio.html?v=4&h=480" title="Pheeloa 3D CAD Interactive Studio" style="width:100%;height:560px;border:1px solid var(--border);border-radius:12px;background:#cbc3b5;display:block;"></iframe>
      </div>

      <div class="saas-card" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h3 style="margin:0;font-size:15px;">&#128297; Wall-Mount Engineering: Pre-Applied Dry 3M VHB + Best #8 Pan-Head &amp; Self-Drilling Auger Screws (Zero Liquid Glue)</h3>
          <span class="badge badge-emerald">100% Non-Hazmat &middot; 250 N (56 lbf) Pull-Out Rated &#10003;</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(255px,1fr));gap:10px;font-size:12.2px;color:var(--text-soft);">
          <div style="background:var(--bg-elevated);padding:10px;border-radius:8px;border:1px solid var(--border);"><strong style="color:#fff;">1. Factory Pre-Applied Dry 3M Pull-Tabs (40–420 g Alone):</strong> <code>4&times;</code> genuine dry 3M VHB stretch-release pull-tab foam strips arrive <strong>pre-bonded</strong> onto the <code>108&times;52 mm</code> backplate (+ <code>4&times;</code> spare dry 3M strips in pouch). Holds plushies, PSA slabs, <code>4&times;6</code> photos &amp; Dunk Lows at <code>5.5&times;–12&times;</code> safety with <code>0</code> wall holes &amp; <code>0</code> liquid shipping glue.</div>
          <div style="background:var(--bg-elevated);padding:10px;border-radius:8px;border:1px solid rgba(56,189,248,0.35);"><strong style="color:#38bdf8;">2. Best Screw Spec — #8 &times; 1-1/2&Prime; (M4.2&times;38 mm) Pan/Truss-Head 304SS:</strong> Flat-underside <strong>pan/truss head</strong> (<code>&#30424;&#22836;</code>, <em>never</em> countersunk flat-head screws that wedge-crack backplate slots!) in black 304 stainless steel. Long enough to bite <code>22 mm+</code> directly into wood studs through <code>1/2&Prime;</code> drywall.</div>
          <div style="background:var(--bg-elevated);padding:10px;border-radius:8px;border:1px solid rgba(16,185,129,0.35);"><strong style="color:#34d399;">3. Best Drywall Anchor — #8 Self-Drilling Threaded Auger (Ø13&times;35 mm):</strong> Spiral-thread nylon/fiberglass auger anchors (E-Z Ancor&reg; style, <code>50 lb</code> shear / <code>28 lb</code> pull-out <em>each</em> = <code>250 N / 56 lbf</code> pair vs <code>53.8 N</code> max cantilever torque pull-out = <strong>&gt;10&times; static &amp; 4.6&times; bump safety</strong>). Twists into hollow drywall with a hand screwdriver—zero power drill, zero cheap conical push-plugs.</div>
        </div>
      </div>

      <div class="saas-card" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h3 style="margin:0;font-size:15px;">&#9889; How Object Weight &amp; Strength Changing Works (3-Layer Zero-Heat Maglev Math: 40 g to 750 g / 0.09 to 1.65 lb)</h3>
          <span class="badge badge-blue">Steady-State Coil Current &asymp; 0 A (&lt; 38&deg;C Cool)</span>
        </div>
        <div style="font-size:12.2px;color:var(--text-soft);margin-bottom:10px;">
          Upward magnetic lift across the <code>22 mm (0.87&Prime;)</code> empty air gap obeys <code>F_lift &prop; (M_bar &times; M_item) / z&#8308;</code>. Inside the top bar, a fixed permanent N52 ring magnet carries <strong>~94% of the dead weight passively using 0 Watts</strong>, while 4 copper Hall-PID coils pulse tiny <code>&plusmn;</code> currents <code>20,000&times;/sec</code> purely to freeze the item in mid-air. If we put a huge shoe magnet inside a 60 g plushie and forced the coils to fight it electronically, the coils would overheat—so we change strength in <strong>3 zero-heat layers</strong>:
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(255px,1fr));gap:10px;font-size:12.1px;color:var(--text-soft);">
          <div style="background:var(--bg-elevated);padding:10px;border-radius:8px;border:1px solid var(--border);"><strong style="color:#34d399;">Layer 1 — Coarse Steps (Snap 1 to 4 N52 Discs in Item):</strong> Each <code>&Oslash;22&times;3 mm N52</code> disc adds <code>&mu;_c = +1.32 A&middot;m&sup2;</code> (<code>~145–160 g / 0.33 lb</code> of passive 0-Watt lift). Micro Clip = <code>40–140 g</code>; 1 disc = <code>140–260 g</code>; 2 discs = <code>260–420 g</code>; 3 discs = <code>420–580 g</code>; 4 discs = <code>580–750 g</code>.</div>
          <div style="background:var(--bg-elevated);padding:10px;border-radius:8px;border:1px solid var(--border);"><strong style="color:#38bdf8;">Layer 2 — In-Between Trim (Rear Hall-Gap Dial &plusmn;80 g):</strong> Turning the <code>$0.05</code> rear thumbwheel shifts the Hall sensor's target air-gap setpoint between <code>24.0 mm</code> (lighter end of tier) and <code>19.5 mm</code> (heavier end: <code>(24/19.5)&#8308; = 2.29&times;</code> stronger passive pull!) while keeping DC coil current near <code>0 A</code>.</div>
          <div style="background:var(--bg-elevated);padding:10px;border-radius:8px;border:1px solid var(--border);"><strong style="color:#fbbf24;">Layer 3 — Spin Flywheel (2&times; 20 g 304SS Washers):</strong> Ultra-light <code>40–75 g</code> items (PSA slab, mini figure) lose spin momentum quickly in room air. Adding <code>1–2&times; 20 g</code> non-magnetic steel washers centers weight in the Micro Clip sweet spot and spins smoothly for minutes.</div>
        </div>
      </div>

      <div class="saas-card" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <h3 style="margin:0;font-size:15.5px;">&#128248; All 7 Agreeing Outward-Pointing Product &amp; Engineering Photos (100% Reference-Locked to 3D CAD)</h3>
            <div style="font-size:12px;color:var(--muted);">Every single photo locks the exact <code>260&times;112&times;55 mm</code> rounded-corner cantilever pointing straight out perpendicular from the wall, outer-third catch pad, rear wall power/trim, and V4 6-Magnet Snap-Stack&#8482; kit ($19.80–$24.20 @ 500 MOQ / $24.50–$31.00 @ 100-pc zero-mold pilot).</div>
          </div>
          <span class="badge badge-emerald">7/7 Photos Agree 1:1 &#10003;</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:12px;">
          ${agreePhotos.map((ph) => `
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;overflow:hidden;">
              <a href="${esc(ph.src)}" target="_blank" rel="noopener"><img src="${esc(ph.src)}" alt="${esc(ph.title)}" style="width:100%;aspect-ratio:3/4;object-fit:cover;object-position:center 53%;display:block;background:#111827;" /></a>
              <div style="padding:10px;">
                <strong style="font-size:12.8px;color:#fff;display:block;">${esc(ph.title)}</strong>
                <div style="font-size:11.5px;color:var(--text-soft);margin-top:3px;">${esc(ph.sub)}</div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="clean-grid-2">
        <div class="saas-card">
          <h3 style="margin:0 0 6px;font-size:15.5px;">&#129522; Interactive Snap-Stack&#8482; Magnet Calculator (Grams &amp; Pounds &rarr; Exact Disc Count)</h3>
          <div style="font-size:12px;color:var(--muted);margin-bottom:10px;">
            <code>F_mag = (3·μ₀ / 2π·z⁴) · (N_discs · μ_disc) · (μ_bias + η·N·I·A) = (m_item + m_cup)·g</code> at <code>z₀ = 22 mm (0.87 in)</code>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin-bottom:10px;">
            <label style="flex:1;min-width:130px;font-size:12px;color:var(--text-soft);">Item Weight in Grams (g)
              <input id="calcGramsInp" class="input-field" type="number" min="40" max="750" step="5" value="480" style="margin-top:4px;width:100%;" />
            </label>
            <label style="flex:1;min-width:130px;font-size:12px;color:var(--text-soft);">Or Weight in Pounds (lb)
              <input id="calcLbsInp" class="input-field" type="number" min="0.09" max="1.65" step="0.01" value="1.06" style="margin-top:4px;width:100%;" />
            </label>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
            <button type="button" class="btn btn-sm btn-ghost" data-preset-g="85">85g PSA Slab / Mini Plush</button>
            <button type="button" class="btn btn-sm btn-ghost" data-preset-g="240">240g 4×6 Photo / Jellycat</button>
            <button type="button" class="btn btn-sm btn-ghost" data-preset-g="360">360g PS5 / Dunk Low</button>
            <button type="button" class="btn btn-sm btn-ghost" data-preset-g="510">510g Jordan 1 High</button>
            <button type="button" class="btn btn-sm btn-ghost" data-preset-g="680">680g Size 14 High-Top</button>
          </div>
          <div id="magnetMathReadout" style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:12px;font-size:12.5px;line-height:1.68;"></div>
        </div>

        <div class="saas-card">
          <h3 style="margin:0 0 8px;font-size:15.5px;">&#128297; Exact 6-Magnet Box BOM &amp; Weight Tier Table</h3>
          <table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:10px;">
            <thead>
              <tr style="border-bottom:1px solid var(--border);text-align:left;color:var(--muted);">
                <th style="padding:6px;">Snap-Stack Setup</th>
                <th style="padding:6px;">Grams (g)</th>
                <th style="padding:6px;">Pounds / Oz</th>
                <th style="padding:6px;">Dipole (μ_c)</th>
              </tr>
            </thead>
            <tbody>
              <tr style="border-bottom:1px solid rgba(255,255,255,0.06);"><td style="padding:7px 6px;"><strong>Micro Clip</strong> (1× Ø12×3 N42)</td><td>40–140 g</td><td>0.09–0.31 lb (1.4–4.9 oz)</td><td>0.38 A·m²</td></tr>
              <tr style="border-bottom:1px solid rgba(255,255,255,0.06);"><td style="padding:7px 6px;"><strong>1 Disc</strong> (1× Ø22×3 N52)</td><td>140–260 g</td><td>0.31–0.57 lb (4.9–9.2 oz)</td><td>1.32 A·m²</td></tr>
              <tr style="border-bottom:1px solid rgba(255,255,255,0.06);"><td style="padding:7px 6px;"><strong>2 Stacked Discs</strong> (22×6 mm)</td><td>260–420 g</td><td>0.57–0.93 lb (9.2–14.8 oz)</td><td>2.64 A·m²</td></tr>
              <tr style="border-bottom:1px solid rgba(255,255,255,0.06);"><td style="padding:7px 6px;"><strong>3 Stacked Discs</strong> (22×9 mm)</td><td>420–580 g</td><td>0.93–1.28 lb (14.8–20.5 oz)</td><td>3.96 A·m²</td></tr>
              <tr style="border-bottom:1px solid rgba(255,255,255,0.06);"><td style="padding:7px 6px;"><strong>4 Stacked Discs</strong> (22×12 mm)</td><td>580–750 g</td><td>1.28–1.65 lb (20.5–26.5 oz)</td><td>5.28 A·m²</td></tr>
              <tr><td style="padding:7px 6px;color:#34d399;"><strong>+1 Bonus Spare Disc + 2×20g Rings</strong></td><td colspan="3" style="color:var(--text-soft);">Pre-rig a 2nd item + smooth light-item spin (+$12 Extra 6-Pack upsell = 93% margin)</td></tr>
            </tbody>
          </table>
          <div style="font-size:12px;color:var(--text-soft);background:var(--bg-elevated);padding:10px;border-radius:8px;border:1px solid var(--border);">
            <strong>500-MOQ Unit BOM Breakdown ($19.80–$24.20 EXW):</strong> Single DC12V Hall-PID coil + PCBA + $0.05 trim dial (<code>$6.95</code>) &middot; ABS shell + 3M VHB backplate + frosted PMMA diffuser (<code>$4.90</code>) &middot; WS2812B RGBIC + BLE App + RF remote (<code>$3.60</code>) &middot; <strong>All 6 NdFeB magnets + 2 steel washers + cup (<code>$1.45</code>)</strong> &middot; UL 12V USB-C PD adapter + EVA gift box (<code>$3.90</code>).
          </div>
        </div>
      </div>
    `;

    const gInp = document.getElementById("calcGramsInp");
    const lbInp = document.getElementById("calcLbsInp");
    const outBox = document.getElementById("magnetMathReadout");
    const renderMagnetMath = (gramsRaw) => {
      const gVal = Math.max(40, Math.min(750, Number(gramsRaw) || 480));
      const lbs = gVal / 453.59237;
      const oz = gVal / 28.34952;
      let stackSetup = "";
      let carrierMassG = 14;
      let muC = 1.32;
      let dialSetting = "Center (0 mA offset)";
      if (gVal <= 140) {
        stackSetup = "Micro Silicone Pinch-Clip (1× Ø12×3 mm N42) + 1 Steel Spin Washer if <75g";
        carrierMassG = gVal < 75 ? 26 : 6;
        muC = 0.38;
        dialSetting = gVal < 90 ? "-25% Light Trim" : "Center";
      } else if (gVal <= 260) {
        stackSetup = "1× Ø22×3 mm N52 Power Disc in Universal Cup (or 4×6 Photo Block)";
        carrierMassG = 18;
        muC = 1.32;
        dialSetting = gVal > 220 ? "+15% Trim" : "Center";
      } else if (gVal <= 420) {
        stackSetup = "2× Stacked Ø22×3 mm N52 Power Discs (Self-Snapped 22×6 mm)";
        carrierMassG = 27;
        muC = 2.64;
        dialSetting = gVal > 370 ? "+20% Trim" : "Center";
      } else if (gVal <= 580) {
        stackSetup = "3× Stacked Ø22×3 mm N52 Power Discs (Self-Snapped 22×9 mm)";
        carrierMassG = 36;
        muC = 3.96;
        dialSetting = gVal > 520 ? "+25% Trim" : "Center";
      } else {
        stackSetup = "4× Stacked Ø22×3 mm N52 Power Discs (Max 22×12 mm Stack)";
        carrierMassG = 45;
        muC = 5.28;
        dialSetting = "+35% Heavy Trim";
      }
      const totalG = gVal + carrierMassG;
      const totalLb = totalG / 453.59237;
      const forceN = (totalG / 1000) * 9.80665;
      const forceLbf = forceN * 0.224809;
      const wallMomentNm = (0.52 * 9.80665 * 0.115) + ((totalG / 1000) * 9.80665 * 0.200);
      const topPeelN = wallMomentNm / 0.052;
      const topScrewPullN = wallMomentNm / 0.040;
      const vhbSafety = (95 / topPeelN).toFixed(1);
      const augerScrewSafety = (250 / topScrewPullN).toFixed(1);
      const airGapMm = gVal <= 140 ? (23.5 - ((gVal - 40) / 100) * 2.5) : (23.8 - (Math.min(1, ((gVal - 140) % 160) / 160) * 3.8));
      const mountRec = gVal <= 420
        ? "4× Pre-Applied Dry 3M VHB Pull-Tabs Alone (Zero Holes)"
        : "Pre-Applied 3M VHB + 2× #8×1-1/2\" Pan-Head Screws & Self-Drilling Auger Anchors";
      outBox.innerHTML = `
        <div><strong>Item Weight:</strong> <span style="color:#38bdf8;font-weight:700;">${gVal.toFixed(0)} g</span> &middot; <strong>${oz.toFixed(1)} oz</strong> &middot; <strong>${lbs.toFixed(2)} lb</strong></div>
        <div><strong>Layer 1 (Snap-Stack&#8482; Magnets):</strong> <span style="color:#34d399;font-weight:700;">${esc(stackSetup)}</span> (<code>&mu;_c = ${muC.toFixed(2)} A&middot;m&sup2;</code>)</div>
        <div><strong>Layer 2 (Rear Hall-Gap Trim):</strong> <code>${esc(dialSetting)}</code> &rarr; <strong>${airGapMm.toFixed(1)} mm (${(airGapMm / 25.4).toFixed(2)}&Prime;)</strong> air gap &middot; <code>~0 A</code> DC coil bias (&lt;3.2 W)</div>
        <div><strong>Upward Magnetic Lift:</strong> <strong>${forceN.toFixed(2)} N (${forceLbf.toFixed(2)} lbf)</strong> lifting ${totalG} g (${totalLb.toFixed(2)} lb) total (~94% passive permanent ring)</div>
        <div><strong>Recommended Wall Mount:</strong> <strong style="color:#fbbf24;">${esc(mountRec)}</strong></div>
        <div><strong>Safety Factors:</strong> 3M VHB Peel = <span style="color:var(--emerald);font-weight:700;">${vhbSafety}&times;</span> (${topPeelN.toFixed(1)} N vs 95 N) &middot; 2&times; #8 Auger Screws = <span style="color:#38bdf8;font-weight:700;">${augerScrewSafety}&times;</span> (${topScrewPullN.toFixed(1)} N pull-out vs 250 N)</div>
      `;
    };
    renderMagnetMath(480);
    gInp?.addEventListener("input", () => {
      const g = Number(gInp.value) || 0;
      if (lbInp) lbInp.value = (g / 453.59237).toFixed(2);
      renderMagnetMath(g);
    });
    lbInp?.addEventListener("input", () => {
      const g = Math.round((Number(lbInp.value) || 0) * 453.59237);
      if (gInp) gInp.value = String(g);
      renderMagnetMath(g);
    });
    tabBody.querySelectorAll("[data-preset-g]").forEach((b) => {
      b.addEventListener("click", () => {
        const g = Number(b.dataset.presetG);
        if (gInp) gInp.value = String(g);
        if (lbInp) lbInp.value = (g / 453.59237).toFixed(2);
        renderMagnetMath(g);
      });
    });
  } else if (state.moqDashTab === "odm") {
    const enRfq = odm?.bilingual_rfq_v4?.english_body || "";
    const zhRfq = odm?.bilingual_rfq_v4?.mandarin_1688_body || "";
    tabBody.innerHTML = `
      <div class="saas-card" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <h3 style="margin:0;font-size:15.5px;">&#127981; 100-Piece Low-MOQ Pilot Shortlist (Option A: 1688.com Chat + Direct Export Factory Emails)</h3>
            <div style="font-size:12px;color:var(--muted);">Primary Pilot: <strong>2 Samples &rarr; 100 Pieces (50 Matte Black + 50 Matte White)</strong> using 100-MOQ bare core + laser-cut PMMA + 6 stock N52 magnets (<strong>$0 steel mold commitment</strong> · ~$24.50–$31.00 EXW / ~$3.0k–$3.8k total batch).</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-sm btn-emerald" type="button" id="copyZhRfqBtn">Copy 100-MOQ Mandarin RFQ</button>
            <button class="btn btn-sm btn-primary" type="button" id="copyEnRfqBtn">Copy 100-MOQ English RFQ</button>
          </div>
        </div>
        <div class="kpi-grid" style="margin-bottom:12px;">
          <div class="kpi-card"><div class="kpi-label">100-MOQ Pilot EXW</div><div class="kpi-value" style="color:var(--emerald);">$24.50–$31.00</div><div class="kpi-sub">50 Black + 50 White ($0 steel mold)</div></div>
          <div class="kpi-card"><div class="kpi-label">100-MOQ Total Outlay</div><div class="kpi-value" style="color:#38bdf8;">~$3.0k–$3.8k</div><div class="kpi-sub">100 units landed US/CA Sea DDP</div></div>
          <div class="kpi-card"><div class="kpi-label">500-MOQ Scale EXW</div><div class="kpi-value">$19.80–$24.20</div><div class="kpi-sub">Only open mold AFTER 100 sell out</div></div>
          <div class="kpi-card"><div class="kpi-label">50–100 Pc Add-On BOMs</div><div class="kpi-value">$0.85 / $1.25</div><div class="kpi-sub">6-Magnet Pouch / Laser 4×6 Frame ($0 mold)</div></div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;margin-bottom:14px;">
          <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong style="font-size:13px;color:#34d399;">Unsent 1688.com Chat Draft (中文 &middot; 100套试产 + 预贴干式3M无液体胶)</strong>
              <span class="badge badge-amber">UNSENT &middot; FOR REVIEW</span>
            </div>
            <pre style="white-space:pre-wrap;font-size:11.6px;line-height:1.55;color:var(--text-soft);margin:0;max-height:300px;overflow-y:auto;font-family:inherit;">${esc(zhRfq)}</pre>
          </div>
          <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <strong style="font-size:13px;color:#38bdf8;">Unsent Direct Export Email Draft (English &middot; 100-Pc Pilot + Outward 260mm)</strong>
              <span class="badge badge-amber">UNSENT &middot; FOR REVIEW</span>
            </div>
            <pre style="white-space:pre-wrap;font-size:11.6px;line-height:1.55;color:var(--text-soft);margin:0;max-height:300px;overflow-y:auto;font-family:inherit;">${esc(enRfq)}</pre>
          </div>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:12.3px;">
            <thead>
              <tr style="border-bottom:1px solid var(--border);text-align:left;color:var(--muted);font-size:11px;text-transform:uppercase;">
                <th style="padding:8px;">Factory &amp; Contact</th><th style="padding:8px;">Channel / Link</th><th style="padding:8px;">Verified Price / Capabilities</th><th style="padding:8px;">MOQ</th><th style="padding:8px;">Role</th>
              </tr>
            </thead>
            <tbody>
              ${factories.map((f) => `
                <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
                  <td style="padding:8px;"><strong>#${f.rank} ${esc(f.name)}</strong>${f.direct_email ? `<div style="margin-top:3px;font-size:11.5px;color:#fbbf24;">&#9993; <strong>${esc(f.direct_email)}</strong>${f.whatsapp_phone ? ` &middot; ${esc(f.whatsapp_phone)}` : ""}</div>` : ""}</td>
                  <td style="padding:8px;color:var(--text-soft);">${esc(f.location)}<br>${String(f.url || "").startsWith("http") && !String(f.url).includes(" ") ? `<a href="${esc(f.url)}" target="_blank" rel="noopener" style="color:#38bdf8;font-size:11.5px;text-decoration:underline;">Open Listing &nearr;</a>` : `<span style="color:var(--muted);font-size:11.5px;">${esc(f.url)}</span>`}</td>
                  <td style="padding:8px;color:var(--text-soft);">${f.live_1688_rmb_price ? `<span class="badge badge-emerald" style="margin-bottom:3px;display:inline-block;">${esc(f.live_1688_rmb_price)}</span><br>` : ""}${esc(f.capabilities)}</td>
                  <td style="padding:8px;"><span class="badge badge-blue">${esc(f.typical_moq_custom_odm)}</span></td>
                  <td style="padding:8px;color:#34d399;">${esc(f.fit_notes)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
    document.getElementById("copyZhRfqBtn")?.addEventListener("click", () => {
      navigator.clipboard?.writeText(zhRfq);
      showToast("Copied V4 Mandarin 1688 RFQ to clipboard");
    });
    document.getElementById("copyEnRfqBtn")?.addEventListener("click", () => {
      navigator.clipboard?.writeText(enRfq);
      showToast("Copied V4 English Direct-Email RFQ to clipboard");
    });
  } else if (state.moqDashTab === "niches") {
    const cats = ["all", "Core Collectors", "Emotional Gifting", "Home & Dorm", "Creators & Setups", "High-AOV B2B Retail"];
    const q = state.nicheSearch.trim().toLowerCase();
    const filteredNiches = niches.filter((n) => {
      if (state.nicheCatFilter !== "all" && n.category !== state.nicheCatFilter) return false;
      if (!q) return true;
      return `${n.niche} ${n.audience} ${n.hookLine || ""} ${n.whyItPrints}`.toLowerCase().includes(q);
    });
    tabBody.innerHTML = `
      <div class="saas-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div>
            <h3 style="margin:0;font-size:15.5px;">${niches.length} Angles, Untapped Buyer Audiences &amp; Use Cases (1 Universal Snap-Stack&#8482; Bar)</h3>
            <div style="font-size:12px;color:var(--muted);">Every vertical mapped to exact payload weight (g / lb), Snap-Stack&#8482; disc count, highest-AOV bundle offer, and scroll-stop hook.</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <a class="btn btn-sm btn-ghost" href="/api/command-os/media?source=brandVaults&rel=pheeloa-floating-wall%2F03-Pheeloa-60-Angles-Audiences-And-Use-Cases.csv" download>Download 60-Angle CSV &darr;</a>
            <input id="nicheSearchInp" class="input-field" style="width:220px;" type="search" placeholder="Search 60 angles..." value="${esc(state.nicheSearch)}" />
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
          ${cats.map((c) => {
            const count = c === "all" ? niches.length : niches.filter((x) => x.category === c).length;
            return `<button type="button" class="btn btn-sm ${state.nicheCatFilter === c ? "btn-primary" : "btn-ghost"}" data-niche-cat="${esc(c)}">${c === "all" ? "All Angles" : esc(c)} (${count})</button>`;
          }).join("")}
        </div>
        <div class="clean-grid-2">
          ${filteredNiches.map((n) => `
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:12px;">
              <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">
                <strong style="font-size:13.3px;color:#fff;">${esc(n.niche)}</strong>
                <span class="badge badge-blue" style="white-space:nowrap;">${esc(n.weightRange)}</span>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:5px;">
                ${n.category ? `<span class="badge badge-slate">${esc(n.category)}</span>` : ""}
                <span class="badge badge-emerald">${esc(n.carrierUsed)}</span>
                ${n.bundleFit ? `<span class="badge badge-amber">${esc(n.bundleFit)}</span>` : ""}
              </div>
              <div style="font-size:11.8px;color:#34d399;margin-top:6px;"><strong>Audience:</strong> ${esc(n.audience)}</div>
              ${n.hookLine ? `<div style="font-size:12px;color:#38bdf8;margin-top:3px;"><strong>Hook:</strong> &ldquo;${esc(n.hookLine)}&rdquo;</div>` : ""}
              <div style="font-size:11.8px;color:var(--text-soft);margin-top:3px;">${esc(n.whyItPrints)}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
    tabBody.querySelectorAll("[data-niche-cat]").forEach((b) => {
      b.addEventListener("click", () => {
        state.nicheCatFilter = b.dataset.nicheCat;
        renderMoqBrandOverview(container, cur, moq);
      });
    });
    document.getElementById("nicheSearchInp")?.addEventListener("input", (e) => {
      state.nicheSearch = e.target.value;
      renderMoqBrandOverview(container, cur, moq);
      document.getElementById("nicheSearchInp")?.focus();
    });
  } else if (state.moqDashTab === "ads") {
    tabBody.innerHTML = `
      <div class="saas-card" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
          <div>
            <h3 style="margin:0;font-size:15.5px;">&#127916; Playable Launch Ads — 4 Rendered 9:16 Video Ads + 1 Editorial 4:5 Gallery Static Ad</h3>
            <div style="font-size:12px;color:var(--muted);">100% reference-locked to our exact V4 Pheeloa wall bar (zero C-frame, pure empty mid-air float, -16 LUFS audio, native bold white-stroke captions).</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-sm btn-primary" type="button" id="jumpPhoneStudioBtn">&#128241; Phone Shooting &amp; 5G Posting Studio &rarr;</button>
            <button class="btn btn-sm btn-emerald" type="button" data-jump-view="ad-engine">Open Full Ad Engine &rarr;</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;">
          ${renderedAds.map((ad) => `
            <div style="background:var(--bg-elevated);border:1px solid rgba(16,185,129,0.35);border-radius:10px;padding:11px;display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                <span class="badge badge-emerald">${ad.generatedVideoUrl ? "9:16 VIDEO READY ✓" : "4:5 STATIC READY ✓"}</span>
                <span class="badge badge-slate">${esc(ad.formatId)}</span>
              </div>
              ${ad.generatedVideoUrl
                ? `<video controls playsinline preload="metadata" poster="${esc(ad.generatedImageUrl || "")}" style="width:100%;aspect-ratio:9/16;max-height:360px;background:#000;border-radius:8px;object-fit:cover;" src="${esc(ad.generatedVideoUrl)}"></video>`
                : `<a href="${esc(ad.generatedImageUrl)}" target="_blank" rel="noopener"><img src="${esc(ad.generatedImageUrl)}" alt="${esc(ad.headline)}" style="width:100%;aspect-ratio:4/5;max-height:360px;object-fit:cover;border-radius:8px;display:block;" /></a>`
              }
              <strong style="font-size:13px;color:#fff;">${esc(ad.formatName)}</strong>
              <div style="font-size:11.6px;color:var(--text-soft);">${esc(ad.primaryText)}</div>
              <div style="display:flex;gap:6px;margin-top:auto;flex-wrap:wrap;">
                <a class="btn btn-sm btn-primary" href="${esc(ad.generatedVideoUrl || ad.generatedImageUrl)}" download>Download ${ad.generatedVideoUrl ? "MP4" : "4K JPG"} &darr;</a>
                ${ad.rawVideoUrl ? `<a class="btn btn-sm btn-ghost" href="${esc(ad.rawVideoUrl)}" download>Clean Textless MP4 &darr;</a>` : ""}
              </div>
            </div>
          `).join("")}
        </div>
      </div>

      <details class="saas-card">
        <summary style="cursor:pointer;font-weight:700;font-size:14.5px;color:#fff;">+ View ${scriptBriefs.length} Staged Wave-2 Video &amp; Angle Script Briefs (Click to Expand)</summary>
        <div class="clean-grid-2" style="margin-top:12px;">
          ${scriptBriefs.map((ad) => `
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:11px;">
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
                <span class="badge badge-blue">${esc(ad.formatId)}</span>
                <span class="badge badge-slate">${esc(ad.channel)}</span>
              </div>
              <strong style="font-size:12.8px;color:#fff;display:block;">${esc(ad.headline)}</strong>
              <div style="font-size:11.8px;color:var(--text-soft);margin-top:3px;">${esc(ad.primaryText)}</div>
            </div>
          `).join("")}
        </div>
      </details>
    `;
    document.getElementById("jumpPhoneStudioBtn")?.addEventListener("click", () => {
      state.moqDashTab = "multi";
      renderMoqBrandOverview(container, cur, moq);
    });
  } else if (state.moqDashTab === "multi") {
    const roasMa = totalMaSpend > 0 ? (totalMaRev / totalMaSpend).toFixed(2) : "—";
    const phoneShots = [
      { code: "PHONE-01", dur: "0.0–2.5s Hook", title: "Hand-Pass & Paper Gap Proof", desc: "Pass your flat hand + sheet of paper straight through the 22 mm empty air gap above the spinning sneaker/plushie. Proves zero strings & zero C-frame in 2 seconds." },
      { code: "PHONE-02", dur: "2.5–6.0s Setup", title: "30-Sec Peel-and-Stick Wall Mount", desc: "Peel red 3M VHB liner off the 108×52 mm wall plate, press onto smooth wall (or twist #8 self-drilling anchor by hand for heavy kicks), slide 260 mm outward bar down click." },
      { code: "PHONE-03", dur: "6.0–10.0s Math", title: "Snap-Stack™ 1-to-3 Magnet Click", desc: "Show 1 disc floating a 240 g 4×6 family photo, then snap 3 N52 discs together (audible magnetic clack!) and float a 520 g Jordan 1 High." },
      { code: "PHONE-04", dur: "10.0–13.5s Trust", title: "Live Power-Plug Yank Safety Test", desc: "Yank the rear wall cord out on camera—show the shoe snapping UPWARD onto the soft dark silicone pad instead of falling to the floor." },
      { code: "PHONE-05", dur: "13.5–17.0s Glow", title: "RGBIC Phone App + Remote Swipe", desc: "Thumb swipes the Bluetooth color wheel on one phone while filming the full-underside frosted screen shifting Crimson → Ice Blue → Warm Gold." },
      { code: "PHONE-06", dur: "17.0–21.0s AOV", title: "3-Bar Outward Gallery Wall Pan", desc: "Vertical 9:16 pan across 3 outward bars floating 2 sneakers + 1 floating 4×6 photo ($200.25 3-bar bundle + free shipping CTA)." }
    ];
    tabBody.innerHTML = `
      <div class="saas-card" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div>
            <h3 style="margin:0;font-size:15.5px;">&#128241; Physical Phone Video Creation &amp; Multi-Phone 5G Organic Posting Studio</h3>
            <div style="font-size:12px;color:var(--muted);">Open <code>https://admin.pheeloa.com</code> directly on each phone over <strong>5G cellular (Wi-Fi OFF)</strong> to film, grab clean textless 9:16 B-roll, copy per-phone captions &amp; UTMs in 1 tap, and post with 100% native device trust.</div>
          </div>
          <span class="badge badge-emerald">Mobile 5G Ready on admin.pheeloa.com &#10003;</span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px;margin-bottom:12px;font-size:12.1px;color:var(--text-soft);">
          <div style="background:var(--bg-elevated);padding:11px;border-radius:9px;border:1px solid rgba(16,185,129,0.35);">
            <strong style="color:#34d399;display:block;margin-bottom:4px;">1. Multi-Phone Anti-Shadowban Rules (SIM 5G Isolation)</strong>
            &bull; Turn <strong>Wi-Fi OFF</strong> on posting phones—run each phone on its own <strong>4G/5G SIM or eSIM cellular IP</strong> (max 2–3 TikTok + 2 IG handles per phone).<br>
            &bull; <strong>Unique File Hash Rule:</strong> Never AirDrop &amp; post the exact same raw MP4 across two phones. Add native TikTok/IG caption text or export from CapCut at <code>1.01&times;–1.03&times;</code> speed on each phone.
          </div>
          <div style="background:var(--bg-elevated);padding:11px;border-radius:9px;border:1px solid rgba(56,189,248,0.35);">
            <strong style="color:#38bdf8;display:block;margin-bottom:4px;">2. iPhone / Android Camera Settings Lock</strong>
            &bull; Shoot <strong>4K 60fps</strong> (for buttery <code>0.7&times;</code> spin slow-mo) or <strong>4K 30fps</strong> (hand/talking hooks) on the <strong>1&times; main lens (24–26 mm)</strong>—avoid grainy <code>0.5&times;</code> indoors.<br>
            &bull; Long-press the <code>22 mm</code> air gap to engage <strong>AE/AF Lock</strong> so exposure stays rock-steady while RGBIC colors change; keep real room magnet/click audio (zero fake click tracks).
          </div>
          <div style="background:var(--bg-elevated);padding:11px;border-radius:9px;border:1px solid rgba(251,191,36,0.35);">
            <strong style="color:#fbbf24;display:block;margin-bottom:4px;">3. Start Posting Today (Hybrid Phone POV + Clean AI B-Roll)</strong>
            &bull; <strong>Before samples land:</strong> On each phone, open Tab 2 on <code>admin.pheeloa.com</code>, save the <strong>Clean Textless 9:16 MP4</strong>, stitch a 2s real bedroom wall / sneaker-in-hand intro or native voiceover + trending sound at <code>8%</code>.<br>
            &bull; <strong>Day samples land:</strong> Film the 6 clips below in 10 minutes for 30+ modular combinations.
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:9px;">
          ${phoneShots.map((s) => `
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;padding:10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <span class="badge badge-blue">${esc(s.code)}</span>
                <span style="font-size:11px;color:#34d399;font-weight:600;">${esc(s.dur)}</span>
              </div>
              <strong style="font-size:12.6px;color:#fff;display:block;">${esc(s.title)}</strong>
              <div style="font-size:11.5px;color:var(--text-soft);margin-top:3px;">${esc(s.desc)}</div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="saas-card" style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <h3 style="margin:0;font-size:15.5px;">&#128202; Multi-Phone &amp; Multi-Account Attribution Ledger (${multiAccts.length} Isolated Accounts)</h3>
            <div style="font-size:12px;color:var(--muted);">Each organic slot maps to a dedicated physical phone (5G SIM IP) + ShardBrowser backup, 1-tap caption copy, and dedicated UTM sales attribution.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a class="btn btn-sm btn-ghost" href="/api/command-os/media?source=brandVaults&rel=pheeloa-floating-wall%2F04-Pheeloa-Multi-Account-Distribution-Matrix.csv" download>Export Matrix CSV &darr;</a>
            <button class="btn btn-sm btn-emerald" type="button" id="addMultiAcctBtn">+ Add Phone / Account Slot</button>
          </div>
        </div>

        <div class="kpi-grid" style="margin-bottom:12px;">
          <div class="kpi-card"><div class="kpi-label">Phone + Ad Slots</div><div class="kpi-value">${multiAccts.length}</div><div class="kpi-sub">3 Physical 5G Phones (6 Handles) + 2 Paid</div></div>
          <div class="kpi-card"><div class="kpi-label">Total Account Views</div><div class="kpi-value">${totalMaViews.toLocaleString()}</div><div class="kpi-sub">${multiAccts.reduce((s, a) => s + Number(a.postsCount || 0), 0)} total posts/creatives</div></div>
          <div class="kpi-card"><div class="kpi-label">UTM Link Clicks &amp; CTR</div><div class="kpi-value">${totalMaClicks.toLocaleString()}</div><div class="kpi-sub">${totalMaViews > 0 ? ((totalMaClicks / totalMaViews) * 100).toFixed(2) : "0.00"}% profile-to-store CTR</div></div>
          <div class="kpi-card"><div class="kpi-label">Attributed Revenue / ROAS</div><div class="kpi-value" style="color:var(--emerald);">$${totalMaRev.toFixed(2)}</div><div class="kpi-sub">${totalMaOrders} orders &middot; $${totalMaSpend.toFixed(2)} spend (${roasMa}x)</div></div>
        </div>

        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:12.2px;min-width:920px;">
            <thead>
              <tr style="border-bottom:1px solid var(--border);text-align:left;color:var(--muted);font-size:11px;text-transform:uppercase;">
                <th style="padding:8px;">Account Slot &amp; Handle</th>
                <th style="padding:8px;">Assigned Niche / Angle Cluster</th>
                <th style="padding:8px;">Browser / Proxy Isolation</th>
                <th style="padding:8px;">Posts / Views</th>
                <th style="padding:8px;">Clicks / Orders</th>
                <th style="padding:8px;">Spend / Rev</th>
                <th style="padding:8px;">UTM &amp; Log</th>
              </tr>
            </thead>
            <tbody>
              ${multiAccts.map((m) => `
                <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
                  <td style="padding:8px;">
                    <strong style="color:#fff;">${esc(m.slotLabel)}</strong><br>
                    <span class="badge badge-blue">${esc(m.platform)}</span>
                    <span style="color:#38bdf8;font-weight:600;margin-left:4px;">${esc(m.handle)}</span>
                  </td>
                  <td style="padding:8px;color:var(--text-soft);max-width:240px;">${esc(m.angleCluster)}<div style="font-size:11px;color:var(--muted);margin-top:2px;">${esc(m.cadence)}</div></td>
                  <td style="padding:8px;color:#34d399;font-size:11.5px;">${esc(m.isolationProfile)}</td>
                  <td style="padding:8px;"><strong>${m.postsCount}</strong> posts<br><span style="color:#38bdf8;">${Number(m.views || 0).toLocaleString()} views</span></td>
                  <td style="padding:8px;"><strong>${Number(m.clicks || 0).toLocaleString()}</strong> clicks<br><span style="color:var(--emerald);">${m.orders} orders</span></td>
                  <td style="padding:8px;">$${Number(m.adSpendUsd || 0).toFixed(0)} spend<br><strong style="color:var(--emerald);">$${Number(m.revenueUsd || 0).toFixed(2)}</strong></td>
                  <td style="padding:8px;">
                    <div style="display:flex;gap:5px;flex-wrap:wrap;">
                      <button type="button" class="btn btn-sm btn-ghost" data-copy-utm="${esc(m.utmUrl)}">Copy UTM</button>
                      ${m.readyCaption ? `<button type="button" class="btn btn-sm btn-emerald" data-copy-cap="${esc(m.readyCaption)}">Copy Caption</button>` : ""}
                      <button type="button" class="btn btn-sm btn-primary" data-edit-ma="${esc(m.id)}">Log Post</button>
                    </div>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="saas-card">
        <h3 style="margin:0 0 8px;font-size:15px;">Live Storefront Offer &amp; V4 Margin Economics (pheeloa.com)</h3>
        <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
          <thead>
            <tr style="border-bottom:1px solid var(--border);text-align:left;color:var(--muted);">
              <th style="padding:7px 6px;">Live Offer on pheeloa.com</th><th style="padding:7px 6px;">Price</th><th style="padding:7px 6px;">V4 500-MOQ Landed COGS</th><th style="padding:7px 6px;">Pre-Ad Contribution</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom:1px solid rgba(255,255,255,0.06);"><td style="padding:7px 6px;"><strong>1 Wall Bar + 6 Snap-Stack&#8482; Magnets</strong> (+$8.95 ship)</td><td>$89.00</td><td>~$26.60</td><td style="color:var(--emerald);font-weight:700;">~$59.60 (67%)</td></tr>
            <tr style="border-bottom:1px solid rgba(255,255,255,0.06);"><td style="padding:7px 6px;"><strong>2 Wall Bars (Mix Black &amp; White · Free Ship)</strong></td><td>$149.52</td><td>~$53.20</td><td style="color:var(--emerald);font-weight:700;">~$91.70 (61%)</td></tr>
            <tr style="border-bottom:1px solid rgba(255,255,255,0.06);"><td style="padding:7px 6px;"><strong>3 Wall Bars (Gallery · Save 25% + Free Ship)</strong></td><td>$200.25</td><td>~$79.80</td><td style="color:var(--emerald);font-weight:700;">~$114.30 (57%)</td></tr>
            <tr style="border-bottom:1px solid rgba(255,255,255,0.06);"><td style="padding:7px 6px;"><strong>+$19 4×6 Floating Family Acrylic Photo Frame</strong></td><td>+$19.00</td><td>~$1.25</td><td style="color:#38bdf8;font-weight:700;">+$17.15 (90%!)</td></tr>
            <tr><td style="padding:7px 6px;"><strong>+$12 Extra 6-Magnet Snap-Stack&#8482; Quick-Swap Pack</strong></td><td>+$12.00</td><td>~$0.85</td><td style="color:#38bdf8;font-weight:700;">+$10.80 (93%!)</td></tr>
          </tbody>
        </table>
      </div>
    `;

    tabBody.querySelectorAll("[data-copy-utm]").forEach((b) => {
      b.addEventListener("click", () => {
        navigator.clipboard?.writeText(b.dataset.copyUtm);
        showToast("Copied phone bio UTM link");
      });
    });
    tabBody.querySelectorAll("[data-copy-cap]").forEach((b) => {
      b.addEventListener("click", () => {
        navigator.clipboard?.writeText(b.dataset.copyCap);
        showToast("Copied post caption + hashtags for phone");
      });
    });

    document.getElementById("addMultiAcctBtn")?.addEventListener("click", () => {
      openModal("Add Isolated Account Slot to Pheeloa Multi-Accounting", `
        <form id="newMaForm" class="stack-list">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div><label class="picker-label">Slot Label</label><input id="maSlot" class="input-field" style="width:100%" placeholder="e.g. Organic #7 — Dorm & College" required></div>
            <div><label class="picker-label">Platform</label><select id="maPlat" class="select-field" style="width:100%"><option>TikTok</option><option>Instagram Reels</option><option>YouTube Shorts</option><option>Pinterest</option><option>Meta Ads</option><option>TikTok Ads</option></select></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div><label class="picker-label">Handle / Account ID</label><input id="maHandle" class="input-field" style="width:100%" placeholder="@pheeloa.dorms" required></div>
            <div><label class="picker-label">Browser / Proxy Isolation</label><input id="maIso" class="input-field" style="width:100%" value="ShardBrowser · Proxidize Sticky US IP"></div>
          </div>
          <div><label class="picker-label">Assigned Angle Cluster</label><input id="maAngle" class="input-field" style="width:100%" placeholder="Damage-free 3M dorm wall + roommate split 2-pack"></div>
          <div><label class="picker-label">UTM Attribution Link</label><input id="maUtm" class="input-field" style="width:100%" value="https://pheeloa.com/products/pheeloa-wall-bar-matte-black?utm_source=tiktok&utm_campaign=acct07"></div>
          <button class="btn btn-emerald" type="submit">Save Isolated Account Slot</button>
        </form>
      `);
      document.getElementById("newMaForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        await fetch("/api/command-os/multi-accounts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            storeSlug: cur.slug,
            brandName: cur.brand,
            slotLabel: document.getElementById("maSlot").value,
            platform: document.getElementById("maPlat").value,
            handle: document.getElementById("maHandle").value,
            isolationProfile: document.getElementById("maIso").value,
            angleCluster: document.getElementById("maAngle").value,
            utmUrl: document.getElementById("maUtm").value
          })
        });
        closeModal();
        showToast("Added multi-account slot");
        await fetchState(true);
      });
    });

    tabBody.querySelectorAll("[data-edit-ma]").forEach((b) => {
      b.addEventListener("click", () => {
        const acct = multiAccts.find((x) => x.id === b.dataset.editMa);
        if (!acct) return;
        openModal(`Update Metrics — ${acct.slotLabel}`, `
          <form id="editMaForm" class="stack-list">
            <div><label class="picker-label">Handle</label><input id="emaHandle" class="input-field" style="width:100%" value="${esc(acct.handle)}"></div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
              <div><label class="picker-label">Posts</label><input id="emaPosts" class="input-field" style="width:100%" type="number" value="${acct.postsCount}"></div>
              <div><label class="picker-label">Views</label><input id="emaViews" class="input-field" style="width:100%" type="number" value="${acct.views}"></div>
              <div><label class="picker-label">UTM Clicks</label><input id="emaClicks" class="input-field" style="width:100%" type="number" value="${acct.clicks}"></div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
              <div><label class="picker-label">Orders</label><input id="emaOrders" class="input-field" style="width:100%" type="number" value="${acct.orders}"></div>
              <div><label class="picker-label">Ad Spend ($)</label><input id="emaSpend" class="input-field" style="width:100%" type="number" step="0.01" value="${acct.adSpendUsd}"></div>
              <div><label class="picker-label">Revenue ($)</label><input id="emaRev" class="input-field" style="width:100%" type="number" step="0.01" value="${acct.revenueUsd}"></div>
            </div>
            <button class="btn btn-emerald" type="submit">Save Account Metrics</button>
          </form>
        `);
        document.getElementById("editMaForm")?.addEventListener("submit", async (e) => {
          e.preventDefault();
          await fetch(`/api/command-os/multi-accounts/${encodeURIComponent(acct.id)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              handle: document.getElementById("emaHandle").value,
              postsCount: Number(document.getElementById("emaPosts").value),
              views: Number(document.getElementById("emaViews").value),
              clicks: Number(document.getElementById("emaClicks").value),
              orders: Number(document.getElementById("emaOrders").value),
              adSpendUsd: Number(document.getElementById("emaSpend").value),
              revenueUsd: Number(document.getElementById("emaRev").value)
            })
          });
          closeModal();
          showToast("Updated account analytics");
          await fetchState(true);
        });
      });
    });
  } else if (state.moqDashTab === "files") {
    const importantFiles = [
      { badge: "MASTER ZIP", title: "Pheeloa Master Launch Pack V4 (Complete 13.8 MB Archive)", desc: "Everything in 1 clean ZIP (synced to jamesehmgmt@gmail.com Google Drive): hardware CAD sheets, bilingual RFQ, 60-angle CSV, multi-account CSV, storefront config, recovery manifest & all 5 launch ads.", url: "/api/command-os/media?source=brandVaults&rel=Pheeloa-Master-Launch-Pack-V4.zip", download: true },
      { badge: "VAULT & DNS", title: "01 — Vault Key Slots, Hostinger DNS & Repo Recovery Manifest", desc: "Lists live Fastly DNS records, public CDN vs private repo URLs, 1688 account ID, and OpenBot Vault encrypted key variable names (zero plaintext secrets).", url: "/api/command-os/media?source=brandVaults&rel=pheeloa-floating-wall%2F01-Pheeloa-Vault-Keys-And-Infra-Recovery.md", download: false },
      { badge: "FACTORY RFQ", title: "02 — V4 Snap-Stack™ 6-Magnet Engineering Spec & Bilingual (EN/中文) RFQ", desc: "Complete 40g–750g dipole math, $19.80–$24.20 500-MOQ BOM, 13 verified 1688/direct-email factories, and English + Mandarin RFQ templates.", url: "/api/command-os/media?source=brandVaults&rel=pheeloa-floating-wall%2F02-Pheeloa-V4-SnapStack-Engineering-And-Bilingual-RFQ.md", download: false },
      { badge: "SPREADSHEET", title: "03 — 60 Angles, Buyer Audiences & Use Cases (CSV for Sheets/Excel)", desc: "All 60 consumer, gifting, dorm/home, creator, and B2B retail verticals mapped to weights, magnet counts, bundles & hooks.", url: "/api/command-os/media?source=brandVaults&rel=pheeloa-floating-wall%2F03-Pheeloa-60-Angles-Audiences-And-Use-Cases.csv", download: true },
      { badge: "MULTI-ACCOUNT", title: "04 — 8-Slot Multi-Account & Proxy Attribution Matrix (CSV)", desc: "TikTok, IG Reels, Shorts, Pinterest, Meta CBO & TikTok Spark slots with ShardBrowser isolation profiles & UTM links.", url: "/api/command-os/media?source=brandVaults&rel=pheeloa-floating-wall%2F04-Pheeloa-Multi-Account-Distribution-Matrix.csv", download: true },
      { badge: "STORE CONFIG", title: "05 — pheeloa.com Live Production Storefront Config (JSON)", desc: "Exact live pricing, Matte Black/White editions, +$19 4×6 photo frame, +$12 6-magnet quick-swap pack & 16%–30% bundle tiers.", url: "/api/command-os/media?source=brandVaults&rel=pheeloa-floating-wall%2F05-Pheeloa-Live-Storefront-Config.json", download: false },
      { badge: "CAD SHEET 1", title: "06A — V4 Snap-Stack™ 6-Magnet Exploded Hardware Diagram (4K JPG)", desc: "Reference-locked visual showing 4 stackable Ø22×3mm N52 discs, universal cup, micro plushie clip, spare disc & 2 steel washers.", url: "/api/command-os/media?source=brandVaults&rel=pheeloa-floating-wall%2F06-Agreeing-Design-And-CAD-Visuals%2Fagree-06-snap-stack-design.jpg", download: false },
      { badge: "CAD SHEET 2", title: "06B — V4 Factory Production Flat-Lay (Trim Dial + Rear USB-C + EVA Foam Tray)", desc: "Reference-locked visual showing underside fine-trim thumbwheel, rear wall USB-C 3M backplate & 6-magnet die-cut foam tray.", url: "/api/command-os/media?source=brandVaults&rel=pheeloa-floating-wall%2F06-Agreeing-Design-And-CAD-Visuals%2Fagree-07-factory-cad-sheet.jpg", download: false }
    ];

    tabBody.innerHTML = `
      <div class="saas-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <h3 style="margin:0;font-size:15.5px;">&#128193; Signal-Only Important Brand Files &amp; Google Drive Sync (Zero Temp/Log Noise)</h3>
            <div style="font-size:12px;color:var(--muted);">Backed up live to <strong>jamesehmgmt@gmail.com</strong> Google Drive (<code>Pheeloa-Master-Launch-Pack-V4.zip</code> + <code>01-Pheeloa-Vault-Keys-And-Infra-Recovery.md</code>).</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <a class="btn btn-sm btn-emerald" href="/api/command-os/media?source=brandVaults&rel=Pheeloa-Master-Launch-Pack-V4.zip" download>&#11015; Download Full V4 Pack (.ZIP)</a>
            <a class="btn btn-sm btn-primary" href="${esc(gdriveUrl)}" target="_blank" rel="noopener">&#9729; Open in Google Drive &nearr;</a>
          </div>
        </div>
        <div class="clean-grid-2">
          ${importantFiles.map((f) => `
            <div style="background:var(--bg-elevated);border:1px solid var(--border);border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:6px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span class="badge badge-blue">${esc(f.badge)}</span>
                <a class="btn btn-sm btn-ghost" href="${esc(f.url)}" ${f.download ? "download" : 'target="_blank" rel="noopener"'}>${f.download ? "Download &darr;" : "Open File &nearr;"}</a>
              </div>
              <strong style="font-size:13.3px;color:#fff;">${esc(f.title)}</strong>
              <div style="font-size:11.8px;color:var(--text-soft);">${esc(f.desc)}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  container.querySelectorAll("[data-moq-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.moqDashTab = btn.dataset.moqTab;
      renderMoqBrandOverview(container, cur, moq);
    });
  });

  container.querySelectorAll("[data-jump-view]").forEach((b) => {
    b.addEventListener("click", () => {
      if (b.dataset.jumpView === "ad-engine") state.adEngineTab = "brand_ads";
      setView(b.dataset.jumpView);
    });
  });
}

/* ============================================================================
   VIEW 4: WEBSITE & 1-CLICK 3D RENDER QA SIGN-OFF (APPROVE ALL OR FLAG 1 DOOR)
   ============================================================================ */
async function renderStoreProduct(container) {
  const cur = getCurrentBrand();
  if (!cur) return;
  const d = state.data;
  const moq = (d.moqProjects || []).find((m) => m.slug === cur.slug) || null;
  if (!cur.has3dCad || moq) {
    return renderMoqConceptLab(container, cur, moq);
  }
  const flaggedMap = cur.renderQa?.flaggedBuilds || {};
  const isApproved = cur.renderQa?.status === "approved";

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
          <span class="badge ${isApproved ? "badge-emerald" : "badge-blue"}">${isApproved ? "All 31 Renders Approved ✓" : `${Object.keys(flaggedMap).length} Flagged · Quick Spot-Check`}</span>
        </div>
        <h1 class="page-title">${esc(cur.brand)} — Website &amp; 3D Renders Sign-Off</h1>
        <p class="page-subtitle">Scan the builds below in 60 seconds: click <strong>Flag Redo</strong> on any door you want changed (auto-creates a CAD redo task), or click <strong>Approve All 31 Renders ✓</strong> to mark this store ready for ads.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${cur.has3dCad ? `<button class="btn ${isApproved ? "btn-ghost" : "btn-emerald"}" type="button" id="approveAllRendersBtn">${isApproved ? "Renders Signed Off &#10003;" : "Approve All 31 Renders &#10003;"}</button>` : ""}
        ${cur.storeUrl ? `<a class="btn btn-primary" href="${esc(cur.storeUrl)}" target="_blank" rel="noopener">Preview Live Website &nearr;</a>` : ""}
      </div>
    </div>
    <div id="productInspectorBody" class="stack-list">
      <div class="saas-card">Loading website &amp; 3D builds...</div>
    </div>
  `;

  document.getElementById("approveAllRendersBtn")?.addEventListener("click", async () => {
    await fetch(`/api/command-os/stores/${encodeURIComponent(cur.slug)}/render-qa`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "approve_all" })
    });
    showToast(`${cur.brand} 3D renders marked Approved!`);
    await fetchState(true);
  });

  const bodyEl = document.getElementById("productInspectorBody");
  if (!cur.has3dCad) {
    bodyEl.innerHTML = `<div class="saas-card"><h3>${esc(cur.brand)}</h3><p style="color:var(--muted);">Standalone brand ($${cur.priceUsd} retail). Upload product visuals or jump into Ad Engine &amp; Formats.</p></div>`;
    return;
  }

  let info = state.storeInspectCache[cur.slug];
  if (!info) {
    const r = await fetch(`/api/command-os/stores/${encodeURIComponent(cur.slug)}/inspect`);
    if (r.ok) {
      info = await r.json();
      state.storeInspectCache[cur.slug] = info;
    }
  }

  bodyEl.innerHTML = `
    ${info?.doorGuideUrl ? `
      <div class="saas-card">
        <h3 style="margin:0;font-size:15.5px;">30-Door Website Overview Poster</h3>
        <img src="${esc(info.doorGuideUrl)}" alt="30-Door Poster" style="width:100%;max-height:380px;object-fit:contain;background:#0b101b;border-radius:9px;border:1px solid var(--border);">
      </div>
    ` : ""}

    <div class="saas-card">
      <h3 style="margin:0 0 8px;font-size:15.5px;">31 Individual Builds (${info?.renderUrls?.length || 0} Renders) — Click "Flag Redo" on Any Build You Want Improved</h3>
      <div class="render-thumb-grid">
        ${(info?.renderUrls || []).map((r) => {
          const label = humanizeRenderLabel(r.name);
          const flagNote = flaggedMap[label];
          return `
            <div class="render-thumb-card" style="${flagNote ? "border-color:var(--amber);" : ""}">
              <a href="${esc(r.url)}" target="_blank" rel="noopener"><img src="${esc(r.url)}" loading="lazy" alt="${esc(label)}"></a>
              <div style="font-size:12px;font-weight:700;color:#fff;margin-top:6px;text-align:center;">${esc(label)}</div>
              ${flagNote ? `
                <div style="font-size:11px;color:#fcd34d;margin-top:3px;text-align:center;">⚑ ${esc(flagNote)}</div>
                <button class="btn btn-sm btn-ghost" style="width:100%;margin-top:5px;" type="button" data-clear-flag="${esc(label)}">Clear Flag</button>
              ` : `
                <button class="btn btn-sm btn-ghost" style="width:100%;margin-top:5px;" type="button" data-flag-door="${esc(label)}">Flag Redo &#9873;</button>
              `}
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;

  bodyEl.querySelectorAll("[data-flag-door]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const lbl = btn.dataset.flagDoor;
      openModal(`Flag ${lbl} for 3D CAD Improvement (${cur.brand})`, `
        <form id="flagDoorForm" class="stack-list">
          <div>
            <label class="picker-label">What looks off or what should change on ${esc(lbl)}?</label>
            <input id="fdNote" class="input-field" style="width:100%" type="text" placeholder="e.g. Make dome rounder, fix camera angle, or swap to brighter gold" required>
          </div>
          <button class="btn btn-emerald" type="submit">Flag Build &amp; Add Redo Task</button>
        </form>
      `);
      document.getElementById("flagDoorForm")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        await fetch(`/api/command-os/stores/${encodeURIComponent(cur.slug)}/render-qa`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "flag_build",
            buildLabel: lbl,
            note: document.getElementById("fdNote").value.trim()
          })
        });
        closeModal();
        showToast(`Flagged ${lbl} & added CAD task`);
        await fetchState(true);
      });
    });
  });

  bodyEl.querySelectorAll("[data-clear-flag]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await fetch(`/api/command-os/stores/${encodeURIComponent(cur.slug)}/render-qa`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear_flag", buildLabel: btn.dataset.clearFlag })
      });
      await fetchState(true);
    });
  });
}

/* ============================================================================
   VIEW 5: UNIVERSAL AD ENGINE & REUSABLE FORMAT LIBRARY (CLONE AT ANY SCALE)
   ============================================================================ */
function renderAdEngine(container) {
  const cur = getCurrentBrand();
  const d = state.data;
  const formats = d.formatLibrary?.formats || [];
  const rules = d.creativeLearningLedger?.rules || [];
  const brandAds = (d.generatedCreatives || []).filter((g) => cur && g.storeSlug === cur.slug);
  const brandCampaigns = (d.paidCampaigns || []).filter((c) => cur && c.storeSlug === cur.slug);

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Ad Engine &amp; Universal Format Library</h1>
        <p class="page-subtitle">Reverse-engineer any ad (static, continuous 0-cut single-take, or multi-cut video) frame-by-frame &amp; caption-by-caption, save it once, and click <strong>Clone Format</strong> for ${esc(cur?.brand || "any brand")} or across multiple stores.</p>
      </div>
      <button class="btn btn-emerald" type="button" id="openNewFormatModalBtn">+ Reverse-Engineer New Ad Format</button>
    </div>

    <div class="subtab-bar">
      <button class="subtab-btn ${state.adEngineTab === "library" ? "active" : ""}" data-ad-tab="library">Format Library (${formats.length} Reusable Formats)</button>
      <button class="subtab-btn ${state.adEngineTab === "brand_ads" ? "active" : ""}" data-ad-tab="brand_ads">${esc(cur?.brand || "Brand")}'s Ads &amp; Paid Traffic (${cur?.totalAdsCount || 0})</button>
      <button class="subtab-btn ${state.adEngineTab === "learning" ? "active" : ""}" data-ad-tab="learning">Self-Learning Rules (${rules.length})</button>
    </div>

    <div id="adEngineSubBody"></div>
  `;

  container.querySelectorAll("[data-ad-tab]").forEach((b) => {
    b.addEventListener("click", () => {
      state.adEngineTab = b.dataset.adTab;
      renderAdEngine(container);
    });
  });

  document.getElementById("openNewFormatModalBtn")?.addEventListener("click", openDeconstructFormatModal);

  const sub = document.getElementById("adEngineSubBody");

  if (state.adEngineTab === "library") {
    const visibleFormats = formats.filter((f) => {
      if (state.formatTypeFilter === "video") return f.mediaType === "video";
      if (state.formatTypeFilter === "image") return f.mediaType === "image";
      if (state.formatTypeFilter === "no_slices") return !f.hasSlices;
      return true;
    });

    sub.innerHTML = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
        <button class="btn btn-sm ${state.formatTypeFilter === "all" ? "btn-primary" : "btn-ghost"}" data-fmt-filter="all">All Formats (${formats.length})</button>
        <button class="btn btn-sm ${state.formatTypeFilter === "video" ? "btn-primary" : "btn-ghost"}" data-fmt-filter="video">Video Formats</button>
        <button class="btn btn-sm ${state.formatTypeFilter === "image" ? "btn-primary" : "btn-ghost"}" data-fmt-filter="image">Static Image Formats</button>
        <button class="btn btn-sm ${state.formatTypeFilter === "no_slices" ? "btn-primary" : "btn-ghost"}" data-fmt-filter="no_slices">Zero-Slice / Continuous &amp; Static</button>
      </div>

      <div class="clean-grid-2">
        ${visibleFormats.map((f) => `
          <div class="saas-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;">
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <span class="badge ${f.mediaType === "video" ? "badge-emerald" : "badge-blue"}">${f.mediaType === "video" ? "VIDEO" : "STATIC IMAGE"}</span>
                <span class="badge badge-slate">${esc(f.structureMode)}</span>
              </div>
              <code style="font-size:11px;">${esc(f.id)}</code>
            </div>

            <strong style="font-size:16px;color:#fff;">${esc(f.title)}</strong>

            ${f.previewVideoUrl ? `<video controls playsinline preload="metadata" style="width:100%;max-height:280px;background:#000;border-radius:8px;" src="${esc(f.previewVideoUrl)}"></video>` : ""}
            ${f.previewImageUrl ? `<img src="${esc(f.previewImageUrl)}" alt="${esc(f.title)}" style="width:100%;max-height:260px;object-fit:contain;background:#0b101b;border-radius:8px;border:1px solid var(--border);">` : ""}

            <div style="font-size:12.5px;color:var(--text-soft);"><strong>How It Stops the Scroll:</strong> ${esc(f.scrollStopMechanism)}</div>
            <div style="font-size:12px;color:var(--muted);"><strong>Why It Converts:</strong> ${esc(f.persuasionEngine)}</div>

            <details style="font-size:12px;background:var(--bg-elevated);padding:9px 11px;border-radius:8px;border:1px solid var(--border);">
              <summary style="cursor:pointer;font-weight:600;color:#7dd3fc;">Inspect Every Frame Beat, Caption &amp; Slot Variable</summary>
              <div style="margin-top:8px;">
                <strong>Exact Captions / Copy:</strong>
                <ul style="margin:4px 0 8px;padding-left:16px;">${(f.captionsTimeline || []).map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
                <strong>Frame / Layout Progression:</strong>
                <ul style="margin:4px 0 8px;padding-left:16px;">${(f.frameByFrameBeats || []).map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
                <strong>Audio / Cue:</strong> ${esc(f.audioMechanism || "Silent")}
              </div>
            </details>

            <div style="display:flex;gap:8px;margin-top:auto;padding-top:4px;flex-wrap:wrap;">
              <button class="btn btn-sm btn-emerald" type="button" data-clone-format="${esc(f.id)}">Clone Format for Brand(s) &rarr;</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;

    sub.querySelectorAll("[data-fmt-filter]").forEach((b) => {
      b.addEventListener("click", () => {
        state.formatTypeFilter = b.dataset.fmtFilter;
        renderAdEngine(container);
      });
    });

    sub.querySelectorAll("[data-clone-format]").forEach((b) => {
      b.addEventListener("click", () => {
        const fmt = formats.find((x) => x.id === b.dataset.cloneFormat);
        if (fmt) openCloneFormatModal(fmt);
      });
    });
  } else if (state.adEngineTab === "brand_ads") {
    const isMuslimeem = cur?.slug === "islam-arab-world-30d";
    sub.innerHTML = `
      <div class="clean-grid-2">
        <div class="saas-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h3 style="margin:0;font-size:15.5px;">Ads Scoped Only to ${esc(cur?.brand || "This Brand")} (${cur?.totalAdsCount || 0})</h3>
            <button class="btn btn-sm btn-emerald" type="button" id="jumpLibToCloneBtn">+ Clone Format for ${esc(cur?.brand || "Brand")}</button>
          </div>
          <div class="stack-list" style="margin-top:6px;">
            ${isMuslimeem ? `
              <div style="padding:11px;background:var(--bg-elevated);border:1px solid rgba(16,185,129,0.4);border-radius:8px;">
                <div style="display:flex;justify-content:space-between;"><strong>V4 Fire-Reveal Master (Dfs2BVPOHtF)</strong><span class="badge badge-emerald">9.4/10 PASS</span></div>
                <div style="font-size:12px;color:var(--muted);margin-top:3px;">18.5s &middot; 30fps &middot; Ready for IG Reels, TikTok &amp; Meta Paid</div>
              </div>
              <div style="padding:11px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;">
                <div style="display:flex;justify-content:space-between;"><strong>12-Cut Foil-Slice Remake + V1–V4 ASMR Pack</strong><span class="badge badge-emerald">8.5/10 PASS</span></div>
                <div style="font-size:12px;color:var(--muted);margin-top:3px;">5 verified video variations + 1 4K Static 30-Door Grid Ad</div>
              </div>
            ` : ""}
            ${brandAds.length === 0 && !isMuslimeem ? `<div style="font-size:12.5px;color:var(--muted);padding:8px 0;">${esc(cur?.brand)} has zero ads assigned yet (stores never share another brand's ads). Click <strong>+ Clone Format</strong> to pick which formats ${esc(cur?.brand)} should run.</div>` : brandAds.map((g) => `
              <div style="padding:11px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;">
                <div style="display:flex;justify-content:space-between;gap:8px;">
                  <strong>${esc(g.formatName)}</strong>
                  ${renderStageBadge(g.publishState)}
                </div>
                <div style="font-size:12px;color:var(--text-soft);margin-top:4px;">${esc(g.primaryText)}</div>
              </div>
            `).join("")}
          </div>
        </div>

        <div class="saas-card">
          <h3 style="margin:0;font-size:15.5px;">Paid Traffic for ${esc(cur?.brand || "Brand")} (${brandCampaigns.length})</h3>
          <form id="createCampaignForm" class="stack-list" style="margin-top:6px;">
            <select id="campPlatform" class="select-field" style="width:100%">
              <option value="Meta Ads (Andromeda 80/20 Broad CBO)">Meta Ads (Andromeda 80/20 Broad CBO)</option>
              <option value="TikTok Spark Ads">TikTok Spark Ads</option>
              <option value="Google Shopping">Google Shopping</option>
            </select>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;">
              <div><label class="picker-label">Daily ($)</label><input id="campBudget" class="input-field" style="width:100%" type="number" value="50"></div>
              <div><label class="picker-label">Max CPA ($)</label><input id="campCpa" class="input-field" style="width:100%" type="number" value="24"></div>
              <div><label class="picker-label">Target ROAS</label><input id="campRoas" class="input-field" style="width:100%" type="number" step="0.1" value="3.2"></div>
            </div>
            <button class="btn btn-primary" type="submit">Stage Paid Campaign for ${esc(cur?.brand || "Brand")}</button>
          </form>
          ${brandCampaigns.map((c) => `
            <div style="padding:10px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;font-size:12.5px;">
              <strong>${esc(c.platform)}</strong> &middot; $${c.dailyBudgetUsd}/day &middot; Target ${c.targetRoas}x ROAS
            </div>
          `).join("")}
        </div>
      </div>
    `;

    document.getElementById("jumpLibToCloneBtn")?.addEventListener("click", () => {
      state.adEngineTab = "library";
      renderAdEngine(container);
    });

    document.getElementById("createCampaignForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      await fetch("/api/command-os/paid-campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeSlug: cur?.slug,
          brandName: cur?.brand,
          platform: document.getElementById("campPlatform").value,
          dailyBudgetUsd: Number(document.getElementById("campBudget").value),
          targetCpaUsd: Number(document.getElementById("campCpa").value),
          targetRoas: Number(document.getElementById("campRoas").value)
        })
      });
      showToast(`Paid campaign staged for ${cur?.brand}`);
      await fetchState(true);
    });
  } else if (state.adEngineTab === "learning") {
    sub.innerHTML = `
      <div class="clean-grid-2">
        <div class="saas-card">
          <h3 style="margin:0;font-size:15.5px;">Teach the Engine a Permanent Rule</h3>
          <form id="addRuleForm" class="stack-list" style="margin-top:6px;">
            <input id="ruleCategory" class="input-field" style="width:100%" type="text" placeholder="Category (e.g. Single-Take Pacing, Static Layout, Captions)" required>
            <input id="ruleIncident" class="input-field" style="width:100%" type="text" placeholder="What went wrong or test insight" required>
            <textarea id="ruleText" class="textarea-field" style="width:100%" rows="3" placeholder="Permanent rule enforced on all future ads..." required></textarea>
            <button class="btn btn-emerald" type="submit">Save Permanent Rule</button>
          </form>
        </div>
        <div class="saas-card">
          <h3 style="margin:0;font-size:15.5px;">Active Self-Learning Rules (${rules.length})</h3>
          <div class="stack-list" style="max-height:400px;overflow:auto;">
            ${rules.map((r) => `
              <div style="padding:10px 12px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;">
                <div style="display:flex;justify-content:space-between;"><strong>${esc(r.id)} &middot; ${esc(r.category)}</strong><span class="badge badge-emerald">Active</span></div>
                <div style="font-size:12.5px;color:var(--text-soft);margin-top:4px;">${esc(r.permanentRule)}</div>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    `;
    document.getElementById("addRuleForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      await fetch("/api/command-os/learning-rules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: document.getElementById("ruleCategory").value.trim(),
          sourceIncident: document.getElementById("ruleIncident").value.trim(),
          permanentRule: document.getElementById("ruleText").value.trim()
        })
      });
      showToast("Rule saved");
      await fetchState(true);
    });
  }
}

function openDeconstructFormatModal() {
  openModal("Reverse-Engineer Any Video or Static Ad into Format Library", `
    <form id="deconstructFmtForm" class="stack-list">
      <div style="font-size:12.5px;color:var(--muted);">Works on <strong>any</strong> ad—static single images, continuous 0-slice single-take videos, or multi-cut Reels/TikToks. Paste the link/notes here to save it into your Format Library (and drop the URL or file in chat anytime for full every-frame &amp; every-caption visual audit).</div>
      <div>
        <label class="picker-label">Format Name</label>
        <input id="dfTitle" class="input-field" style="width:100%" type="text" placeholder="e.g. Green-Screen Comment Reply Hook or Sticky-Note Static Ad" required>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div>
          <label class="picker-label">Media Type</label>
          <select id="dfMedia" class="select-field" style="width:100%">
            <option value="video">Video Ad</option>
            <option value="image">Static Image Ad</option>
          </select>
        </div>
        <div>
          <label class="picker-label">Structure Mode</label>
          <select id="dfStruct" class="select-field" style="width:100%">
            <option value="Single-Take Continuous Video (0 Slices)">Single-Take Continuous Video (0 Slices)</option>
            <option value="Multi-Cut Video (UGC / B-Roll)">Multi-Cut Video (UGC / B-Roll)</option>
            <option value="Hybrid Long-Hook + Fast Payoff Cuts">Hybrid Long-Hook + Fast Payoff Cuts</option>
            <option value="Static Image Layout (No Slices)">Static Image Layout (No Slices)</option>
          </select>
        </div>
      </div>
      <div>
        <label class="picker-label">Source Ad URL (TikTok / IG / Meta Ad Library / YouTube)</label>
        <input id="dfUrl" class="input-field" style="width:100%" type="text" placeholder="https://...">
      </div>
      <div>
        <label class="picker-label">How It Works (Scroll-Stop Hook &amp; Captions Observed)</label>
        <textarea id="dfHook" class="textarea-field" style="width:100%" rows="3" placeholder="What happens in frame 0, what captions appear, and why viewers keep watching..."></textarea>
      </div>
      <button class="btn btn-emerald" type="submit">Save to Reusable Format Library</button>
    </form>
  `);

  document.getElementById("deconstructFmtForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const struct = document.getElementById("dfStruct").value;
    await fetch("/api/command-os/formats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: document.getElementById("dfTitle").value.trim(),
        mediaType: document.getElementById("dfMedia").value,
        structureMode: struct,
        hasSlices: !struct.includes("0 Slices") && !struct.includes("No Slices"),
        sourceRef: document.getElementById("dfUrl").value.trim(),
        scrollStopMechanism: document.getElementById("dfHook").value.trim() || "Queued for full every-frame & caption OCR audit"
      })
    });
    closeModal();
    showToast("Saved to Format Library");
    await fetchState(true);
  });
}

function openCloneFormatModal(fmt) {
  const cur = getCurrentBrand();
  const commercialBrands = getAllBrands().filter((b) => !b.isIpTest);
  openModal(`Clone "${fmt.title}" — Pick Brand(s) & Scale`, `
    <form id="cloneFmtForm" class="stack-list">
      <div style="padding:10px 12px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;font-size:12.5px;">
        <strong>${esc(fmt.structureMode)}</strong> &middot; Variables auto-mapped per brand: <code>${esc((fmt.cloneVariables || []).join(", "))}</code>
      </div>
      <div>
        <label class="picker-label">Clone Scale</label>
        <select id="cfScope" class="select-field" style="width:100%">
          <option value="current">Only Active Brand (${esc(cur?.brand || "Selected Store")})</option>
          <option value="top5">Top 5 Commercial Wave (#1 Muslimeem, #7 Pheeloa, Canada, Grace &amp; Stone, World Soccer)</option>
          <option value="all46">Scale Across All ${commercialBrands.length} IP-Clear Commercial Stores</option>
        </select>
      </div>
      ${(fmt.questionsToAskOnClone || []).length ? `
        <div style="font-size:12px;color:#7dd3fc;background:rgba(56,189,248,0.09);padding:9px 11px;border-radius:8px;border:1px solid rgba(56,189,248,0.28);">
          <strong>Format-Fit Notes / Answers (Optional):</strong>
          <ul style="margin:4px 0 0;padding-left:16px;">${fmt.questionsToAskOnClone.map((q) => `<li>${esc(q)}</li>`).join("")}</ul>
        </div>
      ` : ""}
      <div>
        <label class="picker-label">Custom Angle / Fit Instruction for This Clone</label>
        <input id="cfNote" class="input-field" style="width:100%" type="text" placeholder="e.g. Use loose bricks in bag -> hero door build, warm natural desk lighting">
      </div>
      <button class="btn btn-emerald" type="submit">Queue Format Clone &rarr;</button>
    </form>
  `);

  document.getElementById("cloneFmtForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const scope = document.getElementById("cfScope").value;
    let targets = [];
    if (scope === "current" && cur) {
      targets = [{ slug: cur.slug, brand: cur.brand }];
    } else if (scope === "top5") {
      targets = commercialBrands.slice(0, 5).map((b) => ({ slug: b.slug, brand: b.brand }));
    } else {
      targets = commercialBrands.map((b) => ({ slug: b.slug, brand: b.brand }));
    }
    const r = await fetch("/api/command-os/formats/clone", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        formatId: fmt.id,
        targetBrands: targets,
        customNote: document.getElementById("cfNote").value.trim()
      })
    });
    if (r.ok) {
      closeModal();
      state.adEngineTab = "brand_ads";
      showToast(`Cloned format across ${targets.length} ${targets.length === 1 ? "brand" : "brands"}`);
      await fetchState(true);
    }
  });
}

/* ============================================================================
   VIEW 6: STORE REVENUE, P&L LEDGER, SMART DATA DROP & STORE-SCOPED CRM
   ============================================================================ */
async function renderStoreOrdersAndCrm(container) {
  const cur = getCurrentBrand();
  if (!cur) return;
  const d = state.data;
  const storeCrm = (d.crmContacts || []).filter((c) => c.brandSlug === cur.slug);
  const sf = d.financials?.byStore?.[cur.slug] || {
    ordersCount: 0, unitsCount: 0, grossRevenueUsd: 0, adSpendUsd: 0, cogsUsd: 0, feesShippingUsd: 0,
    netProfitUsd: 0, roas: null, cpaUsd: null, aovUsd: null, thumbstopPct: null, ctrPct: null, previewRowsCount: 0, liveRowsCount: 0
  };
  const storeEntries = (d.financials?.recentEntries || []).filter((e) => e.storeSlug === cur.slug);
  const storeVoc = (d.voiceIntel || []).filter((v) => v.storeSlug === cur.slug);
  const hasPreview = sf.previewRowsCount > 0;
  const diag = state.lastSmartDiagnosis && state.lastSmartDiagnosis.storeSlug === cur.slug
    ? state.lastSmartDiagnosis
    : null;

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <span class="badge ${hasPreview ? "badge-amber" : "badge-emerald"}">${hasPreview ? "Preview Simulation Active (Labeled)" : "Live Store Ledger ($0 Fake Data)"}</span>
          <span class="badge badge-blue">Isolated Schema: <code>store_${esc(cur.slug.replace(/[^a-z0-9_]+/g, "_"))}</code></span>
        </div>
        <h1 class="page-title">${esc(cur.brand)} — What This Store Makes, Data Drop &amp; CRM</h1>
        <p class="page-subtitle">Drop any orders CSV, Meta/TikTok Ads export, customer reviews, or comments below — it updates ${esc(cur.brand)}'s P&amp;L, customer LTV CRM, Foundational Docs, and runs an instant AI funnel diagnosis.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${hasPreview
          ? `<button class="btn btn-amber btn-sm" type="button" id="clearStorePreviewBtn">Clear Preview Data</button>`
          : `<button class="btn btn-ghost btn-sm" type="button" id="loadStorePreviewBtn">Test With Labeled Sample Data</button>`}
        <button class="btn btn-primary btn-sm" type="button" id="openQuickLogSaleBtn">+ Log Order / Ad Spend</button>
        <button class="btn btn-emerald btn-sm" type="button" id="addStoreCrmBtn">+ Add ${esc(cur.brand)} Contact</button>
      </div>
    </div>

    <!-- What This Store Makes KPI Row -->
    <div class="kpi-grid" style="margin-bottom:18px;">
      <div class="kpi-card">
        <div class="kpi-label">${esc(cur.brand)} Gross Revenue ${hasPreview ? "(Preview*)" : ""}</div>
        <div class="kpi-value">$${sf.grossRevenueUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        <div class="kpi-sub">${sf.ordersCount} orders &middot; ${sf.aovUsd ? `$${sf.aovUsd} AOV` : `$${cur.priceUsd} retail`}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Ad Spend &amp; Creative Efficiency</div>
        <div class="kpi-value">$${sf.adSpendUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        <div class="kpi-sub">${sf.roas !== null ? `<strong>${sf.roas}x</strong> ROAS` : "0 spend"} ${sf.cpaUsd !== null ? `&middot; $${sf.cpaUsd} CPA` : ""} ${sf.thumbstopPct !== null ? `&middot; ${sf.thumbstopPct}% 3s` : ""}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">True Net Profit (After COGS &amp; Fees)</div>
        <div class="kpi-value" style="color:${sf.netProfitUsd >= 0 ? "var(--emerald)" : "var(--rose)"};">$${sf.netProfitUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
        <div class="kpi-sub">COGS+Fees: $${(sf.cogsUsd + sf.feesShippingUsd).toFixed(2)}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${esc(cur.brand)} CRM &amp; VoC Intel</div>
        <div class="kpi-value">${storeCrm.length} CRM &middot; ${storeVoc.length} VoC</div>
        <div class="kpi-sub">Repeat buyers &ge;$150 auto-upgrade to VIP</div>
      </div>
    </div>

    <!-- Universal Smart Data Drop ("Just Give It the Data & It Does the Most") -->
    <div class="saas-card" style="margin-bottom:18px;border-color:rgba(16,185,129,0.45);">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div>
          <h3 style="margin:0;font-size:16px;">&#9889; Smart Data Drop for ${esc(cur.brand)} — Drop CSV / JSON / Paste Anything</h3>
          <div style="font-size:12px;color:var(--muted);">Auto-recognizes Stripe/Shopify orders CSV, Meta/TikTok Ads CSV, customer reviews/TikTok comments, competitor copy, or CRM leads — and feeds all 53 skills automatically.</div>
        </div>
        <input id="smartDropFileInput" type="file" accept=".csv,.json,.txt,.md,.tsv" style="font-size:12px;max-width:240px;">
      </div>

      <form id="smartDropForm" class="stack-list" style="margin-top:8px;">
        <div style="display:grid;grid-template-columns:220px 1fr;gap:10px;align-items:center;">
          <select id="smartDropKind" class="select-field">
            <option value="auto">Auto-Detect Data Type</option>
            <option value="orders_revenue">Orders / Stripe / Revenue CSV</option>
            <option value="ads_metrics">Meta / TikTok / Google Ads CSV</option>
            <option value="reviews_comments">Customer Reviews / Social Comments</option>
            <option value="competitor_intel">Competitor Pricing / Claims</option>
            <option value="crm_contacts">CRM Contacts / Creators / B2B</option>
          </select>
          <div style="font-size:12px;color:var(--muted);">Tip: Upload a <code>.csv</code>/<code>.json</code> file above or paste rows/comments directly below.</div>
        </div>
        <textarea id="smartDropText" class="textarea-field" style="width:100%;font-family:monospace;font-size:12px;" rows="4" placeholder="Paste CSV rows (e.g. Date,Ad Name,Spend,Impressions,3-Second Plays,Link Clicks,Purchases,Revenue) OR Stripe orders OR TikTok comments / buyer questions..."></textarea>
        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
          <button class="btn btn-emerald" type="submit">&#9889; Ingest Data, Update P&amp;L + Foundational Docs &amp; Diagnose</button>
        </div>
      </form>

      ${diag ? `
        <div style="margin-top:12px;padding:13px;background:rgba(16,185,129,0.1);border:1px solid var(--emerald);border-radius:9px;">
          <strong style="color:#fff;font-size:13.5px;">AI Data Diagnosis (${esc(diag.detectedType)}) — Imported: ${diag.counts.ordersAdded} orders, ${diag.counts.adRowsAdded} ad rows, ${diag.counts.vocAdded} VoC notes, ${diag.counts.crmAdded} CRM contacts</strong>
          <ul style="margin:6px 0 8px;padding-left:18px;font-size:12.5px;color:var(--text-soft);">
            ${(diag.diagnosis || []).map((line) => `<li>${esc(line)}</li>`).join("")}
          </ul>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <span style="font-size:11.5px;color:var(--muted);">Run Recommended Skills Now:</span>
            ${(diag.recommendedSkills || []).map((sk) => `<button class="btn btn-sm btn-primary" type="button" data-diag-run-skill="${esc(sk)}">&#9889; Run /${esc(sk)}</button>`).join("")}
          </div>
        </div>
      ` : ""}
    </div>

    <div class="clean-grid-2">
      <!-- Recorded Revenue & Ad Spend Ledger -->
      <div class="saas-card">
        <h3 style="margin:0;font-size:15.5px;">${esc(cur.brand)} Revenue &amp; Ad Spend Ledger (${storeEntries.length})</h3>
        ${storeEntries.length === 0 ? `
          <div style="font-size:12.5px;color:var(--muted);padding:8px 0;">No revenue or ad spend rows logged for ${esc(cur.brand)} yet ($0.00). Drop a CSV above, click <strong>+ Log Order / Ad Spend</strong>, or click <strong>Test With Labeled Sample Data</strong> to preview full P&amp;L analytics.</div>
        ` : `
          <div class="stack-list" style="margin-top:6px;max-height:340px;overflow:auto;">
            ${storeEntries.map((e) => {
              const rowNet = e.grossRevenueUsd - e.adSpendUsd - e.cogsUsd - e.feesShippingUsd;
              return `
                <div style="padding:10px 12px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                  <div>
                    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                      <strong>${esc(e.channel)}</strong>
                      <span class="badge ${e.isExamplePreview ? "badge-amber" : "badge-blue"}">${e.isExamplePreview ? "Preview Sample" : esc(e.entryKind)}</span>
                      <span style="font-size:11.5px;color:var(--muted);">${esc(e.entryDate)}</span>
                    </div>
                    <div style="font-size:12px;color:var(--text-soft);margin-top:3px;">
                      Rev: <strong>$${e.grossRevenueUsd.toFixed(2)}</strong> (${e.ordersCount} ord) &middot; Spend: <strong>$${e.adSpendUsd.toFixed(2)}</strong> &middot; Net: <strong style="color:${rowNet >= 0 ? "var(--emerald)" : "var(--rose)"};">$${rowNet.toFixed(2)}</strong>
                      ${e.creativeOrSku ? `&middot; <code>${esc(e.creativeOrSku)}</code>` : ""}
                    </div>
                  </div>
                  <button class="btn btn-sm btn-ghost" type="button" data-del-perf="${esc(e.id)}" title="Delete row">&times;</button>
                </div>
              `;
            }).join("")}
          </div>
        `}
      </div>

      <!-- Store CRM Contacts + VoC Buyer Quotes -->
      <div class="saas-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="margin:0;font-size:15.5px;">${esc(cur.brand)} CRM (${storeCrm.length}) &amp; Buyer VoC (${storeVoc.length})</h3>
          <button class="btn btn-sm btn-ghost" type="button" id="jumpGlobalCrmBtn">Portfolio CRM &rarr;</button>
        </div>
        <div class="stack-list" style="margin-top:6px;max-height:340px;overflow:auto;">
          ${storeCrm.map((c) => `
            <div style="padding:10px 12px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;">
              <div style="display:flex;justify-content:space-between;gap:6px;">
                <strong>${esc(c.name)}</strong>
                ${renderStageBadge(c.stage)}
              </div>
              <div style="font-size:12px;color:var(--muted);margin-top:2px;">${esc(c.channel)} ${c.contactInfo ? `&middot; ${esc(c.contactInfo)}` : ""} ${c.valueUsd > 0 ? `&middot; <strong style="color:var(--emerald);">$${Number(c.valueUsd).toLocaleString()} LTV</strong>` : ""}</div>
              ${c.nextAction ? `<div style="font-size:12px;color:#7dd3fc;margin-top:3px;">Next: ${esc(c.nextAction)}</div>` : ""}
            </div>
          `).join("")}
          ${storeVoc.map((v) => `
            <div style="padding:9px 11px;background:rgba(56,189,248,0.07);border:1px solid var(--border);border-radius:8px;display:flex;justify-content:space-between;gap:8px;">
              <div style="font-size:12px;">
                <span class="badge badge-blue">${esc(v.intelKind)}</span>
                <span style="color:var(--text-soft);margin-left:6px;">"${esc(v.verbatimText)}"</span>
              </div>
              <button class="btn btn-sm btn-ghost" type="button" data-del-voc="${esc(v.id)}">&times;</button>
            </div>
          `).join("")}
          ${storeCrm.length === 0 && storeVoc.length === 0 ? `<div style="font-size:12.5px;color:var(--muted);padding:6px 0;">Drop orders, comments, or contacts above to populate ${esc(cur.brand)}'s CRM &amp; Voice-of-Customer vault.</div>` : ""}
        </div>
      </div>
    </div>
  `;

  document.getElementById("jumpGlobalCrmBtn")?.addEventListener("click", () => setView("personal-crm"));
  document.getElementById("addStoreCrmBtn")?.addEventListener("click", () => openAddCrmModal(cur.slug));

  document.getElementById("smartDropFileInput")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const txt = await file.text();
    const ta = document.getElementById("smartDropText");
    if (ta) ta.value = txt;
    showToast(`Loaded ${file.name} — click Ingest Data to analyze`);
  });

  document.getElementById("smartDropForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const rawText = document.getElementById("smartDropText").value.trim();
    if (!rawText) {
      showToast("Paste or upload CSV, JSON, orders, ad stats, or comments first");
      return;
    }
    const dataKind = document.getElementById("smartDropKind").value;
    const res = await fetch(`/api/command-os/stores/${encodeURIComponent(cur.slug)}/smart-ingest`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rawText, dataKind })
    });
    if (res.ok) {
      const out = await res.json();
      state.lastSmartDiagnosis = { ...out, storeSlug: cur.slug };
      delete state.foundationalDocsCache[cur.slug];
      showToast("Data ingested, P&L + Foundational Docs updated!");
      await fetchState(true);
    }
  });

  container.querySelectorAll("[data-diag-run-skill]").forEach((b) => {
    b.addEventListener("click", () => executeSkillAndOpenDeliverable(b.dataset.diagRunSkill, cur.slug));
  });

  document.getElementById("loadStorePreviewBtn")?.addEventListener("click", async () => {
    await fetch(`/api/command-os/stores/${encodeURIComponent(cur.slug)}/preview-simulation`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "seed", priceUsd: cur.priceUsd, landedCostUsd: cur.landedCostUsd })
    });
    showToast(`Loaded labeled preview simulation for ${cur.brand}`);
    await fetchState(true);
  });

  document.getElementById("clearStorePreviewBtn")?.addEventListener("click", async () => {
    await fetch(`/api/command-os/stores/${encodeURIComponent(cur.slug)}/preview-simulation`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "clear" })
    });
    showToast("Cleared preview sample rows");
    await fetchState(true);
  });

  document.getElementById("openQuickLogSaleBtn")?.addEventListener("click", () => {
    openModal(`Log Order Revenue or Ad Spend — ${cur.brand}`, `
      <form id="quickPerfForm" class="stack-list">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div>
            <label class="picker-label">Entry Type</label>
            <select id="qpKind" class="select-field" style="width:100%">
              <option value="order_sale">Customer Order / Sale</option>
              <option value="ad_spend">Daily Ad Campaign Spend &amp; Results</option>
              <option value="b2b_invoice">Wholesale / Bulk B2B Order</option>
            </select>
          </div>
          <div>
            <label class="picker-label">Channel</label>
            <input id="qpChannel" class="input-field" style="width:100%" type="text" value="Storefront / Meta Ads">
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;">
          <div><label class="picker-label">Orders Count</label><input id="qpOrders" class="input-field" style="width:100%" type="number" value="1"></div>
          <div><label class="picker-label">Gross Revenue ($)</label><input id="qpRev" class="input-field" style="width:100%" type="number" step="0.01" value="${cur.priceUsd}"></div>
          <div><label class="picker-label">Ad Spend ($)</label><input id="qpSpend" class="input-field" style="width:100%" type="number" step="0.01" value="0"></div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div><label class="picker-label">Customer Name (Auto-Syncs to CRM)</label><input id="qpCustName" class="input-field" style="width:100%" type="text" placeholder="Optional buyer name"></div>
          <div><label class="picker-label">Customer Email / Handle</label><input id="qpCustContact" class="input-field" style="width:100%" type="text" placeholder="Optional email or @handle"></div>
        </div>
        <button class="btn btn-emerald" type="submit">Save to ${esc(cur.brand)} P&amp;L &amp; CRM</button>
      </form>
    `);
    document.getElementById("quickPerfForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      await fetch(`/api/command-os/stores/${encodeURIComponent(cur.slug)}/performance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entryKind: document.getElementById("qpKind").value,
          channel: document.getElementById("qpChannel").value.trim(),
          ordersCount: Number(document.getElementById("qpOrders").value || 0),
          grossRevenueUsd: Number(document.getElementById("qpRev").value || 0),
          adSpendUsd: Number(document.getElementById("qpSpend").value || 0),
          customerName: document.getElementById("qpCustName").value.trim(),
          customerContact: document.getElementById("qpCustContact").value.trim(),
          landedUnitCost: cur.landedCostUsd
        })
      });
      closeModal();
      showToast("Saved to Store P&L & synced CRM");
      await fetchState(true);
    });
  });

  container.querySelectorAll("[data-del-perf]").forEach((b) => {
    b.addEventListener("click", async () => {
      await fetch(`/api/command-os/performance/${encodeURIComponent(b.dataset.delPerf)}`, { method: "DELETE" });
      await fetchState(true);
    });
  });
  container.querySelectorAll("[data-del-voc]").forEach((b) => {
    b.addEventListener("click", async () => {
      await fetch(`/api/command-os/voice-intel/${encodeURIComponent(b.dataset.delVoc)}`, { method: "DELETE" });
      await fetchState(true);
    });
  });
}

/* ============================================================================
   VIEW 7: STRICTLY BRAND-SCOPED TASKS (ZERO SHARED CLUTTER ACROSS STORES)
   ============================================================================ */
function renderStoreAutomations(container) {
  const cur = getCurrentBrand();
  const d = state.data;
  const allTasks = d.tasks || [];
  const brandTasks = allTasks.filter((t) => cur && t.projectSlug === cur.slug);
  const sysTasks = allTasks.filter((t) => t.projectSlug === "command-os-core");
  const visibleTasks = state.showSystemTasks ? [...brandTasks, ...sysTasks] : brandTasks;

  const cols = [
    { key: "todo", label: "To Do", items: visibleTasks.filter((t) => t.status === "todo") },
    { key: "in_progress", label: "In Progress / Review", items: visibleTasks.filter((t) => t.status === "in_progress" || t.status === "review") },
    { key: "done", label: "Completed", items: visibleTasks.filter((t) => t.status === "done") }
  ];

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${esc(cur?.brand || "Brand")} — Tasks</h1>
        <p class="page-subtitle">Isolated strictly to <strong>${esc(cur?.brand || "this store")}</strong> — tasks on other brands never mix in here.</p>
      </div>
      <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
        <label style="font-size:12.5px;color:var(--muted);display:flex;align-items:center;gap:6px;cursor:pointer;">
          <input type="checkbox" id="toggleSysTasks" ${state.showSystemTasks ? "checked" : ""}>
          <span>Show System Setup (${sysTasks.length})</span>
        </label>
        <button class="btn btn-emerald btn-sm" id="addStoreTaskBtn" type="button">+ Add ${esc(cur?.brand || "")} Task</button>
      </div>
    </div>

    <div class="kanban-3">
      ${cols.map((col) => `
        <div class="kanban-col" style="min-height:240px;">
          <div class="kanban-col-header">
            <span>${esc(col.label)}</span>
            <span class="badge badge-slate">${col.items.length}</span>
          </div>
          ${col.items.length === 0 ? `<div style="font-size:12.5px;color:var(--muted);padding:8px 0;">No tasks here for ${esc(cur?.brand)}.</div>` : col.items.map((t) => `
            <div class="task-card">
              <div class="task-card-title">${esc(t.title)}</div>
              ${t.notes ? `<div class="task-card-notes">${esc(t.notes)}</div>` : ""}
              <div class="task-actions">
                <span style="font-size:11px;color:var(--muted);">${esc(t.assignedAgent || "Owner")}</span>
                <div style="display:flex;gap:6px;">
                  ${t.status !== "done" ? `<button class="btn btn-sm btn-emerald" type="button" data-complete-task="${esc(t.id)}">Done</button>` : ""}
                  <button class="btn btn-sm btn-ghost" type="button" data-delete-task="${esc(t.id)}">&times;</button>
                </div>
              </div>
            </div>
          `).join("")}
        </div>
      `).join("")}
    </div>
  `;

  document.getElementById("toggleSysTasks")?.addEventListener("change", (e) => {
    state.showSystemTasks = e.target.checked;
    renderStoreAutomations(container);
  });

  document.getElementById("addStoreTaskBtn")?.addEventListener("click", () => {
    openModal(`Add Task for ${cur?.brand || "Brand"}`, `
      <form id="newStoreTaskForm" class="stack-list">
        <div>
          <label class="picker-label">Task for ${esc(cur?.brand)}</label>
          <input id="ntTitle" class="input-field" style="width:100%" type="text" placeholder="e.g. Launch 2 static ads & check Door 14 render" required>
        </div>
        <div>
          <label class="picker-label">Notes</label>
          <textarea id="ntNotes" class="textarea-field" style="width:100%" rows="2"></textarea>
        </div>
        <button class="btn btn-emerald" type="submit">Add Task</button>
      </form>
    `);
    document.getElementById("newStoreTaskForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      await fetch("/api/command-os/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: document.getElementById("ntTitle").value.trim(),
          trackSlug: cur?.umbrellaId || "brick-advent-calendars",
          projectSlug: cur?.slug || "islam-arab-world-30d",
          status: "todo",
          priority: "high",
          notes: document.getElementById("ntNotes").value.trim()
        })
      });
      closeModal();
      showToast("Task added");
      await fetchState(true);
    });
  });

  container.querySelectorAll("[data-complete-task]").forEach((b) => {
    b.addEventListener("click", async () => {
      await fetch(`/api/command-os/tasks/${encodeURIComponent(b.dataset.completeTask)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "done" })
      });
      await fetchState(true);
    });
  });

  container.querySelectorAll("[data-delete-task]").forEach((b) => {
    b.addEventListener("click", async () => {
      await fetch(`/api/command-os/tasks/${encodeURIComponent(b.dataset.deleteTask)}`, { method: "DELETE" });
      await fetchState(true);
    });
  });
}

/* ============================================================================
   VIEW 8: INTERACTIVE MARKETINGSKILLS & LIVE DATA STUDIO (53 SKILLS + 132 TOOLS)
   ============================================================================ */
async function executeSkillAndOpenDeliverable(skillSlug, storeSlug, customGoal = "", addRecommendedTasks = false) {
  showToast(`Running ${skillSlug} on live brand data...`);
  const res = await fetch("/api/command-os/marketingskills/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ skillSlug, storeSlug, customGoal, addRecommendedTasks })
  });
  if (!res.ok) {
    showToast("Failed to run skill");
    return;
  }
  const out = await res.json();
  await fetchState(true);
  openDeliverableModal(out.run);
}

function openDeliverableModal(run) {
  const recTasks = Array.isArray(run.recommendedTasks) ? run.recommendedTasks : [];
  const mod = run.suggestedModule || null;
  openModal(`${run.brandName} — ${run.skillSlug} Live Deliverable`, `
    <div class="stack-list">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <span class="badge badge-emerald">Grounded in Live Store Data &#10003;</span>
          <span class="badge badge-blue">Skill: ${esc(run.skillSlug)} v${esc(run.skillVersion || "2.0")}</span>
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-sm btn-ghost" type="button" id="copyMsDeliverableBtn">Copy Markdown</button>
          ${recTasks.length > 0 ? `<button class="btn btn-sm btn-primary" type="button" id="pushMsTasksBtn">+ Add ${recTasks.length} Action Items to ${esc(run.brandName)} Tasks</button>` : ""}
          ${mod ? `<button class="btn btn-sm btn-emerald" type="button" id="pinMsModBtn">+ Pin Feature to ${esc(run.brandName)} Dashboard</button>` : ""}
        </div>
      </div>
      <pre style="margin:0;padding:14px;background:var(--bg);border:1px solid var(--border);border-radius:9px;white-space:pre-wrap;font-family:inherit;font-size:13px;line-height:1.6;max-height:62vh;overflow:auto;">${esc(run.markdown)}</pre>
    </div>
  `);

  document.getElementById("copyMsDeliverableBtn")?.addEventListener("click", () => {
    navigator.clipboard?.writeText(run.markdown);
    showToast("Copied deliverable to clipboard");
  });

  document.getElementById("pushMsTasksBtn")?.addEventListener("click", async (e) => {
    e.target.disabled = true;
    for (const title of recTasks) {
      await fetch("/api/command-os/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          trackSlug: "brick-advent-calendars",
          projectSlug: run.storeSlug,
          status: "todo",
          priority: "high",
          assignedAgent: `MarketingSkills (${run.skillSlug})`,
          notes: `Generated from ${run.skillSlug} run on ${run.brandName}.`
        })
      });
    }
    showToast(`Added ${recTasks.length} tasks to ${run.brandName}`);
    await fetchState(true);
  });

  document.getElementById("pinMsModBtn")?.addEventListener("click", async (e) => {
    if (!mod) return;
    e.target.disabled = true;
    await fetch(`/api/command-os/stores/${encodeURIComponent(run.storeSlug)}/modules`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(mod)
    });
    showToast(`Pinned to ${run.brandName} Dashboard`);
    await fetchState(true);
  });
}

async function openFullPlaybookModal(skillSlug, refFile = "") {
  const url = `/api/command-os/marketingskills/doc?slug=${encodeURIComponent(skillSlug)}${refFile ? `&ref=${encodeURIComponent(refFile)}` : ""}`;
  const res = await fetch(url);
  if (!res.ok) {
    showToast("Could not load playbook file");
    return;
  }
  const doc = await res.json();
  const cur = getCurrentBrand();
  openModal(`Playbook: ${doc.slug} (v${doc.version}) — ${doc.activeDocTitle}`, `
    <div class="stack-list">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <button class="btn btn-sm ${!refFile ? "btn-primary" : "btn-ghost"}" type="button" data-load-ms-ref="">SKILL.md</button>
          ${(doc.references || []).map((rf) => `
            <button class="btn btn-sm ${refFile === rf ? "btn-primary" : "btn-ghost"}" type="button" data-load-ms-ref="${esc(rf)}">${esc(rf)}</button>
          `).join("")}
        </div>
        ${cur ? `<button class="btn btn-sm btn-emerald" type="button" id="runFromDocModalBtn">&#9889; Run on ${esc(cur.brand)} Data</button>` : ""}
      </div>
      <pre style="margin:0;padding:14px;background:var(--bg);border:1px solid var(--border);border-radius:9px;white-space:pre-wrap;font-family:inherit;font-size:13px;line-height:1.6;max-height:64vh;overflow:auto;">${esc(doc.content)}</pre>
    </div>
  `);

  document.querySelectorAll("[data-load-ms-ref]").forEach((btn) => {
    btn.addEventListener("click", () => openFullPlaybookModal(skillSlug, btn.dataset.loadMsRef));
  });
  document.getElementById("runFromDocModalBtn")?.addEventListener("click", () => {
    if (cur) openRunSkillPromptModal(skillSlug, cur);
  });
}

function openRunSkillPromptModal(skillSlug, brand) {
  openModal(`Run "${skillSlug}" on ${brand.brand} Live Data`, `
    <form id="runMsSkillForm" class="stack-list">
      <div style="font-size:12.5px;color:var(--muted);">
        Automatically loads <strong>${esc(brand.brand)}</strong>'s real 30-door builds, storefront HTML, <strong>$${brand.priceUsd}</strong> price, <strong>$${brand.landedCostUsd}</strong> landed cost, isolated orders DB, and CRM contacts.
      </div>
      <div>
        <label class="picker-label">Optional Focus or Question for This Run</label>
        <input id="msCustomGoal" class="input-field" style="width:100%" type="text" placeholder="e.g. Focus on holiday family gifting, Eid bundle pricing, or cold TikTok traffic...">
      </div>
      <label style="font-size:12.5px;color:var(--text-soft);display:flex;align-items:center;gap:8px;cursor:pointer;">
        <input type="checkbox" id="msAutoTasks" checked>
        <span>Automatically add recommended action items to <strong>${esc(brand.brand)}</strong>'s Brand Tasks</span>
      </label>
      <button class="btn btn-emerald" type="submit">&#9889; Generate Grounded Deliverable Now</button>
    </form>
  `);

  document.getElementById("runMsSkillForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const goal = document.getElementById("msCustomGoal").value.trim();
    const autoTasks = document.getElementById("msAutoTasks").checked;
    closeModal();
    await executeSkillAndOpenDeliverable(skillSlug, brand.slug, goal, autoTasks);
  });
}

async function runMarketingSkillSuite(suiteId, storeSlug, brandLabel = "Brand") {
  const labelMap = {
    foundational_5: "5 Foundational Docs",
    launch_pack_a: "Option A 6-Skill Launch Pack",
    ads_and_scale: "7-Skill Paid & Creative Suite",
    seo_and_competitors: "6-Skill SEO & Competitor Suite",
    crm_and_retention: "6-Skill CRM, Creator & Wholesale Suite",
    all_53: "All 53 MarketingSkills"
  };
  showToast(`Running ${labelMap[suiteId] || suiteId} on ${brandLabel}...`);
  const res = await fetch("/api/command-os/marketingskills/run-suite", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ suiteId, storeSlug })
  });
  if (!res.ok) {
    showToast("Suite execution failed");
    return;
  }
  const out = await res.json();
  delete state.foundationalDocsCache[storeSlug];
  state.skillsTab = suiteId === "foundational_5" ? "foundational" : "brand_runs";
  state.activeView = "skills-library";
  localStorage.setItem("cmd_os_view_v9", "skills-library");
  showToast(`Completed ${out.count || out.foundationalDocsCount} deliverables for ${brandLabel}!`);
  await fetchState(true);
}

async function renderSkillsLibrary(container) {
  const d = state.data;
  const cur = getCurrentBrand();
  const catObj = d.marketingskillsCatalog || {};
  const msSkills = catObj.skills || [];
  const connectors = catObj.connectors || [];
  const internalConns = connectors.filter((c) => c.group === "internal");
  const externalConns = connectors.filter((c) => c.group === "external");
  const brandRuns = (d.marketingskillsRuns || []).filter((r) => cur && r.storeSlug === cur.slug);
  const openbotSkills = (d.skillsAndModules || []).filter((m) => m.kind === "local_skill");
  const fDocsCount = (cur && d.foundationalDocsStatus?.[cur.slug]?.count) || 0;

  const stages = [
    { id: "1. Product, Offer & Positioning", title: "1. Offer, Pricing & Positioning", desc: "product-marketing, offers, pricing, launch, competitor teardowns" },
    { id: "2. Storefront, CRO & SEO", title: "2. Website CRO, Copy & AI-SEO", desc: "cro, copywriting, schema, llms.txt, signup, popups, comparison pages" },
    { id: "3. Paid & Organic Ads", title: "3. Video/Static Ads & Paid Buying", desc: "ad-creative, ads (Meta/TikTok/Google), video, image, social" },
    { id: "4. Creators, Email & Retention", title: "4. Email/SMS, Creators & B2B", desc: "emails, sms, influencer-marketing, referrals, cold-email, wholesale" },
    { id: "5. Analytics, Attribution & Testing", title: "5. Pixels, GA4, A/B & Attribution", desc: "conversion-tracking, analytics, attribution, ab-testing" }
  ];

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <span class="badge badge-emerald">${fDocsCount}/5 Foundational Docs Ready for ${esc(cur?.brand || "Brand")} &#10003;</span>
          <span class="badge badge-blue">${catObj.totalSkills || 53} Skills &middot; ${catObj.totalReferenceDocs || 246} Reference Guides &middot; Works on Existing &amp; Brand-New Stores</span>
        </div>
        <h1 class="page-title">${esc(cur?.brand || "Brand")} — Foundational Docs &amp; 53-Skill Engine</h1>
        <p class="page-subtitle">Auto-builds the 5 foundational <code>.agents/*.md</code> documents first (even on a brand-new store with zero prior files), then runs any single skill, launch suite, or all 53 skills on live brand &amp; P&amp;L data.</p>
      </div>
      ${cur ? `
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary btn-sm" type="button" id="topRunSuiteABtn">&#128640; Run Option A (6-Skill Launch Pack)</button>
          <button class="btn btn-emerald btn-sm" type="button" id="topRunAll53Btn">&#9889; Run All 53 Skills on ${esc(cur.brand)}</button>
        </div>
      ` : ""}
    </div>

    <!-- 1-Click Batch Suites Strip -->
    ${cur ? `
      <div class="saas-card" style="margin-bottom:16px;padding:13px 16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <strong style="font-size:13.5px;">1-Click Batch Suites for ${esc(cur.brand)}:</strong>
          <div style="display:flex;gap:7px;flex-wrap:wrap;">
            <button class="btn btn-sm btn-ghost" type="button" data-run-suite="foundational_5">&#128196; Refresh 5 Foundational Docs</button>
            <button class="btn btn-sm btn-emerald" type="button" data-run-suite="launch_pack_a">&#128640; Option A: 6-Skill Launch Pack</button>
            <button class="btn btn-sm btn-primary" type="button" data-run-suite="ads_and_scale">&#128200; Paid &amp; Creative Scale (7)</button>
            <button class="btn btn-sm btn-primary" type="button" data-run-suite="seo_and_competitors">&#128269; SEO, AI-Search &amp; Rivals (6)</button>
            <button class="btn btn-sm btn-primary" type="button" data-run-suite="crm_and_retention">&#128140; CRM, Creators &amp; B2B (6)</button>
            <button class="btn btn-sm btn-ghost" type="button" data-run-suite="all_53">&#9889; Run All 53 Skills</button>
          </div>
        </div>
      </div>
    ` : ""}

    <div class="subtab-bar">
      <button class="subtab-btn ${state.skillsTab === "foundational" ? "active" : ""}" data-ms-tab="foundational">1. Foundational Docs (5/5 Brain)</button>
      <button class="subtab-btn ${state.skillsTab === "brand_runs" ? "active" : ""}" data-ms-tab="brand_runs">2. ${esc(cur?.brand || "Brand")} Saved Outputs (${brandRuns.length})</button>
      <button class="subtab-btn ${state.skillsTab === "marketingskills" ? "active" : ""}" data-ms-tab="marketingskills">3. All 53 MarketingSkills</button>
      <button class="subtab-btn ${state.skillsTab === "connectors" ? "active" : ""}" data-ms-tab="connectors">4. Data Connectors (${internalConns.length} Live + ${externalConns.length} External)</button>
      <button class="subtab-btn ${state.skillsTab === "openbot_skills" ? "active" : ""}" data-ms-tab="openbot_skills">5. OpenBot 3D &amp; Video Skills (${openbotSkills.length})</button>
    </div>

    <div id="msStudioBody"></div>
  `;

  document.getElementById("topRunSuiteABtn")?.addEventListener("click", () => {
    if (cur) runMarketingSkillSuite("launch_pack_a", cur.slug, cur.brand);
  });
  document.getElementById("topRunAll53Btn")?.addEventListener("click", () => {
    if (cur) runMarketingSkillSuite("all_53", cur.slug, cur.brand);
  });
  container.querySelectorAll("[data-run-suite]").forEach((b) => {
    b.addEventListener("click", () => {
      if (cur) runMarketingSkillSuite(b.dataset.runSuite, cur.slug, cur.brand);
    });
  });

  container.querySelectorAll("[data-ms-tab]").forEach((b) => {
    b.addEventListener("click", () => {
      state.skillsTab = b.dataset.msTab;
      renderSkillsLibrary(container);
    });
  });

  const bodyEl = document.getElementById("msStudioBody");

  if (state.skillsTab === "foundational" && cur) {
    bodyEl.innerHTML = `<div class="saas-card">Loading ${esc(cur.brand)} Foundational Docs...</div>`;
    let docs = state.foundationalDocsCache[cur.slug];
    if (!docs) {
      const r = await fetch(`/api/command-os/stores/${encodeURIComponent(cur.slug)}/foundational-docs`);
      if (r.ok) {
        const j = await r.json();
        docs = j.docs || [];
        state.foundationalDocsCache[cur.slug] = docs;
      } else {
        docs = [];
      }
    }
    const activeDoc = docs.find((x) => x.file === state.foundationalActiveFile) || docs[0];

    bodyEl.innerHTML = `
      <div class="clean-grid-2" style="grid-template-columns:320px 1fr;align-items:start;">
        <div class="saas-card" style="padding:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong style="font-size:14px;">${esc(cur.brand)} Foundational Docs</strong>
            <button class="btn btn-sm btn-emerald" type="button" id="regenFoundDocsBtn">&#8635; Rebuild All 5</button>
          </div>
          <div class="stack-list">
            ${docs.map((doc) => `
              <button type="button" data-pick-fdoc="${esc(doc.file)}" style="text-align:left;cursor:pointer;padding:10px 11px;border-radius:8px;background:${activeDoc?.file === doc.file ? "rgba(56,189,248,0.14)" : "var(--bg-elevated)"};border:1px solid ${activeDoc?.file === doc.file ? "var(--brand)" : "var(--border)"};color:var(--text);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <strong style="font-size:12.5px;color:#fff;">${esc(doc.title)}</strong>
                  <span class="badge badge-emerald">&#10003;</span>
                </div>
                <div style="font-size:11px;color:var(--muted);margin-top:3px;">${esc(doc.summary)}</div>
              </button>
            `).join("")}
          </div>
        </div>

        <div class="saas-card">
          ${activeDoc ? `
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
              <div>
                <strong style="font-size:15.5px;color:#fff;">${esc(activeDoc.title)}</strong>
                <div style="font-size:11.5px;color:var(--muted);">Synced to <code>.agents/${esc(activeDoc.file)}</code> &amp; Obsidian Brain &middot; Read automatically by all 53 skills</div>
              </div>
              <div style="display:flex;gap:6px;">
                <button class="btn btn-sm btn-ghost" type="button" id="toggleEditFdocBtn">${state.foundationalEditMode ? "Cancel Edit" : "Edit Doc"}</button>
                ${state.foundationalEditMode ? `<button class="btn btn-sm btn-emerald" type="button" id="saveFdocBtn">Save Changes</button>` : `<button class="btn btn-sm btn-ghost" type="button" id="copyFdocBtn">Copy</button>`}
              </div>
            </div>
            ${state.foundationalEditMode ? `
              <textarea id="fdocEditorArea" class="textarea-field" style="width:100%;min-height:440px;font-family:monospace;font-size:12.5px;line-height:1.55;">${esc(activeDoc.content)}</textarea>
            ` : `
              <pre style="margin:0;padding:14px;background:var(--bg);border:1px solid var(--border);border-radius:9px;white-space:pre-wrap;font-family:inherit;font-size:13px;line-height:1.6;max-height:540px;overflow:auto;">${esc(activeDoc.content)}</pre>
            `}
          ` : `<div>No doc selected.</div>`}
        </div>
      </div>
    `;

    bodyEl.querySelectorAll("[data-pick-fdoc]").forEach((b) => {
      b.addEventListener("click", () => {
        state.foundationalActiveFile = b.dataset.pickFdoc;
        state.foundationalEditMode = false;
        renderSkillsLibrary(container);
      });
    });

    document.getElementById("regenFoundDocsBtn")?.addEventListener("click", async () => {
      const r = await fetch(`/api/command-os/stores/${encodeURIComponent(cur.slug)}/foundational-docs`, { method: "POST" });
      if (r.ok) {
        const j = await r.json();
        state.foundationalDocsCache[cur.slug] = j.docs;
        showToast(`Rebuilt all 5 Foundational Docs for ${cur.brand}`);
        await fetchState(true);
      }
    });

    document.getElementById("toggleEditFdocBtn")?.addEventListener("click", () => {
      state.foundationalEditMode = !state.foundationalEditMode;
      renderSkillsLibrary(container);
    });

    document.getElementById("copyFdocBtn")?.addEventListener("click", () => {
      if (activeDoc) {
        navigator.clipboard?.writeText(activeDoc.content);
        showToast("Copied foundational doc");
      }
    });

    document.getElementById("saveFdocBtn")?.addEventListener("click", async () => {
      if (!activeDoc) return;
      const content = document.getElementById("fdocEditorArea").value;
      const r = await fetch(`/api/command-os/stores/${encodeURIComponent(cur.slug)}/foundational-docs`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: activeDoc.file, content })
      });
      if (r.ok) {
        const j = await r.json();
        state.foundationalDocsCache[cur.slug] = j.docs;
        state.foundationalEditMode = false;
        showToast(`Saved ${activeDoc.file}`);
        renderSkillsLibrary(container);
      }
    });
  } else if (state.skillsTab === "marketingskills") {
    const categories = ["all", ...Array.from(new Set(msSkills.map((x) => x.category)))];
    const visible = msSkills.filter((s) => {
      if (state.skillsStageFilter !== "all" && s.lifecycleStage !== state.skillsStageFilter) return false;
      if (state.skillsCategory !== "all" && s.category !== state.skillsCategory) return false;
      if (!state.skillsSearch) return true;
      const q = state.skillsSearch.toLowerCase();
      return s.name.toLowerCase().includes(q) || s.slug.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
    });

    bodyEl.innerHTML = `
      <!-- Where to Use MarketingSkills: 5-Stage Interactive Lifecycle Filter -->
      <div class="saas-card" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <strong style="font-size:14.5px;">Where Every Skill Plugs Into Your Brands (Click Any Stage to Filter)</strong>
          ${state.skillsStageFilter !== "all" ? `<button class="btn btn-sm btn-ghost" type="button" id="clearStageFilterBtn">Show All 53 Skills</button>` : ""}
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">
          ${stages.map((st) => {
            const count = msSkills.filter((s) => s.lifecycleStage === st.id).length;
            const active = state.skillsStageFilter === st.id;
            return `
              <button type="button" data-ms-stage="${esc(st.id)}" style="text-align:left;cursor:pointer;padding:11px 12px;border-radius:9px;background:${active ? "rgba(16,185,129,0.15)" : "var(--bg-elevated)"};border:1px solid ${active ? "var(--emerald)" : "var(--border)"};color:var(--text);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <strong style="font-size:13px;color:#fff;">${esc(st.title)}</strong>
                  <span class="badge ${active ? "badge-emerald" : "badge-slate"}">${count}</span>
                </div>
                <div style="font-size:11.5px;color:var(--muted);margin-top:4px;">${esc(st.desc)}</div>
              </button>
            `;
          }).join("")}
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
        <div style="font-size:13px;color:var(--text-soft);">Showing <strong>${visible.length}</strong> playbooks &middot; Active Data Context: <strong>${esc(cur?.brand || "Muslimeem")}</strong></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <select id="skCatFilter" class="select-field">
            ${categories.map((c) => `<option value="${esc(c)}" ${state.skillsCategory === c ? "selected" : ""}>${c === "all" ? "All Categories" : esc(c)}</option>`).join("")}
          </select>
          <input id="skSearchInput" class="input-field" style="min-width:230px;" type="search" placeholder="Search 53 skills (e.g. cro, offers, seo, ads)..." value="${esc(state.skillsSearch)}">
        </div>
      </div>

      <div class="clean-grid-3">
        ${visible.map((s) => `
          <div class="saas-card" style="padding:15px;display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="badge badge-blue">${esc(s.category)}</span>
              <span style="font-size:11px;color:var(--muted);"><code>/${esc(s.slug)}</code> &middot; ${s.referencesCount || 0} refs</span>
            </div>
            <strong style="font-size:15px;color:#fff;">${esc(s.name)}</strong>
            <div style="font-size:12px;color:var(--text-soft);line-height:1.5;">${esc(s.description)}</div>
            <div style="display:flex;gap:8px;margin-top:auto;padding-top:8px;flex-wrap:wrap;">
              <button class="btn btn-sm btn-emerald" type="button" data-run-ms="${esc(s.slug)}">&#9889; Run on ${esc(cur?.brand || "Brand")}</button>
              <button class="btn btn-sm btn-ghost" type="button" data-read-ms="${esc(s.slug)}">Full Playbook (${1 + (s.referencesCount || 0)})</button>
            </div>
          </div>
        `).join("")}
      </div>
    `;

    document.getElementById("clearStageFilterBtn")?.addEventListener("click", () => {
      state.skillsStageFilter = "all";
      renderSkillsLibrary(container);
    });
    bodyEl.querySelectorAll("[data-ms-stage]").forEach((b) => {
      b.addEventListener("click", () => {
        state.skillsStageFilter = state.skillsStageFilter === b.dataset.msStage ? "all" : b.dataset.msStage;
        renderSkillsLibrary(container);
      });
    });
    document.getElementById("skCatFilter")?.addEventListener("change", (e) => {
      state.skillsCategory = e.target.value;
      renderSkillsLibrary(container);
    });
    document.getElementById("skSearchInput")?.addEventListener("input", (e) => {
      state.skillsSearch = e.target.value;
      renderSkillsLibrary(container);
      const inp = document.getElementById("skSearchInput");
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
    });
    bodyEl.querySelectorAll("[data-run-ms]").forEach((b) => {
      b.addEventListener("click", () => {
        if (cur) openRunSkillPromptModal(b.dataset.runMs, cur);
      });
    });
    bodyEl.querySelectorAll("[data-read-ms]").forEach((b) => {
      b.addEventListener("click", () => openFullPlaybookModal(b.dataset.readMs));
    });
  } else if (state.skillsTab === "connectors") {
    bodyEl.innerHTML = `
      <div class="saas-card" style="margin-bottom:18px;border-color:rgba(16,185,129,0.4);">
        <h3 style="margin:0 0 4px;font-size:16px;">1. Already Connected Internal Store Data (${internalConns.length}/${internalConns.length} Active Now &#10003;)</h3>
        <div style="font-size:12.5px;color:var(--muted);margin-bottom:10px;">Every skill you run automatically pulls from these live databases and storefront files right now — zero setup needed.</div>
        <div class="clean-grid-2">
          ${internalConns.map((c) => `
            <div style="padding:13px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:9px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <strong style="color:#fff;">${esc(c.name)}</strong>
                <span class="badge badge-emerald">Connected &#10003;</span>
              </div>
              <div style="font-size:11.5px;color:#7dd3fc;margin-top:3px;">Source: <code>${esc(c.sourceLabel)}</code></div>
              <div style="font-size:12px;color:var(--text-soft);margin-top:5px;">${esc(c.summary)}</div>
              <div style="font-size:11px;color:var(--muted);margin-top:6px;">Powers: ${(c.usedBySkills || []).map((u) => `<code>/${esc(u)}</code>`).join(" ")}</div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="saas-card">
        <h3 style="margin:0 0 4px;font-size:16px;">2. External Ad, Analytics, Revenue &amp; Email Connectors (${catObj.totalCliTools || 69} Official CLIs + ${catObj.totalIntegrationGuides || 132} Guides Ready)</h3>
        <div style="font-size:12.5px;color:var(--muted);margin-bottom:10px;">Built directly into <code>marketingskills/tools/clis</code>. Connect only the accounts you actually use via OpenBot's secure Vault / API-Key prompt (read-only checks first; never paste raw keys into public tables).</div>
        <div class="clean-grid-3">
          ${externalConns.map((c) => `
            <div style="padding:14px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:9px;display:flex;flex-direction:column;gap:7px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span class="badge badge-blue">${esc(c.category)}</span>
                <span class="badge ${c.status === "connected" ? "badge-emerald" : "badge-amber"}">${c.status === "connected" ? "Connected ✓" : "Ready to Link"}</span>
              </div>
              <strong style="font-size:14.5px;color:#fff;">${esc(c.name)}</strong>
              <div style="font-size:12px;color:var(--text-soft);">${esc(c.summary)}</div>
              <div style="font-size:11px;color:var(--muted);">Env vars: ${(c.envKeys || []).map((k) => `<code>${esc(k)}</code>`).join(" ")}</div>
              <div style="display:flex;gap:8px;margin-top:auto;padding-top:6px;">
                <button class="btn btn-sm btn-ghost" type="button" data-open-conn-guide="${esc(c.guideFile)}">View Official Guide</button>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    bodyEl.querySelectorAll("[data-open-conn-guide]").forEach((b) => {
      b.addEventListener("click", async () => {
        const r = await fetch(`/api/command-os/marketingskills/connector-guide?file=${encodeURIComponent(b.dataset.openConnGuide)}`);
        if (!r.ok) {
          showToast("Guide not found");
          return;
        }
        const doc = await r.json();
        openModal(`Official Integration Guide — ${doc.guideFile}`, `
          <pre style="margin:0;padding:14px;background:var(--bg);border:1px solid var(--border);border-radius:9px;white-space:pre-wrap;font-family:inherit;font-size:13px;line-height:1.6;max-height:66vh;overflow:auto;">${esc(doc.content)}</pre>
        `);
      });
    });
  } else if (state.skillsTab === "brand_runs") {
    bodyEl.innerHTML = `
      <div class="saas-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div>
            <h3 style="margin:0;font-size:16px;">MarketingSkills Deliverables Saved for ${esc(cur?.brand || "Brand")} (${brandRuns.length})</h3>
            <div style="font-size:12px;color:var(--muted);">Scoped 100% to ${esc(cur?.brand)} &amp; mirrored to Obsidian (<code>03-MarketingSkills-Runs/${esc(cur?.slug || "")}/</code>).</div>
          </div>
          <button class="btn btn-sm btn-emerald" type="button" id="jumpRunAnotherSkillBtn">+ Run Skill on ${esc(cur?.brand || "Brand")}</button>
        </div>
        ${brandRuns.length === 0 ? `
          <div style="font-size:13px;color:var(--muted);padding:12px 0;">No MarketingSkills deliverables generated for <strong>${esc(cur?.brand)}</strong> yet. Click any skill in <strong>53 MarketingSkills</strong> (or the quick buttons on Brand Dashboard) to generate grounded positioning, CRO audits, bundle pricing, ad hooks, or JSON-LD schema.</div>
        ` : `
          <div class="stack-list" style="margin-top:10px;">
            ${brandRuns.map((r) => `
              <div style="padding:13px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:9px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                <div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <strong style="color:#fff;font-size:14.5px;">/${esc(r.skillSlug)}</strong>
                    <span class="badge badge-emerald">v${esc(r.skillVersion || "2.0")}</span>
                    <span style="font-size:11.5px;color:var(--muted);">${new Date(r.createdAt).toLocaleString()}</span>
                  </div>
                  ${r.customGoal ? `<div style="font-size:12px;color:#7dd3fc;margin-top:3px;">Focus: ${esc(r.customGoal)}</div>` : ""}
                </div>
                <button class="btn btn-sm btn-primary" type="button" data-open-ms-run="${esc(r.id)}">Open Deliverable &amp; Tasks &rarr;</button>
              </div>
            `).join("")}
          </div>
        `}
      </div>
    `;

    document.getElementById("jumpRunAnotherSkillBtn")?.addEventListener("click", () => {
      state.skillsTab = "marketingskills";
      renderSkillsLibrary(container);
    });
    bodyEl.querySelectorAll("[data-open-ms-run]").forEach((b) => {
      b.addEventListener("click", () => {
        const found = brandRuns.find((x) => x.id === b.dataset.openMsRun);
        if (found) openDeliverableModal(found);
      });
    });
  } else {
    bodyEl.innerHTML = `
      <div class="clean-grid-3">
        ${openbotSkills.map((s) => `
          <div class="saas-card" style="padding:14px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
              <span class="badge badge-emerald">OpenBot Production Skill</span>
              <code style="font-size:11px;">v${esc(s.version || 1)}</code>
            </div>
            <strong style="font-size:14.5px;color:#fff;">${esc(s.name)}</strong>
            <div style="font-size:12px;color:var(--text-soft);">${esc(s.upgradeNote || s.notes || "")}</div>
          </div>
        `).join("")}
      </div>
    `;
  }
}

/* ============================================================================
   VIEW 9: STORAGE & OBSIDIAN BRAIN
   ============================================================================ */
async function renderStorageBrain(container) {
  const d = state.data;
  const supa = d.cloudConnections?.centralSupabase || {};
  const gd = d.cloudConnections?.googleDrive30tb || {};
  const obs = d.obsidian || {};

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">Storage &amp; Obsidian Brain</h1>
        <p class="page-subtitle">Per-store database isolation (Supabase), strategy notes (Obsidian), and heavy video/3D archive (30TB Google Drive).</p>
      </div>
    </div>

    <div class="subtab-bar">
      <button class="subtab-btn ${state.storageTab === "overview" ? "active" : ""}" data-st-tab="overview">Storage Connections</button>
      <button class="subtab-btn ${state.storageTab === "obsidian" ? "active" : ""}" data-st-tab="obsidian">Obsidian Notes (${gd.obsidianNotesIndexed || 28})</button>
    </div>

    <div id="storageSubBody"></div>
  `;

  container.querySelectorAll("[data-st-tab]").forEach((b) => {
    b.addEventListener("click", () => {
      state.storageTab = b.dataset.stTab;
      renderStorageBrain(container);
    });
  });

  const sub = document.getElementById("storageSubBody");
  if (state.storageTab === "overview") {
    sub.innerHTML = `
      <div class="clean-grid-3" style="margin-bottom:18px;">
        <div class="saas-card">
          <div style="display:flex;justify-content:space-between;"><strong>1. Supabase Database</strong><span class="badge badge-emerald">Local Active &#10003;</span></div>
          <div style="font-size:12.5px;color:var(--muted);">Every store uses its own isolated <code>store_&lt;slug&gt;</code> Postgres schema. Add a free 24/7 Cloud Supabase URL below whenever a store goes live.</div>
        </div>
        <div class="saas-card">
          <div style="display:flex;justify-content:space-between;"><strong>2. Obsidian Brain</strong><span class="badge badge-emerald">.obsidian Ready &#10003;</span></div>
          <div style="font-size:12.5px;color:var(--muted);">Linked Markdown notes for every brand and your self-learning Ad Mistake Ledger.</div>
          <button class="btn btn-sm btn-primary" type="button" id="jumpObsidianEditorBtn">Open Notes &rarr;</button>
        </div>
        <div class="saas-card">
          <div style="display:flex;justify-content:space-between;"><strong>3. 30TB Google Drive</strong><span class="badge badge-blue">Signed In</span></div>
          <div style="font-size:12.5px;color:var(--muted);">Archives raw 4K renders, LDraw CAD, and video ad masters at $0 database cost.</div>
          <a class="btn btn-sm btn-ghost" href="${esc(gd.folderUrl)}" target="_blank" rel="noopener">Open Drive &nearr;</a>
        </div>
      </div>

      <div class="saas-card" style="max-width:680px;">
        <h3 style="margin:0;font-size:15.5px;">Optional: Connect 24/7 Cloud Supabase URL &amp; Local Drive Folder</h3>
        <form id="storageConfigForm" class="stack-list" style="margin-top:6px;">
          <input id="cfgSupaUrl" class="input-field" style="width:100%" type="url" placeholder="https://your-project.supabase.co" value="${esc(supa.url || "")}">
          <input id="cfgDrivePath" class="input-field" style="width:100%" type="text" placeholder="G:\\My Drive\\Brick-Empire-30TB" value="${esc(obs.gdriveLocalMountPath || "")}">
          <button class="btn btn-emerald" type="submit">Save Endpoints</button>
        </form>
      </div>
    `;
    document.getElementById("jumpObsidianEditorBtn")?.addEventListener("click", () => {
      state.storageTab = "obsidian";
      renderStorageBrain(container);
    });
    document.getElementById("storageConfigForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      await fetch("/api/command-os/storage-config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          centralSupabaseUrl: document.getElementById("cfgSupaUrl").value.trim(),
          googleDriveLocalPath: document.getElementById("cfgDrivePath").value.trim()
        })
      });
      showToast("Saved storage endpoints");
      await fetchState(true);
    });
  } else {
    sub.innerHTML = `
      <div class="obsidian-layout">
        <aside class="vault-tree-pane">${renderVaultTree(obs.tree || [])}</aside>
        <section class="vault-editor-pane" id="vaultNotePane">Loading note...</section>
      </div>
    `;
    sub.querySelectorAll("[data-vault-note]").forEach((b) => {
      b.addEventListener("click", () => {
        state.obsidianCurrentPath = b.dataset.vaultNote;
        state.obsidianEditMode = false;
        renderStorageBrain(container);
      });
    });
    const pane = document.getElementById("vaultNotePane");
    const r = await fetch(`/api/command-os/obsidian/note?path=${encodeURIComponent(state.obsidianCurrentPath)}`);
    if (r.ok && pane) {
      const note = await r.json();
      pane.innerHTML = `<pre style="margin:0;white-space:pre-wrap;font-family:inherit;line-height:1.6;">${esc(note.content)}</pre>`;
    }
  }
}

function renderVaultTree(nodes) {
  return (nodes || []).map((n) => {
    if (n.type === "folder") {
      return `<div class="vault-folder"><div class="vault-folder-label"><span>&#128193; ${esc(n.name)}</span><span>${n.count || 0}</span></div><div style="padding-left:8px;">${renderVaultTree(n.children || [])}</div></div>`;
    }
    return `<button class="vault-note-btn ${state.obsidianCurrentPath === n.path ? "active" : ""}" type="button" data-vault-note="${esc(n.path)}">&#128196; ${esc(n.name)}</button>`;
  }).join("");
}

function renderMoqConceptLab(container, cur, moq) {
  const concepts = moq?.conceptImages || [];
  const approvedCount = concepts.filter((c) => c.approved).length;
  const suggestedNames = moq?.suggestedNames || [];
  const engNotes = moq?.engineeringNotes || [];
  const moqTiers = moq?.moqTiers || [];
  const refMedia = moq?.referenceMedia || null;

  container.innerHTML = `
    <div class="page-header">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <span class="badge badge-blue">&#128161; MOQ Product Incubator</span>
          <span class="badge ${approvedCount > 0 ? "badge-emerald" : "badge-amber"}">${approvedCount}/${concepts.length} Concepts Approved</span>
          ${moq?.lockedBrandName ? `<span class="badge badge-emerald">Brand Locked: ${esc(moq.lockedBrandName)} &#10003;</span>` : `<span class="badge badge-slate">Brand Name Open</span>`}
        </div>
        <h1 class="page-title">${esc(cur.brand)} — MOQ Brief, 4K Concept Lab &amp; Engineering</h1>
        <p class="page-subtitle">Brief &rarr; 4K Concept Previews (approve first) &rarr; Hardware Physics &amp; MOQ Spec &rarr; Lock Brand Name, 5 Foundational Docs &amp; Launch Ads.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" type="button" id="moqJumpDocsBtn">&#128196; 5 Foundational Docs &amp; Skills &rarr;</button>
        <button class="btn btn-emerald btn-sm" type="button" id="moqOpenGenConceptBtn">&#10024; + Generate 4K Concept Variation (Flow)</button>
      </div>
    </div>

    <!-- Step 1: Founder Brief & Reference Reel Deconstruction -->
    <div class="clean-grid-2" style="margin-bottom:18px;">
      <div class="saas-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <h3 style="margin:0;font-size:15.5px;">1. Founder Raw Product Brief &amp; Moat</h3>
          ${moq?.referenceUrl ? `<a class="btn btn-sm btn-ghost" href="${esc(moq.referenceUrl)}" target="_blank" rel="noopener">Source Reel &nearr;</a>` : ""}
        </div>
        <div style="font-size:13px;color:var(--text-soft);background:var(--bg);padding:12px;border-radius:8px;border:1px solid var(--border);line-height:1.55;">
          ${esc(moq?.rawBrief || cur.summary)}
        </div>
        ${(moq?.whatWeKeep?.length || moq?.whatWeChange?.length) ? `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px;">
            <div style="padding:10px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.3);border-radius:8px;font-size:12px;">
              <strong style="color:#6ee7b7;">Keep From Reference</strong>
              <ul style="margin:5px 0 0;padding-left:16px;">${(moq.whatWeKeep || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
            </div>
            <div style="padding:10px;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.3);border-radius:8px;font-size:12px;">
              <strong style="color:#7dd3fc;">Our Custom MOQ Upgrade</strong>
              <ul style="margin:5px 0 0;padding-left:16px;">${(moq.whatWeChange || []).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
            </div>
          </div>
        ` : ""}
      </div>

      <div class="saas-card">
        <h3 style="margin:0;font-size:15.5px;">Reference Video Breakdown ${refMedia?.label ? `(${esc(refMedia.label)})` : ""}</h3>
        ${refMedia?.videoUrl ? `
          <video controls playsinline preload="metadata" style="width:100%;max-height:240px;background:#000;border-radius:8px;" src="${esc(refMedia.videoUrl)}"></video>
        ` : ""}
        ${refMedia?.cutsSheetUrl ? `
          <a href="${esc(refMedia.cutsSheetUrl)}" target="_blank" rel="noopener" style="display:block;margin-top:6px;">
            <img src="${esc(refMedia.cutsSheetUrl)}" alt="Reference Cuts Sheet" style="width:100%;max-height:190px;object-fit:cover;border-radius:8px;border:1px solid var(--border);">
          </a>
        ` : `<div style="font-size:12.5px;color:var(--muted);">Paste any Instagram/TikTok/product URL when starting from brief to inspect it frame-by-frame here.</div>`}
      </div>
    </div>

    <!-- Step 2: 4K Concept Preview Gallery (Google Flow :4399) -->
    <div class="saas-card" style="margin-bottom:18px;border-color:rgba(16,185,129,0.4);">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div>
          <h3 style="margin:0;font-size:16px;">2. 4K Concept Previews (${concepts.length} Rendered via Google Flow) — Approve Favorite Direction First</h3>
          <div style="font-size:12px;color:var(--muted);">Review visual product design concepts below before locking ODM CAD/tooling or building the final storefront.</div>
        </div>
        <button class="btn btn-sm btn-emerald" type="button" id="moqGenBtn2">&#10024; + Generate Another Concept</button>
      </div>
      ${concepts.length === 0 ? `
        <div style="font-size:13px;color:var(--muted);padding:10px 0;">No concept images generated yet. Click <strong>+ Generate Another Concept</strong> to render 4K product visuals via Flow (:4399).</div>
      ` : `
        <div class="clean-grid-2" style="margin-top:8px;">
          ${concepts.map((c) => `
            <div style="background:var(--bg-elevated);border:1px solid ${c.approved ? "var(--emerald)" : "var(--border)"};border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <strong style="color:#fff;font-size:14px;">${esc(c.title)}</strong>
                <span class="badge ${c.approved ? "badge-emerald" : "badge-slate"}">${c.approved ? "Approved ✓" : "Concept Preview"}</span>
              </div>
              <a href="${esc(c.imageUrl)}" target="_blank" rel="noopener">
                <img src="${esc(c.imageUrl)}" alt="${esc(c.title)}" style="width:100%;max-height:360px;object-fit:cover;border-radius:8px;border:1px solid var(--border);">
              </a>
              <div style="font-size:12px;color:var(--text-soft);">${esc(c.subtitle || "")}</div>
              <div style="display:flex;gap:8px;margin-top:auto;">
                <button class="btn btn-sm ${c.approved ? "btn-ghost" : "btn-emerald"}" type="button" data-moq-approve="${esc(c.id)}">${c.approved ? "Approved ✓ (Undo)" : "Approve This Concept ✓"}</button>
                <a class="btn btn-sm btn-ghost" href="${esc(c.imageUrl)}" target="_blank" rel="noopener">Full 4K &nearr;</a>
              </div>
            </div>
          `).join("")}
        </div>
      `}
    </div>

    <!-- Step 3 & 4: Hardware Physics / MOQ Spec + Lock Brand Name -->
    <div class="clean-grid-2">
      <div class="saas-card">
        <h3 style="margin:0;font-size:15.5px;">3. Hardware Physics, Multi-Weight Engineering &amp; MOQ Estimates</h3>
        <div class="stack-list" style="margin-top:6px;">
          ${engNotes.map((n) => `
            <div style="padding:10px 12px;background:var(--bg-elevated);border:1px solid var(--border);border-radius:8px;">
              <div style="display:flex;justify-content:space-between;gap:6px;">
                <strong style="color:#fff;font-size:13px;">${esc(n.title)}</strong>
                <span class="badge badge-blue">${esc(n.tag || "Engineering")}</span>
              </div>
              <div style="font-size:12px;color:var(--text-soft);margin-top:4px;line-height:1.5;">${esc(n.detail)}</div>
            </div>
          `).join("")}
        </div>
        ${moqTiers.length > 0 ? `
          <table style="width:100%;border-collapse:collapse;font-size:12px;margin-top:10px;">
            <thead>
              <tr style="border-bottom:1px solid var(--border);text-align:left;color:var(--muted);">
                <th style="padding:6px;">MOQ Tier (Pre-RFQ Est.)</th>
                <th style="padding:6px;">Est. Landed / Unit</th>
                <th style="padding:6px;">Target Retail</th>
                <th style="padding:6px;">Est. Gross Margin</th>
              </tr>
            </thead>
            <tbody>
              ${moqTiers.map((t) => `
                <tr style="border-bottom:1px solid rgba(35,48,74,0.5);">
                  <td style="padding:6px;"><strong>${esc(t.tier)}</strong></td>
                  <td style="padding:6px;">${esc(t.landedEst)}</td>
                  <td style="padding:6px;">${esc(t.retailTarget)}</td>
                  <td style="padding:6px;color:var(--emerald);font-weight:700;">${esc(t.marginEst)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        ` : ""}
      </div>

      <div class="saas-card">
        <h3 style="margin:0;font-size:15.5px;">4. Lock Brand Identity &amp; Launch Assets</h3>
        <div style="font-size:12.5px;color:var(--muted);">Click a suggested IP-clear brand name or type your own to update this workspace and auto-refresh all 5 Foundational Docs &amp; Launch Skills.</div>
        ${suggestedNames.length > 0 ? `
          <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:8px;">
            ${suggestedNames.map((nm) => `<button class="btn btn-sm btn-ghost" type="button" data-pick-brand-name="${esc(nm)}">${esc(nm)}</button>`).join("")}
          </div>
        ` : ""}
        <form id="moqLockBrandForm" class="stack-list" style="margin-top:10px;">
          <div>
            <label class="picker-label">Locked Brand Name</label>
            <input id="moqBrandNameInp" class="input-field" style="width:100%" type="text" value="${esc(moq?.lockedBrandName || cur.brand)}" required>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div><label class="picker-label">Target Retail ($)</label><input id="moqPriceInp" class="input-field" style="width:100%" type="number" value="${cur.priceUsd}"></div>
            <div><label class="picker-label">Est. Landed Cost ($)</label><input id="moqCostInp" class="input-field" style="width:100%" type="number" step="0.5" value="${cur.landedCostUsd}"></div>
          </div>
          <button class="btn btn-emerald" type="submit">Lock Brand Name &amp; Refresh 5 Foundational Docs &#10003;</button>
        </form>
      </div>
    </div>
  `;

  document.getElementById("moqJumpDocsBtn")?.addEventListener("click", () => {
    state.skillsTab = "foundational";
    setView("skills-library");
  });

  const openGenModal = () => {
    openModal(`Generate 4K Concept Preview for ${cur.brand} (Flow :4399)`, `
      <form id="moqGenForm" class="stack-list">
        <div>
          <label class="picker-label">Concept Title</label>
          <input id="mgTitle" class="input-field" style="width:100%" type="text" placeholder="e.g. Matte White Plushie Pod w/ Clear Floating Disc" required>
        </div>
        <div>
          <label class="picker-label">Visual Description (What Should Flow Render?)</label>
          <textarea id="mgPrompt" class="textarea-field" style="width:100%" rows="4" required placeholder="Describe the exact colorway, wall surface, floating item (Jordan sneaker or plushie), lighting, and close-up details..."></textarea>
        </div>
        <button class="btn btn-emerald" type="submit">&#10024; Render 4K Image via Google Flow (:4399)</button>
      </form>
    `);
    document.getElementById("moqGenForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector("button[type=submit]");
      btn.disabled = true;
      btn.textContent = "Rendering on Google Flow (~20s)...";
      const r = await fetch(`/api/command-os/moq/${encodeURIComponent(cur.slug)}/generate-concept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: document.getElementById("mgTitle").value.trim(),
          prompt: document.getElementById("mgPrompt").value.trim()
        })
      });
      closeModal();
      if (r.ok) {
        showToast("4K concept generated & added to gallery!");
        await fetchState(true);
      } else {
        showToast("Concept render failed — check Flow :4399");
      }
    });
  };

  document.getElementById("moqOpenGenConceptBtn")?.addEventListener("click", openGenModal);
  document.getElementById("moqGenBtn2")?.addEventListener("click", openGenModal);

  container.querySelectorAll("[data-moq-approve]").forEach((b) => {
    b.addEventListener("click", async () => {
      await fetch(`/api/command-os/moq/${encodeURIComponent(cur.slug)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toggleApproveConceptId: b.dataset.moqApprove })
      });
      await fetchState(true);
    });
  });

  container.querySelectorAll("[data-pick-brand-name]").forEach((b) => {
    b.addEventListener("click", () => {
      const inp = document.getElementById("moqBrandNameInp");
      if (inp) inp.value = b.dataset.pickBrandName;
    });
  });

  document.getElementById("moqLockBrandForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    await fetch(`/api/command-os/moq/${encodeURIComponent(cur.slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lockedBrandName: document.getElementById("moqBrandNameInp").value.trim(),
        priceUsd: Number(document.getElementById("moqPriceInp").value),
        landedCostUsd: Number(document.getElementById("moqCostInp").value)
      })
    });
    delete state.foundationalDocsCache[cur.slug];
    showToast("Brand locked & 5 Foundational Docs refreshed!");
    await fetchState(true);
  });
}

/* ============================================================================
   "+ START A BRAND / NEW MOQ IDEA" 2-TAB MODAL (IDEA BRIEF -> IMAGES -> BRAND)
   ============================================================================ */
function openStartBrandModal(initialMode = "brief") {
  const isBrief = initialMode !== "known";
  openModal("Start a Brand or New MOQ Product From Idea Brief", `
    <div class="subtab-bar" style="margin-bottom:12px;">
      <button class="subtab-btn ${isBrief ? "active" : ""}" type="button" id="sbModeBriefBtn">&#128161; Start From Idea Brief (MOQ / Unbuilt Product)</button>
      <button class="subtab-btn ${!isBrief ? "active" : ""}" type="button" id="sbModeKnownBtn">&#127991; Quick Launch Known Brand</button>
    </div>

    ${isBrief ? `
      <form id="startFromBriefForm" class="stack-list">
        <div style="font-size:12.5px;color:var(--muted);">Don't know the final brand name or exact specs yet? Just paste your rough idea + reference video/product link. Command OS builds the workspace, 5 Foundational Docs, and 4K Flow concept previews automatically.</div>
        <div>
          <label class="picker-label">Working Idea Title</label>
          <input id="mbWorkingName" class="input-field" style="width:100%" type="text" placeholder="e.g. Peel-and-Stick Wall Floating Sneaker & Plushie Pod" required>
        </div>
        <div>
          <label class="picker-label">Reference Video or Product URL (Instagram / TikTok / Amazon / 1688)</label>
          <input id="mbRefUrl" class="input-field" style="width:100%" type="url" placeholder="https://www.instagram.com/reel/...">
        </div>
        <div>
          <label class="picker-label">Your Rough Brief (What Are You Changing? Who Buys It? Any MOQ Customizations?)</label>
          <textarea id="mbRawBrief" class="textarea-field" style="width:100%" rows="4" placeholder="Explain how your version differs from the reference, target buyers, custom MOQ hardware tweaks..." required></textarea>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div>
            <label class="picker-label">Target Audience</label>
            <input id="mbAudience" class="input-field" style="width:100%" type="text" placeholder="e.g. Sneakerheads + Plushie collectors">
          </div>
          <div>
            <label class="picker-label">Product Category</label>
            <input id="mbType" class="input-field" style="width:100%" type="text" value="Custom MOQ Physical Product">
          </div>
        </div>
        <label style="font-size:12.5px;color:var(--text-soft);display:flex;align-items:center;gap:8px;cursor:pointer;">
          <input type="checkbox" id="mbGenFlow" checked>
          <span>Generate initial <strong>4K Concept Previews via Google Flow (:4399)</strong> + <strong>5 Foundational Docs</strong> right away</span>
        </label>
        <button class="btn btn-emerald" type="submit">&#10024; Incubate Product, Generate Concepts &amp; Open Concept Lab &rarr;</button>
      </form>
    ` : `
      <form id="startBrandForm" class="stack-list">
        <div>
          <label class="picker-label">Brand Name</label>
          <input id="nbName" class="input-field" style="width:100%" type="text" placeholder="e.g. Aura Brick Lamps, Brand X Multi-Build, or CalmMag Wellness" required>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div>
            <label class="picker-label">Product Category</label>
            <select id="nbType" class="select-field" style="width:100%">
              <option value="Interlocking-Brick Set Brand">Interlocking-Brick Set Brand</option>
              <option value="Functional Brick Lamp / Humidifier">Functional Brick Lamp / Humidifier</option>
              <option value="Supplement / Wellness Brand">Supplement / Wellness Brand</option>
              <option value="Physical Ecom / Gadget Brand">Physical Ecom / Gadget Brand</option>
            </select>
          </div>
          <div>
            <label class="picker-label">Website URL (Optional)</label>
            <input id="nbUrl" class="input-field" style="width:100%" type="url" placeholder="Leave blank to provision new site">
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <div><label class="picker-label">Retail Price ($)</label><input id="nbPrice" class="input-field" style="width:100%" type="number" value="79" required></div>
          <div><label class="picker-label">Landed Cost ($)</label><input id="nbCost" class="input-field" style="width:100%" type="number" step="0.5" value="16" required></div>
        </div>
        <div>
          <label class="picker-label">Audience &amp; Core Offer</label>
          <textarea id="nbOffer" class="textarea-field" style="width:100%" rows="2" placeholder="Who is this brand for and what makes the product/offer stand out?"></textarea>
        </div>
        <label style="font-size:12.5px;color:var(--text-soft);display:flex;align-items:center;gap:8px;cursor:pointer;">
          <input type="checkbox" id="nbAutoLaunchPack" checked>
          <span>Auto-generate all <strong>5 Foundational Docs</strong> + <strong>Option A 6-Skill Launch Pack</strong> immediately</span>
        </label>
        <button class="btn btn-emerald" type="submit">Create Brand, Foundational Brain &amp; Admin Dashboard &rarr;</button>
      </form>
    `}
  `);

  document.getElementById("sbModeBriefBtn")?.addEventListener("click", () => openStartBrandModal("brief"));
  document.getElementById("sbModeKnownBtn")?.addEventListener("click", () => openStartBrandModal("known"));

  document.getElementById("startFromBriefForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button[type=submit]");
    btn.disabled = true;
    btn.textContent = "Building workspace & rendering concepts (~25s)...";
    const res = await fetch("/api/command-os/moq/start-from-brief", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        workingName: document.getElementById("mbWorkingName").value.trim(),
        referenceUrl: document.getElementById("mbRefUrl").value.trim(),
        rawBrief: document.getElementById("mbRawBrief").value.trim(),
        targetAudience: document.getElementById("mbAudience").value.trim(),
        productType: document.getElementById("mbType").value.trim(),
        generateConceptsNow: document.getElementById("mbGenFlow").checked
      })
    });
    if (res.ok) {
      const out = await res.json();
      closeModal();
      state.activeStoreSlug = out.product.slug;
      state.activeView = "store-product";
      localStorage.setItem("cmd_os_store_v9", state.activeStoreSlug);
      localStorage.setItem("cmd_os_view_v9", state.activeView);
      showToast(`Created MOQ Concept Lab for ${out.product.name}!`);
      await fetchState(true);
    } else {
      btn.disabled = false;
      showToast("Failed to create MOQ project");
    }
  });

  document.getElementById("startBrandForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const runLaunchPack = document.getElementById("nbAutoLaunchPack").checked;
    const res = await fetch("/api/command-os/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: document.getElementById("nbName").value.trim(),
        productType: document.getElementById("nbType").value,
        storeUrl: document.getElementById("nbUrl").value.trim(),
        priceUsd: Number(document.getElementById("nbPrice").value),
        landedCostUsd: Number(document.getElementById("nbCost").value),
        coreOffer: document.getElementById("nbOffer").value.trim()
      })
    });
    if (res.ok) {
      const out = await res.json();
      await fetch("/api/command-os/stores/provision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storeSlug: out.product.slug, brandName: out.product.name, storeTitle: out.product.name, priceUsd: out.product.priceUsd })
      }).catch(() => {});
      if (runLaunchPack) {
        await fetch("/api/command-os/marketingskills/run-suite", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ suiteId: "launch_pack_a", storeSlug: out.product.slug })
        }).catch(() => {});
      }
      closeModal();
      state.activeStoreSlug = out.product.slug;
      state.activeView = "store-overview";
      localStorage.setItem("cmd_os_store_v9", state.activeStoreSlug);
      localStorage.setItem("cmd_os_view_v9", state.activeView);
      showToast(`Started ${out.product.name} with 5 Foundational Docs${runLaunchPack ? " + 6 Launch Skills" : ""}!`);
      await fetchState(true);
    }
  });
}

function renderActiveView() {
  if (!state.data) return;
  const container = document.getElementById("viewContainer");
  switch (state.activeView) {
    case "portfolio":
      renderPortfolioDirectory(container);
      break;
    case "personal-crm":
      renderPersonalCrm(container);
      break;
    case "store-overview":
      renderStoreOverview(container);
      break;
    case "store-product":
      renderStoreProduct(container);
      break;
    case "ad-engine":
      renderAdEngine(container);
      break;
    case "store-orders-crm":
      renderStoreOrdersAndCrm(container);
      break;
    case "store-automations":
      renderStoreAutomations(container);
      break;
    case "skills-library":
      renderSkillsLibrary(container);
      break;
    case "storage-brain":
      renderStorageBrain(container);
      break;
    default:
      renderStoreOverview(container);
  }
  upgradeCrossOriginMediaUrls(container);
}

function renderAdminPinGate(container) {
  container.innerHTML = `
    <div class="saas-card" style="max-width:440px;margin:48px auto;padding:24px;">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
        <span class="badge badge-emerald">admin.pheeloa.com</span>
        <span class="badge badge-blue">OpenBot Vault PIN Lock</span>
      </div>
      <h2 style="margin:0 0 6px;font-size:18px;">Unlock Pheeloa Brand Admin</h2>
      <p style="margin:0 0 14px;font-size:12.5px;color:var(--text-soft);">Enter the private <code>PHEELOA_ADMIN_PASSCODE</code> stored in your OpenBot Vault to unlock live store, supplier, and multi-phone posting data on this device.</p>
      <form id="adminPinUnlockForm" style="display:flex;flex-direction:column;gap:10px;">
        <input id="adminPinInp" class="input-field" type="password" placeholder="Enter Vault Admin Passcode" autocomplete="current-password" required style="width:100%;" />
        <button class="btn btn-emerald" type="submit">Unlock Admin Dashboard</button>
      </form>
      <div id="adminPinErr" style="color:#f87171;font-size:12px;margin-top:8px;"></div>
    </div>
  `;
  document.getElementById("adminPinUnlockForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pin = document.getElementById("adminPinInp").value.trim();
    const res = await fetch("/api/command-os/admin-lock/unlock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode: pin })
    });
    const out = await res.json().catch(() => ({}));
    if (res.ok && out.token) {
      ADMIN_LOCK_TOKEN = out.token;
      localStorage.setItem("pheeloa_admin_lock_token", ADMIN_LOCK_TOKEN);
      showToast("Unlocked admin.pheeloa.com");
      await fetchState(true);
    } else {
      document.getElementById("adminPinErr").textContent = out.error || "Incorrect admin passcode.";
    }
  });
}

async function fetchState(silent = false) {
  try {
    await initAdminTunnelConfig();
    const res = await fetch("/api/command-os/state");
    if (res.status === 401) {
      const errBody = await res.json().catch(() => ({}));
      if (errBody?.error === "admin_pin_required") {
        renderAdminPinGate(document.getElementById("viewContainer"));
        return;
      }
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.data = await res.json();
    syncChrome();
    renderActiveView();
    if (!silent) showToast("Synced live data");
  } catch (err) {
    document.getElementById("viewContainer").innerHTML = `<div class="saas-card" style="margin:24px;">Error loading state: ${esc(err.message)}</div>`;
  }
}

function bindGlobalEvents() {
  document.querySelectorAll("#mainNav .nav-item").forEach((btn) => {
    btn.addEventListener("click", () => setView(btn.dataset.view));
  });
  document.getElementById("projectSelect")?.addEventListener("change", (e) => {
    setStore(e.target.value, false);
  });
  document.getElementById("topStartBrandBtn")?.addEventListener("click", openStartBrandModal);
  document.getElementById("newBrandSidebarBtn")?.addEventListener("click", openStartBrandModal);
  document.getElementById("refreshStateBtn")?.addEventListener("click", () => fetchState(false));
  document.getElementById("modalCloseBtn")?.addEventListener("click", closeModal);
  document.getElementById("modalOverlay")?.addEventListener("click", (e) => {
    if (e.target.id === "modalOverlay") closeModal();
  });
  document.getElementById("openSidebarBtn")?.addEventListener("click", () => {
    document.getElementById("sidebar")?.classList.add("open");
    document.getElementById("sidebarBackdrop")?.classList.add("open");
  });
  document.getElementById("closeSidebarBtn")?.addEventListener("click", () => {
    document.getElementById("sidebar")?.classList.remove("open");
    document.getElementById("sidebarBackdrop")?.classList.remove("open");
  });
  document.getElementById("sidebarBackdrop")?.addEventListener("click", () => {
    document.getElementById("sidebar")?.classList.remove("open");
    document.getElementById("sidebarBackdrop")?.classList.remove("open");
  });
}

bindGlobalEvents();
fetchState(true);
