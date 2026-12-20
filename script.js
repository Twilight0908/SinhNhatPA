(() => {
  "use strict";

  const LETTER_PARAGRAPHS = [
    "Chúc mừng sinh nhật em, cô gái anh thương.",
    "Nhìn lại quãng thời gian đã qua cùng nhau, anh vẫn thấy biết ơn vì ngày ấy chúng mình đã đủ duyên để gặp và đủ kiên nhẫn để bước chậm lại cùng tìm hiểu nhau. Từ những ngày đầu còn có chút ngập ngừng, vài tin nhắn hỏi han vụng về, rồi chẳng biết từ lúc nào những cuộc trò chuyện cứ dài thêm mỗi tối, và việc kể cho nhau nghe một ngày đã trôi qua ra sao dần trở thành thói quen thân thuộc nhất của anh.",
    "Càng ở cạnh nhau lâu, anh càng trân trọng em theo một cách rất bình yên. Không cần lúc nào cũng phải ồn ào hay rực rỡ, anh thương cách em cười, cách em chăm chút cho những điều nhỏ bé, và cả sự chân thành em dành cho mối quan hệ này. Cảm ơn em vì đã đến, đã lắng nghe, bao dung và cùng anh biến hai chữ “tìm hiểu” ban đầu thành một tình yêu thật sự ấm áp và vững chãi.",
    "Sinh nhật năm nay của em đặc biệt hơn mọi năm một chút, vì phía trước là chặng đường mới khi em sắp đi học xa. Anh hiểu giữa sự háo hức và kỳ vọng, hẳn trong lòng em cũng sẽ có những lúc bỡ ngỡ, lo lắng hay thoáng buồn vì phải xa gia đình và những điều quen thuộc. Nhưng em biết không, anh luôn rất tự hào và tin vào em, tin vào sự cố gắng, bản lĩnh và trái tim dịu dàng nhưng không hề yếu đuối của em. Đi xa không chỉ là đến một nơi mới để học thêm tri thức, mà còn là cơ hội để em mở rộng thế giới của mình, trưởng thành hơn và chạm gần hơn đến những ước mơ em ấp ủ.",
    "Ở nơi mới, em nhớ ăn uống đủ bữa, ngủ nghỉ đúng giờ và đừng tự tạo cho mình quá nhiều áp lực nhé. Có thể sẽ có những ngày mệt mỏi, nhớ nhà hay thấy lạc lõng giữa chốn đông người. Những lúc ấy, em không cần phải gồng mình mạnh mẽ đâu. Cứ yếu lòng một chút, cứ gọi cho anh kể hết những chuyện vụn vặt em gặp. Khoảng cách địa lý có thể khiến mình ít gặp mặt hơn, nhưng tình cảm và sự ủng hộ anh dành cho em vẫn sẽ luôn ở nguyên đây, đi cùng em qua từng mùa xa.",
    "Tuổi mới, anh không dám mong con đường phía trước lúc nào cũng toàn điều dễ dàng, chỉ mong em luôn khỏe mạnh, bình an, gặp nhiều người tốt và giữ được sự trong trẻo, nhiệt huyết như bây giờ. Dù đi bao xa, sau lưng em vẫn luôn có anh lắng nghe và đợi ngày em trở về, trở thành người vợ tuyệt vời của anh.",
    "Chúc mừng sinh nhật em. Thương em rất nhiều."
  ];

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // DOM references
  const audio = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-label");
  const envelopeOverlay = document.getElementById("envelope-overlay");
  const envelopeTrigger = document.getElementById("envelope-trigger");
  const openBtn = document.getElementById("open-btn");
  const mainContent = document.getElementById("main-content");
  const letterContent = document.getElementById("letter-content");
  const closingOrnament = document.getElementById("closing-ornament");
  const skipBtn = document.getElementById("skip-btn");
  const replayBtn = document.getElementById("replay-btn");
  const polaroidCard = document.getElementById("polaroid-card");
  const lightbox = document.getElementById("lightbox");
  const lightboxClose = document.getElementById("lightbox-close");
  const heartLayer = document.getElementById("heart-layer");
  const canvas = document.getElementById("petal-canvas");

  let isOpened = false;
  let fadeInterval = null;
  let targetVolume = 0.75;
  let lastAutoScrollTime = 0;
  let userScrolledAway = false;
  let isAutoScrolling = false;

  document.body.classList.add("overlay-active");

  /* =========================================
     Music Controller (with smooth fade-in)
     ========================================= */
  function updateMusicUI(isPlaying) {
    musicToggle.classList.toggle("is-playing", isPlaying);
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicLabel.textContent = isPlaying ? "Đang phát nhạc" : "Bật nhạc nền";
  }

  function clearVolumeFade() {
    if (fadeInterval !== null) {
      window.clearInterval(fadeInterval);
      fadeInterval = null;
    }
  }

  function playMusicWithFadeIn() {
    if (!audio) return;
    clearVolumeFade();

    audio.volume = 0;
    const playPromise = audio.play();

    if (playPromise && typeof playPromise.then === "function") {
      playPromise
        .then(() => {
          updateMusicUI(true);
          const duration = 1500;
          const stepMs = 50;
          const increment = targetVolume / (duration / stepMs);
          fadeInterval = window.setInterval(() => {
            if (audio.paused) {
              clearVolumeFade();
              return;
            }
            const nextVol = Math.min(targetVolume, audio.volume + increment);
            audio.volume = nextVol;
            if (nextVol >= targetVolume) {
              clearVolumeFade();
            }
          }, stepMs);
        })
        .catch(() => {
          updateMusicUI(false);
        });
    } else {
      audio.volume = targetVolume;
      updateMusicUI(!audio.paused);
    }
  }

  function toggleMusic() {
    if (!audio) return;
    if (audio.paused) {
      playMusicWithFadeIn();
    } else {
      clearVolumeFade();
      audio.pause();
      updateMusicUI(false);
    }
  }

  if (audio) {
    audio.addEventListener("play", () => updateMusicUI(true));
    audio.addEventListener("pause", () => updateMusicUI(false));
    audio.addEventListener("error", () => {
      musicLabel.textContent = "Không tải được nhạc";
      updateMusicUI(false);
    });
  }

  musicToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleMusic();
  });

  // Attempt autoplay softly on load (browsers may block until user clicks)
  if (audio) {
    audio.volume = targetVolume;
    const autoAttempt = audio.play();
    if (autoAttempt && typeof autoAttempt.then === "function") {
      autoAttempt
        .then(() => {
          updateMusicUI(true);
        })
        .catch(() => {
          updateMusicUI(false);
        });
    }
  }

  /* =========================================
     Gentle Ambient Petals & Gold Dust Canvas
     ========================================= */
  const petalSystem = (() => {
    if (!canvas) return { burst: () => {} };
    const ctx = canvas.getContext("2d");
    if (!ctx) return { burst: () => {} };

    let width = 0;
    let height = 0;
    let particles = [];
    let rafId = null;

    const petalColors = [
      "rgba(232, 169, 179, 0.56)",
      "rgba(244, 206, 210, 0.62)",
      "rgba(214, 134, 147, 0.44)",
      "rgba(249, 224, 214, 0.58)"
    ];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function createParticle(fromTop = false, extraBoost = false) {
      const isSparkle = Math.random() < 0.34;
      if (isSparkle) {
        return {
          type: "sparkle",
          x: Math.random() * width,
          y: fromTop ? -12 - Math.random() * 80 : Math.random() * height,
          r: 1.1 + Math.random() * 2.1,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (extraBoost ? 0.5 : 0.2) + Math.random() * 0.38,
          alpha: 0.25 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          phaseSpeed: 0.02 + Math.random() * 0.025
        };
      }
      return {
        type: "petal",
        x: Math.random() * width,
        y: fromTop ? -24 - Math.random() * 140 : Math.random() * height,
        w: 7 + Math.random() * 7,
        h: 4.5 + Math.random() * 4.5,
        vx: -0.25 + Math.random() * 0.55,
        vy: (extraBoost ? 0.95 : 0.42) + Math.random() * 0.62,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.022,
        swayAmp: 0.35 + Math.random() * 0.55,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.012 + Math.random() * 0.014,
        color: petalColors[Math.floor(Math.random() * petalColors.length)],
        boosted: extraBoost
      };
    }

    function init() {
      resize();
      const baseCount = width < 640 ? 22 : 34;
      particles = Array.from({ length: baseCount }, () => createParticle(false, false));
      if (!prefersReducedMotion) {
        loop();
      } else {
        drawFrame();
      }
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        ctx.save();
        if (p.type === "sparkle") {
          const twinkle = 0.45 + 0.55 * Math.sin(p.phase);
          ctx.globalAlpha = p.alpha * twinkle;
          ctx.fillStyle = "#c99c63";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.h);
          ctx.bezierCurveTo(p.w, -p.h * 0.8, p.w * 0.9, p.h * 0.9, 0, p.h);
          ctx.bezierCurveTo(-p.w * 0.9, p.h * 0.9, -p.w, -p.h * 0.8, 0, -p.h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }

    function update() {
      const targetBase = width < 640 ? 22 : 34;
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        if (p.type === "sparkle") {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += p.phaseSpeed;
        } else {
          p.swayPhase += p.swaySpeed;
          p.x += p.vx + Math.sin(p.swayPhase) * p.swayAmp;
          p.y += p.vy;
          p.angle += p.spin;
        }

        if (p.y > height + 36 || p.x < -40 || p.x > width + 40) {
          if (particles.length > targetBase && p.boosted) {
            particles.splice(i, 1);
          } else {
            particles[i] = createParticle(true, false);
          }
        }
      }
    }

    function loop() {
      update();
      drawFrame();
      rafId = window.requestAnimationFrame(loop);
    }

    function burst(count = 16) {
      if (prefersReducedMotion) return;
      for (let i = 0; i < count; i += 1) {
        particles.push(createParticle(true, true));
      }
    }

    window.addEventListener("resize", () => {
      resize();
      if (prefersReducedMotion) drawFrame();
    });

    init();
    return { burst };
  })();

  /* =========================================
     Heart Burst Feedback on Photo Click
     ========================================= */
  function spawnHearts(originX, originY, count = 7) {
    if (!heartLayer || prefersReducedMotion) return;
    const symbols = ["♡", "♥", "❤"];
    for (let i = 0; i < count; i += 1) {
      const el = document.createElement("span");
      el.className = "floating-heart";
      el.textContent = symbols[i % symbols.length];
      const dx = (Math.random() - 0.5) * 110;
      const dy = -(55 + Math.random() * 85);
      const rot = (Math.random() - 0.5) * 44;
      const dur = 1.05 + Math.random() * 0.55;
      el.style.left = `${originX + (Math.random() - 0.5) * 28}px`;
      el.style.top = `${originY + (Math.random() - 0.5) * 18}px`;
      el.style.setProperty("--dx", `${dx}px`);
      el.style.setProperty("--dy", `${dy}px`);
      el.style.setProperty("--rot", `${rot}deg`);
      el.style.setProperty("--dur", `${dur}s`);
      el.style.fontSize = `${14 + Math.random() * 12}px`;
      heartLayer.appendChild(el);
      window.setTimeout(() => el.remove(), dur * 1000 + 80);
    }
  }

  /* =========================================
     Typing Engine (LetterTyper)
     ========================================= */
  class LetterTyper {
    constructor(container, paragraphs, onComplete) {
      this.container = container;
      this.paragraphs = paragraphs;
      this.onComplete = onComplete;
      this.timerId = null;
      this.runId = 0;
      this.isTyping = false;
      this.isFinished = false;
      this.cursor = document.createElement("span");
      this.cursor.className = "typing-cursor";
      this.cursor.setAttribute("aria-hidden", "true");
    }

    clearTimer() {
      if (this.timerId !== null) {
        window.clearTimeout(this.timerId);
        this.timerId = null;
      }
    }

    createParagraphElement(index) {
      const p = document.createElement("p");
      if (index === 0) {
        p.className = "letter-salutation";
      } else if (index === this.paragraphs.length - 1) {
        p.className = "letter-closing";
      }
      return p;
    }

    maybeAutoScroll() {
      if (userScrolledAway || !this.cursor.isConnected) return;
      const now = Date.now();
      if (now - lastAutoScrollTime < 220) return;

      const rect = this.cursor.getBoundingClientRect();
      const threshold = window.innerHeight - 135;
      if (rect.bottom > threshold) {
        lastAutoScrollTime = now;
        isAutoScrolling = true;
        window.scrollBy({
          top: rect.bottom - threshold + 36,
          behavior: "smooth"
        });
        window.setTimeout(() => {
          isAutoScrolling = false;
        }, 420);
      }
    }

    start() {
      this.clearTimer();
      this.runId += 1;
      const currentRun = this.runId;

      this.container.innerHTML = "";
      closingOrnament.classList.remove("is-visible");
      skipBtn.disabled = false;
      skipBtn.textContent = "Hiện toàn bộ lời chúc";
      userScrolledAway = false;

      if (prefersReducedMotion) {
        this.finish();
        return;
      }

      this.isTyping = true;
      this.isFinished = false;

      let pIndex = 0;
      let cIndex = 0;
      let currentP = this.createParagraphElement(0);
      let textNode = document.createTextNode("");
      currentP.appendChild(textNode);
      currentP.appendChild(this.cursor);
      this.container.appendChild(currentP);

      const typeNext = () => {
        if (currentRun !== this.runId) return;

        const fullText = this.paragraphs[pIndex];
        if (cIndex < fullText.length) {
          const ch = fullText.charAt(cIndex);
          textNode.data += ch;
          cIndex += 1;

          this.maybeAutoScroll();

          let delay = 30 + Math.round((Math.random() - 0.5) * 14);
          if (ch === "," || ch === ";") {
            delay = 160;
          } else if (ch === "." || ch === "!" || ch === "?") {
            delay = 340;
          }

          this.timerId = window.setTimeout(typeNext, delay);
        } else if (pIndex < this.paragraphs.length - 1) {
          pIndex += 1;
          cIndex = 0;
          this.timerId = window.setTimeout(() => {
            if (currentRun !== this.runId) return;
            currentP = this.createParagraphElement(pIndex);
            textNode = document.createTextNode("");
            currentP.appendChild(textNode);
            currentP.appendChild(this.cursor);
            this.container.appendChild(currentP);
            this.maybeAutoScroll();
            typeNext();
          }, 600);
        } else {
          this.isTyping = false;
          this.isFinished = true;
          this.cursor.style.opacity = "0";
          window.setTimeout(() => {
            if (currentRun === this.runId && this.cursor.parentNode) {
              this.cursor.remove();
            }
          }, 480);
          skipBtn.disabled = true;
          skipBtn.textContent = "Đã hiện toàn bộ lời chúc";
          closingOrnament.classList.add("is-visible");
          if (typeof this.onComplete === "function") {
            this.onComplete();
          }
        }
      };

      this.timerId = window.setTimeout(typeNext, 260);
    }

    finish() {
      this.clearTimer();
      this.runId += 1;
      this.isTyping = false;
      this.isFinished = true;

      this.container.innerHTML = "";
      this.paragraphs.forEach((text, index) => {
        const p = this.createParagraphElement(index);
        p.textContent = text;
        this.container.appendChild(p);
      });

      if (this.cursor.parentNode) {
        this.cursor.remove();
      }
      this.cursor.style.opacity = "1";

      skipBtn.disabled = true;
      skipBtn.textContent = "Đã hiện toàn bộ lời chúc";
      closingOrnament.classList.add("is-visible");

      if (typeof this.onComplete === "function") {
        this.onComplete();
      }
    }
  }

  const typer = new LetterTyper(letterContent, LETTER_PARAGRAPHS, () => {
    petalSystem.burst(18);
  });

  // Track if user scrolls away manually while typing
  window.addEventListener(
    "scroll",
    () => {
      if (!typer.isTyping || isAutoScrolling) return;
      const distanceFromBottom =
        document.documentElement.scrollHeight - (window.scrollY + window.innerHeight);
      userScrolledAway = distanceFromBottom > 260;
    },
    { passive: true }
  );

  // Also detect upward wheel/touch intent immediately
  window.addEventListener(
    "wheel",
    (e) => {
      if (typer.isTyping && e.deltaY < 0) {
        userScrolledAway = true;
      }
    },
    { passive: true }
  );

  /* =========================================
     Open Envelope Transition
     ========================================= */
  function openBirthdayCard() {
    if (isOpened) return;
    isOpened = true;

    // Trigger music synchronously inside click gesture for browser autoplay reliability
    if (audio && audio.paused) {
      playMusicWithFadeIn();
    }

    envelopeTrigger.classList.add("is-opening");
    openBtn.disabled = true;

    window.setTimeout(() => {
      envelopeOverlay.classList.add("is-opened");
      envelopeOverlay.setAttribute("aria-hidden", "true");
      mainContent.classList.add("is-visible");
      mainContent.removeAttribute("aria-hidden");
      document.body.classList.remove("overlay-active");
      petalSystem.burst(20);
    }, 380);

    window.setTimeout(() => {
      typer.start();
    }, 550);
  }

  openBtn.addEventListener("click", (event) => {
    event.stopPropagation();
    openBirthdayCard();
  });

  envelopeTrigger.addEventListener("click", openBirthdayCard);
  envelopeTrigger.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openBirthdayCard();
    }
  });

  /* =========================================
     Letter Controls (Skip / Replay)
     ========================================= */
  skipBtn.addEventListener("click", () => {
    if (!typer.isFinished) {
      typer.finish();
    }
  });

  replayBtn.addEventListener("click", () => {
    userScrolledAway = false;
    typer.start();
    const letterHeader = document.querySelector(".letter-header");
    if (letterHeader) {
      letterHeader.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  /* =========================================
     Polaroid Heart Burst & Lightbox
     ========================================= */
  function openLightbox() {
    lightbox.hidden = false;
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    polaroidCard.focus();
  }

  polaroidCard.addEventListener("click", (event) => {
    const rect = polaroidCard.getBoundingClientRect();
    const x = event.clientX || rect.left + rect.width / 2;
    const y = event.clientY || rect.top + rect.height / 2;
    spawnHearts(x, y, 8);
    openLightbox();
  });

  polaroidCard.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const rect = polaroidCard.getBoundingClientRect();
      spawnHearts(rect.left + rect.width / 2, rect.top + rect.height / 2, 8);
      openLightbox();
    }
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();
