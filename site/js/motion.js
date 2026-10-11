/**
 * CONVÉRTICA — ORQUESTRADOR DE MOVIMENTO (ETHEREAL CLEAN EDITION)
 * Controla Lenis Smooth Scroll, transições por scroll e áudio sutil
 * Referência: Captura de tela 2026-10-11 154315.png
 */

(function () {
  'use strict';

  // 1. ELEMENTOS PRINCIPAIS
  const heroStage = document.getElementById('heroStage');
  const scrollIndicator = document.getElementById('scrollIndicator');
  const footerStage = document.getElementById('footerStage');

  const chapters = [
    { id: 'storyCh1', start: 0.04, end: 0.09 },
    { id: 'storyCh2', start: 0.09, end: 0.15 },
    { id: 'storyCh3', start: 0.15, end: 0.21 },
    { id: 'storyCh4', start: 0.21, end: 0.27 },
    { id: 'storyCh5', start: 0.27, end: 0.33 },
    { id: 'storyCh6', start: 0.33, end: 0.39 },
    { id: 'storyCh7', start: 0.39, end: 0.45 },
    { id: 'storyBig1', start: 0.45, end: 0.51 },
    { id: 'storyBig2', start: 0.51, end: 0.57 },
    { id: 'storyBig3', start: 0.57, end: 0.63 },
    { id: 'storyBig4', start: 0.63, end: 0.69 },
    { id: 'storyCh12', start: 0.69, end: 0.74 },
    { id: 'storyPillar1', start: 0.74, end: 0.79 },
    { id: 'storyPillar2', start: 0.79, end: 0.84 },
    { id: 'storyPillar3', start: 0.84, end: 0.89 },
    { id: 'storyPillar4', start: 0.89, end: 0.94 },
    { id: 'storyCh17', start: 0.94, end: 0.965 }
  ];

  const chapterElements = chapters.map(ch => ({
    ...ch,
    el: document.getElementById(ch.id)
  }));

  // 2. INICIALIZAÇÃO DO LENIS SMOOTH SCROLL (60–120 FPS)
  let lenis = null;

  function initLenis() {
    if (typeof Lenis === 'undefined') {
      console.warn('[CONVÉRTICA] Lenis não disponível.');
      return;
    }

    lenis = new Lenis({
      duration: 1.3,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      touchMultiplier: 1.8,
      infinite: false
    });

    lenis.on('scroll', ({ scroll, limit }) => {
      const p = limit > 0 ? scroll / limit : 0;
      onScrollUpdate(p);
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    console.log('[CONVÉRTICA] Lenis Smooth Scroll ativo.');
  }

  // 3. TRANSIÇÕES POR PROGRESSO DE SCROLL
  function onScrollUpdate(p) {
    // A) Atualizar Câmera 3D
    if (typeof window.update3DCameraScroll === 'function') {
      window.update3DCameraScroll(p);
    }

    // B) Hero Stage
    if (heroStage) {
      if (p <= 0.045) {
        const alpha = 1 - (p / 0.045);
        heroStage.style.opacity = alpha;
        heroStage.style.transform = `translateY(${-p * 600}px)`;
        heroStage.style.pointerEvents = alpha > 0.1 ? 'auto' : 'none';
      } else {
        heroStage.style.opacity = 0;
        heroStage.style.pointerEvents = 'none';
      }
    }

    // C) Scroll Indicator
    if (scrollIndicator) {
      scrollIndicator.style.opacity = p > 0.015 ? 0 : 0.45;
    }

    // D) Capítulos de Storytelling
    chapterElements.forEach(ch => {
      if (!ch.el) return;
      if (p >= ch.start && p <= ch.end) {
        const mid = (ch.start + ch.end) / 2;
        const half = (ch.end - ch.start) / 2;
        const dist = Math.abs(p - mid);
        const factor = Math.max(0, 1 - (dist / half));
        ch.el.style.display = 'block';
        ch.el.style.opacity = factor;
        ch.el.style.filter = `blur(${(1 - factor) * 8}px)`;
        ch.el.style.transform = `translateY(${(1 - factor) * 15}px)`;
      } else {
        ch.el.style.display = 'none';
        ch.el.style.opacity = 0;
      }
    });

    // E) Footer Stage
    if (footerStage) {
      if (p >= 0.965) {
        footerStage.classList.add('active');
        const footAlpha = (p - 0.965) / 0.035;
        footerStage.style.opacity = footAlpha;
      } else {
        footerStage.classList.remove('active');
        footerStage.style.opacity = 0;
      }
    }
  }

  // 4. ÂNCORAS DO HEADER
  const linkAgency = document.getElementById('navLinkAgency');
  const linkLabs = document.getElementById('navLinkLabs');
  const linkContact = document.getElementById('navLinkContact');

  function scrollToRatio(ratio) {
    if (lenis) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      lenis.scrollTo(max * ratio, { duration: 1.4 });
    }
  }

  if (linkAgency) linkAgency.addEventListener('click', (e) => { e.preventDefault(); scrollToRatio(0.45); });
  if (linkLabs) linkLabs.addEventListener('click', (e) => { e.preventDefault(); scrollToRatio(0.74); });
  if (linkContact) linkContact.addEventListener('click', (e) => { e.preventDefault(); openModal(); });

  // 5. MODAL DE CONTATO
  const modal = document.getElementById('contactModal');
  const reimagineBtn = document.getElementById('reimagineBtn');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  function openModal() {
    if (modal) modal.classList.add('open');
  }

  function closeModal() {
    if (modal) modal.classList.remove('open');
  }

  if (reimagineBtn) reimagineBtn.addEventListener('click', openModal);
  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  // 6. BOTÃO DE SOM SUTIL (WEB AUDIO API)
  const soundBtn = document.getElementById('soundToggleBtn');
  let audioCtx = null;
  let isSoundActive = false;
  let osc1 = null;
  let osc2 = null;
  let masterGain = null;

  function toggleSound() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (!isSoundActive) {
      if (audioCtx.state === 'suspended') audioCtx.resume();

      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.035, audioCtx.currentTime + 1.2);
      masterGain.connect(audioCtx.destination);

      osc1 = audioCtx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(528, audioCtx.currentTime);
      osc1.connect(masterGain);
      osc1.start();

      osc2 = audioCtx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(660, audioCtx.currentTime);
      osc2.connect(masterGain);
      osc2.start();

      isSoundActive = true;
      if (soundBtn) soundBtn.classList.add('active');
    } else {
      if (masterGain) {
        masterGain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.4);
        setTimeout(() => {
          if (osc1) osc1.stop();
          if (osc2) osc2.stop();
        }, 400);
      }
      isSoundActive = false;
      if (soundBtn) soundBtn.classList.remove('active');
    }
  }

  if (soundBtn) soundBtn.addEventListener('click', toggleSound);

  // 7. INICIALIZAÇÃO
  function init() {
    initLenis();
    onScrollUpdate(0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
