{
const C = window.GIFT;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rm = matchMedia("(prefers-reduced-motion: reduce)");
const reduce = () => rm.matches;
const KEY = "little-gift-v1";
const COLORS = ["#EBAFC2", "#D88AA3", "#F8DDE5", "#FFFFFF", "#F4C7A1"];
const HEART = "M12 21s-7.6-4.6-10.1-9.4C.3 8.3 2 4.4 5.6 4c2.4-.3 4 1.1 6.4 3.6C14.4 5.1 16 3.7 18.4 4c3.6.4 5.3 4.3 3.7 7.6C19.6 16.4 12 21 12 21z";
const CHAPTERS = ["The Letter", "Secret Gate", "Love Quiz", "Our Little Timeline", "Our Memories", "A Gift for You", "One Last Letter"];

const base = { phase: 1, max: 1, opened: false, unlocked: false, quiz: null, gift: false, coupons: [], ow: [], typed: false, secrets: [], finished: false, reply: "" };
let S = load();
let cur = -1;
let preview = false;

function load() {
  try { return Object.assign({}, base, JSON.parse(localStorage.getItem(KEY)) || {}); }
  catch (e) { return Object.assign({}, base); }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
}
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
const hs = cls => `<svg class="${cls || ""}" viewBox="0 0 24 24" aria-hidden="true"><use href="#hrt"/></svg>`;
const rand = (a, b) => a + Math.random() * (b - a);

const SCENES = [
  ["#FDE3EA", "#FFF4EC", "#F3B9CA", "#E79AB2", "#FFE3B8"],
  ["#FCE9DC", "#FFF8F0", "#F6C9A9", "#EBAFC2", "#FFFFFF"],
  ["#E9DDF3", "#FCEFF4", "#D9B8D6", "#C89BC0", "#FFF1C9"],
  ["#FFE1D6", "#FFF6EE", "#F2B3A4", "#E38F8C", "#FFF8DD"],
  ["#F6DDE7", "#FFFAF5", "#E9B6C9", "#D88AA3", "#FFE9C2"]
];
function ph(i, w = 600, h = 600) {
  const [a, b, c, d, sun] = SCENES[i % SCENES.length];
  const hx = w * (0.18 + (i * 0.17) % 0.5), hy = h * (0.18 + (i * 0.11) % 0.2), k = w / 150;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'><defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs><rect width='100%' height='100%' fill='url(#g)'/><circle cx='${w * 0.74}' cy='${h * 0.3}' r='${w * 0.1}' fill='${sun}'/><path d='M0 ${h * 0.72}Q${w * 0.3} ${h * 0.54} ${w * 0.6} ${h * 0.7}T${w} ${h * 0.64}V${h}H0Z' fill='${c}'/><path d='M0 ${h * 0.86}Q${w * 0.42} ${h * 0.7} ${w} ${h * 0.88}V${h}H0Z' fill='${d}'/><path transform='translate(${hx} ${hy}) scale(${k})' d='${HEART}' fill='#fff' opacity='.9'/><path transform='translate(${hx + 28 * k} ${hy + 22 * k}) scale(${k * 0.45})' d='${HEART}' fill='#fff' opacity='.7'/></svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}
const pic = (src, i, w, h) => src || ph(i, w, h);
const isVid = s => /\.(mp4|webm|m4v|mov)$/i.test(s || "");
function media(src, i, w, h, alt) {
  if (isVid(src)) return `<video src="${esc(src)}" muted loop playsinline autoplay preload="metadata" ${alt ? `aria-label="${esc(alt)}"` : 'aria-hidden="true"'}></video>`;
  return `<img src="${esc(pic(src, i, w, h))}" alt="${esc(alt || "")}" loading="lazy">`;
}
function vids(root) {
  $$("video", root).forEach(v => {
    const fit = () => v.classList.toggle("portrait", v.videoHeight > v.videoWidth);
    if (v.readyState >= 1) fit(); else v.addEventListener("loadedmetadata", fit);
  });
}

function toast(t) {
  const el = $("#toast");
  el.textContent = t;
  el.classList.add("on");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove("on"), 2800);
}

function burst(x, y, n = 16, spread = 160, rects = false) {
  if (reduce()) return;
  const fx = $("#fx");
  for (let i = 0; i < n; i++) {
    const p = document.createElement("span");
    const r = rects && i % 2;
    p.className = "p" + (r ? " r" : "");
    const ang = rand(0, Math.PI * 2), dist = rand(spread * 0.4, spread);
    p.style.cssText = `left:${x}px;top:${y}px;--sz:${rand(10, 22)}px;--x:${Math.cos(ang) * dist}px;--y:${Math.sin(ang) * dist - spread * 0.4}px;--r:${rand(-200, 200)}deg;--c:${COLORS[i % COLORS.length]};--d:${rand(0.9, 1.6)}s`;
    if (!r) p.innerHTML = hs();
    p.addEventListener("animationend", () => p.remove());
    fx.appendChild(p);
  }
}
function burstAt(el, n, spread, rects) {
  const b = el.getBoundingClientRect();
  burst(b.left + b.width / 2, b.top + b.height / 2, n, spread, rects);
}

function floaters() {
  const box = $("#float");
  box.innerHTML = Array.from({ length: 12 }, (_, i) => {
    const s = rand(14, 34);
    return `<svg viewBox="0 0 24 24" style="left:${rand(2, 95)}%;top:${rand(6, 92)}%;width:${s}px;height:${s}px;--t:${rand(3, 6)}s;animation-delay:-${rand(0, 5)}s"><use href="#hrt"/></svg>`;
  }).join("");
}

function trail() {
  if (!matchMedia("(pointer: fine)").matches) return;
  let last = 0;
  addEventListener("pointermove", e => {
    if (reduce() || e.timeStamp - last < 70 || $("#dim").classList.contains("on")) return;
    last = e.timeStamp;
    const t = document.createElement("span");
    t.className = "tr";
    t.style.left = e.clientX + "px";
    t.style.top = e.clientY + "px";
    t.innerHTML = hs();
    t.addEventListener("animationend", () => t.remove());
    $("#fx").appendChild(t);
  });
}

function chrome() {
  const top = $("#top");
  top.hidden = cur === 0;
  $("#hearts").innerHTML = CHAPTERS.map((_, i) => hs(i + 1 < cur || S.finished ? "full" : i + 1 === cur ? "now" : "")).join("");
  $("#hearts").setAttribute("aria-label", `บทที่ ${Math.max(cur, 1)} จาก 7`);
  $("#back").classList.toggle("gone", cur <= 1);
  $("#menu").hidden = !(S.finished || C.draft);
}

const enter = {};
function go(n, instant) {
  if (n === cur) return;
  const prev = $(".scene.on");
  const show = () => {
    $$(".scene").forEach(s => s.classList.toggle("on", +s.dataset.p === n));
    cur = n;
    scrollTo({ top: 0, behavior: "instant" });
    if (n > 0) {
      S.phase = n;
      S.max = Math.max(S.max, n);
      save();
    }
    setDim(false);
    chrome();
    if (enter[n]) enter[n]();
    const h = $(`#h${n}`);
    if (h && !instant) h.focus({ preventScroll: true });
  };
  if (prev && !instant && !reduce()) {
    prev.classList.add("out");
    setTimeout(() => { prev.classList.remove("out"); show(); }, 330);
  } else show();
}

function setDim(on) {
  $("#dim").classList.toggle("on", on);
  $("#top").classList.toggle("away", on);
}

function countdown(target) {
  $("#cdText").textContent = C.countdownText;
  $("#cdDate").textContent = "เปิดได้ " + new Date(target).toLocaleString("th-TH", { dateStyle: "long", timeStyle: "short" });
  const tick = () => {
    const ms = target - Date.now();
    if (ms <= 0) {
      clearInterval(countdown.t);
      preview = false;
      go(1);
      return;
    }
    const v = { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 };
    $$("#cd b").forEach(b => { b.textContent = v[b.dataset.u]; });
  };
  clearInterval(countdown.t);
  tick();
  countdown.t = setInterval(tick, 1000);
}

function together() {
  const start = new Date(C.startDate).getTime();
  const tick = () => {
    const ms = Math.max(0, Date.now() - start);
    const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1e3) % 60;
    $("#together").textContent = `${d.toLocaleString("th-TH")} วัน ${h} ชั่วโมง ${m} นาที ${s} วินาที`;
  };
  tick();
  setInterval(tick, 1000);
}

function initLetter() {
  $(".e-to").textContent = "ถึง " + C.to;
  $(".e-msg").textContent = C.welcome;
  const open = animate => {
    const env = $("#env");
    if (env.classList.contains("open")) return;
    env.classList.add("open");
    env.setAttribute("aria-label", "ซองจดหมายเปิดแล้ว: " + C.welcome);
    $("#openBtn").hidden = true;
    S.opened = true;
    save();
    setTimeout(() => {
      $("#letterAfter").hidden = false;
      if (animate) burstAt(env, 22, 200);
    }, animate && !reduce() ? 1300 : 0);
  };
  $("#env").addEventListener("click", () => open(true));
  $("#openBtn").addEventListener("click", () => open(true));
  if (S.opened) open(false);
}

function initGate() {
  let tries = 0;
  const done = () => {
    $("#lock").classList.add("open");
    $("#gate").hidden = true;
    $("#gateDone").hidden = false;
  };
  if (S.unlocked) done();
  $("#peek").addEventListener("click", e => {
    const on = $("#pw").type === "password";
    $("#pw").type = on ? "text" : "password";
    e.currentTarget.setAttribute("aria-pressed", on);
    e.currentTarget.setAttribute("aria-label", on ? "ซ่อนรหัส" : "แสดงรหัส");
  });
  $("#gate").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("#pw").value.trim();
    const lock = $("#lock");
    if (v === String(C.password)) {
      S.unlocked = true;
      save();
      $("#pwMsg").textContent = "ปลดล็อกแล้ว ♡";
      lock.classList.add("open");
      burstAt(lock, 24, 220);
      setTimeout(() => { done(); go(3); }, reduce() ? 200 : 1300);
      return;
    }
    tries++;
    $("#pwMsg").textContent = C.wrongPassword[(tries - 1) % C.wrongPassword.length];
    lock.classList.remove("shake");
    void lock.offsetWidth;
    lock.classList.add("shake");
    if (tries >= 3) {
      $("#pwHint").hidden = false;
      $("#pwHint").textContent = "คำใบ้: " + C.passwordHint;
    }
    $("#pw").select();
  });
}

const Q = { i: 0, score: 0, first: true, runs: 0 };
function quizStart() {
  Object.assign(Q, { i: 0, score: 0, first: true, runs: 0 });
  quizShow();
}
function quizShow() {
  const q = C.quiz[Q.i], n = C.quiz.length;
  Q.first = true;
  Q.runs = 0;
  $("#quiz").innerHTML = `
    <div class="qtop"><span>ข้อ ${Q.i + 1}/${n}</span><span>ได้ ${Q.score} ♡</span></div>
    <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${Q.i + 1}" aria-label="ความคืบหน้า"><i style="width:${((Q.i + 1) / n) * 100}%"></i></div>
    <p class="qq" id="qq" tabindex="-1">${esc(q.q)}</p>
    <div class="opts${q.run !== undefined ? " has-run" : ""}" role="group" aria-labelledby="qq">${q.options.map((o, k) => `<button class="opt${q.run === k ? " run" : ""}" type="button" data-k="${k}">${esc(o)}</button>`).join("")}</div>
    <div class="qfoot"><p class="msg" id="qmsg" aria-live="polite"></p><button class="btn" id="qnext" type="button" hidden>${Q.i + 1 < n ? "ข้อต่อไป" : "ดูผล"}</button></div>`;
  $$(".opt", $("#quiz")).forEach(b => {
    const k = +b.dataset.k;
    if (q.run === k) {
      const flee = e => { if (e) e.preventDefault(); runAway(b, q); };
      b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") flee(); });
      b.addEventListener("pointerdown", flee);
      b.addEventListener("click", flee);
      return;
    }
    b.addEventListener("click", () => answer(b, k, q));
  });
  $("#qnext").addEventListener("click", () => {
    Q.i++;
    if (Q.i < C.quiz.length) { quizShow(); $("#qq").focus(); }
    else quizEnd();
  });
}
function runAway(b, q) {
  const box = b.parentElement.getBoundingClientRect(), r = b.getBoundingClientRect();
  const cur0 = new DOMMatrix(getComputedStyle(b).transform);
  const ox = r.left - cur0.m41, oy = r.top - cur0.m42;
  const minX = box.left - ox, maxX = box.right - (ox + r.width);
  const minY = box.top - oy, maxY = box.bottom - (oy + r.height);
  let x, y, tries = 0;
  do {
    x = rand(minX, maxX);
    y = rand(minY, maxY);
    tries++;
  } while (Math.hypot(x - cur0.m41, y - cur0.m42) < 90 && tries < 12);
  b.style.transform = `translate(${x}px,${y}px) rotate(${rand(-10, 10)}deg)`;
  Q.runs++;
  $("#qmsg").textContent = Q.runs > 3 ? "ยอมแพ้เถอะ ♡ มีคำตอบเดียวนั่นแหละ" : q.wrong;
}
function answer(b, k, q) {
  if (k === q.answer) {
    $$(".opt", $("#quiz")).forEach(o => { o.disabled = true; });
    b.classList.add("right");
    if (Q.first) Q.score++;
    $("#qmsg").textContent = q.right;
    $(".qtop span:last-child").textContent = `ได้ ${Q.score} ♡`;
    burstAt(b, 14, 130);
    $("#qnext").hidden = false;
    $("#qnext").focus();
  } else {
    Q.first = false;
    b.classList.add("wrong");
    b.disabled = true;
    $("#qmsg").textContent = q.wrong;
  }
}
function quizEnd() {
  const n = C.quiz.length;
  S.quiz = { score: Q.score, total: n };
  save();
  quizResult();
  burstAt($(".score"), 30, 240);
}
function quizResult() {
  const { score, total } = S.quiz;
  const msg = [...C.quizEnd].sort((a, b) => b.min - a.min).find(m => score >= m.min);
  $("#quiz").innerHTML = `<div class="result">
    <p class="small">คะแนนของเธอ</p>
    <p class="score" id="qq" tabindex="-1">${score}/${total}</p>
    <p class="lead">${esc(msg ? msg.text : "")}</p>
    <div class="row"><button class="btn ghost" id="qagain" type="button">เล่นอีกครั้ง</button><button class="btn" type="button" data-go="4">ไปต่อ</button></div>
  </div>`;
  $("#qagain").addEventListener("click", () => { quizStart(); $("#qq").focus(); });
  $("#qq").focus();
}
enter[3] = () => { if (S.quiz) quizResult(); else quizStart(); };

const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add(e.target.dataset.cls || "in"); io.unobserve(e.target); }
}), { threshold: 0.25 });

function initTimeline() {
  $("#tl").innerHTML = C.timeline.map((t, i) => `
    <li>
      ${hs("dot")}
      <span class="date">${esc(t.date)}</span>
      <div class="tlc">
      <button class="flip" type="button" aria-pressed="false" aria-label="${esc(t.title)} แตะเพื่อพลิกการ์ด">
        <span class="in2">
          <span class="f">${media(t.photo, i + 1, 400, 300)}<span class="tx"><span class="ft">${esc(t.title)}</span><span class="fp">${esc(t.text)}</span><span class="tap">แตะเพื่อพลิก ↺</span></span></span>
          <span class="b" aria-live="polite"><span class="bp">${esc(t.back)}</span></span>
        </span>
      </button>
      ${isVid(t.photo) ? `<button class="snd ico" type="button" aria-pressed="false" aria-label="เปิดเสียงคลิป"><svg><use href="#i-sound"/></svg></button>` : ""}
      </div>
    </li>`).join("");
  vids($("#tl"));
  $$("#tl .snd").forEach(b => b.addEventListener("click", () => {
    const v = $("video", b.parentElement);
    v.muted = !v.muted;
    b.setAttribute("aria-pressed", !v.muted);
    b.setAttribute("aria-label", v.muted ? "เปิดเสียงคลิป" : "ปิดเสียงคลิป");
    if (!v.muted && Music.on) Music.toggle();
    v.play().catch(() => {});
  }));
  $$("#tl .flip").forEach(f => f.addEventListener("click", () => {
    f.setAttribute("aria-pressed", f.getAttribute("aria-pressed") !== "true");
  }));
}
enter[4] = () => $$("#tl li").forEach(li => io.observe(li));

let lbI = 0;
function initMemories() {
  const rot = [-3, 2.5, -1.5, 3, -2.5, 1.5, -2, 2, -1];
  $("#wall").innerHTML = C.memories.map((m, i) => `
    <figure class="pola" style="--rot:${rot[i % rot.length]}deg" data-cls="dev">
      <button class="shot" type="button" data-i="${i}" aria-label="ดูรูปใหญ่: ${esc(m.caption)}">${media(m.src, i + 7, 600, 600, m.caption)}${isVid(m.src) ? `<span class="vbadge" aria-hidden="true"><svg><use href="#i-play"/></svg></span>` : ""}</button>
      ${m.scratch ? `<canvas width="400" height="400" aria-hidden="true"></canvas><button class="reveal" type="button">ขูดไม่ไหว เปิดเลย</button>` : ""}
      <figcaption>${esc(m.caption)}</figcaption>
    </figure>`).join("");
  vids($("#wall"));
  $$("#wall .shot").forEach(b => b.addEventListener("click", () => openLb(+b.dataset.i)));
  $$("#wall .pola").forEach(p => { const c = $("canvas", p); if (c) scratch(p, c); });
}
enter[5] = () => $$("#wall .pola").forEach(p => io.observe(p));

function scratch(pola, cv) {
  const ctx = cv.getContext("2d");
  const W = cv.width, H = cv.height;
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#F3C3D2");
  g.addColorStop(0.5, "#F9E1E8");
  g.addColorStop(1, "#E7A5BA");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,255,255,.55)";
  for (let y = 20; y < H; y += 46) for (let x = (y / 46) % 2 ? 40 : 10; x < W; x += 60) {
    ctx.save(); ctx.translate(x, y); ctx.scale(0.9, 0.9); ctx.fill(new Path2D(HEART)); ctx.restore();
  }
  ctx.fillStyle = "#4E3338";
  ctx.font = "600 34px Mali, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ขูดตรงนี้ ♡", W / 2, H / 2 + 12);
  const btn = $(".reveal", pola);
  const finish = () => {
    cv.classList.add("done");
    btn.remove();
    $(".shot", pola).removeAttribute("tabindex");
    burstAt(pola, 16, 160);
    setTimeout(() => cv.remove(), 800);
  };
  $(".shot", pola).setAttribute("tabindex", "-1");
  let down = false, moves = 0;
  const pt = e => {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height];
  };
  const draw = e => {
    const [x, y] = pt(e);
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.fill();
    if (++moves % 8 === 0) {
      const d = ctx.getImageData(0, 0, W, H).data;
      let clear = 0, all = 0;
      for (let i = 3; i < d.length; i += 64) { all++; if (d[i] === 0) clear++; }
      if (clear / all > 0.5) { down = false; finish(); }
    }
  };
  cv.addEventListener("pointerdown", e => { down = true; cv.setPointerCapture(e.pointerId); draw(e); });
  cv.addEventListener("pointermove", e => { if (down) draw(e); });
  cv.addEventListener("pointerup", () => { down = false; });
  cv.addEventListener("pointercancel", () => { down = false; });
  btn.addEventListener("click", finish);
}

function openLb(i) {
  lbI = (i + C.memories.length) % C.memories.length;
  const m = C.memories[lbI];
  const v = $("#lbVid"), img = $("#lbImg");
  if (isVid(m.src)) {
    img.hidden = true;
    v.hidden = false;
    v.src = m.src;
    v.muted = false;
    if (Music.on) Music.toggle();
    v.play().catch(() => {});
  } else {
    v.pause();
    v.hidden = true;
    img.hidden = false;
    img.src = pic(m.src, lbI + 7);
    img.alt = m.caption;
  }
  $("#lbCap").textContent = m.caption;
  if (!$("#lb").open) $("#lb").showModal();
}

function initGift() {
  const box = $("#gift");
  $("#gTitle").textContent = C.gift.title;
  $("#gText").textContent = C.gift.text;
  const open = animate => {
    if (box.classList.contains("open")) return;
    box.classList.add("open");
    box.setAttribute("aria-label", "กล่องของขวัญเปิดแล้ว");
    $("#giftTip").hidden = true;
    S.gift = true;
    save();
    if (animate) burstAt(box, 46, 300, true);
    setTimeout(() => {
      $("#giftInside").hidden = false;
      if (animate) $("#gTitle").setAttribute("tabindex", "-1"), $("#gTitle").focus({ preventScroll: true });
    }, animate && !reduce() ? 700 : 0);
  };
  box.addEventListener("click", () => open(true));
  if (S.gift) open(false);

  $("#coupons").innerHTML = C.coupons.map((c, i) => `
    <div class="cp${S.coupons.includes(i) ? " used" : ""}">
      <h3>${esc(c.title)}</h3><p>${esc(c.note)}</p>
      <button class="btn small" type="button" data-c="${i}" ${S.coupons.includes(i) ? "disabled" : ""}>${S.coupons.includes(i) ? "ใช้แล้ว" : "ใช้คูปอง"}</button>
      <span class="stamp" aria-hidden="true">USED ♡</span>
    </div>`).join("");
  $$("#coupons .btn").forEach(b => {
    let armed = false;
    b.addEventListener("click", () => {
      if (!armed) {
        armed = true;
        b.textContent = "แน่ใจนะ? กดอีกที";
        setTimeout(() => { if (armed && !b.disabled) { armed = false; b.textContent = "ใช้คูปอง"; } }, 4000);
        return;
      }
      const i = +b.dataset.c;
      S.coupons.push(i);
      save();
      b.closest(".cp").classList.add("used");
      b.disabled = true;
      b.textContent = "ใช้แล้ว";
      burstAt(b, 14, 140);
      toast(`ใช้คูปอง "${C.coupons[i].title}" แล้ว แคปหน้าจอส่งให้เค้าได้เลย ♡`);
    });
  });

  $("#ow").innerHTML = C.openWhen.map((o, i) => `<button class="owb${S.ow.includes(i) ? " read" : ""}" type="button" data-o="${i}"><span>เปิดเมื่อ${esc(o.label)}<small>${S.ow.includes(i) ? "เปิดอ่านแล้ว" : "Open when..."}</small></span></button>`).join("");
  $$("#ow .owb").forEach(b => b.addEventListener("click", () => {
    const i = +b.dataset.o, o = C.openWhen[i];
    $("#owTitle").textContent = "เปิดเมื่อ" + o.label;
    $("#owText").textContent = o.text;
    $("#owd").showModal();
    if (!S.ow.includes(i)) {
      S.ow.push(i);
      save();
      b.classList.add("read");
      $("small", b).textContent = "เปิดอ่านแล้ว";
    }
  }));
}

function graphemes(s) {
  if (window.Intl && Intl.Segmenter) return [...new Intl.Segmenter("th", { granularity: "grapheme" }).segment(s)].map(x => x.segment);
  return Array.from(s);
}
let typing = null;
function initLast() {
  const L = C.letter;
  $("#lPhoto").src = pic(L.photo, 3);
  $("#lGreet").textContent = L.greeting;
  $("#lFull").innerHTML = L.body.map(p => `<p>${esc(p)}</p>`).join("");
  $("#lClose").textContent = L.closing;
  $("#lBy").textContent = L.sign;
  $("#skip").addEventListener("click", finishTyping);
  if (!C.voice && !C.draft) $("#voiceBtn").hidden = true;
  $("#voiceBtn").addEventListener("click", voice);


  $("#creditList").innerHTML = C.credits.map((c, i) => `<li style="--dl:${0.6 + i * 0.7}s"><small>${esc(c.role)}</small><b>${esc(c.name)}</b></li>`).join("") +
    `<li class="last" style="--dl:${0.6 + C.credits.length * 0.7}s"><b>${esc(C.creditsEnd)}</b></li>`;
  $("#finalText").innerHTML = graphemes(C.finalText).map((g, i) => g === " " ? " " : `<span style="--i:${i}">${esc(g)}</span>`).join("");
  $("#finalText").setAttribute("aria-label", C.finalText);

  if (S.reply) $("#reply").value = S.reply;
  $("#reply").addEventListener("input", e => { S.reply = e.target.value; save(); });
  $("#replyForm").addEventListener("submit", sendReply);

  const fo = new IntersectionObserver(es => es.forEach(e => {
    if (e.target.id === "credits" && e.isIntersecting) e.target.classList.add("roll");
    if (e.target.id === "final") {
      if (e.isIntersecting) {
        $("#final").classList.add("show");
        setDim(true);
        if (!S.finished) { S.finished = true; save(); chrome(); }
      } else setDim(false);
    }
  }), { threshold: 0.55 });
  fo.observe($("#credits"));
  fo.observe($("#final"));
}
enter[7] = () => {
  if (S.typed || reduce()) finishTyping();
  else setTimeout(type, 700);
};
function type() {
  if (typing || S.typed || cur !== 7) return;
  const box = $("#typed");
  box.innerHTML = "";
  const paras = C.letter.body.map(graphemes);
  let p = 0, k = 0, el = null;
  const step = () => {
    if (!el) {
      el = document.createElement("p");
      el.className = "cur";
      box.appendChild(el);
    }
    el.textContent += paras[p][k++];
    if (k >= paras[p].length) {
      el.classList.remove("cur");
      p++; k = 0; el = null;
      if (p >= paras.length) { finishTyping(); return; }
      typing = setTimeout(step, 450);
      return;
    }
    typing = setTimeout(step, 38);
  };
  step();
}
function finishTyping() {
  clearTimeout(typing);
  typing = null;
  $("#typed").innerHTML = C.letter.body.map(p => `<p>${esc(p)}</p>`).join("");
  $("#lSign").hidden = false;
  $("#skip").hidden = true;
  S.typed = true;
  save();
}

function voice() {
  const a = $("#voice"), b = $("#voiceBtn");
  if (!C.voice) { toast("Draft: ยังไม่ได้ใส่ไฟล์เสียง (ใส่ที่ voice ใน config.js)"); return; }
  if (!a.src) a.src = C.voice;
  if (a.paused) {
    if (Music.on) Music.toggle();
    a.play().then(() => {
      b.setAttribute("aria-pressed", "true");
      b.innerHTML = `<svg><use href="#i-pause"/></svg><span>หยุดเสียง</span>`;
    }).catch(() => toast("เปิดเสียงไม่ได้ ลองอีกครั้งนะ"));
  } else a.pause();
  a.onpause = a.onended = () => {
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = `<svg><use href="#i-play"/></svg><span>ฟังเสียงเรา ♡</span>`;
  };
}

async function sendReply(e) {
  e.preventDefault();
  const text = $("#reply").value.trim(), msg = $("#replyMsg");
  if (!text) { msg.textContent = "ยังไม่ได้เขียนอะไรเลยน้า"; $("#reply").focus(); return; }
  if (!C.replyEndpoint) {
    S.reply = text;
    save();
    msg.textContent = C.draft ? "Draft: บันทึกไว้ในเครื่องแล้ว ยังไม่ได้เชื่อมระบบส่ง (ใส่ replyEndpoint ใน config.js)" : "เก็บข้อความไว้แล้ว ♡";
    return;
  }
  msg.textContent = "กำลังส่ง...";
  try {
    const r = await fetch(C.replyEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ message: text, sentAt: new Date().toString() }) });
    if (!r.ok) throw new Error(r.status);
    msg.textContent = "ส่งถึงเค้าแล้ว ♡ ขอบคุณนะ";
    $("#reply").value = "";
    S.reply = "";
    save();
    burstAt($("#replyForm .btn"), 18, 160);
  } catch (err) {
    msg.textContent = "ส่งไม่สำเร็จ ลองอีกครั้งนะ ข้อความยังอยู่ในช่อง";
  }
}

const Music = {
  on: false, ctx: null, out: null, t: null, step: 0, next: 0,
  mel: [76, 79, 84, 79, 77, 81, 84, 81, 76, 79, 84, 88, 86, 83, 79, 0, 72, 76, 81, 76, 74, 77, 81, 77, 76, 79, 83, 86, 84, 79, 76, 0],
  bass: [48, 53, 48, 55, 45, 50, 43, 48],
  note(m, t, vol, dur) {
    const f = 440 * 2 ** ((m - 69) / 12), c = this.ctx;
    [[f, "sine", vol], [f * 2, "triangle", vol * 0.18], [f * 3.01, "sine", vol * 0.06]].forEach(([fr, ty, v]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = ty;
      o.frequency.value = fr;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.out);
      o.start(t);
      o.stop(t + dur + 0.05);
    });
  },
  start() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!this.ctx) {
      this.ctx = new AC();
      this.out = this.ctx.createGain();
      const dl = this.ctx.createDelay(), fb = this.ctx.createGain(), wet = this.ctx.createGain();
      dl.delayTime.value = 0.31;
      fb.gain.value = 0.32;
      wet.gain.value = 0.28;
      this.out.connect(this.ctx.destination);
      this.out.connect(dl);
      dl.connect(fb).connect(dl);
      dl.connect(wet).connect(this.ctx.destination);
    }
    this.ctx.resume();
    this.out.gain.cancelScheduledValues(this.ctx.currentTime);
    this.out.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    this.out.gain.exponentialRampToValueAtTime(0.22, this.ctx.currentTime + 0.8);
    this.next = this.ctx.currentTime + 0.1;
    const beat = 0.36;
    this.t = setInterval(() => {
      while (this.next < this.ctx.currentTime + 0.25) {
        const m = this.mel[this.step];
        if (m) this.note(m, this.next, 0.32, 1.6);
        if (this.step % 4 === 0) this.note(this.bass[this.step / 4], this.next, 0.2, 2.6);
        this.next += beat;
        this.step = (this.step + 1) % this.mel.length;
      }
    }, 60);
    return true;
  },
  stop() {
    clearInterval(this.t);
    if (this.ctx) {
      const t = this.ctx.currentTime;
      this.out.gain.cancelScheduledValues(t);
      this.out.gain.setValueAtTime(this.out.gain.value, t);
      this.out.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    }
  },
  mode: "",
  ui() {
    const btn = $("#music");
    btn.setAttribute("aria-pressed", this.on);
    btn.setAttribute("aria-label", this.on ? "ปิดเพลง" : "เปิดเพลง");
  },
  box() {
    this.mode = "box";
    if (!this.start()) { this.on = false; this.ui(); toast("เบราว์เซอร์นี้เล่นเพลงไม่ได้"); return; }
    toast("♪ Little music box");
  },
  toggle() {
    const a = $("#bgm");
    if (!this.on) {
      this.on = true;
      this.ui();
      if (C.music) {
        if (!a.getAttribute("src")) a.src = C.music;
        a.play().then(() => { this.mode = "file"; toast("♪ " + C.musicTitle); }).catch(() => { if (this.on) this.box(); });
      } else this.box();
    } else {
      if (this.mode === "file") a.pause(); else this.stop();
      this.on = false;
      this.ui();
    }
  }
};

function menu() {
  const all = S.finished || C.draft;
  $("#chapters").innerHTML = CHAPTERS.map((c, i) => `<li><button type="button" data-g="${i + 1}" ${all || i + 1 <= S.max ? "" : "disabled"}>${hs()}<span>บทที่ ${i + 1} · ${c}</span></button></li>`).join("");
  $$("#chapters button").forEach(b => b.addEventListener("click", () => { $("#menuD").close(); go(+b.dataset.g); }));
  $("#dev").hidden = !C.draft;
  $("#menuD").showModal();
}

function secrets() {
  $$(".secret").forEach(b => {
    const i = +b.dataset.s;
    if (S.secrets.includes(i)) b.classList.add("found");
    b.addEventListener("click", () => {
      if (!S.secrets.includes(i)) { S.secrets.push(i); save(); }
      b.classList.add("found");
      burstAt(b, 10, 90);
      toast(`${C.secrets[i]} (หัวใจลับ ${S.secrets.length}/${C.secrets.length})`);
    });
  });
}

function wire() {
  document.addEventListener("click", e => {
    const g = e.target.closest("[data-go]");
    if (g) go(+g.dataset.go);
    const c = e.target.closest("[data-close]");
    if (c) c.closest("dialog").close();
  });
  $$("dialog").forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));
  $("#back").addEventListener("click", () => { if (cur > 1) go(cur - 1); });
  $("#music").addEventListener("click", () => Music.toggle());
  $("#menu").addEventListener("click", menu);
  $("#lb").addEventListener("close", () => $("#lbVid").pause());
  $("#lbPrev").addEventListener("click", () => openLb(lbI - 1));
  $("#lbNext").addEventListener("click", () => openLb(lbI + 1));
  $("#lb").addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") openLb(lbI - 1);
    if (e.key === "ArrowRight") openLb(lbI + 1);
  });
  $("#cdPreview").addEventListener("click", () => {
    $("#menuD").close();
    preview = true;
    go(0);
  });
  $("#resetAll").addEventListener("click", () => {
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.hash = "";
    location.reload();
  });
}
enter[0] = () => {
  const unlock = new Date(C.unlockAt).getTime();
  countdown(preview ? Date.now() + 2 * 864e5 + 5 * 36e5 + 17 * 6e4 + 9e3 : unlock);
};

const sleep = ms => new Promise(r => setTimeout(r, ms));
const HX = t => 16 * Math.sin(t) ** 3;
const HY = t => -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));

const FW = {
  cv: null, ctx: null, parts: [], rockets: [], raf: 0, dpr: 1, night: false,
  pals: [["#FF4D6D", "#FFB703", "#FFD166"], ["#FF8FAB", "#F72585", "#FFC2D1"], ["#2EC4B6", "#8AC926", "#FFD166"], ["#9D4EDD", "#C77DFF", "#F72585"], ["#FFB703", "#FB8500", "#FFE8A3"], ["#4CC9F0", "#A0E7FF", "#FFFFFF"]],
  init() {
    this.cv = $("#fw");
    this.ctx = this.cv.getContext("2d");
    const size = () => {
      this.dpr = Math.min(devicePixelRatio || 1, 2);
      this.cv.width = innerWidth * this.dpr;
      this.cv.height = innerHeight * this.dpr;
    };
    size();
    addEventListener("resize", size);
  },
  kick() {
    if (!this.raf) this.raf = requestAnimationFrame(() => this.tick());
  },
  add(p) {
    this.parts.push(Object.assign({ g: 0.055, dr: 0.975, tw: false, w: 2.6 }, p));
  },
  burst(x, y, big) {
    if (reduce()) return;
    const pal = this.pals[Math.floor(rand(0, this.pals.length))];
    const n = big ? 130 : Math.floor(rand(70, 100));
    const sp = Math.min(innerWidth, innerHeight) / (big ? 95 : 120);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05), v = rand(0.35, 1) * sp * (i % 7 ? 1 : 1.25), life = rand(55, 85);
      this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life, c: pal[i % pal.length], w: rand(2.2, 3.8), tw: Math.random() < 0.25 });
    }
    for (let i = 0; i < 14; i++) this.add({ x, y, vx: rand(-1, 1), vy: rand(-1, 1), life: 22, max: 22, c: "#FFF3C4", w: 6 });
    this.kick();
  },
  heart(x, y, R) {
    if (reduce()) return;
    const n = 150, dr = 0.94, k = R / 16 * (1 - dr);
    const cs = ["#FF8FAB", "#FFC2D1", "#F72585", "#FFFFFF"];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2, j = rand(0.97, 1.03);
      const life = rand(120, 150);
      this.add({ x, y, vx: HX(t) * k * j, vy: HY(t) * k * j, life, max: life, c: cs[i % cs.length], w: 3.4, g: 0.008, dr, tw: i % 5 === 0 });
      if (i % 2) this.add({ x, y, vx: HX(t) * k * 0.55, vy: HY(t) * k * 0.55, life: life - 20, max: life - 20, c: "#FFD166", w: 2.4, g: 0.008, dr, tw: true });
    }
    for (let i = 0; i < 20; i++) this.add({ x, y, vx: rand(-1.4, 1.4), vy: rand(-1.4, 1.4), life: 26, max: 26, c: "#FFFFFF", w: 7 });
    this.kick();
  },
  spark(x, y) {
    if (reduce()) return;
    for (let i = 0; i < 3; i++) this.add({ x: x + rand(-4, 4), y, vx: rand(-0.8, 0.8), vy: rand(0.8, 2.6), life: 26, max: 26, c: i % 2 ? "#FFD166" : "#F4A261", w: 2.4 });
    this.kick();
  },
  launch(x, ty, heart) {
    if (reduce()) return;
    ty = ty ?? rand(innerHeight * 0.12, innerHeight * 0.5);
    this.rockets.push({ x, y: innerHeight + 10, ty, vy: -Math.sqrt(2 * 0.16 * (innerHeight - ty)) - 1.2, heart });
    this.kick();
  },
  tick() {
    const c = this.ctx, d = this.dpr;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = "rgba(0,0,0,.3)";
    c.fillRect(0, 0, innerWidth, innerHeight);
    c.globalCompositeOperation = this.night ? "lighter" : "source-over";
    c.lineCap = "round";
    this.rockets = this.rockets.filter(r => {
      r.vy += 0.16;
      r.y += r.vy;
      this.add({ x: r.x + rand(-1, 1), y: r.y + 6, vx: rand(-0.3, 0.3), vy: rand(0.5, 1.5), life: 18, max: 18, c: "#F4A261", w: 2 });
      c.globalAlpha = 1;
      c.fillStyle = r.heart ? "#FF8FAB" : "#FFD166";
      c.beginPath();
      c.arc(r.x, r.y, r.heart ? 4.5 : 3.2, 0, Math.PI * 2);
      c.fill();
      if (r.vy >= -0.5 || r.y <= r.ty) {
        if (r.heart) this.heart(r.x, r.y, Math.min(innerWidth, innerHeight) * 0.24);
        else this.burst(r.x, r.y);
        return false;
      }
      return true;
    });
    this.parts = this.parts.filter(p => {
      p.vx *= p.dr;
      p.vy = p.vy * p.dr + p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.life--;
      const al = Math.max(0, p.life / p.max);
      if (p.tw && Math.random() < 0.3) return p.life > 0;
      c.globalAlpha = al;
      c.strokeStyle = p.c;
      c.lineWidth = p.w * (0.5 + al * 0.6);
      c.beginPath();
      c.moveTo(p.x - p.vx * 2.5, p.y - p.vy * 2.5);
      c.lineTo(p.x + 0.01, p.y);
      c.stroke();
      return p.life > 0;
    });
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    if (this.parts.length || this.rockets.length) this.raf = requestAnimationFrame(() => this.tick());
    else { c.clearRect(0, 0, innerWidth, innerHeight); this.raf = 0; }
  },
  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.parts = [];
    this.rockets = [];
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.clearRect(0, 0, this.cv.width, this.cv.height);
  }
};

let introRun = 0;
function frame(id) {
  const next = $(id);
  $$("#intro .frame").forEach(f => {
    if (f === next || f.hidden) return;
    f.classList.add("leave");
    setTimeout(() => { f.hidden = true; f.classList.remove("leave", "in"); }, 600);
  });
  next.hidden = false;
  next.classList.add("in");
}
function night(on) {
  $("#sky").classList.toggle("on", on);
  $("#intro").classList.toggle("night", on);
  FW.night = on;
}

function decorate() {
  const cs = ["#B9CFE4", "#A9C3DD", "#CFDDEB", "#F3C3D2"];
  $(".snow").innerHTML = Array.from({ length: 34 }, (_, i) => {
    const s = rand(10, 22), heart = i % 5 === 0;
    return `<i style="left:${rand(0, 100)}%;--s:${heart ? s * 0.75 : s}px;--c:${heart ? "#EBAFC2" : cs[i % 3]};--t:${rand(7, 13)}s;--dl:-${rand(0, 13)}s;--dx:${rand(-70, 70)}px"><svg viewBox="${heart ? "0 0 24 24" : "-12 -12 24 24"}"><use href="#${heart ? "hrt" : "flake"}"/></svg></i>`;
  }).join("");
  const bulbs = ["#E63946", "#2A9D8F", "#FFD166", "#F72585", "#3A86FF"];
  $(".lights").insertAdjacentHTML("beforeend", Array.from({ length: 18 }, (_, i) => {
    const x = (i + 0.5) / 18, t = (x % 0.5) / 0.5, y = 10 + 120 * t * (1 - t);
    return `<b style="left:${x * 100}%;top:${(y / 50) * 100}%;--c:${bulbs[i % bulbs.length]};--dl:-${rand(0, 1.4)}s"></b>`;
  }).join(""));
  $("#sky").innerHTML = Array.from({ length: 70 }, () => `<i style="left:${rand(0, 100)}%;top:${rand(0, 75)}%;--s:${rand(1, 2.6)}px;--t:${rand(1.2, 3.2)}s;--dl:-${rand(0, 3)}s"></i>`).join("");
  const bc = ["rgba(235,175,194,.55)", "rgba(244,199,161,.5)", "rgba(255,255,255,.8)", "rgba(216,138,163,.35)"];
  $(".m-bokeh").innerHTML = Array.from({ length: 16 }, (_, i) => `<i style="left:${rand(0, 100)}%;--s:${rand(30, 110)}px;--c:${bc[i % 4]};--t:${rand(9, 18)}s;--dl:-${rand(0, 18)}s;--dx:${rand(-80, 80)}px"></i>`).join("");
  $("#mOrbit").innerHTML = Array.from({ length: 8 }, (_, i) => {
    const t = (i / 8) * Math.PI * 2;
    return `<svg viewBox="0 0 24 24" style="left:${50 + 50 * Math.cos(t)}%;top:${50 + 50 * Math.sin(t)}%"><use href="#hrt"/></svg>`;
  }).join("");
}

function write(rect, text, dur, my, pen) {
  pen = pen || $("#xPen");
  const bb = text.getBBox();
  const x0 = bb.x - 6, x1 = bb.x + bb.width + 12, py = bb.y + bb.height * 0.62;
  if (reduce()) { rect.setAttribute("width", x1 + 200); return Promise.resolve(); }
  pen.classList.add("on");
  return new Promise(res => {
    const t0 = performance.now();
    const step = now => {
      if (my !== introRun) return res();
      const p = Math.min(1, (now - t0) / dur);
      const e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      const x = x0 + (x1 - x0) * (0.15 * p + 0.85 * e);
      rect.setAttribute("width", x + 200);
      pen.setAttribute("transform", `translate(${x} ${py})`);
      if (p < 1) requestAnimationFrame(step);
      else { pen.classList.remove("on"); res(); }
    };
    requestAnimationFrame(step);
  });
}
async function fonts() {
  if (document.fonts && document.fonts.load) await Promise.race([document.fonts.load('700 120px "Dancing Script"'), sleep(1800)]);
}

async function playXmas(my) {
  const X = C.intro.xmas;
  $("#xTitle").textContent = `${X.line1} ${X.line2}`;
  $("#xt1").textContent = X.line1;
  $("#xt2").textContent = X.line2;
  frame("#fXmas");
  $("#introSkip").hidden = false;
  $("#xTitle").focus({ preventScroll: true });
  await fonts();
  if (my !== introRun) return;
  const b1 = $("#xt1").getBBox(), b2 = $("#xt2").getBBox();
  const gx = b2.x + b2.width + 6, gy = +$("#xt2").getAttribute("y") - 74;
  $("#xGift").setAttribute("transform", `translate(${gx} ${gy}) scale(1.3)`);
  const minX = Math.min(b1.x, b2.x) - 24, maxX = Math.max(b1.x + b1.width + 60, gx + 80);
  const minY = Math.min(b1.y, b2.y) - 70, maxY = Math.max(b1.y + b1.height, b2.y + b2.height) + 16;
  $("#xSvg").setAttribute("viewBox", `${minX} ${minY} ${maxX - minX} ${maxY - minY}`);
  await sleep(reduce() ? 0 : 400);
  await write($("#xr1"), $("#xt1"), 1500, my);
  if (my !== introRun) return;
  await sleep(reduce() ? 0 : 250);
  await write($("#xr2"), $("#xt2"), 2300, my);
  if (my !== introRun) return;
  $("#xGift").classList.add("on");
  $("#fXmas").classList.add("done");
  await sleep(2400);
}

async function playNy(my) {
  const N = C.intro.newYear;
  $("#nyAnd").textContent = N.and;
  $("#nyL1").textContent = N.line1;
  $("#nyL2").textContent = N.line2;
  $("#nyYear").textContent = N.year || "";
  frame("#fNy");
  $("#introSkip").hidden = false;
  $("#nyTitle").focus({ preventScroll: true });
  const rk = $("#rocket"), panel = $("#nyPanel");
  if (reduce()) { night(true); $("#nyYear").classList.add("show"); await sleep(3000); return; }
  await sleep(600);
  if (my !== introRun) return;
  night(true);
  await sleep(500);
  rk.classList.add("lit");
  await sleep(450);
  if (my !== introRun) return;
  rk.style.setProperty("--lift", `-${panel.clientHeight - rk.offsetHeight - 22}px`);
  rk.classList.add("go");
  const t0 = performance.now();
  while (performance.now() - t0 < 1000 && my === introRun) {
    const r = rk.getBoundingClientRect();
    FW.spark(r.left + r.width / 2, r.bottom - 4);
    await sleep(30);
  }
  if (my !== introRun) return;
  const r = rk.getBoundingClientRect();
  rk.classList.add("gone");
  FW.burst(r.left + r.width / 2, r.top + 10, true);
  panel.classList.add("boom");
  $("#nyYear").classList.add("show");
  $("#nyTip").classList.add("show");
  await sleep(500);
  for (let i = 0; i < 12 && my === introRun; i++) {
    FW.launch(rand(innerWidth * 0.08, innerWidth * 0.92));
    if (i % 3 === 1) FW.launch(rand(innerWidth * 0.08, innerWidth * 0.92));
    await sleep(rand(240, 400));
  }
  if (my !== introRun) return;
  await sleep(700);
  $("#nyTip").classList.remove("show");
  FW.launch(innerWidth / 2, innerHeight * 0.36, true);
  await sleep(2600);
}

function countUp(el, to, ms) {
  if (reduce()) { el.textContent = to.toLocaleString("th-TH"); return; }
  const t0 = performance.now();
  const step = now => {
    const p = Math.min(1, (now - t0) / ms);
    el.textContent = Math.round(to * (1 - (1 - p) ** 3)).toLocaleString("th-TH");
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

async function playMonth(my) {
  const I = C.intro;
  if (FW.night) {
    $("#dawn").classList.add("on");
    setTimeout(() => $("#dawn").classList.remove("on"), 1400);
  }
  night(false);
  frame("#fMonth");
  $("#introSkip").hidden = true;
  $("#mTitle").focus({ preventScroll: true });
  const heart = $("#mHeart"), num = $("#mNum"), lvl = $("#mLevel");
  const N = parseInt(I.number, 10);
  const level = f => { lvl.style.transform = `translateY(${19 - 18 * f}px)`; };
  num.textContent = "";
  level(0);
  await sleep(reduce() ? 0 : 1100);
  if (my !== introRun) return;
  if (N > 0 && N <= 60 && !reduce()) {
    const gap = Math.max(130, 1600 / N);
    for (let k = 1; k <= N && my === introRun; k++) {
      num.textContent = k;
      num.classList.remove("tick");
      heart.classList.remove("pulse");
      void num.offsetWidth;
      num.classList.add("tick");
      heart.classList.add("pulse");
      level(k / N);
      const hb = heart.getBoundingClientRect();
      burst(hb.left + hb.width / 2, hb.top + hb.height * 0.45, 5 + k, 90 + k * 8);
      await sleep(k === N ? 300 : gap);
    }
  } else {
    num.textContent = I.number;
    level(1);
  }
  if (my !== introRun) return;
  heart.classList.remove("pulse");
  heart.classList.add("done");
  burstAt(heart, 34, 260);
  await sleep(reduce() ? 0 : 500);
  $("#mUnit").classList.add("show");
  await fonts();
  if (my !== introRun) return;
  const g = graphemes(I.text);
  let tail = g.length - 1;
  while (tail > 0 && g[tail - 1].toLowerCase() === g[g.length - 1].toLowerCase()) tail--;
  if (g.length - tail < 2) tail = g.length;
  $("#mwt").innerHTML = esc(g.slice(0, tail).join("")) + (tail < g.length ? `<tspan class="uu">${esc(g.slice(tail).join(""))}</tspan>` : "");
  const bb = $("#mwt").getBBox();
  $("#mWith").setAttribute("viewBox", `${bb.x - 20} ${bb.y - 30} ${bb.width + 100} ${bb.height + 40}`);
  await sleep(reduce() ? 0 : 300);
  await write($("#mr"), $("#mwt"), 1700, my, $("#mPen"));
  if (my !== introRun) return;
  const wb = $("#mWith").getBoundingClientRect();
  burst(wb.right - wb.width * 0.2, wb.top + wb.height * 0.5, 12, 110);
  const days = Math.max(0, Math.floor((Date.now() - new Date(C.startDate).getTime()) / 864e5));
  if (I.days && C.startDate) {
    $("#mDays").innerHTML = `${esc(I.days)} <b id="mDayN">0</b> วัน`;
    $("#mDays").classList.add("show");
    countUp($("#mDayN"), days, 1400);
  }
  await sleep(reduce() ? 0 : 900);
  if (my !== introRun) return;
  $("#introGo").hidden = false;
}

function intro() {
  const I = C.intro, el = $("#intro");
  if (!I) return;
  $("#mNum").textContent = "";
  $("#mUnit").textContent = I.unit;
  $("#mTitle").textContent = `${I.number} ${I.unit} ${I.text}`;
  $("#introGo").textContent = I.button;
  const St = I.start || { title: "", button: "แตะเพื่อเริ่ม", hint: "" };
  $("#sTitle").textContent = St.title;
  $("#sBtn").textContent = St.button;
  $("#sHint").textContent = St.hint;
  $("#sHint").parentElement.hidden = !St.hint;
  FW.init();
  decorate();
  el.hidden = false;
  document.body.classList.add("lock");

  const run = async () => {
    const my = ++introRun;
    if (I.xmas) await playXmas(my);
    if (my !== introRun) return;
    if (I.newYear) await playNy(my);
    if (my !== introRun) return;
    playMonth(my);
  };
  let started = false;
  const begin = () => {
    if (started) return;
    started = true;
    if (!Music.on) Music.toggle();
    run();
  };
  frame("#fStart");
  $("#startBtn").focus({ preventScroll: true });
  $("#fStart").addEventListener("click", begin);

  let lastTap = 0;
  $("#fNy").addEventListener("pointerdown", e => {
    if (e.timeStamp - lastTap < 120 || el.classList.contains("bye")) return;
    lastTap = e.timeStamp;
    FW.burst(e.clientX, e.clientY);
  });

  $("#introSkip").addEventListener("click", () => {
    const my = ++introRun;
    playMonth(my);
  });
  const start = () => {
    if (el.classList.contains("bye")) return;
    introRun++;
    el.classList.add("bye");
    burst(innerWidth / 2, innerHeight * 0.42, 34, 280);
    setTimeout(() => {
      el.hidden = true;
      document.body.classList.remove("lock");
      FW.stop();
      const h = $(`#h${cur}`);
      if (h) h.focus({ preventScroll: true });
    }, reduce() ? 0 : 750);
  };
  $("#introGo").addEventListener("click", start);
  el.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (!started) begin();
    else start();
  });
}

function init() {
  floaters();
  trail();
  initLetter();
  initGate();
  initTimeline();
  initMemories();
  initGift();
  initLast();
  secrets();
  wire();
  together();
  $("#draftTag").hidden = !C.draft;
  intro();
  const locked = Date.now() < new Date(C.unlockAt).getTime();
  preview = C.draft && location.hash === "#countdown";
  if (locked || preview) go(0, true);
  else {
    let p = Math.min(Math.max(S.phase, 1), 7);
    if (p > 2 && !S.unlocked) p = 2;
    go(p, true);
  }
}
init();
}
