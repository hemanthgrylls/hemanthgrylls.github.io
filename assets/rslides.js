/* Research areas slideshow: auto-advancing, one-slide-at-a-time. */
(function () {
  "use strict";

  function initSlides() {
    var track = document.getElementById("rslides-track");
    if (!track || !track.children.length) return;
    var slides = track.children;
    var n = slides.length;
    var dots = document.querySelectorAll("#rslides-dots .r-dot");
    var areaEl = document.getElementById("rslides-area");
    var creditEl = document.getElementById("rslides-credit");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var idx = 0;
    var paused = false;

    function setVideoPlaying(slide, playing) {
      var v = slide.querySelector("video");
      if (!v) return;
      if (playing && !reduce) {
        try { v.currentTime = 0; } catch (e) {}
        v.play && v.play().catch(function () {});
      } else {
        v.pause && v.pause();
      }
    }

    function renderArea(slide) {
      if (!areaEl) return;
      areaEl.classList.toggle("on-light", slide.getAttribute("data-area-light-bg") === "true");
      areaEl.innerHTML = "";
      var link = slide.getAttribute("data-link");
      if (link) {
        var a = document.createElement("a");
        a.className = "rslide-link";
        a.href = link;
        a.target = "_blank";
        a.rel = "noopener";
        a.setAttribute("aria-label", "Watch the full video on YouTube");
        a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14 21 3"/></svg>';
        areaEl.appendChild(a);
      }
      areaEl.appendChild(document.createTextNode(slide.getAttribute("data-area") || ""));
    }

    function renderCredit(slide) {
      if (!creditEl) return;
      creditEl.innerHTML = "";
      var credit = slide.getAttribute("data-credit");
      var text = slide.getAttribute("data-credit-text");
      if (credit) {
        var a = document.createElement("a");
        a.href = credit;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = text || "Chandravamsi et al. APS-DFD gallery of fluid motion";
        creditEl.appendChild(a);
      } else if (text) {
        creditEl.appendChild(document.createTextNode(text));
      }
      var extraLink = slide.getAttribute("data-credit-extra-link");
      var extraText = slide.getAttribute("data-credit-extra-text");
      if (extraLink && extraText) {
        if (credit || text) creditEl.appendChild(document.createTextNode(" · "));
        var b = document.createElement("a");
        b.href = extraLink;
        b.target = "_blank";
        b.rel = "noopener";
        b.textContent = extraText;
        creditEl.appendChild(b);
      }
    }

    function go(i) {
      setVideoPlaying(slides[idx], false);
      idx = (i + n) % n;
      track.style.transform = "translateX(-" + slides[idx].offsetLeft + "px)";
      for (var k = 0; k < dots.length; k++) dots[k].classList.toggle("is-active", k === idx);
      renderArea(slides[idx]);
      renderCredit(slides[idx]);
      setVideoPlaying(slides[idx], true);
    }

    setVideoPlaying(slides[0], true);

    var box = document.getElementById("rslides");
    if (box) {
      box.addEventListener("mouseenter", function () { paused = true; });
      box.addEventListener("mouseleave", function () { paused = false; });
    }

    var prev = document.getElementById("rslides-prev");
    var next = document.getElementById("rslides-next");
    if (prev) prev.addEventListener("click", function () { go(idx - 1); });
    if (next) next.addEventListener("click", function () { go(idx + 1); });

    for (var d = 0; d < dots.length; d++) {
      (function (i) { dots[i].addEventListener("click", function () { go(i); }); })(d);
    }

    if (!reduce) {
      for (var s = 0; s < n; s++) {
        (function (i) {
          var v = slides[i].querySelector("video");
          if (!v) return;
          v.addEventListener("ended", function () {
            if (i !== idx) return;
            if (paused) {
              try { v.currentTime = 0; } catch (e) {}
              v.play && v.play().catch(function () {});
            } else {
              go(idx + 1);
            }
          });
        })(s);
      }
    } else {
      setInterval(function () {
        if (paused) return;
        go(idx + 1);
      }, 6000);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSlides);
  } else {
    initSlides();
  }
}());
