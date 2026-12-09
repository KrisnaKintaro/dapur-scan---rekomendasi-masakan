(() => {
  "use strict";

  const MASTER_INGREDIENTS = {
    bawangmerah: { nama: "Bawang Merah", satuan: "siung" },
    bawangputih: { nama: "Bawang Putih", satuan: "siung" },
    cabai: { nama: "Cabai", satuan: "buah" },
    kubis: { nama: "Kubis", satuan: "buah" },
    tahu: { nama: "Tahu", satuan: "potong" },
    telur: { nama: "Telur", satuan: "butir" },
    tempe: { nama: "Tempe", satuan: "papan" },
    tomat: { nama: "Tomat", satuan: "buah" },
    wortel: { nama: "Wortel", satuan: "buah" },
  };

  const MASTER_SEASONINGS = [
    { key: "minyak_goreng", nama: "Minyak Goreng", defaultChecked: true, defaultAmount: 30, units: ["ml", "sdm"] },
    { key: "garam", nama: "Garam", defaultChecked: true, defaultAmount: 1, units: ["sdt", "sdm"] },
    { key: "gula_pasir", nama: "Gula Pasir", defaultChecked: true, defaultAmount: 1, units: ["sdt", "sdm"] },
    { key: "kaldu_bubuk", nama: "Kaldu Bubuk (Royco)", defaultChecked: true, defaultAmount: 1, units: ["sdt", "sachet"] },
    { key: "lada", nama: "Merica / Lada", defaultChecked: false, defaultAmount: 0.5, units: ["sdt"] },
    { key: "micin", nama: "Penyedap (MSG)", defaultChecked: false, defaultAmount: 0.25, units: ["sdt"] },
    { key: "kecap_manis", nama: "Kecap Manis", defaultChecked: false, defaultAmount: 2, units: ["sdm", "ml"] },
    { key: "saus_sambal", nama: "Saus Sambal / Tomat", defaultChecked: false, defaultAmount: 2, units: ["sdm", "ml"] },
    { key: "saus_tiram", nama: "Saus Tiram", defaultChecked: false, defaultAmount: 1, units: ["sdm", "ml"] },
  ];

  const VIRTUAL_CAM_RE = /droidcam|obs|virtual|snap|iriun|manycam|epoccam/i;

  // Ikon SVG Vektor Konsisten (Nol Emoji OS di UI Struktural)
  const SVG = {
    spinner: `<svg class="svg-spin" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>`,
    check: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
    trash: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`,
    emptyBox: `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
    sun: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
    moon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    monitor: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
    flame: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
    users: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    zap: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    zapOff: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="12.41 6.75 13 2 10.57 4.92"/><polyline points="18.57 12.91 21 10 15.66 10"/><polyline points="8 8 3 14 12 14 11 22 16 16"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`,
  };

  // State & Resource Registry (Zero Memory Leak Protocol)
  const state = {
    step: 1,
    mode: "live",
    stream: null,
    videoDevices: [],
    selectedDeviceId: "",
    liveTimerId: null,
    liveInFlight: false,
    selectedFile: null,
    ingredients: [],
    seasonings: MASTER_SEASONINGS.map((s) => ({
      ...s,
      checked: s.defaultChecked,
      customAmount: "",
      unit: s.units[0],
    })),
    recipeCount: 2,
    recipes: [],
    recipeGenerating: false,
    loadingStageTimerId: null,
    loadingClockTimerId: null,
    loadingStartedAt: 0,
    torchSupported: false,
    torchOn: false,
  };

  const controllers = {
    live: null,
    detect: null,
    recipe: null,
    images: new Set(),
  };

  const registeredListeners = [];
  const activeToastCleanup = new Set();

  function on(target, event, handler, options) {
    if (!target) return;
    target.addEventListener(event, handler, options);
    registeredListeners.push({ target, event, handler, options });
  }

  function abortController(key) {
    if (controllers[key]) {
      controllers[key].abort();
      controllers[key] = null;
    }
  }

  function abortAllImages() {
    controllers.images.forEach((ctrl) => ctrl.abort());
    controllers.images.clear();
  }

  function clearLoadingModalTimers() {
    if (state.loadingStageTimerId !== null) {
      clearInterval(state.loadingStageTimerId);
      state.loadingStageTimerId = null;
    }
    if (state.loadingClockTimerId !== null) {
      clearInterval(state.loadingClockTimerId);
      state.loadingClockTimerId = null;
    }
  }

  function cleanupAllResources() {
    stopCamera();
    clearLoadingModalTimers();
    abortController("live");
    abortController("detect");
    abortController("recipe");
    abortAllImages();

    activeToastCleanup.forEach((fn) => fn());
    activeToastCleanup.clear();

    registeredListeners.forEach(({ target, event, handler, options }) => {
      target.removeEventListener(event, handler, options);
    });
    registeredListeners.length = 0;
  }

  // DOM References
  const el = {
    themeToggle: document.getElementById("themeToggle"),
    themeIcon: document.getElementById("themeIcon"),
    themeLabel: document.getElementById("themeLabel"),
    heroBanner: document.getElementById("heroBanner"),
    flowSteps: Array.from(document.querySelectorAll(".flow-step")),
    step1: document.getElementById("step1"),
    step2: document.getElementById("step2"),
    step3: document.getElementById("step3"),
    modeBtns: Array.from(document.querySelectorAll(".seg-btn[data-mode]")),
    livePanel: document.getElementById("liveModePanel"),
    uploadPanel: document.getElementById("uploadModePanel"),

    cameraDeviceBar: document.getElementById("cameraDeviceBar"),
    cameraSelect: document.getElementById("cameraSelect"),
    cameraIdle: document.getElementById("cameraIdle"),
    cameraActiveWrap: document.getElementById("cameraActiveWrap"),
    cameraToolbar: document.getElementById("cameraToolbar"),
    liveVideo: document.getElementById("liveVideo"),
    overlayCanvas: document.getElementById("overlayCanvas"),
    captureCanvas: document.getElementById("captureCanvas"),
    livePillText: document.getElementById("livePillText"),
    liveReadout: document.getElementById("liveReadout"),
    liveBadges: document.getElementById("liveBadges"),
    btnStartCamera: document.getElementById("btnStartCamera"),
    btnCapture: document.getElementById("btnCapture"),
    btnCycleCamera: document.getElementById("btnCycleCamera"),
    btnStopCamera: document.getElementById("btnStopCamera"),

    dropzone: document.getElementById("dropzone"),
    fileInput: document.getElementById("fileInput"),
    dropzonePrompt: document.getElementById("dropzonePrompt"),
    uploadPreview: document.getElementById("uploadPreview"),
    btnDetectUpload: document.getElementById("btnDetectUpload"),
    btnResetUpload: document.getElementById("btnResetUpload"),

    confSlider: document.getElementById("confSlider"),
    confValue: document.getElementById("confValue"),
    accordions: Array.from(document.querySelectorAll("[data-accordion]")),

    btnBackToStep1: document.getElementById("btnBackToStep1"),
    btnZoomAnnotated: document.getElementById("btnZoomAnnotated"),
    annotatedImage: document.getElementById("annotatedImage"),
    totalObjekText: document.getElementById("totalObjekText"),
    ingredientList: document.getElementById("ingredientList"),
    manualSelect: document.getElementById("manualIngredientSelect"),
    btnAddManual: document.getElementById("btnAddManual"),
    seasoningGrid: document.getElementById("seasoningGrid"),
    seasoningPrecisionList: document.getElementById("seasoningPrecisionList"),
    toolGroup: document.getElementById("toolGroup"),
    countBtns: Array.from(document.querySelectorAll(".count-opt")),
    extraNote: document.getElementById("extraNote"),
    btnGenerateRecipe: document.getElementById("btnGenerateRecipe"),

    recipeMetaInfo: document.getElementById("recipeMetaInfo"),
    recipeContainer: document.getElementById("recipeContainer"),
    btnEditBumbu: document.getElementById("btnEditBumbu"),
    btnStartOver: document.getElementById("btnStartOver"),

    recipeLoadingModal: document.getElementById("recipeLoadingModal"),
    loadingModalTitle: document.getElementById("loadingModalTitle"),
    loadingModalDesc: document.getElementById("loadingModalDesc"),
    loadingIngredientChips: document.getElementById("loadingIngredientChips"),
    loadingStages: Array.from(document.querySelectorAll("#loadingStages .loading-stage")),
    loadingElapsed: document.getElementById("loadingElapsed"),
    btnCloseLoadingModal: document.getElementById("btnCloseLoadingModal"),
    btnCancelRecipe: document.getElementById("btnCancelRecipe"),

    imageModal: document.getElementById("imageModal"),
    modalTitle: document.getElementById("modalTitle"),
    modalImage: document.getElementById("modalImage"),
    btnCloseModal: document.getElementById("btnCloseModal"),
    toastContainer: document.getElementById("toastContainer"),
    btnToggleFlash: document.getElementById("btnToggleFlash"),
    flashLabel: document.getElementById("flashLabel"),
    flashIcon: document.getElementById("flashIcon"),
  };

  // ==================== UTILITAS AMAN ====================
  function escapeHtml(str) {
    const map = {
      "&": "\x26amp;",
      "<": "\x26lt;",
      ">": "\x26gt;",
      '"': "\x26quot;",
      "'": "\x26#39;",
    };
    return String(str ?? "").replace(/[&<>"']/g, (ch) => map[ch]);
  }

  function setButtonLoading(btn, isLoading, loadingLabel) {
    if (!btn) return;
    if (isLoading) {
      if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.classList.add("is-loading");
      btn.innerHTML = `${SVG.spinner}<span>${escapeHtml(loadingLabel)}</span>`;
    } else {
      if (btn.dataset.origHtml) {
        btn.innerHTML = btn.dataset.origHtml;
        delete btn.dataset.origHtml;
      }
      btn.disabled = false;
      btn.classList.remove("is-loading");
    }
  }

  function showToast(message, options = {}) {
    const { type = "info", duration = 3800, actionLabel = "", onAction = null } = options;
    const toast = document.createElement("div");
    toast.className = `toast ${type === "error" ? "toast-error" : ""}`;
    toast.innerHTML = `<span>${escapeHtml(message)}</span>`;

    let actionBtn = null;
    let timerId = null;

    function handleToastAction() {
      if (typeof onAction === "function") onAction();
      dismissToast();
    }

    function dismissToast() {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      if (actionBtn) {
        actionBtn.removeEventListener("click", handleToastAction);
        actionBtn = null;
      }
      toast.remove();
      activeToastCleanup.delete(dismissToast);
    }

    if (actionLabel && typeof onAction === "function") {
      actionBtn = document.createElement("button");
      actionBtn.type = "button";
      actionBtn.className = "toast-action";
      actionBtn.textContent = actionLabel;
      actionBtn.addEventListener("click", handleToastAction);
      toast.appendChild(actionBtn);
    }

    el.toastContainer.appendChild(toast);
    timerId = setTimeout(dismissToast, duration);
    activeToastCleanup.add(dismissToast);
  }

  // ==================== TEMA ====================
  const THEME_ORDER = ["system", "light", "dark"];
  const THEME_META = {
    system: { label: "Sistem", icon: SVG.monitor },
    light: { label: "Terang", icon: SVG.sun },
    dark: { label: "Gelap", icon: SVG.moon },
  };

  function applyTheme(theme) {
    if (theme === "system") {
      document.documentElement.removeAttribute("data-theme");
    } else {
      document.documentElement.setAttribute("data-theme", theme);
    }
    const meta = THEME_META[theme] || THEME_META.system;
    el.themeLabel.textContent = meta.label;
    el.themeIcon.innerHTML = meta.icon;
    localStorage.setItem("dapurscan_theme", theme);
  }

  function handleThemeToggle() {
    const current = localStorage.getItem("dapurscan_theme") || "system";
    const next = THEME_ORDER[(THEME_ORDER.indexOf(current) + 1) % THEME_ORDER.length];
    applyTheme(next);
  }

  // ==================== ACCORDION & MODAL LIGHTBOX ====================
  function handleAccordionClick(e) {
    const trigger = e.currentTarget;
    const box = trigger.closest("[data-accordion]");
    const isOpen = box.classList.toggle("open");
    trigger.setAttribute("aria-expanded", String(isOpen));
  }

  function openImageModal(src, title) {
    if (!src) return;
    el.modalImage.src = src;
    el.modalTitle.textContent = title || "Pratinjau Gambar";
    el.imageModal.classList.remove("hidden");
    el.btnCloseModal.focus();
  }

  function closeImageModal() {
    el.imageModal.classList.add("hidden");
    el.modalImage.removeAttribute("src");
  }

  function handleImageModalBackdropClick(e) {
    if (e.target === el.imageModal) closeImageModal();
  }

  // ==================== POPUP MODAL LOADING RESEP AI ====================
  function updateLoadingStageUI(activeIndex) {
    el.loadingStages.forEach((item, idx) => {
      item.classList.toggle("done", idx < activeIndex);
      item.classList.toggle("active", idx === activeIndex);
    });
  }

  function formatElapsed(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const mm = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const ss = String(totalSec % 60).padStart(2, "0");
    return `Waktu proses: ${mm}:${ss}`;
  }

  function openRecipeLoadingModal() {
    clearLoadingModalTimers();
    state.loadingStartedAt = Date.now();

    el.loadingModalTitle.textContent = `Silakan tunggu, sedang membuat ${state.recipeCount} resep...`;
    el.loadingModalDesc.textContent =
      "AI sedang mencocokkan bahan utama, stok bumbu dapur, dan alat masakmu agar resep langsung bisa dipraktikkan.";

    const previewItems = state.ingredients.slice(0, 6);
    const extraCount = state.ingredients.length - previewItems.length;
    el.loadingIngredientChips.innerHTML =
      previewItems
        .map((i) => `<span class="loading-chip">${escapeHtml(i.nama)} (${i.jumlah})</span>`)
        .join("") +
      (extraCount > 0 ? `<span class="loading-chip">+${extraCount} lainnya</span>` : "");

    let stageIndex = 0;
    updateLoadingStageUI(stageIndex);
    el.loadingElapsed.textContent = "Waktu proses: 00:00";

    el.recipeLoadingModal.classList.remove("hidden");
    el.btnCancelRecipe.focus();

    state.loadingClockTimerId = setInterval(() => {
      el.loadingElapsed.textContent = formatElapsed(Date.now() - state.loadingStartedAt);
    }, 1000);

    state.loadingStageTimerId = setInterval(() => {
      if (stageIndex < el.loadingStages.length - 1) {
        stageIndex += 1;
        updateLoadingStageUI(stageIndex);
      }
    }, 2800);
  }

  function closeRecipeLoadingModal() {
    clearLoadingModalTimers();
    el.recipeLoadingModal.classList.add("hidden");
  }

  function cancelRecipeGeneration() {
    if (!state.recipeGenerating) {
      closeRecipeLoadingModal();
      return;
    }
    state.recipeGenerating = false;
    abortController("recipe");
    closeRecipeLoadingModal();
    setButtonLoading(el.btnGenerateRecipe, false);
    showToast("Penyusunan resep dibatalkan. Kamu masih bisa ubah bahan atau bumbu di sini.");
  }

  function handleLoadingModalBackdropClick(e) {
    if (e.target === el.recipeLoadingModal) {
      cancelRecipeGeneration();
    }
  }

  function handleGlobalKeydown(e) {
    if (e.key !== "Escape") return;
    if (!el.imageModal.classList.contains("hidden")) {
      closeImageModal();
      return;
    }
    if (!el.recipeLoadingModal.classList.contains("hidden")) {
      cancelRecipeGeneration();
    }
  }

  // ==================== NAVIGASI STEP ====================
  function goToStep(stepNum) {
    state.step = stepNum;
    if (stepNum !== 1) stopCamera();
    if (stepNum !== 3) {
      abortController("recipe");
      abortAllImages();
      closeRecipeLoadingModal();
    }

    el.heroBanner.classList.toggle("hidden", stepNum !== 1);
    el.step1.classList.toggle("hidden", stepNum !== 1);
    el.step2.classList.toggle("hidden", stepNum !== 2);
    el.step3.classList.toggle("hidden", stepNum !== 3);

    el.flowSteps.forEach((btn) => {
      const s = Number(btn.dataset.step);
      const isDone = s < stepNum;
      btn.classList.toggle("active", s === stepNum);
      btn.classList.toggle("done", isDone);

      const badge = btn.querySelector("[data-step-badge]");
      if (badge) {
        badge.innerHTML = isDone ? SVG.check : `0${s}`;
      }

      if (s === 2) btn.disabled = !el.annotatedImage.getAttribute("src");
      if (s === 3) btn.disabled = state.recipes.length === 0 && stepNum !== 3;
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleFlowStepClick(e) {
    const btn = e.currentTarget;
    if (!btn.disabled) goToStep(Number(btn.dataset.step));
  }

  // ==================== MODE TAB ====================
  function handleModeClick(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode === state.mode) return;
    state.mode = mode;

    el.modeBtns.forEach((btn) => {
      const active = btn.dataset.mode === mode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    el.livePanel.classList.toggle("hidden", mode !== "live");
    el.uploadPanel.classList.toggle("hidden", mode !== "upload");
    if (mode !== "live") stopCamera();
  }

  function handleConfChange() {
    el.confValue.textContent = Number(el.confSlider.value).toFixed(2);
  }

  // ==================== CAMERA ENUMERATION & LIVE DETECTION ====================
  async function refreshCameraDevices() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return [];
    const all = await navigator.mediaDevices.enumerateDevices();
    state.videoDevices = all.filter((d) => d.kind === "videoinput");

    if (state.videoDevices.length > 0) {
      el.cameraSelect.innerHTML = state.videoDevices
        .map((dev, idx) => {
          const label = dev.label || `Kamera ${idx + 1}`;
          const selected = dev.deviceId === state.selectedDeviceId ? "selected" : "";
          return `<option value="${escapeHtml(dev.deviceId)}" ${selected}>${escapeHtml(label)}</option>`;
        })
        .join("");
      el.cameraDeviceBar.classList.toggle("hidden", state.videoDevices.length < 2);
      el.btnCycleCamera.classList.toggle("hidden", state.videoDevices.length < 2);
    }
    return state.videoDevices;
  }

  function pickBestDeviceId(devices) {
    if (!devices.length) return "";
    const backCam = devices.find((d) => /back|rear|environment/i.test(d.label || ""));
    if (backCam) return backCam.deviceId;
    const physicalCam = devices.find((d) => d.label && !VIRTUAL_CAM_RE.test(d.label));
    if (physicalCam) return physicalCam.deviceId;
    return devices[0].deviceId;
  }

  function updateFlashButtonUI() {
    if (!el.btnToggleFlash) return;
    el.btnToggleFlash.classList.toggle("hidden", !state.torchSupported);
    el.btnToggleFlash.classList.toggle("btn-flash-on", state.torchOn);
    el.btnToggleFlash.setAttribute("aria-pressed", String(state.torchOn));
    if (el.flashIcon) {
      el.flashIcon.innerHTML = state.torchOn ? SVG.zap : SVG.zapOff;
    }
    if (el.flashLabel) {
      el.flashLabel.textContent = "Flash";
    }
  }

  function syncTorchCapability(stream) {
    state.torchSupported = false;
    state.torchOn = false;

    const track = stream?.getVideoTracks?.()[0];
    if (track && typeof track.getCapabilities === "function") {
      try {
        const caps = track.getCapabilities();
        state.torchSupported = Boolean(caps && caps.torch);
      } catch (_) {
        state.torchSupported = false;
      }
    }
    updateFlashButtonUI();
  }

  async function handleToggleFlash() {
    const track = state.stream?.getVideoTracks?.()[0];
    if (!track || !state.torchSupported) {
      showToast("Kamera atau browser ini tidak mendukung lampu flash.", { type: "error" });
      return;
    }

    const nextState = !state.torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: nextState }],
      });
      state.torchOn = nextState;
      updateFlashButtonUI();
    } catch (_) {
      state.torchOn = false;
      updateFlashButtonUI();
      showToast("Gagal mengubah lampu flash kamera.", { type: "error" });
    }
  }

  async function startCamera(requestedDeviceId = "") {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showToast("Browser belum mendukung kamera di alamat ini (pakai localhost atau HTTPS). Gunakan tab Upload Foto.", {
        type: "error",
        duration: 5000,
      });
      return;
    }

    stopCamera();
    setButtonLoading(el.btnStartCamera, true, "Membuka kamera...");

    try {
      let devices = await refreshCameraDevices();
      let targetId = requestedDeviceId || state.selectedDeviceId;

      if (!targetId && devices.some((d) => d.label)) {
        targetId = pickBestDeviceId(devices);
      }

      const buildConstraints = (devId) => ({
        video: devId
          ? { deviceId: { exact: devId }, width: { ideal: 960 }, height: { ideal: 720 } }
          : { facingMode: { ideal: "environment" }, width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false,
      });

      let stream = await navigator.mediaDevices.getUserMedia(buildConstraints(targetId));

      const activeTrack = stream.getVideoTracks()[0];
      const activeLabel = activeTrack?.label || "";
      const activeId = activeTrack?.getSettings?.().deviceId || targetId;

      devices = await refreshCameraDevices();
      if (!requestedDeviceId && VIRTUAL_CAM_RE.test(activeLabel)) {
        const physicalCam = devices.find((d) => d.label && !VIRTUAL_CAM_RE.test(d.label));
        if (physicalCam && physicalCam.deviceId !== activeId) {
          stream.getTracks().forEach((t) => t.stop());
          stream = await navigator.mediaDevices.getUserMedia(buildConstraints(physicalCam.deviceId));
          state.selectedDeviceId = physicalCam.deviceId;
          showToast(`Otomatis beralih ke ${physicalCam.label}.`);
        } else {
          state.selectedDeviceId = activeId;
        }
      } else {
        state.selectedDeviceId = stream.getVideoTracks()[0]?.getSettings?.().deviceId || activeId;
      }

      await refreshCameraDevices();
      el.cameraSelect.value = state.selectedDeviceId;

      state.stream = stream;
      el.liveVideo.srcObject = stream;
      await el.liveVideo.play();
      syncTorchCapability(stream);

      el.cameraIdle.classList.add("hidden");
      el.cameraActiveWrap.classList.remove("hidden");
      el.cameraToolbar.classList.remove("hidden");
      el.liveReadout.classList.remove("hidden");
      el.livePillText.textContent = "Deteksi aktif";

      state.liveTimerId = setInterval(runLiveDetectionTick, 650);
    } catch (err) {
      showToast(`Kamera gagal dibuka: ${err.message}`, { type: "error", duration: 4500 });
    } finally {
      setButtonLoading(el.btnStartCamera, false);
    }
  }

  function handleStartCameraClick() {
    startCamera();
  }

  function stopCamera() {
    if (state.liveTimerId !== null) {
      clearInterval(state.liveTimerId);
      state.liveTimerId = null;
    }
    state.liveInFlight = false;
    abortController("live");

    if (state.stream) {
      const videoTrack = state.stream.getVideoTracks()[0];
      if (videoTrack && state.torchOn) {
        videoTrack.applyConstraints({ advanced: [{ torch: false }] }).catch(() => {});
      }
      state.stream.getTracks().forEach((t) => t.stop());
      state.stream = null;
    }
    state.torchSupported = false;
    state.torchOn = false;
    updateFlashButtonUI();

    el.liveVideo.srcObject = null;
    const ctx = el.overlayCanvas.getContext("2d");
    if (ctx) ctx.clearRect(0, 0, el.overlayCanvas.width, el.overlayCanvas.height);

    el.cameraActiveWrap.classList.add("hidden");
    el.cameraToolbar.classList.add("hidden");
    el.liveReadout.classList.add("hidden");
    el.cameraIdle.classList.remove("hidden");
  }

  function captureVideoFrameBlob(maxWidth = 720, quality = 0.8) {
    return new Promise((resolve) => {
      const vw = el.liveVideo.videoWidth;
      const vh = el.liveVideo.videoHeight;
      if (!vw || !vh) return resolve(null);

      const scale = Math.min(1, maxWidth / vw);
      el.captureCanvas.width = Math.round(vw * scale);
      el.captureCanvas.height = Math.round(vh * scale);

      const ctx = el.captureCanvas.getContext("2d");
      ctx.drawImage(el.liveVideo, 0, 0, el.captureCanvas.width, el.captureCanvas.height);
      el.captureCanvas.toBlob((blob) => resolve(blob), "image/jpeg", quality);
    });
  }

  async function runLiveDetectionTick() {
    if (state.liveInFlight || !state.stream || el.liveVideo.readyState < 2) return;
    state.liveInFlight = true;
    abortController("live");
    controllers.live = new AbortController();

    try {
      const blob = await captureVideoFrameBlob(512, 0.7);
      if (!blob || !state.stream) return;

      const formData = new FormData();
      formData.append("image", blob, "live.jpg");
      formData.append("conf", el.confSlider.value);

      const res = await fetch("/api/detect-live", {
        method: "POST",
        body: formData,
        signal: controllers.live.signal,
      });
      if (!res.ok) return;
      const data = await res.json();
      if (data.skipped) return;

      drawLiveOverlay(data.detections || []);
      renderLiveBadges(data.bahan_terdeteksi || []);
      el.livePillText.textContent = data.total_objek
        ? `${data.total_objek} bahan terbaca`
        : "Arahkan ke bahan dapur...";
    } catch (err) {
      if (err.name !== "AbortError") {
        // Biarkan stream lanjut jika satu frame gagal
      }
    } finally {
      state.liveInFlight = false;
    }
  }

  function drawLiveOverlay(detections) {
    const canvas = el.overlayCanvas;
    const vw = el.liveVideo.videoWidth;
    const vh = el.liveVideo.videoHeight;
    if (!vw || !vh) return;
    if (canvas.width !== vw || canvas.height !== vh) {
      canvas.width = vw;
      canvas.height = vh;
    }

    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const fontSize = Math.max(14, Math.round(canvas.width * 0.022));
    ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", -apple-system, sans-serif`;
    ctx.lineWidth = Math.max(2, Math.round(canvas.width * 0.004));

    detections.forEach((det) => {
      const [nx1, ny1, nx2, ny2] = det.bbox_norm;
      const x = nx1 * canvas.width;
      const y = ny1 * canvas.height;
      const w = (nx2 - nx1) * canvas.width;
      const h = (ny2 - ny1) * canvas.height;

      ctx.strokeStyle = "#f06a43";
      ctx.strokeRect(x, y, w, h);

      const label = `${det.label} ${Math.round(det.confidence * 100)}%`;
      const tw = ctx.measureText(label).width;
      const boxH = fontSize + 10;
      const ly = y - boxH > 0 ? y - boxH : y;

      ctx.fillStyle = "#d94e28";
      ctx.fillRect(x, ly, tw + 12, boxH);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, x + 6, ly + fontSize + 2);
    });
  }

  function renderLiveBadges(items) {
    if (!items.length) {
      el.liveBadges.innerHTML = `<span class="hint" style="margin:0">Belum ada bahan terdeteksi</span>`;
      return;
    }
    el.liveBadges.innerHTML = items
      .map((i) => `<span class="tag-chip">${escapeHtml(i.nama)} (${i.jumlah})</span>`)
      .join("");
  }

  function handleCameraSelectChange() {
    const nextId = el.cameraSelect.value;
    if (nextId && nextId !== state.selectedDeviceId) {
      startCamera(nextId);
    }
  }

  function handleCycleCamera() {
    if (state.videoDevices.length < 2) return;
    const idx = state.videoDevices.findIndex((d) => d.deviceId === state.selectedDeviceId);
    const next = state.videoDevices[(idx + 1) % state.videoDevices.length];
    if (next) startCamera(next.deviceId);
  }

  async function handleCaptureClick() {
    if (state.liveTimerId !== null) {
      clearInterval(state.liveTimerId);
      state.liveTimerId = null;
    }
    abortController("live");

    const blob = await captureVideoFrameBlob(800, 0.85);
    if (!blob) {
      showToast("Gagal mengambil gambar dari kamera.", { type: "error" });
      return;
    }
    await submitDetection(blob, "capture.jpg", el.btnCapture);
  }

  // ==================== UPLOAD FOTO ====================
  function setUploadFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      showToast("Pilih file gambar yang valid (JPG, PNG, atau WebP).", { type: "error" });
      return;
    }
    state.selectedFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      el.uploadPreview.src = e.target.result;
      el.uploadPreview.classList.remove("hidden");
      el.dropzonePrompt.classList.add("hidden");
      el.btnDetectUpload.disabled = false;
      el.btnResetUpload.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  }

  function handleFileInputChange(e) {
    if (e.target.files[0]) setUploadFile(e.target.files[0]);
  }

  function handleDragOver(e) {
    e.preventDefault();
    el.dropzone.classList.add("dragover");
  }

  function handleDragLeave() {
    el.dropzone.classList.remove("dragover");
  }

  function handleDrop(e) {
    e.preventDefault();
    el.dropzone.classList.remove("dragover");
    if (e.dataTransfer.files[0]) setUploadFile(e.dataTransfer.files[0]);
  }

  function handleResetUpload() {
    state.selectedFile = null;
    el.fileInput.value = "";
    el.uploadPreview.removeAttribute("src");
    el.uploadPreview.classList.add("hidden");
    el.dropzonePrompt.classList.remove("hidden");
    el.btnDetectUpload.disabled = true;
    el.btnResetUpload.classList.add("hidden");
  }

  async function handleDetectUploadClick() {
    if (!state.selectedFile) return;
    await submitDetection(state.selectedFile, state.selectedFile.name, el.btnDetectUpload);
  }

  async function submitDetection(fileOrBlob, filename, triggerBtn) {
    abortController("detect");
    controllers.detect = new AbortController();
    setButtonLoading(triggerBtn, true, "Mendeteksi bahan...");

    try {
      const formData = new FormData();
      formData.append("image", fileOrBlob, filename);
      formData.append("conf", el.confSlider.value);

      const res = await fetch("/api/detect", {
        method: "POST",
        body: formData,
        signal: controllers.detect.signal,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal memproses deteksi gambar.");

      el.annotatedImage.src = `${data.annotated_image}?t=${Date.now()}`;
      el.totalObjekText.textContent = `${data.total_objek} objek terdeteksi dari foto`;
      state.ingredients = data.bahan_terdeteksi || [];

      renderIngredientList();
      renderSeasoningTiles();
      renderSeasoningPrecision();
      goToStep(2);

      if (state.ingredients.length === 0) {
        showToast("Belum ada bahan terdeteksi. Tambahkan manual atau turunkan ambang confidence.", { duration: 4800 });
      } else {
        showToast(`${state.ingredients.length} jenis bahan utama berhasil dikenali.`);
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        showToast(err.message, { type: "error", duration: 4500 });
      }
    } finally {
      setButtonLoading(triggerBtn, false);
    }
  }

  // ==================== LANGKAH 2: BAHAN & BUMBU ====================
  function renderIngredientList() {
    if (!state.ingredients.length) {
      el.ingredientList.innerHTML = `
        <div class="empty-state-box">
          ${SVG.emptyBox}
          <strong>Belum ada bahan utama</strong>
          <span>Tambahkan bahan secara manual lewat pilihan di bawah, atau pindai ulang foto.</span>
        </div>`;
      return;
    }

    el.ingredientList.innerHTML = state.ingredients
      .map(
        (item, idx) => `
      <div class="ing-row">
        <div class="ing-meta">
          <span class="ing-name">${escapeHtml(item.nama)}</span>
          <span class="ing-sub">${item.avg_confidence ? `Akurasi deteksi ${Math.round(item.avg_confidence * 100)}%` : "Ditambahkan manual"}</span>
        </div>
        <div class="qty-group">
          <button type="button" class="qty-btn" data-action="dec" data-idx="${idx}" aria-label="Kurangi ${escapeHtml(item.nama)}">-</button>
          <span class="qty-readout">${item.jumlah} ${escapeHtml(item.satuan)}</span>
          <button type="button" class="qty-btn" data-action="inc" data-idx="${idx}" aria-label="Tambah ${escapeHtml(item.nama)}">+</button>
          <button type="button" class="qty-btn del" data-action="rm" data-idx="${idx}" aria-label="Hapus ${escapeHtml(item.nama)}">${SVG.trash}</button>
        </div>
      </div>`
      )
      .join("");
  }

  function handleIngredientListClick(e) {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    const action = btn.dataset.action;
    const item = state.ingredients[idx];
    if (!item) return;

    if (action === "inc") {
      item.jumlah += 1;
      renderIngredientList();
    } else if (action === "dec") {
      if (item.jumlah > 1) {
        item.jumlah -= 1;
        renderIngredientList();
      } else {
        removeIngredientWithUndo(idx);
      }
    } else if (action === "rm") {
      removeIngredientWithUndo(idx);
    }
  }

  function removeIngredientWithUndo(idx) {
    const removed = state.ingredients.splice(idx, 1)[0];
    renderIngredientList();
    showToast(`${removed.nama} dihapus dari daftar.`, {
      duration: 5000,
      actionLabel: "Urungkan",
      onAction: () => {
        state.ingredients.splice(Math.min(idx, state.ingredients.length), 0, removed);
        renderIngredientList();
      },
    });
  }

  function handleAddManual() {
    const key = el.manualSelect.value;
    if (!key || !MASTER_INGREDIENTS[key]) return;
    const existing = state.ingredients.find((i) => i.key === key);
    if (existing) {
      existing.jumlah += 1;
    } else {
      state.ingredients.push({
        key,
        nama: MASTER_INGREDIENTS[key].nama,
        jumlah: 1,
        satuan: MASTER_INGREDIENTS[key].satuan,
        avg_confidence: null,
      });
    }
    el.manualSelect.value = "";
    renderIngredientList();
  }

  function renderSeasoningTiles() {
    el.seasoningGrid.innerHTML = state.seasonings
      .map(
        (s, idx) => `
      <button type="button" class="seasoning-tile ${s.checked ? "active" : ""}" data-sidx="${idx}" aria-pressed="${s.checked}">
        <div class="tile-top">
          <span>${escapeHtml(s.nama)}</span>
          <span class="tile-check">${s.checked ? SVG.check : ""}</span>
        </div>
        <span class="tile-sub">
          ${!s.checked ? "Tidak tersedia" : s.customAmount ? `${escapeHtml(s.customAmount)} ${escapeHtml(s.unit)}` : "Secukupnya"}
        </span>
      </button>`
      )
      .join("");
  }

  function renderSeasoningPrecision() {
    const activeItems = state.seasonings
      .map((s, idx) => ({ ...s, idx }))
      .filter((s) => s.checked);

    if (!activeItems.length) {
      el.seasoningPrecisionList.innerHTML = `<p class="hint" style="margin:0">Belum ada bumbu yang diaktifkan di atas.</p>`;
      return;
    }

    el.seasoningPrecisionList.innerHTML = activeItems
      .map(
        (s) => `
      <div class="prec-row" data-pidx="${s.idx}">
        <span class="prec-name">${escapeHtml(s.nama)}</span>
        <div class="prec-inputs">
          <input type="number" class="p-amount" min="0.25" step="0.25" placeholder="Cukup" value="${escapeHtml(s.customAmount)}" aria-label="Takaran ${escapeHtml(s.nama)}" />
          <select class="p-unit" aria-label="Satuan ${escapeHtml(s.nama)}">
            ${s.units.map((u) => `<option value="${u}" ${u === s.unit ? "selected" : ""}>${u}</option>`).join("")}
          </select>
        </div>
      </div>`
      )
      .join("");
  }

  function handleSeasoningTileClick(e) {
    const tile = e.target.closest(".seasoning-tile");
    if (!tile) return;
    const idx = Number(tile.dataset.sidx);
    if (!state.seasonings[idx]) return;
    state.seasonings[idx].checked = !state.seasonings[idx].checked;
    renderSeasoningTiles();
    renderSeasoningPrecision();
  }

  function handlePrecisionChange(e) {
    const row = e.target.closest(".prec-row");
    if (!row) return;
    const idx = Number(row.dataset.pidx);
    const item = state.seasonings[idx];
    if (!item) return;

    if (e.target.classList.contains("p-amount")) {
      const raw = e.target.value.trim();
      item.customAmount = raw && parseFloat(raw) > 0 ? raw : "";
      renderSeasoningTiles();
    } else if (e.target.classList.contains("p-unit")) {
      item.unit = e.target.value;
      renderSeasoningTiles();
    }
  }

  function handleRecipeCountClick(e) {
    const count = Number(e.currentTarget.dataset.count);
    state.recipeCount = count;
    el.countBtns.forEach((b) => {
      const active = Number(b.dataset.count) === count;
      b.classList.toggle("active", active);
      b.setAttribute("aria-pressed", String(active));
    });
  }

  // ==================== LANGKAH 3: GENERATE RESEP DENGAN POPUP MODAL ====================
  async function handleGenerateRecipe() {
    if (state.ingredients.length === 0) {
      showToast("Minimal harus ada 1 bahan utama untuk menyusun resep.", { type: "error" });
      return;
    }

    abortController("recipe");
    abortAllImages();
    controllers.recipe = new AbortController();
    state.recipeGenerating = true;

    const bumbuTersedia = state.seasonings
      .filter((s) => s.checked)
      .map((s) => ({
        nama: s.nama,
        jumlah: s.customAmount ? Number(s.customAmount) : "secukupnya",
        satuan: s.customAmount ? s.unit : "-",
      }));

    const bumbuTidakAda = state.seasonings.filter((s) => !s.checked).map((s) => s.nama);
    const alatMasak = Array.from(el.toolGroup.querySelectorAll("input:checked")).map((c) => c.value);

    const payload = {
      jumlah_resep: state.recipeCount,
      bahan_utama: state.ingredients.map((i) => ({ nama: i.nama, jumlah: i.jumlah, satuan: i.satuan })),
      bumbu_tersedia: bumbuTersedia,
      bumbu_tidak_ada: bumbuTidakAda,
      alat_masak: alatMasak.length ? alatMasak : ["Kompor & Wajan"],
    };

    const note = el.extraNote.value.trim();
    if (note) payload.preferensi_tambahan = note;

    // Tampilkan Popup Modal Loading yang jelas di atas Step 2 (User paham penuh apa yang terjadi)
    setButtonLoading(el.btnGenerateRecipe, true, "Meracik resep...");
    openRecipeLoadingModal();

    try {
      const maxClientRetries = 2; // Ulang otomatis hingga 2x tambahan jika fetch/server gagal
      let data = null;

      for (let attempt = 0; attempt <= maxClientRetries; attempt++) {
        try {
          const res = await fetch("/api/recipe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
            signal: controllers.recipe.signal,
          });

          const parsed = await res.json().catch(() => null);

          if (res.ok && parsed && Array.isArray(parsed.resep) && parsed.resep.length > 0) {
            data = parsed;
            break;
          }

          // Jika gagal (termasuk 400 INVALID_ARGUMENT / 500 / 503), ulangi diam-diam
          if (attempt < maxClientRetries) {
            await sleepWithSignal(1200 * (attempt + 1), controllers.recipe.signal);
            continue;
          }

          throw new Error("RECIPE_BUSY");
        } catch (reqErr) {
          // Jika user klik Batalkan / ESC, hentikan retry seketika
          if (reqErr.name === "AbortError") throw reqErr;

          // Jika gagal fetching (network drop / timeout), ulangi diam-diam
          if (attempt < maxClientRetries) {
            await sleepWithSignal(1200 * (attempt + 1), controllers.recipe.signal);
            continue;
          }

          throw new Error("RECIPE_BUSY");
        }
      }

      state.recipeGenerating = false;
      state.recipes = data.resep || [];

      updateLoadingStageUI(el.loadingStages.length);
      closeRecipeLoadingModal();

      el.recipeMetaInfo.textContent = `${state.recipes.length} resep disusun (${data.model_used || "Gemini AI"}) dari ${state.ingredients.length} bahan utama.`;
      renderRecipes(state.recipes);
      goToStep(3);
      showToast(`${state.recipes.length} rekomendasi resep siap dimasak!`);

      state.recipes.forEach((resep, idx) => {
        if (resep.image_prompt) loadDishImage(resep.image_prompt, idx);
      });
    } catch (err) {
      state.recipeGenerating = false;
      closeRecipeLoadingModal();
      if (err.name !== "AbortError") {
        // Jangan pernah tampilkan err.message mentah ke user
        showToast(
          "Koneksi ke asisten resep sedang padat. Coba tekan Racik Resep sekali lagi ya.",
          { type: "error", duration: 4500 }
        );
      }
    } finally {
      setButtonLoading(el.btnGenerateRecipe, false);
    }
  }

  function renderRecipes(recipes) {
    el.recipeContainer.innerHTML = recipes
      .map((r, idx) => {
        const totalSteps = (r.langkah_memasak || []).length;
        return `
      <article class="recipe-card" data-recipe-idx="${idx}" style="animation-delay:${idx * 100}ms">
        <div class="recipe-hero">
          <div class="dish-frame" id="dishFrame-${idx}">
            <div class="dish-skeleton">
              ${SVG.spinner}
              <span>Menyiapkan foto hidangan...</span>
            </div>
          </div>

          <div>
            <span class="recipe-num-tag">Pilihan Resep #${idx + 1}</span>
            <h3 class="recipe-title">${escapeHtml(r.nama_masakan)}</h3>
            <div class="meta-row">
              <span class="meta-pill">${SVG.clock}<span>${escapeHtml(r.estimasi_waktu)}</span></span>
              <span class="meta-pill">${SVG.flame}<span>${escapeHtml(r.tingkat_kesulitan)}</span></span>
              <span class="meta-pill">${SVG.users}<span>${escapeHtml(r.porsi)}</span></span>
            </div>
            <p class="recipe-desc">${escapeHtml(r.deskripsi_singkat)}</p>
            <div class="seasoning-callout">
              <strong>Penyesuaian Bumbu:</strong> ${escapeHtml(r.catatan_bumbu)}
            </div>
          </div>
        </div>

        <div class="recipe-body">
          <div>
            <div class="col-heading-bar">
              <h4 class="col-heading">Bahan & Persiapan</h4>
            </div>
            <ul class="prep-list">
              ${(r.bahan_dan_takaran || [])
                .map(
                  (b) => `
                <li>
                  <div class="prep-head">
                    <span>${escapeHtml(b.nama)}</span>
                    <span class="mono">${escapeHtml(b.takaran)}</span>
                  </div>
                  <div class="prep-note">${escapeHtml(b.persiapan)}</div>
                </li>`
                )
                .join("")}
            </ul>
          </div>

          <div>
            <div class="col-heading-bar">
              <h4 class="col-heading">Langkah Memasak</h4>
              <span class="step-progress-pill" data-step-counter>0/${totalSteps} selesai</span>
            </div>
            <ol class="steps-list">
              ${(r.langkah_memasak || []).map((st) => `<li><span>${escapeHtml(st)}</span></li>`).join("")}
            </ol>
          </div>
        </div>
      </article>`;
      })
      .join("");
  }

  async function loadDishImage(prompt, idx) {
    const frame = document.getElementById(`dishFrame-${idx}`);
    if (!frame) return;

    const ctrl = new AbortController();
    controllers.images.add(ctrl);

    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_prompt: prompt }),
        signal: ctrl.signal,
      });
      const data = await res.json();
      if (data.image_url) {
        frame.innerHTML = `<img src="${escapeHtml(data.image_url)}" alt="Ilustrasi masakan ${idx + 1}" loading="lazy" data-zoom-title="${escapeHtml(state.recipes[idx]?.nama_masakan || "Ilustrasi Masakan")}" />`;
      } else {
        frame.innerHTML = `<div class="dish-skeleton" style="animation:none"><span>Foto ilustrasi belum tersedia</span></div>`;
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        frame.innerHTML = `<div class="dish-skeleton" style="animation:none"><span>Gagal memuat ilustrasi</span></div>`;
      }
    } finally {
      controllers.images.delete(ctrl);
    }
  }

  function handleRecipeContainerClick(e) {
    const stepLi = e.target.closest(".steps-list li");
    if (stepLi) {
      stepLi.classList.toggle("done-step");
      const card = stepLi.closest(".recipe-card");
      const counter = card?.querySelector("[data-step-counter]");
      if (card && counter) {
        const allSteps = card.querySelectorAll(".steps-list li").length;
        const doneSteps = card.querySelectorAll(".steps-list li.done-step").length;
        counter.textContent = `${doneSteps}/${allSteps} selesai`;
        counter.classList.toggle("all-done", allSteps > 0 && doneSteps === allSteps);
      }
      return;
    }

    const img = e.target.closest(".dish-frame img");
    if (img) {
      openImageModal(img.src, img.dataset.zoomTitle || "Foto Masakan");
    }
  }

  function handleZoomAnnotated() {
    const src = el.annotatedImage.getAttribute("src");
    if (src) openImageModal(src, "Hasil Deteksi Bahan Utama (YOLO11s)");
  }

  function handleBackToStep1() {
    goToStep(1);
  }

  function handleEditBumbu() {
    goToStep(2);
  }

  function handleStartOver() {
    goToStep(1);
  }

  // ==================== INISIALISASI EVENT LISTENERS ====================
  function init() {
    applyTheme(localStorage.getItem("dapurscan_theme") || "system");

    on(el.themeToggle, "click", handleThemeToggle);
    el.flowSteps.forEach((btn) => on(btn, "click", handleFlowStepClick));
    el.modeBtns.forEach((btn) => on(btn, "click", handleModeClick));
    on(el.confSlider, "input", handleConfChange);

    el.accordions.forEach((box) => {
      on(box.querySelector(".accordion-trigger"), "click", handleAccordionClick);
    });

    on(el.btnStartCamera, "click", handleStartCameraClick);
    on(el.btnStopCamera, "click", stopCamera);
    on(el.btnCycleCamera, "click", handleCycleCamera);
    on(el.cameraSelect, "change", handleCameraSelectChange);
    on(el.btnCapture, "click", handleCaptureClick);

    on(el.fileInput, "change", handleFileInputChange);
    on(el.dropzone, "dragover", handleDragOver);
    on(el.dropzone, "dragleave", handleDragLeave);
    on(el.dropzone, "drop", handleDrop);
    on(el.btnResetUpload, "click", handleResetUpload);
    on(el.btnDetectUpload, "click", handleDetectUploadClick);

    on(el.btnBackToStep1, "click", handleBackToStep1);
    on(el.btnZoomAnnotated, "click", handleZoomAnnotated);
    on(el.ingredientList, "click", handleIngredientListClick);
    on(el.btnAddManual, "click", handleAddManual);
    on(el.seasoningGrid, "click", handleSeasoningTileClick);
    on(el.seasoningPrecisionList, "input", handlePrecisionChange);
    on(el.seasoningPrecisionList, "change", handlePrecisionChange);
    el.countBtns.forEach((btn) => on(btn, "click", handleRecipeCountClick));
    on(el.btnGenerateRecipe, "click", handleGenerateRecipe);

    on(el.recipeContainer, "click", handleRecipeContainerClick);
    on(el.btnEditBumbu, "click", handleEditBumbu);
    on(el.btnStartOver, "click", handleStartOver);

    on(el.btnCloseLoadingModal, "click", cancelRecipeGeneration);
    on(el.btnCancelRecipe, "click", cancelRecipeGeneration);
    on(el.recipeLoadingModal, "click", handleLoadingModalBackdropClick);

    on(el.btnCloseModal, "click", closeImageModal);
    on(el.imageModal, "click", handleImageModalBackdropClick);
    on(document, "keydown", handleGlobalKeydown);
    on(window, "pagehide", cleanupAllResources);
    on(el.btnToggleFlash, "click", handleToggleFlash);
  }

  init();

  function sleepWithSignal(ms, signal) {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        reject(new DOMException("Aborted", "AbortError"));
        return;
      }

      const timerId = setTimeout(() => {
        if (signal) signal.removeEventListener("abort", handleAbort);
        resolve();
      }, ms);

      function handleAbort() {
        clearTimeout(timerId);
        reject(new DOMException("Aborted", "AbortError"));
      }

      if (signal) {
        signal.addEventListener("abort", handleAbort, { once: true });
      }
    });
  }

})();