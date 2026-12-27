(function () {
  'use strict';

  // Config & Timings (tuneable)
  const WELCOME_ENABLED = true;
  const INCLUDE_DR = true; // Official name: "Dr. Anam’s Dental"
  const SKIP_FOR_SEARCH_REFERRALS = false;
  // Shortened Nov 2026: about 1.6 s in total (was 2.0 s plus up to 0.6 s font wait).
  // Same choreography (name rises, holds, curtains part), just tighter.
  const TIME_TEXT_ENTER = 0.34;
  const TIME_TEXT_STAGGER = 0.05;
  const TIME_HOLD_START = 0.49;
  const TIME_TEXT_EXIT = 0.20;
  const TIME_EXIT_STAGGER = 0.025;
  const TIME_EXIT_START = 0.85;
  const TIME_PANELS_PART = 0.66;
  const TIME_PANELS_START = 0.95;
  const TIME_EVENT_OPENING = 1.10;
  const TIME_TOTAL_CLEANUP = 1.62;
  const FONT_WAIT_MS = 400;
  const HARD_TIMEOUT_MS = 5000;

  // 1. Skip Checks
  if (!WELCOME_ENABLED || !window.matchMedia || !window.matchMedia('(max-width: 767px)').matches) return;
  const p = window.location.pathname;
  if (p !== '/' && !p.endsWith('/index.html') && !p.endsWith('/index') && p !== '') return;
  if (window.location.hash && window.location.hash.length > 1) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const isTest = new URLSearchParams(window.location.search).get('welcome') === '1';
  if (!isTest) {
    try { if (sessionStorage.getItem('dr_anam_welcome_seen')) return; } catch (e) {}
    if (document.referrer) {
      try { if (new URL(document.referrer).origin === window.location.origin) return; } catch (e) {}
      if (SKIP_FOR_SEARCH_REFERRALS) {
        try { if (/google|bing|duckduckgo|yahoo/i.test(new URL(document.referrer).hostname)) return; } catch (e) {}
      }
    }
  }

  try { sessionStorage.setItem('dr_anam_welcome_seen', '1'); } catch (e) {}
  window.__welcomeCurtainActive = true;

  // 2. Pre-Body Injection (Zero Flash)
  const css = '#welcome-splash{position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;z-index:1000000;overflow:hidden;pointer-events:auto;touch-action:none;overscroll-behavior:none;-webkit-user-select:none;user-select:none}' +
    '.welcome-panel{position:absolute;top:0;bottom:0;width:calc(50% + 1px);height:100%;background:#11100C;overflow:hidden;z-index:1}' +
    '#welcome-panel-left{left:0}#welcome-panel-right{right:0}' +
    '.welcome-shade-l,.welcome-shade-r{position:absolute;top:0;bottom:0;width:24px;pointer-events:none}' +
    '.welcome-shade-l{right:0;background:linear-gradient(to left,rgba(0,0,0,.12),transparent)}' +
    '.welcome-shade-r{left:0;background:linear-gradient(to right,rgba(0,0,0,.12),transparent)}' +
    '#welcome-text{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:2;pointer-events:none;text-align:center;padding:env(safe-area-inset-top,24px) 24px env(safe-area-inset-bottom,24px);box-sizing:border-box}' +
    '.welcome-mask{overflow:hidden;display:block;padding:8px 16px;margin:-8px -16px}' +
    '.welcome-icon-mask{padding:4px 16px;margin:-4px -16px}' +
    '.welcome-line{display:block;line-height:1.08;transform:translate3d(0,120%,0);opacity:0;will-change:transform,opacity}' +
    '.welcome-tooth-icon{width:auto;height:clamp(62px,18vw,78px);display:block;margin:0 auto clamp(.85rem,2.2vh,1.35rem);filter:drop-shadow(0 2px 10px rgba(0,0,0,.45))}' +
    '.welcome-eyebrow{font-family:"Radio Canada",sans-serif;font-weight:400;font-size:clamp(.95rem,3.8vw,1.15rem);letter-spacing:.12em;color:rgba(243,239,236,.72);margin-bottom:.45rem}' +
    '.welcome-name{font-family:"Libre Caslon Site",Georgia,serif;font-weight:400;color:#F3EFEC;font-size:clamp(2rem,8.8vw,3.05rem);line-height:1.08}';

  const styleEl = document.createElement('style');
  styleEl.id = 'welcome-styles';
  styleEl.textContent = css;

  const brandName = INCLUDE_DR ? 'Dr. Anam\u2019s' : 'Anam\u2019s';

  const overlay = document.createElement('div');
  overlay.id = 'welcome-splash';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.innerHTML = '<div id="welcome-panel-left" class="welcome-panel"><div class="welcome-shade-l"></div></div>' +
    '<div id="welcome-panel-right" class="welcome-panel"><div class="welcome-shade-r"></div></div>' +
    '<div id="welcome-text">' +
      '<div class="welcome-mask welcome-icon-mask">' +
        '<div class="welcome-line">' +
          '<svg class="welcome-tooth-icon" viewBox="0 0 690 1006" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
            '<path fill="#F3EFEC" d="M348 73C412 73 463 19 532 21C620 24 693 118 679 252C670 336 629 425 605 507C583 583 573 662 563 740C553 816 544 896 534 973C532 985 522 994 509 994C499 994 490 987 487 977C467 916 449 854 428 793C405 727 379 663 361 596C359 591 354 587 349 587C344 587 339 590 338 595C318 661 299 727 284 794C270 854 259 914 247 975C245 986 234 994 223 994C212 994 202 986 200 975C183 895 165 814 148 734C131 655 113 577 88 501C61 420 19 324 11 238C-2 99 76 7 164 9C234 11 280 73 348 73Z"/>' +
            '<path fill="#D2C9C0" d="M355 585C357 583 359 581 361 579C441 493 523 398 523 281C523 181 441 129 349 83L349 73C379 73 407 60 435 48C465 34 496 20 532 21C620 24 693 118 679 252C670 336 629 425 605 507C583 583 573 662 563 740C553 816 544 896 534 973C532 985 522 994 509 994C499 994 490 987 487 977C467 916 449 854 428 793C405 727 379 663 361 596C360 594 359 591 357 590Z"/>' +
            '<path fill="#A18667" fill-rule="evenodd" d="M348 67C412 67 463 14 532 15C623 17 700 115 685 253C676 337 635 426 611 509C589 585 579 663 569 741C559 817 550 897 540 974C538 989 525 1001 509 1000C496 1000 486 991 482 979C462 918 443 856 422 795C399 729 373 665 355 597C354 595 352 593 349 593C346 593 344 595 343 597C323 663 305 728 290 795C276 855 265 916 253 976C250 990 237 1000 222 1000C209 1000 197 990 194 976C177 896 160 815 142 735C125 656 107 579 82 503C55 421 13 326 5 239C-9 95 73 -1 164 3C234 6 280 67 348 67ZM348 102C400 102 445 63 501 71C562 81 619 147 601 278C593 341 567 425 551 492C533 572 524 653 519 735C514 812 513 889 509 966C509 967 508 968 507 968C506 968 505 968 505 967C486 907 467 846 447 786C424 721 398 657 380 591C376 576 363 566 348 566C334 566 321 576 317 589C297 656 266 718 249 786C234 845 231 906 222 966C222 967 221 968 220 968C219 968 218 967 218 966C201 888 185 808 167 729C150 650 133 571 107 495C80 416 38 320 31 237C20 112 86 31 163 32C235 32 278 102 348 102Z"/>' +
          '</svg>' +
        '</div>' +
      '</div>' +
      '<div class="welcome-mask"><span class="welcome-line welcome-eyebrow">Welcome to</span></div>' +
      '<div class="welcome-mask"><span class="welcome-line welcome-name">' + brandName + '</span></div>' +
      '<div class="welcome-mask"><span class="welcome-line welcome-name">Dental</span></div>' +
    '</div>';

  const root = document.documentElement;
  root.appendChild(styleEl);
  root.appendChild(overlay);
  root.style.overflow = 'hidden';

  const lockBody = () => { if (document.body) document.body.style.overflow = 'hidden'; };
  if (document.body) lockBody();
  else document.addEventListener('DOMContentLoaded', lockBody, { once: true });
  overlay.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  // 3. Cleanup
  let isCleanedUp = false;
  function cleanup() {
    if (isCleanedUp) return;
    isCleanedUp = true;
    root.style.overflow = '';
    if (document.body) document.body.style.overflow = '';
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    if (styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
    if (window.lenis && typeof window.lenis.start === 'function') {
      try { window.lenis.start(); } catch (e) {}
    }
    if (window.ScrollTrigger && typeof window.ScrollTrigger.refresh === 'function') {
      try { window.ScrollTrigger.refresh(); } catch (e) {}
    }
    try { window.dispatchEvent(new CustomEvent('welcome:done')); } catch (e) {}
  }

  setTimeout(cleanup, HARD_TIMEOUT_MS);
  window.addEventListener('pageshow', (e) => { if (e.persisted) cleanup(); });

  // 4. Waiting & Timeline
  function waitForFont() {
    return (document.fonts && document.fonts.load)
      ? Promise.race([document.fonts.load('500 1rem "Libre Caslon Site"'), new Promise((r) => setTimeout(r, FONT_WAIT_MS))])
      : Promise.resolve();
  }

  function waitForGSAP() {
    return new Promise((resolve) => {
      if (window.gsap) return resolve(window.gsap);
      const start = Date.now(), iv = setInterval(() => {
        if (window.gsap) { clearInterval(iv); resolve(window.gsap); }
        else if (Date.now() - start > 3000) { clearInterval(iv); resolve(null); }
      }, 50);
    });
  }

  async function initAnimation() {
    try {
      await waitForFont();
      const gsap = await waitForGSAP();
      const lines = overlay.querySelectorAll('.welcome-line');
      const pLeft = overlay.querySelector('#welcome-panel-left');
      const pRight = overlay.querySelector('#welcome-panel-right');
      const shades = overlay.querySelectorAll('.welcome-shade-l, .welcome-shade-r');

      if (!gsap) {
        runFallback(lines, pLeft, pRight, shades);
        return;
      }

      gsap.set(lines, { yPercent: 120, y: 0, opacity: 0 });
      gsap.set([pLeft, pRight], { xPercent: 0, x: 0 });
      pLeft.style.willChange = 'transform';
      pRight.style.willChange = 'transform';

      const tl = gsap.timeline({ onComplete: cleanup });
      tl.to(lines, { yPercent: 0, opacity: 1, duration: TIME_TEXT_ENTER, stagger: TIME_TEXT_STAGGER, ease: 'power3.out' }, 0)
        .to(lines, { yPercent: -120, opacity: 0, duration: TIME_TEXT_EXIT, stagger: TIME_EXIT_STAGGER, ease: 'power2.in' }, TIME_EXIT_START)
        .to(pLeft, { xPercent: -101, duration: TIME_PANELS_PART, ease: 'power4.inOut' }, TIME_PANELS_START)
        .to(pRight, { xPercent: 101, duration: TIME_PANELS_PART, ease: 'power4.inOut' }, TIME_PANELS_START)
        .to(shades, { opacity: 0, duration: 0.34, ease: 'power2.out' }, TIME_PANELS_START)
        .call(() => {
          try { window.dispatchEvent(new CustomEvent('welcome:opening')); } catch (e) {}
        }, null, TIME_EVENT_OPENING);

      let skipped = false;
      const skip = () => {
        if (skipped || isCleanedUp) return;
        if (tl.time() < TIME_PANELS_START) {
          skipped = true;
          gsap.killTweensOf(lines);
          gsap.to(lines, {
            yPercent: -120, opacity: 0, duration: 0.12, ease: 'power2.in', overwrite: true,
            onComplete: () => { tl.seek(TIME_PANELS_START); tl.play(); }
          });
        }
      };
      overlay.addEventListener('click', skip);
      overlay.addEventListener('touchend', skip, { passive: true });
    } catch (e) {
      cleanup();
    }
  }

  function runFallback(lines, pLeft, pRight, shades) {
    try {
      const anim = (el, kf, opt) => el.animate(kf, Object.assign({ fill: 'forwards' }, opt));
      lines.forEach((l, i) => anim(l, [{ transform: 'translate3d(0,120%,0)', opacity: 0 }, { transform: 'translate3d(0,0,0)', opacity: 1 }], { duration: TIME_TEXT_ENTER * 1000, delay: i * TIME_TEXT_STAGGER * 1000, easing: 'cubic-bezier(.215,.61,.355,1)' }));
      setTimeout(() => {
        lines.forEach((l, i) => anim(l, [{ transform: 'translate3d(0,0,0)', opacity: 1 }, { transform: 'translate3d(0,-120%,0)', opacity: 0 }], { duration: TIME_TEXT_EXIT * 1000, delay: i * TIME_EXIT_STAGGER * 1000, easing: 'cubic-bezier(.55,.055,.675,.19)' }));
      }, TIME_EXIT_START * 1000);
      setTimeout(() => {
        anim(pLeft, [{ transform: 'none' }, { transform: 'translate3d(-101%,0,0)' }], { duration: TIME_PANELS_PART * 1000, easing: 'cubic-bezier(.77,0,.175,1)' });
        anim(pRight, [{ transform: 'none' }, { transform: 'translate3d(101%,0,0)' }], { duration: TIME_PANELS_PART * 1000, easing: 'cubic-bezier(.77,0,.175,1)' });
        shades.forEach(s => anim(s, [{ opacity: 1 }, { opacity: 0 }], { duration: 400 }));
      }, TIME_PANELS_START * 1000);
      setTimeout(() => { try { window.dispatchEvent(new CustomEvent('welcome:opening')); } catch (e) {} }, TIME_EVENT_OPENING * 1000);
      setTimeout(cleanup, TIME_TOTAL_CLEANUP * 1000);
    } catch (e) {
      cleanup();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAnimation, { once: true });
  else initAnimation();
})();
