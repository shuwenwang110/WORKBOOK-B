/* Reusable star background + custom cursor
   Put these two lines in any HTML page:
   <link rel="stylesheet" href="space-effects.css" />
   <script src="space-effects.js" defer></script>

   Optional config before loading this file:
   <script>
     window.SpaceEffectsConfig = {
       trailCount: 10,
       starLayers: [
         { speed: 0.02, count: 80 },
         { speed: 0.05, count: 60 },
         { speed: 0.08, count: 40 }
       ]
     };
   </script>
*/

(() => {
  const config = {
    stars: true,
    cursor: true,
    light: true,
    trailCount: 10,
    followEase: 0.08,
    starLayers: [
      { speed: 0.02, count: 80 },
      { speed: 0.05, count: 60 },
      { speed: 0.08, count: 40 }
    ],
    ...(window.SpaceEffectsConfig || {})
  };

  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let mouseX = targetX;
  let mouseY = targetY;

  document.addEventListener("mousemove", event => {
    targetX = event.clientX;
    targetY = event.clientY;
  });

  function createElementIfMissing(selector, tagName, setup) {
    let element = document.querySelector(selector);
    if (!element) {
      element = document.createElement(tagName);
      setup?.(element);
      document.body.prepend(element);
    }
    return element;
  }

  function setupLight() {
    if (!config.light) return;
    const light = createElementIfMissing("#light", "div", el => {
      el.id = "light";
    });

    window.addEventListener("load", () => {
      setTimeout(() => {
        light.style.opacity = "0";
      }, 100);
    });
  }

  function setupStars() {
    if (!config.stars) return;

    const canvas = createElementIfMissing("#starsCanvas", "canvas", el => {
      el.id = "starsCanvas";
    });
    const ctx = canvas.getContext("2d");
    const layers = config.starLayers.map(layer => ({ ...layer, stars: [] }));

    function resizeStars() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    function buildStars() {
      layers.forEach(layer => {
        layer.stars = [];
        for (let i = 0; i < layer.count; i++) {
          layer.stars.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            size: Math.random() * 1.2 + 0.3,
            twinkleOffset: Math.random() * Math.PI * 2
          });
        }
      });
    }

    function smoothFollow() {
      mouseX += (targetX - mouseX) * config.followEase;
      mouseY += (targetY - mouseY) * config.followEase;
    }

    function drawStars() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      smoothFollow();
      layers.forEach(layer => {
        layer.stars.forEach(star => {
          const offsetX = (mouseX - window.innerWidth / 2) * layer.speed;
          const offsetY = (mouseY - window.innerHeight / 2) * layer.speed;
          const twinkle = 0.5 + 0.5 * Math.sin(Date.now() * 0.001 + star.twinkleOffset);
          ctx.beginPath();
          ctx.arc(star.x + offsetX, star.y + offsetY, star.size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,255,255,${0.5 + twinkle * 0.5})`;
          ctx.fill();
        });
      });
      requestAnimationFrame(drawStars);
    }

    resizeStars();
    buildStars();
    drawStars();

    window.addEventListener("resize", () => {
      resizeStars();
      buildStars();
    });

    window.SpaceEffects = {
      ...(window.SpaceEffects || {}),
      rebuildStars: buildStars,
      resizeStars
    };
  }

  function setupCursor() {
    if (!config.cursor) return;

    const cursor = createElementIfMissing(".cursor", "div", el => {
      el.className = "cursor";
    });

    const trails = [];
    for (let i = 0; i < config.trailCount; i++) {
      const trail = document.createElement("div");
      trail.className = "trail";
      document.body.appendChild(trail);
      trails.push({ el: trail, x: targetX, y: targetY });
    }

    document.addEventListener("mousemove", event => {
      cursor.style.left = event.clientX + "px";
      cursor.style.top = event.clientY + "px";
      trails[0].x = event.clientX;
      trails[0].y = event.clientY;
    });

    function animateCursor() {
      for (let i = trails.length - 1; i > 0; i--) {
        trails[i].x += (trails[i - 1].x - trails[i].x) * 0.5;
        trails[i].y += (trails[i - 1].y - trails[i].y) * 0.5;
      }

      trails.forEach((trail, i) => {
        const scale = 1 - i / config.trailCount;
        const opacity = 1 - i / config.trailCount;
        trail.el.style.width = 10 * scale + "px";
        trail.el.style.height = 10 * scale + "px";
        trail.el.style.opacity = opacity;
        trail.el.style.left = trail.x + "px";
        trail.el.style.top = trail.y + "px";
      });

      requestAnimationFrame(animateCursor);
    }

    animateCursor();
  }

  function init() {
    setupLight();
    setupStars();
    setupCursor();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
