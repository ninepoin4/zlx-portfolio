import Lenis from 'lenis';
import {
  WORKS,
  FILMS,
  WORKBENCH_ZONES,
  SIM_CASES,
  SYSTEMS,
  LAB,
  STATS,
  CV,
} from './data.js';
import { createStage } from './scene.js';

const BASE = import.meta.env.BASE_URL;
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FINE = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

const pad2 = (n) => String(n).padStart(2, '0');
const fmtDur = (s) => `${pad2(Math.floor(s / 60))}:${pad2(Math.round(s % 60))}`;
const lerp = (a, b, t) => a + (b - a) * t;

/* ------------------------------------------------------------
   smooth scroll (Lenis)
   ------------------------------------------------------------ */
let lenis = null;
if (!REDUCED) {
  lenis = new Lenis({
    lerp: 0.095,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
    smoothWheel: true,
  });
  const raf = (time) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}

const scrollTo = (target, offset = 0) => {
  if (lenis) lenis.scrollTo(target, { offset, duration: 1.35 });
  else {
    const el = typeof target === 'string' ? $(target) : target;
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: 'smooth' });
  }
};

/* ------------------------------------------------------------
/* two-link IK pedal for the opening pelican (same rig as the signature bike) */
const bootPedal = (ride) => {
  if (!ride) return () => {};
  const BB = [210, 182];
  const CR = 21;
  const L1 = 46;
  const L2 = 54;
  const parts = {
    leg: [$('.pelican__leg-n', ride), $('.pelican__leg-f', ride)],
    crank: [$('.pelican__crank-n', ride), $('.pelican__crank-f', ride)],
    pedal: [$('.pelican__pedal-n', ride), $('.pelican__pedal-f', ride)],
    foot: [$('.pelican__foot-n', ride), $('.pelican__foot-f', ride)],
  };
  const hips = [[204, 108], [205.5, 106]];
  const ik = (hip, fx, fy) => {
    const dx = fx - hip[0];
    const dy = fy - hip[1];
    const d = Math.hypot(dx, dy) || 1;
    const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    const ux = dx / d;
    const uy = dy / d;
    return [hip[0] + a * ux + h * uy, hip[1] + a * uy - h * ux];
  };
  const pose = (ph, off, i) => {
    const leg = parts.leg[i];
    if (!leg) return;
    const hip = hips[i];
    const th = ph + off;
    const fx = BB[0] + Math.cos(th) * CR;
    const fy = BB[1] + Math.sin(th) * CR;
    const k = ik(hip, fx, fy);
    const p = `${fx.toFixed(1)} ${fy.toFixed(1)}`;
    leg.setAttribute('d', `M${hip[0]} ${hip[1]}L${k[0].toFixed(1)} ${k[1].toFixed(1)}L${p}`);
    parts.crank[i]?.setAttribute('d', `M${BB[0]} ${BB[1]}L${p}`);
    parts.pedal[i]?.setAttribute('d', `M${(fx - 6).toFixed(1)} ${(fy + 1.5).toFixed(1)}h12`);
    parts.foot[i]?.setAttribute('d', `M${p}l10 2M${p}l9 5M${p}l5 6`);
  };

  let raf = 0;
  let last = 0;
  let ph = 0;
  const loop = (now) => {
    const dt = last ? Math.min(64, now - last) : 16;
    last = now;
    ph += (dt / 1000) * Math.PI * 2 * 1.05; // one crank turn per ~0.95s
    pose(ph, 0, 0);
    pose(ph, Math.PI, 1);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  return () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };
};

/* ------------------------------------------------------------
   entry curtain: the pelican crosses the screen, then the curtain wipes up
   ------------------------------------------------------------ */
const curtainEl = $('#curtain');
const curtainBar = $('#curtainBar');
const curtainPct = $('#curtainPct');
const RIDE_MS = REDUCED ? 0 : 2400;

let booted = false;
const finishBoot = () => {
  if (booted) return;
  booted = true;
  if (curtainBar) curtainBar.style.transform = 'scaleX(1)';
  if (curtainPct) curtainPct.textContent = '100';
  document.dispatchEvent(new CustomEvent('boot:finish'));
  requestAnimationFrame(() => {
    document.body.classList.add('is-loaded');
    setTimeout(() => {
      if (curtainEl) curtainEl.style.display = 'none';
    }, 760);
  });
};

if (REDUCED) {
  finishBoot();
} else if (curtainEl) {
  const rideStart = window.__rideStart || performance.now();
  const rideEl = $('#curtainRide');
  curtainEl.classList.add('is-riding');
  const rideAnim = rideEl && rideEl.getAnimations ? rideEl.getAnimations()[0] : null;
  const stopPedal = REDUCED ? () => {} : bootPedal(rideEl);
  document.addEventListener('boot:finish', () => stopPedal(), { once: true });

  let fontsDone = false;
  let rideLanded = false;
  const fontsReady = document.fonts
    ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))])
    : Promise.resolve();
  const maybeFinish = () => {
    if (fontsDone && rideLanded) finishBoot();
  };
  fontsReady.then(() => {
    fontsDone = true;
    maybeFinish();
  });

  // counter + completion follow the real CSS animation clock, so a slow
  // first frame can never make the curtain lift mid-ride
  const tick = () => {
    const t = rideAnim && rideAnim.currentTime != null
      ? Number(rideAnim.currentTime)
      : performance.now() - rideStart;
    const p = Math.min(1, Math.max(0, t / RIDE_MS));
    if (curtainPct) curtainPct.textContent = String(Math.round(p * 100)).padStart(2, '0');
    if (p >= 1) {
      rideLanded = true;
      maybeFinish();
    } else {
      requestAnimationFrame(tick);
    }
  };
  requestAnimationFrame(tick);
  rideAnim?.addEventListener('finish', () => {
    rideLanded = true;
    maybeFinish();
  });
  setTimeout(() => {
    rideLanded = true;
    maybeFinish();
  }, RIDE_MS * 3);
} else {
  finishBoot();
}

/* ------------------------------------------------------------
   text splitting for scroll-reveal headlines
   ------------------------------------------------------------ */
function splitChars(el) {
  if (!el || el.dataset.split === '1') return;
  el.dataset.split = '1';
  const walk = (node, state) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        Array.from(child.textContent).forEach((ch) => {
          if (ch === ' ' || ch === '\n') {
            frag.appendChild(document.createTextNode(' '));
            return;
          }
          const wrap = document.createElement('span');
          wrap.className = 'split-word';
          const inner = document.createElement('i');
          inner.textContent = ch;
          inner.style.setProperty('--d', `${state.delay.toFixed(3)}s`);
          state.delay += 0.014;
          wrap.appendChild(inner);
          frag.appendChild(wrap);
        });
        node.replaceChild(frag, child);
      } else if (child.nodeType === 1 && child.tagName !== 'BR') {
        walk(child, state);
      }
    });
  };
  walk(el, { delay: 0 });
}

/* ------------------------------------------------------------
   WebGL persistent stage + HUD toggles (Loupe + Surface Mode)
   ------------------------------------------------------------ */
let stage = null;
try {
  stage = createStage($('#gl'), { reduced: REDUCED });
} catch (err) {
  console.warn('[stage] webgl stage unavailable', err);
}

// if the 3D stage never came up, fall back to the pre-rendered ribbon loop
if (!stage) {
  const hero = $('.hero');
  const fallback = $('#stageFallback');
  hero?.classList.add('is-fallback');
  if (fallback && !REDUCED) fallback.play().catch(() => {});
}

let loupeOn = false;
const loupeBtn = $('#loupeToggle');
const loupeState = $('#loupeState');
const toggleLoupe = (force) => {
  loupeOn = typeof force === 'boolean' ? force : !loupeOn;
  if (loupeBtn) loupeBtn.setAttribute('aria-pressed', String(loupeOn));
  if (loupeState) loupeState.textContent = loupeOn ? '[ON]' : '[+]';
  document.body.classList.toggle('is-loupe', loupeOn);
  if (stage) stage.setLoupe(loupeOn);
};
loupeBtn?.addEventListener('click', () => toggleLoupe());
window.addEventListener('keydown', (e) => {
  if ((e.key === 'm' || e.key === 'M') && !e.target.closest('input, textarea')) {
    toggleLoupe();
  }
});

let manualPaper = null; // null = scroll-driven, true = paper, false = ink
const themeBtn = $('#themeToggle');
themeBtn?.addEventListener('click', () => {
  if (manualPaper === null) manualPaper = true;
  else if (manualPaper === true) manualPaper = false;
  else manualPaper = null;
  updateScrollChoreography();
});

/* ------------------------------------------------------------
   render: 01 Selected Reels + 3D Slate VideoTexture binding
   ------------------------------------------------------------ */
const workList = $('#workList');
const slateVideo = document.createElement('video');
slateVideo.muted = true;
slateVideo.loop = true;
slateVideo.playsInline = true;
slateVideo.crossOrigin = 'anonymous';
slateVideo.preload = 'auto';

// Touch/mobile fallback floating preview
const peek = document.createElement('div');
peek.className = 'peek';
peek.innerHTML = '<video muted loop playsinline preload="none"></video>';
document.body.appendChild(peek);
const peekVideo = peek.querySelector('video');

let activeWorkIndex = 0;
const setActiveFilm = (index, playVideo = true) => {
  const w = WORKS[index];
  if (!w) return;
  activeWorkIndex = index;
  $$('.work__row').forEach((r, idx) => r.classList.toggle('is-active', idx === index));
  const poster = `${BASE}media/poster/${w.slug}.jpg`;
  const loopSrc = `${BASE}media/loop/${w.slug}.mp4`;
  if (stage) {
    stage?.setAccent(w.accent || '#e2452a');
    if (playVideo && slateVideo.dataset.slug !== w.slug) {
      slateVideo.dataset.slug = w.slug;
      slateVideo.src = loopSrc;
      slateVideo.play().catch(() => {});
    }
    stage?.setSlateMedia(poster, playVideo ? slateVideo : null);
  }
};

WORKS.forEach((w, i) => {
  const li = document.createElement('li');
  li.className = 'work';
  li.innerHTML = `
    <a class="work__row${i === 0 ? ' is-active' : ''}" href="${BASE}media/player/${w.slug}.mp4" data-i="${i}" data-cursor="播放">
      <span class="work__no">${pad2(i + 1)}</span>
      <span class="work__main">
        <span class="work__title">${w.title}<em>${w.spec}</em></span>
        <span class="work__sub">${w.desc}</span>
      </span>
      <span class="work__cat">${w.cat}</span>
      <span class="work__len">${fmtDur(w.dur)}</span>
      <span class="work__arrow">↗</span>
    </a>`;
  workList.appendChild(li);
});

// Preload all 4 featured posters into GPU texture cache and bind first poster
if (stage) {
  stage?.preloadPosters(WORKS.map((w) => `${BASE}media/poster/${w.slug}.jpg`));
}
setActiveFilm(0, false);

if (FINE) {
  $$('.work__row').forEach((row) => {
    const idx = Number(row.dataset.i);
    row.addEventListener('pointerenter', () => {
      setActiveFilm(idx, true);
      if (window.innerWidth < 960) {
        const w = WORKS[idx];
        peekVideo.src = `${BASE}media/loop/${w.slug}.mp4`;
        peekVideo.play().catch(() => {});
        peek.classList.add('is-on');
      }
    });
    row.addEventListener('pointerleave', () => {
      peek.classList.remove('is-on');
      peekVideo.pause();
    });
  });

  window.addEventListener('pointermove', (e) => {
    if (!peek.classList.contains('is-on')) return;
    const x = Math.min(window.innerWidth - 130, Math.max(130, e.clientX + 200));
    const y = Math.min(window.innerHeight - 200, Math.max(200, e.clientY));
    peek.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
  }, { passive: true });
}

/* ------------------------------------------------------------
   render: 01 Archive Strip + Category Filters
   ------------------------------------------------------------ */
const reelTrack = $('#reelTrack');
const reelCard = ([slug, info], i, clone) => `
    <a class="reel__item" href="${BASE}media/player/${slug}.mp4" data-slug="${slug}" data-group="${info.group}" data-cursor="播放"${clone ? ' aria-hidden="true" tabindex="-1"' : ''}>
      <div class="reel__poster">
        <img src="${BASE}media/poster/${slug}.jpg" alt="${info.title}" loading="lazy" decoding="async" />
        <video class="reel__video" muted loop playsinline preload="none" data-src="${BASE}media/loop/${slug}.mp4"></video>
        <span class="reel__tag">${info.groupLabel}</span>
      </div>
      <div class="reel__meta">
        <span>${pad2(i + 1)} · <b>${info.title}</b></span>
        <span>${info.spec.split('·').pop()?.trim() || ''}</span>
      </div>
    </a>`;

let reelMarquee = null;
if (reelTrack) {
  const items = Object.entries(FILMS);
  // two identical halves so the loop is seamless
  reelTrack.innerHTML = items.map((it, i) => reelCard(it, i, false)).join('')
    + items.map((it, i) => reelCard(it, i, true)).join('');

  const videos = $$('.reel__video', reelTrack);
  if (!REDUCED && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const v = entry.target;
        const card = v.closest('.reel__item');
        if (entry.isIntersecting) {
          if (!v.src) v.src = v.dataset.src;
          const run = v.play();
          if (run && run.then) run.then(() => card?.classList.add('is-playing')).catch(() => {});
        } else {
          v.pause();
          card?.classList.remove('is-playing');
        }
      });
    }, { rootMargin: '0px 140px', threshold: 0.01 });
    videos.forEach((v) => io.observe(v));
  } else {
    videos.forEach((v) => v.remove());
  }

  if (!REDUCED) {
    let x = 0;
    let half = 0;
    let last = 0;
    let paused = false;
    const measure = () => { half = reelTrack.scrollWidth / 2; };
    measure();
    requestAnimationFrame(measure);
    window.addEventListener('resize', measure, { passive: true });
    reelTrack.addEventListener('pointerenter', () => { paused = true; });
    reelTrack.addEventListener('pointerleave', () => { paused = false; });
    const SPEED = 46; // px / second
    const step = (now) => {
      const dt = last ? Math.min(64, now - last) : 16;
      last = now;
      if (!paused && half > 0) {
        x += (dt / 1000) * SPEED;
        if (x >= half) x -= half;
        reelTrack.style.transform = `translate3d(${-x.toFixed(2)}px,0,0)`;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    reelMarquee = {
      reset() {
        x = 0;
        reelTrack.style.transform = 'translate3d(0,0,0)';
        requestAnimationFrame(measure);
      },
    };
  }
}

const reelFilters = $('#reelFilters');
reelFilters?.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-filter]');
  if (!btn) return;
  const f = btn.dataset.filter;
  $$('button', reelFilters).forEach((b) => b.classList.toggle('is-active', b === btn));
  $$('.reel__item').forEach((item) => {
    const show = f === 'all' || item.dataset.group === f;
    item.classList.toggle('is-hidden', !show);
  });
  reelMarquee?.reset();
});

/* ------------------------------------------------------------
   render: 02 Interactive Simulator + Workbench 4-Zone Inspector
   ------------------------------------------------------------ */
const simTabs = $('#simTabs');
const simVideo = $('#simVideo');
const simOverlay = $('#simOverlay');
const simLayerToggle = $('#simLayerToggle');
let currentSim = 0;
let simLayerOn = true;

const renderSim = (idx) => {
  currentSim = idx;
  const c = SIM_CASES[idx];
  if (!c) return;
  $$('button', simTabs).forEach((b, i) => b.classList.toggle('is-active', i === idx));
  $('#simInput').textContent = c.inputNote;
  $('#simCopy').textContent = c.copyDraft;
  $('#simBadge').textContent = c.styleTag;
  $('#simLayerNote').textContent = simLayerOn ? c.postNote : c.rawNote;
  $('#simJson').textContent = c.jsonSnippet;
  if (simOverlay) simOverlay.classList.toggle('is-off', !simLayerOn);

  const src = `${BASE}media/loop/${c.slug}.mp4`;
  if (simVideo && simVideo.dataset.slug !== c.slug) {
    simVideo.dataset.slug = c.slug;
    simVideo.poster = `${BASE}media/poster/${c.slug}.jpg`;
    simVideo.src = src;
    simVideo.play().catch(() => {});
  }
};

if (simTabs) {
  simTabs.innerHTML = SIM_CASES.map((c, i) => `
    <button type="button" class="${i === 0 ? 'is-active' : ''}" data-idx="${i}">${c.label}</button>
  `).join('');
  simTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-idx]');
    if (btn) renderSim(Number(btn.dataset.idx));
  });
  simLayerToggle?.addEventListener('click', () => {
    simLayerOn = !simLayerOn;
    simLayerToggle.setAttribute('aria-pressed', String(simLayerOn));
    simLayerToggle.textContent = simLayerOn ? '后期包装层: ON' : '后期包装层: OFF';
    renderSim(currentSim);
  });
  renderSim(0);
}

// Workbench 4-zone inspector
const selectZone = (id) => {
  const z = WORKBENCH_ZONES[id];
  if (!z) return;
  $$('.flow__zone').forEach((btn) => btn.classList.toggle('is-on', btn.dataset.zone === id));
  $('#insCode').textContent = z.code;
  $('#insTitle').textContent = z.title;
  $('#insSummary').textContent = z.summary;
  $('#insDetail').textContent = z.detail;
  $('#insSample').textContent = z.sample;
};

$$('.flow__zone').forEach((btn) => {
  btn.addEventListener('click', () => selectZone(btn.dataset.zone));
  btn.addEventListener('pointerenter', () => selectZone(btn.dataset.zone));
});
selectZone('01');

// Ambient loop for the opening sample & handmade film player
const peeks = $$('.flow__peek-v');
if (peeks.length && !REDUCED) {
  const peekIO = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (e.isIntersecting) e.target.play().catch(() => {});
      else e.target.pause();
    });
  }, { threshold: 0.25 });
  peeks.forEach((v) => peekIO.observe(v));
}

const filmVideo = $('.flow__video');
const filmPlay = $('.flow__play');
if (filmVideo && filmPlay) {
  filmPlay.addEventListener('click', () => {
    filmVideo.controls = true;
    filmVideo.play().catch(() => {});
    filmPlay.classList.add('is-off');
  });
  filmVideo.addEventListener('ended', () => {
    filmVideo.controls = false;
    filmPlay.classList.remove('is-off');
  });
}

/* ------------------------------------------------------------
   render: 03 Systems, Lab, Stats & 04 CV
   ------------------------------------------------------------ */
const FIGURES = {
  frames: `
    <svg viewBox="0 0 340 88" role="img" aria-label="图生视频与非破坏后期示意">
      <text x="0" y="10" class="fig-text">INPUT → COPY GATE → FFMPEG COMPOSITE</text>
      <rect x="0" y="22" width="54" height="54" class="fig-fill" />
      <rect x="0" y="22" width="54" height="54" class="fig-stroke" />
      <path class="fig-stroke" d="M64 49h24M82 44l7 5-7 5" />
      <g class="fig-slide">
        <rect x="102" y="28" width="46" height="44" class="fig-dash" />
        <rect x="156" y="24" width="46" height="52" class="fig-dash" />
        <rect x="210" y="28" width="46" height="44" class="fig-dash" />
        <rect x="264" y="24" width="46" height="52" class="fig-fill" />
        <rect x="264" y="24" width="46" height="52" class="fig-stroke" />
      </g>
      <circle cx="316" cy="18" r="3" class="fig-red" />
    </svg>`,
  timeline: `
    <svg viewBox="0 0 340 88" role="img" aria-label="时间线批量合成示意">
      <text x="0" y="10" class="fig-text">TIMELINE / 30 FPS BATCH</text>
      <line x1="0" y1="24" x2="340" y2="24" class="fig-dash" />
      <g class="fig-slide">
        <rect x="0" y="32" width="76" height="22" class="fig-fill" />
        <rect x="84" y="32" width="52" height="22" class="fig-fill" />
        <rect x="144" y="32" width="102" height="22" class="fig-fill" />
        <rect x="254" y="32" width="60" height="22" class="fig-stroke" />
        <rect x="144" y="32" width="2" height="22" class="fig-red" />
        <rect x="236" y="32" width="2" height="22" class="fig-red" />
      </g>
      <path class="fig-stroke" d="M0 74v-6h12v6h10v-6h16v6h12v-6h18v6h14v-6h12v6h18v-6h16v6h20v-6h14v6h18v-6h12v6h22v-6h16v6h18" />
    </svg>`,
  paper: `
    <svg viewBox="0 0 340 88" role="img" aria-label="三方案先审成稿示意">
      <text x="0" y="10" class="fig-text">3 PLANS / BOUND CITATIONS</text>
      <rect x="0" y="22" width="36" height="16" class="fig-stroke" />
      <rect x="0" y="44" width="36" height="16" class="fig-stroke" />
      <rect x="0" y="66" width="36" height="16" class="fig-fill" />
      <path class="fig-stroke" d="M44 30h16v12h14M44 52h30M44 74h16V62h14" />
      <rect x="82" y="20" width="84" height="58" class="fig-stroke" />
      <path class="fig-dash" d="M94 35h58M94 44h58M94 53h40M94 62h48" />
      <rect x="184" y="26" width="56" height="28" class="fig-stroke" />
      <path class="fig-dash" d="M184 39h56M214 26v28" />
      <path class="fig-stroke" d="M262 74V38M262 74h62M270 66l9-11 9 6 9-17 10 7" />
      <circle cx="307" cy="44" r="2.5" class="fig-red" />
    </svg>`,
  nodes: `
    <svg viewBox="0 0 340 88" role="img" aria-label="ComfyUI 节点封装示意">
      <text x="0" y="10" class="fig-text">COMFYUI GRAPH → WEBUI FORM</text>
      <path class="fig-dash" d="M38 48H92M132 48h34M206 48h34M280 48h26" />
      <rect x="6" y="34" width="32" height="28" class="fig-fill" />
      <rect x="6" y="34" width="32" height="28" class="fig-stroke" />
      <rect x="92" y="34" width="40" height="28" class="fig-fill" />
      <rect x="92" y="34" width="40" height="28" class="fig-stroke" />
      <rect x="166" y="34" width="40" height="28" class="fig-fill" />
      <rect x="166" y="34" width="40" height="28" class="fig-stroke" />
      <rect x="240" y="26" width="40" height="44" class="fig-stroke" />
      <rect x="306" y="34" width="28" height="28" class="fig-fill" />
      <circle cx="22" cy="34" r="2.5" class="fig-red" />
      <circle cx="112" cy="34" r="2.5" class="fig-red" />
      <circle cx="186" cy="34" r="2.5" class="fig-red" />
    </svg>`,
};

const sysGrid = $('#sysGrid');
SYSTEMS.forEach((s) => {
  const el = document.createElement('article');
  el.className = 'sys-card' + (s.main ? ' sys-card--main' : '');
  el.innerHTML = `
    <div class="sys-card__top">
      <span class="sys-card__no">${s.no}</span>
      <span class="sys-card__en">${s.en}</span>
    </div>
    <h3 class="sys-card__name">${s.name}</h3>
    <p class="sys-card__desc">${s.desc}</p>
    <button type="button" class="sys-card__note-btn" aria-expanded="false">[ 架构要点 + ]</button>
    <div class="sys-card__note">${s.archNote}</div>
    <div class="sys-card__fig">${FIGURES[s.fig] || ''}</div>
    <div class="sys-card__tags">${s.tags.map((t) => `<span>${t}</span>`).join('')}</div>`;
  const btn = el.querySelector('.sys-card__note-btn');
  const note = el.querySelector('.sys-card__note');
  btn.addEventListener('click', () => {
    const open = note.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? '[ 收起架构要点 - ]' : '[ 架构要点 + ]';
  });
  sysGrid.appendChild(el);
});

const labList = $('#labList');
LAB.forEach(([name, note]) => {
  const li = document.createElement('li');
  li.innerHTML = `<b>${name}</b><span>${note}</span>`;
  labList.appendChild(li);
});

const statsEl = $('#stats');
STATS.forEach((s) => {
  const d = document.createElement('div');
  d.className = 'stat';
  d.innerHTML = `
    <p class="stat__v"><span data-count="${s.value}">0</span><span class="stat__u">${s.suffix}</span></p>
    <p class="stat__l">${s.label}</p>`;
  statsEl.appendChild(d);
});

const cvList = $('#cvList');
CV.forEach(([date, org, role, note]) => {
  const li = document.createElement('li');
  li.innerHTML = `
    <span class="cv__date">${date}</span>
    <div><p class="cv__org">${org}</p><p class="cv__role">${role}</p></div>
    <p class="cv__note">${note}</p>`;
  cvList.appendChild(li);
});

/* ------------------------------------------------------------
   clock (Hangzhou / Asia/Shanghai CST)
   ------------------------------------------------------------ */
const clockEl = $('#clock');
const tickClock = () => {
  const now = new Date();
  const t = now.toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Shanghai',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  if (clockEl) clockEl.textContent = `${t} CST`;
};
tickClock();
setInterval(tickClock, 20000);

/* ------------------------------------------------------------
   custom cursor & magnetic buttons
   ------------------------------------------------------------ */
const cursor = $('#cursor');
const cursorLabel = $('#cursorLabel');
if (cursor && FINE) {
  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let cx = mx;
  let cy = my;
  let visible = false;

  window.addEventListener('pointermove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    if (!visible) {
      visible = true;
      cursor.classList.add('is-on');
    }
  }, { passive: true });

  document.addEventListener('pointerover', (e) => {
    const el = e.target.closest('a, button, [data-cursor]');
    if (el) {
      cursor.classList.add('is-hover');
      cursorLabel.textContent = el.dataset.cursor || (el.tagName === 'BUTTON' ? 'CLICK' : 'VIEW');
    }
  });
  document.addEventListener('pointerout', (e) => {
    if (e.target.closest('a, button, [data-cursor]')) {
      cursor.classList.remove('is-hover');
      cursorLabel.textContent = '';
    }
  });

  const loop = () => {
    cx = lerp(cx, mx, 0.2);
    cy = lerp(cy, my, 0.2);
    cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

$$('[data-magnetic]').forEach((el) => {
  const s = Number(el.dataset.magnetic) || 0.1;
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left - r.width / 2;
    const y = e.clientY - r.top - r.height / 2;
    el.style.transform = `translate3d(${x * s}px, ${y * s * 1.3}px, 0)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
});

/* ------------------------------------------------------------
   scroll reveal + count-up
   ------------------------------------------------------------ */
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-in');
    io.unobserve(entry.target);
  });
}, { rootMargin: '0px 0px -2% 0px', threshold: 0.01 });

$$('.statement__text, .about__big').forEach((el) => {
  splitChars(el);
  io.observe(el);
});
$$('.sec-head, .work__row, .sys-card, .stat, .cv li, .about__portrait, .flow__step').forEach((el) => {
  el.setAttribute('data-reveal', '');
  io.observe(el);
});

const countIO = new IntersectionObserver((ents) => {
  ents.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = Number(el.dataset.count);
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / 1400);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = Math.round(target * eased).toLocaleString('en-US');
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    countIO.unobserve(el);
  });
}, { threshold: 0.7 });
$$('[data-count]').forEach((el) => countIO.observe(el));

/* ------------------------------------------------------------
   continuous CSS Houdini @property choreography + 3D stage sync
   ------------------------------------------------------------ */
const nav = $('#nav');
const progressBar = $('#progressBar');
const workSec = $('#work');
const systemsSec = $('#systems');
const footerSec = $('#contact');
let lastScrollY = 0;

function updateScrollChoreography() {
  const y = window.scrollY;
  const vh = Math.max(1, window.innerHeight);
  const docH = Math.max(1, document.documentElement.scrollHeight - vh);
  const totalP = Math.min(1, Math.max(0, y / docH));
  if (progressBar) progressBar.style.transform = `scaleX(${totalP})`;

  // Nav visibility
  if (nav) {
    nav.classList.toggle('is-scrolled', y > 48);
    if (y > 680 && y > lastScrollY + 10) nav.classList.add('is-hidden');
    else if (y < lastScrollY - 1 || y < 280) nav.classList.remove('is-hidden');
  }
  lastScrollY = y;

  // Smooth paper-mix calculation for Section 03 Systems
  let paperMix = 0;
  if (manualPaper !== null) {
    paperMix = manualPaper ? 1 : 0;
  } else if (systemsSec) {
    const r = systemsSec.getBoundingClientRect();
    const enter = Math.min(1, Math.max(0, (vh * 0.78 - r.top) / (vh * 0.48)));
    const exit = Math.min(1, Math.max(0, (r.bottom - vh * 0.25) / (vh * 0.45)));
    paperMix = Math.min(enter, exit);
  }
  document.documentElement.style.setProperty('--paper-mix', paperMix.toFixed(3));

  // Section 01 3D Film Slate presence (strictly scoped to #workList rows)
  let filmProgress = 0;
  if (workList) {
    const wr = workList.getBoundingClientRect();
    const inStart = Math.min(1, Math.max(0, (vh * 0.88 - wr.top) / (vh * 0.32)));
    const outEnd = Math.min(1, Math.max(0, (wr.bottom - vh * 0.32) / (vh * 0.28)));
    filmProgress = Math.min(inStart, outEnd);
  }

  let footerProgress = 0;
  if (footerSec) {
    const fr = footerSec.getBoundingClientRect();
    footerProgress = Math.min(1, Math.max(0, (vh - fr.top) / (vh * 0.7)));
  }

  if (stage) {
    stage.setScrollState({
      heroProgress: Math.min(1, Math.max(0, y / (vh * 0.85))),
      filmProgress,
      paperMix,
      footerProgress,
    });
  }
}

/* slow drift for the nebula backdrops */
const skyShots = $$('.sky__img').map((img) => ({ img, host: img.closest('.sky') })).filter((s) => s.host);
const updateSkies = () => {
  if (!skyShots.length) return;
  const vh = window.innerHeight;
  skyShots.forEach(({ img, host }) => {
    if (!img.offsetParent) return;
    const r = host.getBoundingClientRect();
    if (r.bottom < -240 || r.top > vh + 240) return;
    const p = (r.top + r.height / 2 - vh / 2) / (vh || 1);
    img.style.transform = `translate3d(0, ${(-p * 6).toFixed(2)}%, 0) scale(1.04)`;
  });
};
window.addEventListener('scroll', updateSkies, { passive: true });
window.addEventListener('resize', updateSkies, { passive: true });
requestAnimationFrame(updateSkies);

window.addEventListener('scroll', updateScrollChoreography, { passive: true });
window.addEventListener('resize', updateScrollChoreography, { passive: true });
document.addEventListener('pointermove', (e) => {
  if (e.clientY < 88 && nav) nav.classList.remove('is-hidden');
}, { passive: true });
updateScrollChoreography();

/* ------------------------------------------------------------
   anchors
   ------------------------------------------------------------ */
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (!id || id === '#') return;
    const target = $(id);
    if (!target) return;
    e.preventDefault();
    scrollTo(target, -10);
  });
});
$('#toTop')?.addEventListener('click', () => scrollTo(0, 0));

/* ------------------------------------------------------------
   cinema player modal
   ------------------------------------------------------------ */
const player = $('#player');
const playerVideo = $('#playerVideo');
const playerBar = $('#playerBar');
const playerToggle = $('#playerToggle');
let current = 0;

const fillPlayer = (item, idxLabel, durLabel) => {
  $('#playerIdx').textContent = idxLabel;
  $('#playerTitle').textContent = item.title;
  $('#playerEn').textContent = item.spec || '';
  $('#playerDesc').textContent = item.desc || '';
  $('#playerCat').textContent = item.cat || '';
  $('#playerDur').textContent = durLabel;
  $('#playerYear').textContent = String(item.year || 2026);
  playerVideo.src = `${BASE}media/player/${item.slug}.mp4`;
  playerVideo.load();
  player.classList.add('is-open');
  player.setAttribute('aria-hidden', 'false');
  document.body.classList.add('is-locked');
  if (lenis) lenis.stop();
  playerVideo.play().catch(() => {});
  if (playerToggle) playerToggle.textContent = '⏸';
};

const openPlayer = (i) => {
  const w = WORKS[i];
  if (!w) return;
  current = i;
  fillPlayer(w, `${pad2(i + 1)} / ${pad2(WORKS.length)}`, fmtDur(w.dur));
};

const openArchive = (slug) => {
  const f = FILMS[slug];
  if (!f) return;
  fillPlayer({
    title: f.title,
    spec: f.spec,
    cat: f.groupLabel,
    year: 2026,
    slug,
    desc: f.note,
  }, 'ARCHIVE', f.spec.split('·').pop()?.trim() || '—');
};

const closePlayer = () => {
  player.classList.remove('is-open');
  player.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('is-locked');
  if (lenis) lenis.start();
  playerVideo.pause();
  setTimeout(() => { playerVideo.removeAttribute('src'); playerVideo.load(); }, 400);
};

$$('.work__row').forEach((row) => {
  row.addEventListener('click', (e) => {
    e.preventDefault();
    openPlayer(Number(row.dataset.i));
  });
});

$$('.reel__item').forEach((item) => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    const slug = item.dataset.slug;
    const i = WORKS.findIndex((w) => w.slug === slug);
    if (i >= 0) openPlayer(i);
    else openArchive(slug);
  });
});

playerVideo?.addEventListener('timeupdate', () => {
  if (!playerVideo.duration || !playerBar) return;
  playerBar.style.width = `${(playerVideo.currentTime / playerVideo.duration) * 100}%`;
});
playerVideo?.addEventListener('play', () => { if (playerToggle) playerToggle.textContent = '⏸'; });
playerVideo?.addEventListener('pause', () => { if (playerToggle) playerToggle.textContent = '▶'; });
playerToggle?.addEventListener('click', () => {
  if (playerVideo.paused) playerVideo.play().catch(() => {});
  else playerVideo.pause();
});
$('#playerPrev')?.addEventListener('click', () => openPlayer((current - 1 + WORKS.length) % WORKS.length));
$('#playerNext')?.addEventListener('click', () => openPlayer((current + 1) % WORKS.length));
$('#playerClose')?.addEventListener('click', closePlayer);
player?.addEventListener('click', (e) => {
  if (e.target === player || e.target.classList.contains('player__bg')) closePlayer();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && player.classList.contains('is-open')) closePlayer();
  if (!player.classList.contains('is-open')) return;
  if (e.key === 'ArrowRight') openPlayer((current + 1) % WORKS.length);
  if (e.key === 'ArrowLeft') openPlayer((current - 1 + WORKS.length) % WORKS.length);
});

