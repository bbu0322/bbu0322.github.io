/* ==========================================================================
   REELHOUSE — 공통 인터랙션 & 동적 렌더링 스크립트 (main.js)
   --------------------------------------------------------------------------
   - bg-fluid / bg-pixels 캔버스 배경
   - 서울 실시간 시계 (Asia/Seoul)
   - .roll 글자별 세로 롤 애니메이션 자동 구성
   - 모바일 햄버거 메뉴
   - index.html: 중앙 전신 아바타 패럴랙스/호버 교체, 말풍선, .ch 타이핑,
                 방사형 featured 프로젝트 아이콘, Quick Look(.ql) 팝업
   - works.html: 카테고리 필터 탭(개수 자동 계산), 16:9 / 9:16 분리 그리드
   - 공통 상세 모달: video / series(에피소드별 비율 자동 전환) / gallery 슬라이드
   - contact.html: 이메일 원클릭 복사 토스트 & 채널 카드
   ========================================================================== */

(function () {
  "use strict";

  const CONFIG = window.JISU_CONFIG || {};
  const CATEGORIES = window.JISU_CATEGORIES || [];
  const PROJECTS = window.JISU_PROJECTS || [];
  const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 안전 이스케이프
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ------------------------------------------------------------------------
  // 1. 배경 캔버스 1: bg-fluid (전 페이지 통일 투명 하늘색 #F2F9FF → #DCEFFF → #CBE7FF 유체 그라디언트)
  // ------------------------------------------------------------------------
  function initFluidCanvas() {
    const canvas = document.querySelector(".bg-fluid");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = null;

    const orbs = [
      { x: 0.16, y: 0.18, r: 0.58, sx: 0.00018, sy: 0.00014, phase: 0.3, color: "rgba(255, 255, 255, 0.72)" },
      { x: 0.84, y: 0.2, r: 0.54, sx: 0.00014, sy: 0.00019, phase: 1.8, color: "rgba(186, 230, 253, 0.56)" },
      { x: 0.72, y: 0.82, r: 0.56, sx: 0.00016, sy: 0.00013, phase: 3.1, color: "rgba(147, 210, 255, 0.44)" },
      { x: 0.26, y: 0.84, r: 0.5, sx: 0.00013, sy: 0.00017, phase: 4.5, color: "rgba(224, 242, 254, 0.62)" },
    ];

    function resize() {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width * 0.5 * dpr));
      height = Math.max(1, Math.floor(rect.height * 0.5 * dpr));
      canvas.width = width;
      canvas.height = height;
    }

    function draw(t) {
      // 기본 맑은 하늘색 대각선 그라디언트
      const bg = ctx.createLinearGradient(0, 0, width, height);
      bg.addColorStop(0, "#F2F9FF");
      bg.addColorStop(0.52, "#DCEFFF");
      bg.addColorStop(1, "#CBE7FF");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const baseR = Math.max(width, height);
      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];
        const cx = (o.x + Math.sin(t * o.sx + o.phase) * 0.11) * width;
        const cy = (o.y + Math.cos(t * o.sy + o.phase * 1.3) * 0.1) * height;
        const radius = o.r * baseR;

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        grad.addColorStop(0, o.color);
        grad.addColorStop(1, "rgba(220, 239, 255, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }
    }

    resize();
    draw(0);

    if (!REDUCED_MOTION) {
      const loop = (t) => {
        draw(t);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resize();
        if (REDUCED_MOTION) draw(0);
      }, 150);
    });

    // 페이지 비활성 시 불필요한 루프 방지
    document.addEventListener("visibilitychange", () => {
      if (REDUCED_MOTION) return;
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        const loop = (t) => {
          draw(t);
          rafId = requestAnimationFrame(loop);
        };
        rafId = requestAnimationFrame(loop);
      }
    });
  }

  // ------------------------------------------------------------------------
  // 2. 배경 캔버스 2: bg-pixels (미세 도트 / 필름 그레인 질감)
  // ------------------------------------------------------------------------
  function initPixelsCanvas() {
    const canvas = document.querySelector(".bg-pixels");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function drawGrain() {
      const tile = document.createElement("canvas");
      const size = 140;
      tile.width = size;
      tile.height = size;
      const tctx = tile.getContext("2d");
      if (!tctx) return;

      const img = tctx.createImageData(size, size);
      const data = img.data;
      for (let i = 0; i < data.length; i += 4) {
        const v = Math.random() > 0.5 ? 255 : 0;
        data[i] = v;
        data[i + 1] = v;
        data[i + 2] = v;
        data[i + 3] = Math.floor(Math.random() * 20);
      }
      tctx.putImageData(img, 0, 0);

      // 아주 미세한 도트 매트릭스 포인트 추가
      tctx.fillStyle = "rgba(255, 255, 255, 0.045)";
      for (let y = 0; y < size; y += 14) {
        for (let x = 0; x < size; x += 14) {
          tctx.fillRect(x, y, 1, 1);
        }
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const pattern = ctx.createPattern(tile, "repeat");
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }

    drawGrain();
    let resizeTimer = null;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(drawGrain, 200);
    });
  }

  // ------------------------------------------------------------------------
  // 3. 서울 실시간 시계 (Asia/Seoul)
  // ------------------------------------------------------------------------
  function initClock() {
    const els = document.querySelectorAll("[data-clock]");
    if (!els.length) return;

    function formatSeoul(date) {
      try {
        const parts = new Intl.DateTimeFormat("en-GB", {
          timeZone: CONFIG.timezone || "Asia/Seoul",
          weekday: "short",
          day: "2-digit",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).formatToParts(date);

        const map = {};
        parts.forEach((p) => {
          map[p.type] = p.value;
        });
        return `${map.weekday} ${map.day} ${map.month}, ${map.hour}:${map.minute}`;
      } catch {
        return date.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit", hour12: false });
      }
    }

    const update = () => {
      const label = formatSeoul(new Date());
      els.forEach((el) => {
        el.textContent = label;
      });
    };

    update();
    setInterval(update, 15000);
  }

  // ------------------------------------------------------------------------
  // 4. .roll 문자별 세로 롤 마크업 자동 생성
  // ------------------------------------------------------------------------
  function initRollText() {
    document.querySelectorAll("[data-roll]").forEach((el) => {
      if (el.dataset.rollInit) return;
      el.dataset.rollInit = "1";
      const text = el.textContent.trim();
      const chars = Array.from(text);
      const makeSpans = () =>
        chars
          .map((ch, i) => {
            const safe = ch === " " ? "&nbsp;" : esc(ch);
            return `<span style="--i:${i}">${safe}</span>`;
          })
          .join("");

      el.innerHTML = `<span class="sr-only">${esc(text)}</span><span class="roll" aria-hidden="true"><span class="roll__a">${makeSpans()}</span><span class="roll__b" aria-hidden="true">${makeSpans()}</span></span>`;
    });
  }

  // ------------------------------------------------------------------------
  // 5. 모바일 햄버거 메뉴
  // ------------------------------------------------------------------------
  function initMobileMenu() {
    const burger = document.querySelector(".nav__burger");
    const menu = document.getElementById("nav-items");
    if (!burger || !menu) return;

    const close = () => {
      menu.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    };

    burger.addEventListener("click", () => {
      const next = !menu.classList.contains("is-open");
      menu.classList.toggle("is-open", next);
      burger.setAttribute("aria-expanded", String(next));
    });

    menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", close));

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 1024) close();
    });
  }

  // ------------------------------------------------------------------------
  // 6. 토스트 알림 유틸
  // ------------------------------------------------------------------------
  let toastTimer = null;
  function showToast(message) {
    let toast = document.getElementById("jisuToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "jisuToast";
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  // ------------------------------------------------------------------------
  // 7. 공통 상세 모달 (video / series / gallery)
  // ------------------------------------------------------------------------
  let modalState = {
    project: null,
    episodeIndex: 0,
    slideIndex: 0,
    lastTrigger: null,
  };

  function ensureModal() {
    let modal = document.getElementById("projectModal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.id = "projectModal";
    modal.className = "modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "modalTitle");
    modal.hidden = true;
    modal.innerHTML = `
      <div class="modal__backdrop" data-close-modal></div>
      <div class="modal__panel" role="document">
        <div class="modal__header">
          <div>
            <div class="modal__eyebrow" id="modalEyebrow">PROJECT</div>
            <h2 class="modal__title" id="modalTitle">프로젝트 상세</h2>
          </div>
          <button type="button" class="modal__close" id="modalCloseBtn" aria-label="모달 닫기">✕</button>
        </div>
        <div class="modal__body" id="modalBody"></div>
      </div>
    `;
    document.body.appendChild(modal);

    modal.querySelector("#modalCloseBtn").addEventListener("click", closeProjectModal);
    modal.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeProjectModal);
    });

    document.addEventListener("keydown", (e) => {
      if (modal.hidden) return;
      if (e.key === "Escape") {
        closeProjectModal();
      } else if (modalState.project && modalState.project.mediaType === "gallery") {
        if (e.key === "ArrowLeft") changeGallerySlide(-1);
        if (e.key === "ArrowRight") changeGallerySlide(1);
      }
    });

    return modal;
  }

  function renderPlayerMarkup(item) {
    const ratio = item.ratio || item.aspect || "16:9";
    const isVert = ratio === "9:16";
    const videoSrc = item.videoSrc || "";
    const thumb = item.thumbnail || "";

    if (videoSrc) {
      return `
        <div class="player-frame ${isVert ? "is-vertical" : ""}">
          <video src="${esc(videoSrc)}" poster="${esc(thumb)}" controls playsinline preload="metadata"></video>
        </div>
      `;
    }

    return `
      <div class="player-frame ${isVert ? "is-vertical" : ""}">
        <img src="${esc(thumb)}" alt="${esc(item.title)} 프리뷰 이미지">
        <div class="player-placeholder-overlay">
          <span class="player-play-pill">▶ ${esc(ratio)} PLAYER SLOT</span>
          <span class="player-todo-note">projects.js의 videoSrc에 MP4 경로를 입력하면 즉시 재생됩니다</span>
        </div>
      </div>
    `;
  }

  function renderViewerContent() {
    const p = modalState.project;
    if (!p) return "";

    if (p.mediaType === "series" && Array.isArray(p.episodes) && p.episodes.length) {
      const ep = p.episodes[modalState.episodeIndex] || p.episodes[0];
      const epButtons = p.episodes
        .map(
          (item, idx) => `
          <button type="button" class="episode-btn ${idx === modalState.episodeIndex ? "is-active" : ""}" data-ep-idx="${idx}">
            <span class="episode-btn__top"><span>${esc(item.code)}</span><span>${esc(item.ratio)}</span></span>
            <span class="episode-btn__title">${esc(item.title)}</span>
            <span class="episode-btn__meta">${esc(item.typeLabel)} · ${esc(item.runtime)}</span>
          </button>`
        )
        .join("");

      return `
        <div class="modal-viewer">
          ${renderPlayerMarkup({ ...ep, title: `${p.title} ${ep.code}` })}
          <div class="episode-desc"><strong>${esc(ep.code)} · ${esc(ep.title)}</strong> — ${esc(ep.description)}</div>
          <div class="episode-list" role="tablist" aria-label="에피소드 선택">${epButtons}</div>
        </div>
      `;
    }

    if (p.mediaType === "gallery" && Array.isArray(p.galleryImages) && p.galleryImages.length) {
      const idx = Math.max(0, Math.min(modalState.slideIndex, p.galleryImages.length - 1));
      const slide = p.galleryImages[idx];
      const total = p.galleryImages.length;

      return `
        <div class="modal-viewer">
          <div class="player-frame">
            <img src="${esc(slide.src)}" alt="${esc(slide.caption)}">
          </div>
          <div class="gallery-controls">
            <p class="gallery-caption">${esc(slide.caption)}</p>
            <div class="gallery-nav">
              <button type="button" class="btn btn--ghost btn--sm" data-gallery-nav="-1" aria-label="이전 슬라이드">← 이전</button>
              <span class="gallery-counter">${String(idx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}</span>
              <button type="button" class="btn btn--ghost btn--sm" data-gallery-nav="1" aria-label="다음 슬라이드">다음 →</button>
            </div>
          </div>
        </div>
      `;
    }

    return `<div class="modal-viewer">${renderPlayerMarkup(p)}</div>`;
  }

  function changeGallerySlide(delta) {
    const p = modalState.project;
    if (!p || !Array.isArray(p.galleryImages) || !p.galleryImages.length) return;
    const len = p.galleryImages.length;
    modalState.slideIndex = (modalState.slideIndex + delta + len) % len;
    const viewer = document.getElementById("modalViewerWrap");
    if (viewer) {
      viewer.innerHTML = renderViewerContent();
      bindViewerEvents();
    }
  }

  function bindViewerEvents() {
    const body = document.getElementById("modalBody");
    if (!body) return;

    body.querySelectorAll("[data-ep-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        modalState.episodeIndex = Number(btn.dataset.epIdx) || 0;
        const viewer = document.getElementById("modalViewerWrap");
        if (viewer) {
          viewer.innerHTML = renderViewerContent();
          bindViewerEvents();
        }
      });
    });

    body.querySelectorAll("[data-gallery-nav]").forEach((btn) => {
      btn.addEventListener("click", () => {
        changeGallerySlide(Number(btn.dataset.galleryNav) || 0);
      });
    });
  }

  function openProjectModal(project, triggerEl) {
    if (!project) return;
    const modal = ensureModal();
    hideQuickLook();

    modalState.project = project;
    modalState.episodeIndex = 0;
    modalState.slideIndex = 0;
    modalState.lastTrigger = triggerEl || null;

    const eyebrow = modal.querySelector("#modalEyebrow");
    const title = modal.querySelector("#modalTitle");
    const body = modal.querySelector("#modalBody");

    const epTag = project.mediaType === "series" && Array.isArray(project.episodes)
      ? `SERIES · ${project.episodes.length} EPS`
      : project.aspect;
    eyebrow.textContent = `${project.badgeLabel || project.category} · ${epTag} · ${project.year || "2026"}`;
    title.textContent = project.title;

    const toolsHtml = (project.tools || []).map((t) => `<span class="tool-pill">${esc(t)}</span>`).join("");
    const processHtml = (project.processNotes || []).map((n) => `<li>${esc(n)}</li>`).join("");
    const checklistHtml = (project.checklist || [])
      .map((c) => `<li><span class="check-mark" aria-hidden="true">✓</span><span>${esc(c)}</span></li>`)
      .join("");

    body.innerHTML = `
      <div id="modalViewerWrap">${renderViewerContent()}</div>

      <div class="meta-bar">
        <div class="meta-cell">
          <span class="meta-cell__label">Year</span>
          <span class="meta-cell__val">${esc(project.year || "2026")}</span>
        </div>
        <div class="meta-cell">
          <span class="meta-cell__label">Format</span>
          <span class="meta-cell__val">${esc(project.aspect)} · ${esc(project.runtime)}</span>
        </div>
        <div class="meta-cell">
          <span class="meta-cell__label">Role</span>
          <span class="meta-cell__val">${esc(project.role || "AI Production")}</span>
        </div>
        <div class="meta-cell">
          <span class="meta-cell__label">Category</span>
          <span class="meta-cell__val">${esc(project.badgeLabel || project.category)}</span>
        </div>
      </div>

      <div class="tool-pills" aria-label="사용 도구">${toolsHtml}</div>

      <div class="modal-section">
        <h3>기획 의도</h3>
        <p>${esc(project.summary)}</p>
      </div>

      <div class="modal-section">
        <h3>제작 과정</h3>
        <ul class="process-list">${processHtml}</ul>
        <div class="ba-grid">
          <div class="ba-slot">
            <span>BEFORE · RAW / AI GEN</span>
            <span>초기 생성 컷 · 러프 콘티 슬롯 (교체 예정)</span>
          </div>
          <div class="ba-slot">
            <span>AFTER · FINAL MASTER</span>
            <span>색보정 · VFX 합성 · 사운드 마감 컷 슬롯</span>
          </div>
        </div>
      </div>

      <details class="accordion">
        <summary>NO BGM 사운드 분리 · 씬 일관성 검수 체크리스트</summary>
        <div class="accordion__content">
          <ul class="check-list">${checklistHtml}</ul>
        </div>
      </details>
    `;

    bindViewerEvents();

    modal.hidden = false;
    document.body.classList.add("modal-open");
    modal.querySelector(".modal__panel").scrollTop = 0;
    modal.querySelector("#modalCloseBtn").focus();
  }

  function closeProjectModal() {
    const modal = document.getElementById("projectModal");
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");

    // 재생 중인 비디오 정지
    modal.querySelectorAll("video").forEach((v) => {
      try {
        v.pause();
      } catch {
        // 무시
      }
    });

    if (modalState.lastTrigger && typeof modalState.lastTrigger.focus === "function") {
      modalState.lastTrigger.focus();
    }
    modalState.project = null;
  }

  // 전역 공개 (필요 시 외부 호출)
  window.openJisuProject = openProjectModal;

  // ------------------------------------------------------------------------
  // 8. Quick Look 호버 팝업 (.ql) — 홈 방사형 아이콘 전용
  // ------------------------------------------------------------------------
  let qlEl = null;

  function ensureQuickLook() {
    if (qlEl) return qlEl;
    qlEl = document.createElement("div");
    qlEl.className = "ql";
    qlEl.setAttribute("aria-hidden", "true");
    qlEl.innerHTML = `
      <div class="ql__media"><img class="ql__img" alt=""></div>
      <div class="ql__head">
        <span class="ql__title"></span>
        <span class="ql__kind"></span>
      </div>
      <p class="ql__line"></p>
      <div class="ql__hint"><span>Click to open</span><span>↗</span></div>
    `;
    document.body.appendChild(qlEl);
    return qlEl;
  }

  function showQuickLook(project, anchorEl) {
    if (window.innerWidth < 768) return;
    const ql = ensureQuickLook();
    const media = ql.querySelector(".ql__media");
    const img = ql.querySelector(".ql__img");
    const isShort = project.aspect === "9:16";

    media.classList.toggle("is-short", isShort);
    img.src = project.thumbnail;
    img.alt = project.title;
    ql.querySelector(".ql__title").textContent = project.title;
    ql.querySelector(".ql__kind").textContent = `${project.badgeLabel} · ${project.aspect}`;
    ql.querySelector(".ql__line").textContent = project.subtitle || project.summary;

    const rect = anchorEl.getBoundingClientRect();
    const qlW = 248;
    const qlH = isShort ? 330 : 250;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isLeftSide = rect.left + rect.width / 2 < vw / 2;

    // 중앙 아바타 얼굴 가림 및 화면 가장자리 잘림 회피 배치
    let left = isLeftSide ? rect.left - qlW - 14 : rect.right + 14;
    if (left < 14) {
      left = rect.right + 14;
    } else if (left + qlW > vw - 14) {
      left = rect.left - qlW - 14;
    }
    // 그래도 화면 밖이면 아이콘 위/아래 중앙 정렬
    if (left < 14 || left + qlW > vw - 14) {
      left = Math.max(14, Math.min(vw - qlW - 14, rect.left + rect.width / 2 - qlW / 2));
    }

    let top = rect.top + rect.height / 2 - qlH / 2;
    top = Math.max(76, Math.min(vh - qlH - 20, top));

    ql.style.left = `${left}px`;
    ql.style.top = `${top}px`;
    ql.classList.add("is-open");
  }

  function hideQuickLook() {
    if (qlEl) qlEl.classList.remove("is-open");
  }

  // ------------------------------------------------------------------------
  // 9. INDEX.HTML — 중앙 아바타, 말풍선, .ch 타이핑, 방사형 featured 아이콘
  // ------------------------------------------------------------------------
  function initHomeStage() {
    const stageOrigin = document.querySelector(".stage__origin");
    const logosNav = document.querySelector(".logos");
    if (!stageOrigin || !logosNav) return;

    // 중앙 안전 구역 기준 좌우 3개씩 완벽 대칭 배치 (최대 8개 확장 지원)
    const RADIAL_SLOTS = [
      { x: -460, y: -190, fx: 5, fy: -8, fr: 2.0, dur: 7.4, delay: -0.4 },
      { x: 460, y: -190, fx: -5, fy: -8, fr: -2.0, dur: 7.4, delay: -2.1 },
      { x: -360, y: -10, fx: 4, fy: 7, fr: -1.6, dur: 6.9, delay: -1.2 },
      { x: 360, y: -10, fx: -4, fy: 7, fr: 1.6, dur: 6.9, delay: -2.9 },
      { x: -460, y: 170, fx: 5, fy: -6, fr: 1.8, dur: 8.0, delay: -1.8 },
      { x: 460, y: 170, fx: -5, fy: -6, fr: -1.8, dur: 8.0, delay: -3.5 },
      { x: -330, y: -255, fx: 4, fy: -6, fr: 1.4, dur: 7.6, delay: -0.9 },
      { x: 330, y: -255, fx: -4, fy: -6, fr: -1.4, dur: 7.6, delay: -2.6 },
    ];

    const isHomeTheme = document.body.classList.contains("page-home");
    const featured = PROJECTS.filter((p) => p.featured).slice(0, 8);
    logosNav.innerHTML = featured
      .map((p, idx) => {
        const s = RADIAL_SLOTS[idx % RADIAL_SLOTS.length];
        const shortLabel = p.title.split("—")[0].trim();
        const mono = p.monogram || shortLabel.slice(0, 2).toUpperCase();
        const orbAccent = p.accentColor || "#38BDF8";
        const iconInner = isHomeTheme
          ? `<img class="orb-preview" src="${esc(p.thumbnail)}" alt="" aria-hidden="true" loading="lazy"><span class="orb-monogram" aria-hidden="true">${esc(mono)}</span>`
          : `<img src="${esc(p.icon || p.thumbnail)}" alt="" loading="lazy">`;
        return `
        <button type="button" class="file" data-project-id="${esc(p.id)}"
          style="--x:${s.x}px; --y:${s.y}px; --fx:${s.fx}px; --fy:${s.fy}px; --fr:${s.fr}deg; --dur:${s.dur}s; --delay:${s.delay}s; --orb-accent:${esc(orbAccent)};"
          aria-label="${esc(p.title)} 상세 보기">
          <span class="file__float">
            <span class="file__badge">${esc(p.badgeLabel || p.category)}</span>
            <span class="file__icon">${iconInner}</span>
            <span class="file__label">${esc(shortLabel)}</span>
          </span>
        </button>`;
      })
      .join("");

    logosNav.querySelectorAll(".file").forEach((btn) => {
      const proj = PROJECTS.find((p) => p.id === btn.dataset.projectId);
      if (!proj) return;
      // 1번 클릭(모바일 탭)으로 상세 모달 즉시 오픈
      btn.addEventListener("click", () => openProjectModal(proj, btn));
      btn.addEventListener("mouseenter", () => showQuickLook(proj, btn));
      btn.addEventListener("mouseleave", hideQuickLook);
      btn.addEventListener("focus", () => showQuickLook(proj, btn));
      btn.addEventListener("blur", hideQuickLook);
    });

    // 뷰포트 폭에 따라 --s 스케일 자동 조정 (가장자리 잘림 및 아바타 침범 방지)
    function updateScale() {
      const vw = window.innerWidth;
      if (vw < 768) {
        stageOrigin.style.setProperty("--s", "1");
        return;
      }
      const scale = Math.min(1.06, Math.max(0.68, (vw - 80) / 1320));
      stageOrigin.style.setProperty("--s", scale.toFixed(3));
    }
    updateScale();
    window.addEventListener("resize", updateScale);
    window.addEventListener("scroll", hideQuickLook, { passive: true });

    // 쇼릴 버튼 연결
    const showreelBtn = document.getElementById("watchShowreelBtn");
    if (showreelBtn && CONFIG.showreel) {
      showreelBtn.addEventListener("click", () => openProjectModal(CONFIG.showreel, showreelBtn));
    }

    // [전신 아바타 표정 토글 & 마우스 패럴랙스]
    // 이미지 교체 위치: index.html의 #avatarToggle 내부 avatar-smile.png / avatar-pout.png
    // 말풍선 문구 교체 위치: index.html의 #avatarBubbleText data-default-text / data-pout-text
    const avatarWrap = document.getElementById("avatarToggle") || document.querySelector(".avatar-full");
    const bubbleWrap = document.getElementById("avatarBubbleWrap") || document.querySelector(".bubble-wrap");
    const bubbleText = document.getElementById("avatarBubbleText");

    if (avatarWrap) {
      let isPouting = false;
      let revertTimer = null;
      const defaultMsg = (bubbleText && bubbleText.dataset.defaultText) || "취향은 실행으로, 상상은 스트리밍으로!";
      const poutMsg = (bubbleText && bubbleText.dataset.poutText) || "지금 건드렸어요?! 😤";

      const setExpression = (pout) => {
        isPouting = pout;
        avatarWrap.classList.toggle("is-pouting", pout);
        avatarWrap.setAttribute("aria-pressed", String(pout));

        if (bubbleText) {
          bubbleText.textContent = pout ? poutMsg : defaultMsg;
        }
        if (bubbleWrap) {
          bubbleWrap.classList.toggle("is-pouting", pout);
          bubbleWrap.classList.add("is-visible");
        }

        // 바운스 애니메이션 재트리거
        avatarWrap.classList.remove("is-bouncing");
        void avatarWrap.offsetWidth;
        avatarWrap.classList.add("is-bouncing");

        clearTimeout(revertTimer);
        if (pout) {
          // 3초 뒤 원래 활짝 웃는 표정·말풍선으로 자동 복귀
          revertTimer = setTimeout(() => {
            setExpression(false);
          }, 3000);
        }
      };

      const toggleExpression = () => setExpression(!isPouting);
      avatarWrap.addEventListener("click", toggleExpression);
      avatarWrap.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleExpression();
        }
      });

      if (!REDUCED_MOTION) {
        const stage = document.querySelector(".stage");
        let targetX = 0;
        let targetY = 0;
        let curX = 0;
        let curY = 0;
        let ticking = false;

        const apply = () => {
          curX += (targetX - curX) * 0.09;
          curY += (targetY - curY) * 0.09;
          avatarWrap.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(2)}px, 0) rotate(${(curX * 0.1).toFixed(2)}deg)`;
          if (Math.abs(targetX - curX) > 0.04 || Math.abs(targetY - curY) > 0.04) {
            requestAnimationFrame(apply);
          } else {
            ticking = false;
          }
        };

        if (stage) {
          stage.addEventListener("pointermove", (e) => {
            if (window.innerWidth < 768) return;
            const rect = stage.getBoundingClientRect();
            const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
            const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
            targetX = nx * 9;
            targetY = Math.max(-4, Math.min(2, ny * 3.5));
            if (!ticking) {
              ticking = true;
              requestAnimationFrame(apply);
            }
          });
          stage.addEventListener("pointerleave", () => {
            targetX = 0;
            targetY = 0;
            if (!ticking) {
              ticking = true;
              requestAnimationFrame(apply);
            }
          });
        }
      }
    }

    // 말풍선 등장
    if (bubbleWrap) {
      if (REDUCED_MOTION) {
        bubbleWrap.classList.add("is-visible");
      } else {
        setTimeout(() => bubbleWrap.classList.add("is-visible"), 360);
      }
    }

    // 하단 소개 글자 단위 .ch 타이핑 등장
    const intro = document.querySelector(".hero__intro");
    if (intro) {
      const text = intro.textContent.trim();
      const chars = Array.from(text);
      intro.innerHTML = chars
        .map((c) => `<span class="ch">${esc(c)}</span>`)
        .join("");
      const nodes = intro.querySelectorAll(".ch");
      if (REDUCED_MOTION) {
        nodes.forEach((n) => n.classList.add("on"));
      } else {
        let i = 0;
        const step = () => {
          // 자연스럽고 답답하지 않은 속도(한 프레임에 2글자)
          for (let k = 0; k < 2 && i < nodes.length; k++, i++) {
            nodes[i].classList.add("on");
          }
          if (i < nodes.length) {
            setTimeout(step, 22);
          }
        };
        setTimeout(step, 220);
      }
    }
  }

  // ------------------------------------------------------------------------
  // 10. WORKS.HTML — 카테고리 필터 탭(개수 자동 계산) & 16:9 / 9:16 분리 렌더링
  // ------------------------------------------------------------------------
  function initWorksPage() {
    const filterBar = document.getElementById("filterBar");
    const container = document.getElementById("worksContainer");
    if (!filterBar || !container) return;

    let activeCat = "all";

    function countByCategory(catId) {
      if (catId === "all") return PROJECTS.length;
      return PROJECTS.filter((p) => p.category === catId).length;
    }

    function renderFilters() {
      filterBar.innerHTML = CATEGORIES.map((c) => {
        const count = countByCategory(c.id);
        return `
          <button type="button" class="filter-tab ${activeCat === c.id ? "is-active" : ""}" data-cat="${esc(c.id)}" aria-pressed="${activeCat === c.id}">
            <span>${esc(c.label)}</span>
            <span class="filter-count">${count}</span>
          </button>`;
      }).join("");

      filterBar.querySelectorAll(".filter-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCat = btn.dataset.cat;
          renderFilters();
          renderWorks();
        });
      });
    }

    function cardMarkup(p, isShort) {
      const metaRight =
        p.mediaType === "series" && Array.isArray(p.episodes)
          ? `SERIES · ${p.episodes.length} EPS`
          : `${p.aspect} · ${p.runtime}`;
      return `
        <button type="button" class="work-card ${isShort ? "work-card--short" : ""}" data-project-id="${esc(p.id)}">
          <div class="work-card__thumb">
            <img src="${esc(p.thumbnail)}" alt="${esc(p.title)} 썸네일" loading="lazy">
          </div>
          <div class="work-card__body">
            <div class="work-card__meta">
              <span class="work-card__tag">${esc(p.badgeLabel || p.category)}</span>
              <span>${esc(metaRight)}</span>
            </div>
            <h3 class="work-card__title">${esc(p.title)}</h3>
            <p class="work-card__line">${esc(p.subtitle || p.summary)}</p>
          </div>
        </button>`;
    }

    function renderWorks() {
      const filtered = activeCat === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === activeCat);
      if (!filtered.length) {
        container.innerHTML = `<div class="empty-state">선택한 카테고리에 등록된 프로젝트가 아직 없습니다.</div>`;
        return;
      }

      const wide = filtered.filter((p) => p.aspect !== "9:16");
      const short = filtered.filter((p) => p.aspect === "9:16");

      let html = "";
      if (wide.length) {
        html += `
          <section class="works-section" aria-labelledby="wide-heading">
            <div class="works-section__head">
              <h2 class="works-section__title" id="wide-heading">Widescreen Archive</h2>
              <span class="works-section__meta">16:9 · ${wide.length} PROJECTS</span>
            </div>
            <div class="works-grid--wide">
              ${wide.map((p) => cardMarkup(p, false)).join("")}
            </div>
          </section>`;
      }
      if (short.length) {
        html += `
          <section class="works-section" aria-labelledby="short-heading">
            <div class="works-section__head">
              <h2 class="works-section__title" id="short-heading">Short-form &amp; Series</h2>
              <span class="works-section__meta">9:16 · ${short.length} PROJECTS</span>
            </div>
            <div class="works-grid--short">
              ${short.map((p) => cardMarkup(p, true)).join("")}
            </div>
          </section>`;
      }

      container.innerHTML = html;
      container.querySelectorAll(".work-card").forEach((btn) => {
        const proj = PROJECTS.find((p) => p.id === btn.dataset.projectId);
        btn.addEventListener("click", () => openProjectModal(proj, btn));
      });
    }

    renderFilters();
    renderWorks();
  }

  // ------------------------------------------------------------------------
  // 11. CONTACT.HTML — 이메일 원클릭 복사 토스트 & 채널 카드
  // ------------------------------------------------------------------------
  function initContactPage() {
    const emailEl = document.getElementById("contactEmail");
    const copyBtn = document.getElementById("copyEmailBtn");
    const resumeBtn = document.getElementById("resumeDownloadBtn");
    const channelList = document.getElementById("channelList");

    if (emailEl && CONFIG.email) {
      emailEl.textContent = CONFIG.email;
    }

    if (resumeBtn && CONFIG.resumeUrl) {
      resumeBtn.href = CONFIG.resumeUrl;
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const addr = CONFIG.email || (emailEl ? emailEl.textContent.trim() : "");
        try {
          await navigator.clipboard.writeText(addr);
          showToast(`이메일이 복사되었습니다: ${addr}`);
        } catch {
          showToast("복사를 지원하지 않는 환경입니다. 주소를 직접 선택해 주세요.");
        }
      });
    }

    if (channelList && Array.isArray(CONFIG.socials)) {
      channelList.innerHTML = CONFIG.socials
        .map((s) => {
          const isExternal = /^https?:/.test(s.href);
          return `
            <a class="channel-card" href="${esc(s.href)}" ${isExternal ? 'target="_blank" rel="noopener"' : ""}>
              <div>
                <div class="channel-card__label">${esc(s.label)}</div>
                <div class="channel-card__handle">${esc(s.handle)}</div>
              </div>
              <span class="channel-card__arrow" aria-hidden="true">↗</span>
            </a>`;
        })
        .join("");
    }
  }

  // ------------------------------------------------------------------------
  // 12. 공통 이미지 폴백 처리 (data-fallback-template 속성 사용 이미지)
  // ------------------------------------------------------------------------
  function initAvatarFallbacks() {
    document.querySelectorAll("[data-fallback-template]").forEach((img) => {
      const swap = () => {
        const tplId = img.getAttribute("data-fallback-template");
        const tpl = document.getElementById(tplId);
        if (!tpl) return;
        const clone = tpl.content.cloneNode(true);
        img.replaceWith(clone);
      };
      img.addEventListener("error", swap, { once: true });
      // 이미 로드 실패 상태로 캐시된 경우 대비
      if (img.complete && img.naturalWidth === 0) {
        swap();
      }
    });
  }

  // ------------------------------------------------------------------------
  // 13. 커스텀 유리 구슬 커서 & 반짝이 트레일 (표지 · 데스크톱 fine pointer 전용)
  // ------------------------------------------------------------------------
  function initGlassCursor() {
    if (!document.body.classList.contains("page-home")) return;
    if (REDUCED_MOTION) return;
    const finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    const orb = document.getElementById("cursorOrb");
    const canvas = document.getElementById("cursorSparkleCanvas");
    if (!orb || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    document.body.classList.add("has-custom-cursor");

    let vw = 0;
    let vh = 0;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = window.innerWidth;
      vh = window.innerHeight;
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    // 오브젝트 풀 (최대 44개 고정으로 메모리·성능 최적화)
    const POOL_SIZE = 44;
    const pool = Array.from({ length: POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      size: 0,
      life: 0,
      maxLife: 1,
      rot: 0,
      vrot: 0,
      isStar: true,
      color: "#FFFFFF",
    }));
    let poolCursor = 0;
    const COLORS = ["#FFFFFF", "#E0F2FE", "#BAE6FD", "#7DD3FC"];

    function spawnSparkle(x, y, speed) {
      const p = pool[poolCursor];
      poolCursor = (poolCursor + 1) % POOL_SIZE;
      const angle = Math.random() * Math.PI * 2;
      const spread = 0.35 + Math.random() * Math.min(1.6, speed * 0.03 + 0.55);
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 14;
      p.y = y + (Math.random() - 0.5) * 14;
      p.vx = Math.cos(angle) * spread;
      p.vy = Math.sin(angle) * spread - 0.25;
      p.size = 3.5 + Math.random() * 5.5;
      p.life = 0;
      p.maxLife = 26 + Math.floor(Math.random() * 20);
      p.rot = Math.random() * Math.PI;
      p.vrot = (Math.random() - 0.5) * 0.09;
      p.isStar = Math.random() > 0.36;
      p.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    }

    function drawFourPointStar(x, y, r, rot, alpha, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      const inner = r * 0.26;
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : inner;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let lastSpawnX = -100;
    let lastSpawnY = -100;
    let visible = false;

    const INTERACTIVE_SEL = 'a, button, [role="button"], summary, .file, .avatar-full';

    document.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        visible = true;
        cx = tx;
        cy = ty;
        orb.classList.add("is-visible");
      }

      const hoverTarget = e.target && e.target.closest ? e.target.closest(INTERACTIVE_SEL) : null;
      orb.classList.toggle("is-hovering", Boolean(hoverTarget));

      const dist = Math.hypot(tx - lastSpawnX, ty - lastSpawnY);
      if (dist >= 16) {
        spawnSparkle(tx, ty, dist);
        lastSpawnX = tx;
        lastSpawnY = ty;
      }
    }, { passive: true });

    document.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      orb.classList.add("is-down");
      // 클릭 시 작은 반짝이 버스트
      for (let i = 0; i < 5; i++) spawnSparkle(e.clientX, e.clientY, 26);
    });

    document.addEventListener("pointerup", () => {
      orb.classList.remove("is-down");
    });

    document.documentElement.addEventListener("mouseleave", () => {
      visible = false;
      orb.classList.remove("is-visible");
    });

    // 60fps 제한 루프 (고주사율 모니터에서도 CPU/GPU 부담 최소화)
    const FRAME_INTERVAL = 1000 / 60;
    let lastFrameTime = 0;
    let cursorRafId = null;

    function tick(now) {
      cursorRafId = requestAnimationFrame(tick);
      if (document.hidden) return;
      if (now - lastFrameTime < FRAME_INTERVAL - 0.5) return;
      lastFrameTime = now;

      cx += (tx - cx) * 0.24;
      cy += (ty - cy) * 0.24;
      orb.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;

      ctx.clearRect(0, 0, vw, vh);
      for (let i = 0; i < POOL_SIZE; i++) {
        const p = pool[i];
        if (!p.active) continue;
        p.life++;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.rot += p.vrot;

        const prog = p.life / p.maxLife;
        const alpha = (1 - prog) * (1 - prog * 0.4) * 0.92;
        const scale = 1 - prog * 0.65;

        if (p.isStar) {
          drawFourPointStar(p.x, p.y, p.size * scale, p.rot, alpha, p.color);
        } else {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.42 * scale, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }
    cursorRafId = requestAnimationFrame(tick);
  }

  // ------------------------------------------------------------------------
  // 초기화 실행
  // ------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    initFluidCanvas();
    initPixelsCanvas();
    initClock();
    initRollText();
    initMobileMenu();
    initAvatarFallbacks();
    initHomeStage();
    initWorksPage();
    initContactPage();
    initGlassCursor();
  });
})();
