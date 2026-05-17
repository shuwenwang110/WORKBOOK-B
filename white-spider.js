/* White Spider cursor mode
   Based on the uploaded black spider p5 sketch.
   Only the spider colour is changed from black to white for the star background.
   Public API:
   window.WhiteSpiderCursor.activate()
   window.WhiteSpiderCursor.deactivate()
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

  function initWhiteSpider() {
    if (sketchInstance || !window.p5) return;

    sketchInstance = new p5((p) => {
      let trail = [];

      p.setup = function () {
        const canvas = p.createCanvas(p.windowWidth, p.windowHeight);
        canvas.id("whiteSpiderCanvas");
        p.noCursor(); // 隐藏鼠标箭头
        p.clear();
      };

      p.draw = function () {
        p.clear();

        let speed = p.dist(mouse.x, mouse.y, mouse.px, mouse.py);

        if (active && mouse.moved && speed > 0.5) {
          let jitterX = p.random(-10, 10);
          let jitterY = p.random(-10, 10);

          let dot = {
            x: mouse.x + jitterX,
            y: mouse.y + jitterY,
            size: p.random(6, 14),
            alpha: 255
          };

          trail.push(dot);
        }

        if (trail.length > 80) {
          trail.shift();
        }

        p.strokeWeight(0.8);

        for (let i = 1; i < trail.length; i++) {
          let p1 = trail[i - 1];
          let p2 = trail[i];

          let lineAlpha = p.min(p1.alpha, p2.alpha) * 0.5;
          p.stroke(255, lineAlpha);
          p.line(p1.x, p1.y, p2.x, p2.y);
        }

        p.noStroke();

        for (let i = 0; i < trail.length; i++) {
          let dotPoint = trail[i];

          p.fill(255, dotPoint.alpha);
          p.ellipse(dotPoint.x, dotPoint.y, dotPoint.size, dotPoint.size);

          dotPoint.alpha -= 4;
        }

        trail = trail.filter(dotPoint => dotPoint.alpha > 0);
      };

      p.windowResized = function () {
        p.resizeCanvas(p.windowWidth, p.windowHeight);
        p.clear();
      };

      clearTrail = function () {
        trail = [];
        p.clear();
      };
    });
  }

  function activate() {
    initWhiteSpider();
    active = true;
    document.body.classList.add("white-spider-mode");
  }

  function deactivate() {
    active = false;
    clearTrail?.();
    document.body.classList.remove("white-spider-mode");
  }

  function init() {
    initWhiteSpider();
    window.WhiteSpiderCursor = {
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
