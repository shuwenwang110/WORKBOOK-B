/* Rainbow Cat cursor mode
   This keeps the uploaded p5 trail logic, but runs it as a reusable overlay.
   Public API:
   window.RainbowCatCursor.activate()
   window.RainbowCatCursor.deactivate()
*/

(() => {
  let active = false;
  let sketchInstance = null;
  let clearTrail = null;
  let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, px: window.innerWidth / 2, py: window.innerHeight / 2, moved: false };

  document.addEventListener("mousemove", event => {
    mouse.px = mouse.x;
    mouse.py = mouse.y;
    mouse.x = event.clientX;
    mouse.y = event.clientY;
    mouse.moved = true;
  });

  function initRainbowCat() {
    if (sketchInstance || !window.p5) return;

    sketchInstance = new p5((p) => {
      let rainbowTrail = [];
      let t = 0;

      p.setup = function () {
        const canvas = p.createCanvas(p.windowWidth, p.windowHeight);
        canvas.id("rainbowCatCanvas");
        p.clear();
      };

      p.draw = function () {
        p.clear();

        let speed = p.dist(mouse.x, mouse.y, mouse.px, mouse.py);

        // 鼠标只要移动就显示轨迹
        if (active && mouse.moved && speed > 0.5) {
          let brushSize = p.map(speed, 0, 20, 2, 20);
          brushSize = p.constrain(brushSize, 2, 40);

          let r = 200 + 55 * p.sin(t);
          let g = 200 + 55 * p.sin(t + 2);
          let b = 200 + 55 * p.sin(t + 4);

          rainbowTrail.push({
            x1: mouse.px,
            y1: mouse.py,
            x2: mouse.x,
            y2: mouse.y,
            size: brushSize,
            r: r,
            g: g,
            b: b,
            alpha: 255
          });

          t += 0.05;
        }

        for (let i = 0; i < rainbowTrail.length; i++) {
          let trailPoint = rainbowTrail[i];

          p.stroke(trailPoint.r, trailPoint.g, trailPoint.b, trailPoint.alpha);
          p.strokeWeight(trailPoint.size);
          p.strokeCap(p.ROUND);
          p.line(trailPoint.x1, trailPoint.y1, trailPoint.x2, trailPoint.y2);

          trailPoint.alpha -= 4;
        }

        rainbowTrail = rainbowTrail.filter(trailPoint => trailPoint.alpha > 0);
      };

      p.windowResized = function () {
        p.resizeCanvas(p.windowWidth, p.windowHeight);
        p.clear();
      };

      clearTrail = function () {
        rainbowTrail = [];
        p.clear();
      };
    });
  }

  function activate() {
    initRainbowCat();
    active = true;
    document.body.classList.add("rainbow-cat-mode");
  }

  function deactivate() {
    active = false;
    clearTrail?.();
    document.body.classList.remove("rainbow-cat-mode");
  }

  function init() {
    initRainbowCat();
    window.RainbowCatCursor = {
      activate,
      deactivate,
      clear: () => clearTrail?.()
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
