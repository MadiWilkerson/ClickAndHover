/* global $ */

function clamp01(n) {
  return Math.max(0, Math.min(1, n));
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function setActiveNav() {
  const path = window.location.pathname.split("/").pop() || "index.html";
  $(".nav a").each(function () {
    const href = $(this).attr("href");
    if (!href) return;
    const last = href.split("/").pop();
    $(this).toggleClass("is-active", last === path);
  });
}

function mountScrollMeter() {
  if ($(".scroll-meter").length === 0) {
    $("body").prepend('<div class="scroll-meter" aria-hidden="true"></div>');
  }

  function update() {
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
    const progress = clamp01((window.scrollY || doc.scrollTop || 0) / max);
    $(".scroll-meter").css("width", `${(progress * 100).toFixed(2)}%`);
  }

  $(window).on("scroll", update);
  update();
}

function makeSpark($stage, opts = {}) {
  const colors = opts.colors || [
    "rgba(124,92,255,.22)",
    "rgba(45,212,191,.20)",
    "rgba(255,77,109,.18)",
  ];

  const $spark = $('<div class="spark" aria-hidden="true"></div>');
  $spark.css({
    left: `${rand(6, 94)}%`,
    top: `${rand(10, 88)}%`,
    background: pick(colors),
    transform: `rotate(${rand(-18, 22)}deg) scale(${rand(0.9, 1.45)})`,
    opacity: rand(0.7, 1),
  });

  $stage.append($spark); // append
  $spark.hide().fadeIn(220); // fade

  window.setTimeout(() => {
    $spark.fadeOut(260, () => $spark.remove());
  }, Math.floor(rand(650, 1100)));
}

function homeInteractions() {
  const $stage = $("#home-stage");
  const $orb = $("#home-orb");

  $("#btn-fade").on("click", () => {
    $orb.fadeToggle(260); // fade
  });

  $("#btn-animate").on("click", () => {
    const w = $stage.innerWidth() || 600;
    const h = $stage.innerHeight() || 320;
    const x = Math.max(12, Math.floor(rand(12, w - 120)));
    const y = Math.max(54, Math.floor(rand(54, h - 120)));

    $orb
      .stop(true)
      .animate({ left: x, top: y }, 420) // animate
      .animate({ opacity: 0.88 }, 140)
      .animate({ opacity: 1 }, 140);
  });

  $("#btn-toggleclass").on("click", () => {
    $orb.toggleClass("is-ghost"); // toggleClass
    $stage.toggleClass("is-glow");
  });

  $stage.on("mouseenter", () => {
    // hover via mouseenter/mouseleave
    $stage.css("border-color", "rgba(45,212,191,.38)"); // css
    makeSpark($stage, { colors: ["rgba(45,212,191,.22)", "rgba(124,92,255,.18)"] });
  });
  $stage.on("mouseleave", () => {
    $stage.css("border-color", "rgba(255,255,255,.10)");
  });

  $("#btn-append").on("click", () => {
    makeSpark($stage);
  });

  $("#btn-before").on("click", () => {
    // before
    $(".hero").before(
      '<div class="wrap" id="toast-wrap" style="padding-top:12px; padding-bottom:0;">' +
        '<div class="card card-pad" id="toast" style="display:none;">' +
        '<div style="display:flex; align-items:center; justify-content:space-between; gap:12px;">' +
          '<div><strong>Injected with <code>before()</code>.</strong> This banner was added above the hero.</div>' +
          '<button class="btn danger" id="toast-close" type="button">dismiss</button>' +
        "</div>" +
        "</div>" +
      "</div>"
    );

    $("#toast").fadeIn(240);
    $("#toast-close").on("click", () => $("#toast-wrap").fadeOut(200, function () { $(this).remove(); }));
    $("#btn-before").prop("disabled", true).css("opacity", 0.55);
  });

  mountScrollMeter(); // scroll usage on every page
}

function screenInteractions() {
  const $screen = $("#screen");
  const $ambient = $("#ambient");
  const $orb = $("#home-orb");
  let mode = 1;

  function setMode(next) {
    mode = next;
    $(".rail-link").removeClass("is-active");
    $(`.rail-link[data-mode="${mode}"]`).addClass("is-active");

    const presets = {
      1: { a: 260, b: 210, c: 320 },
      2: { a: 40, b: 180, c: 290 },
      3: { a: 310, b: 260, c: 120 },
      4: { a: 190, b: 300, c: 40 },
      5: { a: 120, b: 30, c: 210 },
    };
    const p = presets[mode] || presets[1];
    $ambient.css("filter", `hue-rotate(${p.a}deg) saturate(1.15) contrast(1.05)`);
    $("body").css(
      "background",
      `radial-gradient(1200px 900px at 15% 10%, hsla(${p.a},90%,62%,.34), transparent 60%),
       radial-gradient(1100px 900px at 80% 30%, hsla(${p.b},90%,55%,.22), transparent 60%),
       radial-gradient(800px 600px at 50% 95%, hsla(${p.c},90%,60%,.16), transparent 55%),
       linear-gradient(180deg, var(--bg0), var(--bg1))`
    ); // css
  }

  $(".rail-link").on("click", function (e) {
    e.preventDefault();
    setMode(Number($(this).data("mode")) || 1);
  });

  // click: animate orb + append sparks
  $screen.on("click", function () {
    const w = $screen.innerWidth() || window.innerWidth;
    const h = $screen.innerHeight() || window.innerHeight;
    const x = Math.max(12, Math.floor(rand(12, w - 120)));
    const y = Math.max(12, Math.floor(rand(12, h - 120)));
    $orb.stop(true).animate({ left: x, top: y }, 520); // animate
    makeSpark($ambient);
  });

  // double click: toggleClass mood
  $screen.on("dblclick", function () {
    $orb.toggleClass("is-ghost"); // toggleClass
  });

  // hover: border tint + spark
  $screen.hover(
    () => {
      $ambient.css("opacity", 1);
      makeSpark($ambient, { colors: ["rgba(45,212,191,.20)", "rgba(124,92,255,.18)"] });
    },
    () => {
      $ambient.css("opacity", 0.98);
    }
  ); // hover

  // scroll: subtle fade + hue drift
  $(window).on("scroll", () => {
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
    const p = clamp01((window.scrollY || doc.scrollTop || 0) / max);
    $orb.stop(true).fadeTo(60, 0.45 + 0.55 * (1 - p)); // fade
    $ambient.css("filter", `hue-rotate(${Math.floor(mode * 60 + p * 220)}deg) saturate(1.15) contrast(1.05)`);
  }); // scroll

  // before: first interaction leaves a tiny mark
  window.setTimeout(() => {
    $(".rail").before('<div class="scroll-meter" aria-hidden="true"></div>'); // before
    mountScrollMeter();
  }, 0);

  setMode(1);
}

function galleryInteractions() {
  const $frame = $("#fade-frame");
  const $caption = $("#fade-caption");

  $("#btn-fade-out").on("click", () => $frame.fadeOut(260));
  $("#btn-fade-in").on("click", () => $frame.fadeIn(260));
  $("#btn-fade-swap").on("click", () => {
    $frame.fadeOut(180, () => {
      $caption.text(pick([
        "a quiet blur learns your cursor",
        "light tries on a new color",
        "the image forgets its edges",
        "a shadow becomes a signal",
      ]));
      $frame.css("filter", `hue-rotate(${Math.floor(rand(0, 360))}deg) saturate(1.25)`);
      $frame.fadeIn(220);
    });
  });

  $("#fade-frame").hover(
    () => $frame.css("transform", "scale(1.02)"),
    () => $frame.css("transform", "scale(1)")
  );

  $("#btn-append-line").on("click", () => {
    $("#fade-notes").append(`<div class="mini-pill">+ ${pick(["echo", "afterimage", "drift", "stutter"])}</div>`);
  });

  $("#btn-before-line").on("click", () => {
    $("#fade-notes").before('<p class="small" style="margin:0 0 10px;">(added above with <code>before()</code>)</p>');
    $("#btn-before-line").prop("disabled", true).css("opacity", 0.55);
  });

  mountScrollMeter();
}

function motionInteractions() {
  const $orb = $("#motion-orb");
  const $stage = $("#motion-stage");

  let intervalId = null;

  function stepOnce() {
    const w = $stage.innerWidth() || 640;
    const h = $stage.innerHeight() || 320;
    $orb.stop(true).animate(
      { left: rand(14, w - 110), top: rand(64, h - 120) },
      420
    );
  }

  $("#btn-step").on("click", stepOnce);

  $("#btn-pulse").on("click", () => {
    $orb
      .stop(true)
      .animate({ width: 104, height: 104 }, 160)
      .animate({ width: 86, height: 86 }, 190);
  });

  $("#btn-interval").on("click", function () {
    if (intervalId) return;
    intervalId = window.setInterval(() => {
      stepOnce();
      makeSpark($stage, { colors: ["rgba(255,77,109,.18)", "rgba(124,92,255,.18)"] });
    }, 700); // animate in intervals

    $(this).text("running…").css({ opacity: 0.65, cursor: "not-allowed" });
  });

  $("#btn-stop").on("click", () => {
    if (intervalId) {
      window.clearInterval(intervalId);
      intervalId = null;
    }
    $("#btn-interval").text("interval drift").css({ opacity: 1, cursor: "pointer" });
  });

  $stage.on("mousemove", (e) => {
    const rect = $stage[0].getBoundingClientRect();
    const nx = clamp01((e.clientX - rect.left) / Math.max(1, rect.width));
    const ny = clamp01((e.clientY - rect.top) / Math.max(1, rect.height));
    $stage.css(
      "background",
      `linear-gradient(180deg, rgba(255,255,255,.06), rgba(255,255,255,.04)), radial-gradient(600px 380px at ${Math.floor(nx * 100)}% ${Math.floor(ny * 100)}%, rgba(45,212,191,.14), transparent 60%)`
    ); // css
  });

  mountScrollMeter();
}

function scrollInteractions() {
  const $sky = $("#scroll-sky");
  const $msg = $("#scroll-message");
  const $stack = $("#scroll-stack");

  let lastBand = -1;

  function onScroll() {
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
    const p = clamp01((window.scrollY || doc.scrollTop || 0) / max);

    // css changes on scroll
    const hue = Math.floor(210 + p * 130);
    $sky.css("filter", `hue-rotate(${hue}deg) saturate(1.2)`);

    const band = Math.floor(p * 6);
    if (band !== lastBand) {
      lastBand = band;
      $msg
        .stop(true)
        .fadeOut(120, () => {
          $msg.text(
            pick([
              "scroll writes a new gradient",
              "distance becomes a rhythm",
              "you are drawing with time",
              "the page remembers your speed",
              "gravity flips, softly",
              "arrived: end of drift",
            ])
          );
          $msg.fadeIn(180);
        });

      // append a crumb sometimes
      if (band % 2 === 0) {
        $stack.append(`<div class="mini-pill">band ${band} • ${pick(["glint", "shift", "trace", "bloom"])}</div>`);
      }
    }
  }

  $(window).on("scroll", onScroll); // scroll
  onScroll();

  $("#btn-clear-crumbs").on("click", () => {
    $stack.fadeOut(140, () => {
      $stack.empty().show();
      $stack.append('<div class="mini-pill">cleared</div>');
    });
  });

  $("#scroll-sky").hover(
    () => $("#scroll-sky").toggleClass("is-glow", true),
    () => $("#scroll-sky").toggleClass("is-glow", false)
  );

  mountScrollMeter();
}

$(function () {
  setActiveNav();

  const page = $("body").attr("data-page");
  if (page === "home") homeInteractions();
  if (page === "screen") screenInteractions();
  if (page === "fade") galleryInteractions();
  if (page === "animate") motionInteractions();
  if (page === "scroll") scrollInteractions();
});
