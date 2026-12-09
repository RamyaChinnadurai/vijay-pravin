// Sticky nav border on scroll
const nav = document.querySelector(".nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

// Mobile menu
const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector(".mobile-menu");
toggle.addEventListener("click", () => {
  const open = toggle.getAttribute("aria-expanded") === "true";
  toggle.setAttribute("aria-expanded", String(!open));
  menu.hidden = open;
});
menu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", "false");
    menu.hidden = true;
  })
);

// Count-up for stats
const countUp = (el) => {
  const target = Number(el.dataset.count);
  const prefix = el.dataset.prefix || "";
  const suffix = el.dataset.suffix || "";
  const start = performance.now();
  const duration = 1400;
  const tick = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = prefix + Math.round(target * eased) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

// Reveal on scroll, staggered within each parent
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
      el.style.transitionDelay = `${Math.min(siblings.indexOf(el), 6) * 70}ms`;
      el.classList.add("in");
      const num = el.querySelector("[data-count]");
      if (num && !reduce) countUp(num);
      io.unobserve(el);
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

document.getElementById("year").textContent = new Date().getFullYear();

// Split-flap departures board
const FLAP_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$.";
document.querySelectorAll(".flap").forEach((el) => {
  const text = el.dataset.text.padEnd(Number(el.dataset.pad) || 0, " ");
  el.setAttribute("aria-label", el.dataset.text);
  el.innerHTML = [...text].map((c) => `<span class="ch" aria-hidden="true" data-c="${c}">${reduce ? c : " "}</span>`).join("");
});

const runBoard = (board) => {
  board.querySelectorAll(".flap").forEach((flap, f) => {
    flap.querySelectorAll(".ch").forEach((ch, i) => {
      const final = ch.dataset.c;
      let steps = 4 + i + (f % 4) * 2 + Math.floor(Math.random() * 4);
      const tick = () => {
        if (steps-- <= 0) { ch.textContent = final; return; }
        ch.textContent = FLAP_CHARS[Math.floor(Math.random() * FLAP_CHARS.length)];
        ch.classList.remove("flip"); void ch.offsetWidth; ch.classList.add("flip");
        setTimeout(tick, 55);
      };
      if (final === " ") return;
      setTimeout(tick, f * 40);
    });
  });
};

const boardIo = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    if (!reduce) runBoard(e.target);
    boardIo.unobserve(e.target);
  });
}, { threshold: 0.3 });
document.querySelectorAll(".board").forEach((b) => boardIo.observe(b));

// Passport stamps thump in one by one
const stampIo = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const stamps = [...e.target.querySelectorAll(".stamp")];
    stamps.forEach((s, i) => setTimeout(() => s.classList.add("in"), reduce ? 0 : 250 + i * 180));
    stampIo.unobserve(e.target);
  });
}, { threshold: 0.25 });
document.querySelectorAll(".passport").forEach((p) => stampIo.observe(p));

// ---------- Hero ----------
const hero = document.querySelector(".hero");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// Live Munich clock
const clock = document.querySelector("[data-munich-time]");
if (clock) {
  const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
  const tickClock = () => (clock.textContent = fmt.format(new Date()));
  tickClock();
  setInterval(tickClock, 15000);
}

// "Data scientist." decodes from noise
const scramble = document.querySelector("[data-scramble]");
if (scramble && !reduce) {
  const final = scramble.dataset.scramble;
  const glyphs = "01<>/{}[]#$%&*+=?ABCDEFXYZ";
  const start = performance.now() + 450;
  const duration = 1300;
  const frame = (now) => {
    const p = Math.max(0, Math.min((now - start) / duration, 1));
    const solved = Math.floor(p * final.length);
    let html = final.slice(0, solved);
    for (let i = solved; i < final.length; i++) {
      const ch = final[i];
      html += ch === " " ? " " : `<span class="sc">${glyphs[(Math.random() * glyphs.length) | 0]}</span>`;
    }
    scramble.innerHTML = html;
    if (p < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

if (hero && finePointer && !reduce) {
  // Spotlight follows the cursor
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty("--mx", `${e.clientX - r.left}px`);
    hero.style.setProperty("--my", `${e.clientY - r.top + 76}px`);
  });

  // Magnetic buttons
  hero.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty("--tx", `${(e.clientX - r.left - r.width / 2) * 0.25}px`);
      btn.style.setProperty("--ty", `${(e.clientY - r.top - r.height / 2) * 0.35}px`);
    });
    btn.addEventListener("pointerleave", () => {
      btn.style.setProperty("--tx", "0px");
      btn.style.setProperty("--ty", "0px");
    });
  });

  // 3D tilt on the boarding pass and the flagship ticket
  document.querySelectorAll(".tilt").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.classList.add("tilting");
      card.style.setProperty("--ry", `${(x - 0.5) * 12}deg`);
      card.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
      card.style.setProperty("--gx", `${x * 100}%`);
      card.style.setProperty("--gy", `${y * 100}%`);
    });
    card.addEventListener("pointerleave", () => {
      card.classList.remove("tilting");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
}

// ---------- HeyUla: live Ula ----------
const ulaSection = document.querySelector("[data-ula-section]");
if (ulaSection) {
  const stage = ulaSection.querySelector("[data-ula-stage]");
  const turn = ulaSection.querySelector("[data-ula-turn]");
  const video = ulaSection.querySelector("[data-ula-video]");
  const bubbles = [...ulaSection.querySelectorAll("[data-bubble]")];
  const TURN = 48;
  const frames = [];
  let live = false;
  let current = null;

  // Turn frames, every fourth first so a rough turn is ready early
  const loadTurn = () => {
    const order = [];
    for (const step of [4, 2, 1]) for (let i = 0; i < TURN; i += step) if (!order.includes(i)) order.push(i);
    order.forEach((i) => {
      const img = new Image();
      img.src = `/img/ula/turn/turn-${String(i).padStart(2, "0")}.webp`;
      frames[i] = img;
    });
  };
  const nearestFrame = (i) => {
    for (let d = 0; d < TURN; d++) {
      const f = frames[(i + d) % TURN] || frames[(i - d + TURN) % TURN];
      if (f && f.complete && f.naturalWidth) return f.src;
    }
    return null;
  };

  // Safari plays the HEVC .mov with transparency; other browsers take the WebM
  const play = (clip, loop = false) => {
    if (reduce) return;
    if (current === clip && !video.paused) return;
    current = clip;
    video.loop = loop;
    video.innerHTML =
      `<source src="/img/ula/${clip}-l.mov" type='video/quicktime; codecs="hvc1"'>` +
      `<source src="/img/ula/${clip}-l.webm" type='video/webm; codecs="vp9"'>`;
    video.load();
    video.play().catch(() => {});
  };
  video.addEventListener("ended", () => { current = null; play("idle", true); });

  // Scroll: Ula turns a full circle as the section rises into view, then goes live
  const onScrollUla = () => {
    const r = ulaSection.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
    if (progress < 1) {
      if (live) { live = false; stage.classList.remove("live"); video.pause(); current = null; stopStory(); }
      const src = nearestFrame(Math.round(progress * (TURN - 1)));
      if (src && turn.src !== src) turn.src = src;
    } else if (!live && r.bottom > 0) {
      live = true;
      turn.src = "/img/ula/turn/rest.webp";
      stage.classList.add("live");
      startStory();
    }
  };

  // Bubble story, synced to Ula's clips
  let storyTimers = [];
  const stopStory = () => { storyTimers.forEach(clearTimeout); storyTimers = []; bubbles.forEach((b) => b.classList.remove("on")); };
  const startStory = () => {
    stopStory();
    const beats = [[0, 0], [2600, 1], [5200, 2], [8000, 3]];
    beats.forEach(([t, i]) => storyTimers.push(setTimeout(() => {
      bubbles.forEach((b, j) => b.classList.toggle("on", j === i || j === i - 1));
      const clip = bubbles[i].dataset.bubble;
      play(clip);
      if (clip === "cheer" || clip === "tada") burst();
    }, t)));
    storyTimers.push(setTimeout(() => bubbles.forEach((b) => b.classList.remove("on")), 12500));
    storyTimers.push(setTimeout(startStory, 15000));
  };

  // Hover reactions
  ulaSection.querySelectorAll("[data-ula-clip]").forEach((el) => {
    el.addEventListener("pointerenter", () => {
      if (!live) return;
      el.classList.add("lit");
      play(el.dataset.ulaClip);
      if (el.dataset.ulaClip === "cheer") burst();
    });
    el.addEventListener("pointerleave", () => el.classList.remove("lit"));
  });

  // Sparkles and confetti
  const canvas = ulaSection.querySelector(".ula-sparks");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = 1;
  const sparks = [];
  const confetti = [];
  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const stageCenter = () => {
    const s = stage.getBoundingClientRect(), c = canvas.getBoundingClientRect();
    return { x: s.left - c.left + s.width / 2, y: s.top - c.top + s.height * 0.45 };
  };
  for (let i = 0; i < 46; i++) sparks.push({ x: Math.random(), y: Math.random(), r: Math.random() * 2.2 + .6, s: Math.random() * .25 + .08, p: Math.random() * Math.PI * 2 });
  const COLORS = ["#39d0ff", "#ff8fb1", "#ffd36e", "#2b8ef0", "#ffffff", "#25d366"];
  function burst() {
    if (reduce) return;
    const { x, y } = stageCenter();
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2, v = Math.random() * 7 + 3;
      confetti.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, life: 1, c: COLORS[i % COLORS.length], w: Math.random() * 6 + 4, rot: Math.random() * 6, vr: Math.random() * .3 - .15 });
    }
  }
  const star = (x, y, r) => {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 ? r * .35 : r * 1.6;
      const a = (i * Math.PI) / 4;
      ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
    }
    ctx.closePath(); ctx.fill();
  };
  let visible = false;
  const tick = (t) => {
    if (visible) {
      ctx.clearRect(0, 0, W, H);
      sparks.forEach((p) => {
        p.y -= p.s / H * 1.5; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        const tw = (Math.sin(t / 600 + p.p) + 1) / 2;
        ctx.fillStyle = `rgba(255,255,255,${.25 + tw * .7})`;
        star(p.x * W, p.y * H, p.r * (.6 + tw * .6));
      });
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.vy += .22; c.vx *= .985; c.x += c.vx; c.y += c.vy; c.rot += c.vr; c.life -= .011;
        if (c.life <= 0) { confetti.splice(i, 1); continue; }
        ctx.save(); ctx.globalAlpha = Math.min(1, c.life * 1.6); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
        ctx.fillStyle = c.c; ctx.fillRect(-c.w / 2, -c.w / 4, c.w, c.w / 2); ctx.restore();
      }
    }
    requestAnimationFrame(tick);
  };
  if (!reduce) requestAnimationFrame(tick);
  new IntersectionObserver((es) => es.forEach((e) => {
    visible = e.isIntersecting;
    if (visible && !frames.length) loadTurn();
  }), { rootMargin: "300px 0px" }).observe(ulaSection);
  resize();
  window.addEventListener("resize", resize);

  // Parallax clouds follow the pointer
  if (finePointer && !reduce) {
    const clouds = [...ulaSection.querySelectorAll(".pcloud")];
    ulaSection.addEventListener("pointermove", (e) => {
      const r = ulaSection.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      clouds.forEach((c) => { const d = +c.dataset.depth; c.style.setProperty("--px", nx * d); c.style.setProperty("--py", ny * d); });
    });
  }

  if (reduce) { stage.classList.remove("live"); }
  else {
    window.addEventListener("scroll", onScrollUla, { passive: true });
    onScrollUla();
  }
}
