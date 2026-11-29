/* ==========================================================
   THE FOUR OF US — interactions
   - film-leader intro
   - MorphField: dot particles that form words (hero + cast cards)
   - PhotoField: scroll-driven dot-fragment photo (Chapter IV)
   - scroll scenes: converging paths, film strip, reveals, credits
   ========================================================== */
(() => {
  "use strict";

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeIn = (t) => t * t * t;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isSmall = () => window.innerWidth < 760;
  const GOLD = [243, 198, 119];

  /* the words the hero dots cycle through */
  const HERO_WORDS = ["2025", "ARJUN", "ANISHA", "SHUBH", "SOHAM", "4EVER"];

  const sectionProgress = (el) => {
    const r = el.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    return total <= 0 ? 0 : clamp(-r.top / total);
  };

  const fontsReady = () =>
    Promise.race([
      Promise.all([
        document.fonts ? document.fonts.load('900 100px "Cinzel"') : null,
        document.fonts ? document.fonts.ready : null,
      ]),
      new Promise((r) => setTimeout(r, 2500)),
    ]).catch(() => {});

  /* ======================================================
     MorphField — particles spring toward sampled text
     ====================================================== */
  class MorphField {
    constructor(canvas, opts) {
      this.c = canvas;
      this.ctx = canvas.getContext("2d");
      this.o = Object.assign(
        {
          words: ["HELLO"],
          max: 1800,
          widthFill: 0.84,
          heightFill: 0.32,
          centerY: 0.42,
          gap: 6,
          dot: 1.6,
          stars: true,
          interval: 0,
          font: '"Cinzel", Georgia, serif',
          weight: 900,
        },
        opts
      );
      this.idx = 0;
      this.mouse = { x: -1e4, y: -1e4 };
      this.visible = false;
      this.p = [];
      this.t = 0;

      const host = this.o.pointerHost || canvas;
      host.addEventListener("pointermove", (e) => {
        const r = this.c.getBoundingClientRect();
        this.mouse.x = e.clientX - r.left;
        this.mouse.y = e.clientY - r.top;
      });
      host.addEventListener("pointerleave", () => (this.mouse.x = this.mouse.y = -1e4));
      host.addEventListener("pointerdown", (e) => {
        const r = this.c.getBoundingClientRect();
        this.burst(e.clientX - r.left, e.clientY - r.top);
      });

      new IntersectionObserver(([en]) => {
        this.visible = en.isIntersecting;
        if (this.visible) this.loop();
      }).observe(canvas);

      this.resize();
      if (this.o.interval && !reduceMotion) {
        setInterval(() => {
          if (!this.visible || document.hidden) return;
          this.idx = (this.idx + 1) % this.o.words.length;
          this.setWord();
        }, this.o.interval);
      }
    }

    resize() {
      const r = this.c.getBoundingClientRect();
      this.w = Math.max(1, r.width);
      this.h = Math.max(1, r.height);
      this.c.width = Math.round(this.w * DPR);
      this.c.height = Math.round(this.h * DPR);
      this.ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const n = this.o.max;
      if (!this.p.length) {
        for (let i = 0; i < n; i++) {
          this.p.push({
            x: Math.random() * this.w,
            y: Math.random() * this.h,
            vx: 0, vy: 0, tx: 0, ty: 0,
            free: true,
            s: 0.6 + Math.random() * 1.2,
            ph: Math.random() * Math.PI * 2,
          });
        }
      }
      this.setWord();
      if (!this.visible) this.draw();
    }

    sample(word) {
      const { w, h } = this;
      const off = document.createElement("canvas");
      off.width = Math.ceil(w);
      off.height = Math.ceil(h);
      const g = off.getContext("2d", { willReadFrequently: true });
      let fs = h * this.o.heightFill;
      g.font = `${this.o.weight} ${fs}px ${this.o.font}`;
      const tw = g.measureText(word).width;
      if (tw > w * this.o.widthFill) fs *= (w * this.o.widthFill) / tw;
      g.font = `${this.o.weight} ${fs}px ${this.o.font}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "#fff";
      g.fillText(word, w / 2, h * this.o.centerY);
      const data = g.getImageData(0, 0, off.width, off.height).data;
      // gap scales with the text size; widen it until the word fits our dot budget
      let gap = Math.max(2.5, this.o.gap * clamp(fs / 160, 0.5, 1.4));
      let pts;
      for (;;) {
        pts = [];
        for (let y = gap / 2; y < off.height; y += gap) {
          for (let x = gap / 2; x < off.width; x += gap) {
            if (data[((y | 0) * off.width + (x | 0)) * 4 + 3] > 140) pts.push([x, y]);
          }
        }
        if (pts.length <= this.o.max || gap > 40) break;
        gap *= 1.08;
      }
      for (let i = pts.length - 1; i > 0; i--) {
        const j = (Math.random() * (i + 1)) | 0;
        [pts[i], pts[j]] = [pts[j], pts[i]];
      }
      this.gapUsed = gap;
      return pts;
    }

    setWord() {
      const pts = this.sample(this.o.words[this.idx]);
      // shuffle particle order so each morph re-mixes
      const order = this.p.map((_, i) => i).sort(() => Math.random() - 0.5);
      order.forEach((pi, k) => {
        const p = this.p[pi];
        if (k < pts.length) {
          p.tx = pts[k][0];
          p.ty = pts[k][1];
          p.free = false;
        } else {
          p.free = true;
          p.tx = Math.random() * this.w;
          p.ty = Math.random() * this.h;
        }
      });
    }

    burst(cx, cy) {
      for (const p of this.p) {
        const dx = p.x - cx, dy = p.y - cy;
        const d = Math.hypot(dx, dy) || 1;
        const f = 18 * Math.random() + 6;
        p.vx += (dx / d) * f;
        p.vy += (dy / d) * f;
      }
      this.loop();
    }

    loop() {
      if (this.raf) return;
      const tick = () => {
        this.raf = 0;
        if (!this.visible) return;
        this.step();
        this.draw();
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    }

    step() {
      this.t += 0.016;
      const { mouse } = this;
      const R = this.o.repel || 90, R2 = R * R;
      for (const p of this.p) {
        if (p.free && !this.o.stars) {
          // without a star field, spare particles hide inside the word
          p.vx *= 0.9; p.vy *= 0.9;
        }
        if (p.free && this.o.stars) {
          p.vx += Math.sin(this.t * 0.6 + p.ph) * 0.01;
          p.vy += -0.008;
          p.vx *= 0.96; p.vy *= 0.96;
        } else if (!p.free) {
          p.vx += (p.tx - p.x) * 0.045;
          p.vy += (p.ty - p.y) * 0.045;
          p.vx *= 0.8; p.vy *= 0.8;
        }
        const dx = p.x - mouse.x, dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / R) * 6;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
        p.x += p.vx;
        p.y += p.vy;
        if (p.free && this.o.stars) {
          if (p.y < -5) p.y = this.h + 5;
          if (p.x < -5) p.x = this.w + 5;
          if (p.x > this.w + 5) p.x = -5;
        }
      }
    }

    draw() {
      const { ctx, w, h } = this;
      ctx.clearRect(0, 0, w, h);
      const dot = Math.max(1.1, (this.gapUsed || 6) * 0.3) * (this.o.dot / 1.6);
      // stars first (dim), then word dots (gold, brighter when near home)
      for (const p of this.p) {
        if (!p.free) continue;
        if (!this.o.stars) continue;
        const a = 0.25 + 0.35 * (0.5 + 0.5 * Math.sin(this.t * 2 + p.ph));
        ctx.fillStyle = `rgba(246,234,210,${a.toFixed(3)})`;
        ctx.fillRect(p.x, p.y, p.s, p.s);
      }
      ctx.fillStyle = "rgb(243,198,119)";
      ctx.beginPath();
      for (const p of this.p) {
        if (p.free) continue;
        ctx.moveTo(p.x + dot, p.y);
        ctx.arc(p.x, p.y, dot, 0, Math.PI * 2);
      }
      ctx.fill();
      // a few brighter sparkles on the word
      ctx.fillStyle = "rgba(255,240,210,.9)";
      ctx.beginPath();
      for (let i = 0; i < this.p.length; i += 9) {
        const p = this.p[i];
        if (p.free) continue;
        const s = 0.5 + 0.5 * Math.sin(this.t * 3 + p.ph);
        if (s < 0.75) continue;
        ctx.moveTo(p.x + dot * 1.1, p.y);
        ctx.arc(p.x, p.y, dot * 1.1, 0, Math.PI * 2);
      }
      ctx.fill();
    }
  }

  /* ======================================================
     PhotoField — the photo breaks into dots and re-assembles
     driven entirely by scroll position (Chapter IV)
     ====================================================== */
  class PhotoField {
    constructor(canvas, img, section) {
      this.c = canvas;
      this.ctx = canvas.getContext("2d");
      this.img = img;
      this.section = section;
      this.mouse = { x: -1e4, y: -1e4 };
      this.t = 0;
      this.progress = 0;
      this.visible = false;
      this.caps = [...section.querySelectorAll(".cap")];

      section.addEventListener("pointermove", (e) => {
        this.mouse.x = e.clientX;
        this.mouse.y = e.clientY;
      });
      section.addEventListener("pointerleave", () => (this.mouse.x = this.mouse.y = -1e4));

      new IntersectionObserver(([en]) => {
        this.visible = en.isIntersecting;
        if (this.visible) this.loop();
      }).observe(section);

      this.resize();
    }

    resize() {
      const w = (this.w = window.innerWidth);
      const h = (this.h = this.c.getBoundingClientRect().height || window.innerHeight);
      this.c.width = Math.round(w * DPR);
      this.c.height = Math.round(h * DPR);
      this.ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

      const wide = w > 900;
      const ratio = this.img.naturalWidth / this.img.naturalHeight;
      let ih = wide ? h * 0.84 : Math.min(h * 0.6, (w * 0.86) / ratio);
      let iw = ih * ratio;
      if (wide && iw > w * 0.5) { iw = w * 0.5; ih = iw / ratio; }
      this.cx = wide ? w * 0.66 : w / 2;
      this.cy = wide ? h / 2 : h * 0.4;
      this.rect = { x: this.cx - iw / 2, y: this.cy - ih / 2, w: iw, h: ih };

      // sample the photo into a grid of coloured dots
      const maxDots = isSmall() ? 4200 : 9000;
      const gap = Math.max(3.2, Math.sqrt((iw * ih) / maxDots));
      this.gap = gap;
      const off = document.createElement("canvas");
      off.width = Math.ceil(iw);
      off.height = Math.ceil(ih);
      const g = off.getContext("2d", { willReadFrequently: true });
      g.drawImage(this.img, 0, 0, off.width, off.height);
      const data = g.getImageData(0, 0, off.width, off.height).data;

      const pts = [];
      for (let y = gap / 2; y < off.height; y += gap) {
        for (let x = gap / 2; x < off.width; x += gap) {
          const i = ((y | 0) * off.width + (x | 0)) * 4;
          pts.push([x, y, data[i], data[i + 1], data[i + 2]]);
        }
      }
      const n = (this.n = pts.length);
      const A = (k) => new Float32Array(k);
      this.tx = A(n); this.ty = A(n); this.sx = A(n); this.sy = A(n);
      this.ex = A(n); this.ey = A(n); this.dl = A(n); this.ph = A(n);
      this.ox = A(n); this.oy = A(n); this.ss = A(n);
      this.col = new Array(n);
      this.lum = A(n);
      const maxD = Math.hypot(iw / 2, ih / 2);
      for (let i = 0; i < n; i++) {
        const [x, y, r, gg, b] = pts[i];
        const tx = this.rect.x + x, ty = this.rect.y + y;
        this.tx[i] = tx; this.ty[i] = ty;
        // scattered start: a wide cloud across (and beyond) the screen
        const ang = Math.random() * Math.PI * 2;
        const rad = (0.35 + Math.random() * 0.9) * Math.max(w, h);
        this.sx[i] = w / 2 + Math.cos(ang) * rad * 0.8 * Math.random() + (Math.random() - 0.5) * w * 0.4;
        this.sy[i] = h / 2 + Math.sin(ang) * rad * 0.6 * Math.random() + (Math.random() - 0.5) * h * 0.4;
        // dispersal: blown outward and upward like embers
        const dx = tx - this.cx, dy = ty - this.cy;
        const dd = Math.hypot(dx, dy) || 1;
        const push = (0.4 + Math.random()) * Math.max(w, h) * 0.6;
        this.ex[i] = tx + (dx / dd) * push;
        this.ey[i] = ty + (dy / dd) * push - Math.random() * h * 0.6;
        // assemble from the centre outward with some randomness
        this.dl[i] = clamp((dd / maxD) * 0.65 + Math.random() * 0.35);
        this.ph[i] = Math.random() * Math.PI * 2;
        this.ss[i] = 0.5 + Math.random() * 1.3;
        this.col[i] = [r, gg, b];
        this.lum[i] = (0.299 * r + 0.587 * gg + 0.114 * b) / 255;
      }
      this.render();
    }

    loop() {
      if (this.raf) return;
      const tick = () => {
        this.raf = 0;
        if (!this.visible) return;
        this.t += 0.016;
        this.progress = sectionProgress(this.section);
        this.render();
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    }

    render() {
      const { ctx, w, h, n, gap } = this;
      const p = reduceMotion ? 0.6 : this.progress;
      ctx.clearRect(0, 0, w, h);

      // timeline
      const assemble = clamp((p - 0.03) / 0.45); // 0.03 → 0.48 dots fly in
      const photoA = clamp((p - 0.52) / 0.08) * (1 - clamp((p - 0.7) / 0.08)); // real photo peeks through
      const disperse = clamp((p - 0.82) / 0.18); // 0.82 → 1 embers fly away

      // captions
      for (const c of this.caps) {
        const on = p >= +c.dataset.from && p < +c.dataset.to;
        c.classList.toggle("on", on);
      }

      // soft golden halo behind the picture
      const haloA = 0.18 * clamp(assemble * 1.4) * (1 - disperse);
      if (haloA > 0.01) {
        const R = Math.max(this.rect.w, this.rect.h) * 0.8;
        const grd = ctx.createRadialGradient(this.cx, this.cy, 0, this.cx, this.cy, R);
        grd.addColorStop(0, `rgba(243,198,119,${haloA})`);
        grd.addColorStop(1, "rgba(243,198,119,0)");
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);
      }

      const mx = this.mouse.x, my = this.mouse.y;
      const R = 110, R2 = R * R;
      const t = this.t;
      const dotR = gap * 0.46;

      for (let i = 0; i < n; i++) {
        const local = easeInOut(clamp((assemble - this.dl[i] * 0.55) / 0.45));
        const wob = (1 - local) * 18;
        let x = lerp(this.sx[i], this.tx[i], local) + Math.sin(t * 0.8 + this.ph[i]) * wob;
        let y = lerp(this.sy[i], this.ty[i], local) + Math.cos(t * 0.7 + this.ph[i]) * wob;

        let dspr = 0;
        if (disperse > 0) {
          dspr = easeIn(clamp((disperse - (1 - this.dl[i]) * 0.4) / 0.6));
          x = lerp(x, this.ex[i], dspr) + Math.sin(t * 1.3 + this.ph[i]) * dspr * 10;
          y = lerp(y, this.ey[i], dspr);
        }

        // cursor pushes dots aside, they spring back
        let tox = 0, toy = 0;
        const dx = x - mx, dy = y - my;
        const d2 = dx * dx + dy * dy;
        if (d2 < R2) {
          const d = Math.sqrt(d2) || 1;
          const f = (1 - d / R) * 38;
          tox = (dx / d) * f;
          toy = (dy / d) * f;
        }
        this.ox[i] += (tox - this.ox[i]) * 0.18;
        this.oy[i] += (toy - this.oy[i]) * 0.18;
        x += this.ox[i];
        y += this.oy[i];

        if (x < -10 || x > w + 10 || y < -10 || y > h + 10) continue;

        // colour: starts as golden star-dust, becomes the real photo colour
        const c = this.col[i];
        const k = local * (1 - dspr * 0.7);
        const r = lerp(GOLD[0], c[0], k) | 0;
        const g = lerp(GOLD[1], c[1], k) | 0;
        const b = lerp(GOLD[2], c[2], k) | 0;
        const tw = 0.55 + 0.45 * Math.sin(t * 2.2 + this.ph[i]);
        const a = lerp(0.35 + 0.5 * tw, 1, local) * (1 - dspr * dspr) * (1 - photoA * 0.85);
        if (a < 0.02) continue;
        // halftone feel: darker pixels -> slightly bigger dots
        const size = lerp(this.ss[i], dotR * (0.75 + (1 - this.lum[i]) * 0.45), local) * (1 - dspr * 0.5);

        ctx.globalAlpha = a;
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        if (size < 1.6) {
          ctx.fillRect(x - size / 2, y - size / 2, size, size);
        } else {
          ctx.beginPath();
          ctx.arc(x, y, size, 0, 6.2832);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      // the real photograph fades in under the dots at the peak moment
      if (photoA > 0.001) {
        const { x, y, w: iw, h: ih } = this.rect;
        ctx.save();
        ctx.globalAlpha = photoA;
        ctx.shadowColor = "rgba(0,0,0,.6)";
        ctx.shadowBlur = 50;
        roundRect(ctx, x, y, iw, ih, 14);
        ctx.clip();
        ctx.drawImage(this.img, x, y, iw, ih);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = photoA * 0.8;
        ctx.strokeStyle = "rgba(243,198,119,.6)";
        ctx.lineWidth = 1.5;
        roundRect(ctx, x - 8, y - 8, iw + 16, ih + 16, 18);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ======================================================
     Scroll scenes
     ====================================================== */
  function setupPaths() {
    const sec = document.getElementById("first-day");
    const masks = [...sec.querySelectorAll(".pmask")];
    const heads = [...sec.querySelectorAll(".paths__heads circle")];
    const meet = sec.querySelector(".paths__meet");
    const label = sec.querySelector(".paths__center");
    const lens = masks.map((m) => m.getTotalLength());
    masks.forEach((m, i) => {
      m.style.strokeDasharray = `${lens[i]} ${lens[i]}`;
      m.style.strokeDashoffset = lens[i];
    });
    return () => {
      const p = reduceMotion ? 1 : sectionProgress(sec);
      masks.forEach((m, i) => {
        // each friend sets off at a slightly different time
        const lp = clamp((p - i * 0.06) / 0.62);
        m.style.strokeDashoffset = lens[i] * (1 - lp);
        const pt = m.getPointAtLength(lens[i] * lp);
        heads[i].setAttribute("cx", pt.x);
        heads[i].setAttribute("cy", pt.y);
        heads[i].style.opacity = lp > 0 && lp < 1 ? 1 : 0;
      });
      const met = p > 0.82;
      meet.classList.toggle("on", met);
      label.classList.toggle("on", met);
    };
  }

  function setupStrip() {
    const sec = document.getElementById("moments");
    const track = document.getElementById("stripTrack");
    const size = () => {
      const extra = Math.max(0, track.scrollWidth - window.innerWidth * 0.7);
      sec.style.height = `${window.innerHeight + extra}px`;
    };
    size();
    window.addEventListener("resize", size);
    return () => {
      const p = sectionProgress(sec);
      const max = Math.max(0, track.scrollWidth - window.innerWidth * 0.7);
      track.style.transform = `translate3d(${-p * max}px,0,0)`;
    };
  }

  function setupNav() {
    const links = [...document.querySelectorAll(".topbar ul a")];
    const map = links.map((a) => [a, document.querySelector(a.getAttribute("href"))]);
    const bar = document.getElementById("reelBar");
    const topbar = document.querySelector(".topbar");
    let lastY = window.scrollY;
    return () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      topbar.classList.toggle("hide", y > lastY + 4 && y > 300);
      if (y < lastY - 4) topbar.classList.remove("hide");
      lastY = y;
      let current = null;
      for (const [a, el] of map) {
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) current = a;
      }
      links.forEach((a) => a.classList.toggle("active", a === current));
    };
  }

  function setupReveals() {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -6% 0px" }
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }

  function setupCredits() {
    const sec = document.getElementById("credits");
    const roll = document.getElementById("creditsRoll");
    new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) sec.classList.add("play");
      },
      { threshold: 0.35 }
    ).observe(sec);
    document.getElementById("replay").addEventListener("click", () => {
      sec.classList.remove("play");
      void roll.offsetWidth;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ======================================================
     Film leader intro
     ====================================================== */
  function runLeader() {
    return new Promise((resolve) => {
      const leader = document.getElementById("leader");
      const num = document.getElementById("leaderNum");
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        leader.classList.add("done");
        document.body.classList.remove("is-loading");
        document.body.classList.add("started");
        resolve();
      };
      if (reduceMotion) return finish();
      leader.addEventListener("click", finish);
      let n = 3;
      const iv = setInterval(() => {
        n -= 1;
        if (n <= 0) {
          clearInterval(iv);
          finish();
        } else {
          num.textContent = n;
        }
      }, 800);
    });
  }

  /* ======================================================
     Boot
     ====================================================== */
  async function boot() {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    setupReveals();
    setupCredits();

    const leaderDone = runLeader();
    await fontsReady();

    const hero = document.querySelector(".hero");
    const heroField = new MorphField(document.getElementById("heroDots"), {
      words: HERO_WORDS,
      interval: 2600,
      max: isSmall() ? 1100 : 2200,
      heightFill: isSmall() ? 0.2 : 0.34,
      widthFill: isSmall() ? 0.9 : 0.8,
      centerY: 0.4,
      gap: 7,
      stars: true,
      pointerHost: hero,
    });

    const cardFields = [...document.querySelectorAll(".card__dots")].map(
      (cv) =>
        new MorphField(cv, {
          words: [cv.dataset.word],
          max: 650,
          heightFill: 0.55,
          widthFill: 0.9,
          centerY: 0.52,
          gap: 4.5,
          dot: 1.8,
          stars: false,
          repel: 45,
          pointerHost: cv.closest(".card"),
        })
    );

    const scenes = [setupPaths(), setupStrip(), setupNav()];

    const img = document.getElementById("photoSrc");
    let photo = null;
    const initPhoto = () => {
      photo = new PhotoField(document.getElementById("photoDots"), img, document.getElementById("picture"));
    };
    if (img.complete && img.naturalWidth) initPhoto();
    else img.addEventListener("load", initPhoto, { once: true });

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        scenes.forEach((fn) => fn());
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    let rz;
    let lastW = window.innerWidth;
    window.addEventListener("resize", () => {
      clearTimeout(rz);
      rz = setTimeout(() => {
        // ignore mobile URL-bar height jitter; only re-sample on real width changes
        const widthChanged = window.innerWidth !== lastW;
        lastW = window.innerWidth;
        if (!widthChanged && isSmall()) return;
        heroField.resize();
        cardFields.forEach((f) => f.resize());
        if (photo) photo.resize();
        onScroll();
      }, 180);
    });

    await leaderDone;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
