/* =========================================================
   Clip Studio — Tactile Interactions & Motion Choreography
   File: js/clip-studio.js
   Features:
   - Sticky TOC shadow + live 2px reading progress bar
   - Subtle scroll scale-in for Hero video
   - Element-level staggered scroll reveal per Act
   - Docked 5-step workflow console with sliding indicator
   - Step 4 sub-toggle (Multi-track Editor vs Export Page)
   - Click-to-pause videos + live scrubbable 2px bar + fullscreen
   - Guaranteed off-screen & tab-hidden video auto-pause
   - Linear-style cursor radial spotlight on cards
   - Interactive hover-trace system architecture diagram
========================================================= */

(function () {
    "use strict";

    var prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("cs-motion-ready");

    /* ---------------------------------------------------------
       1. Element-Level Staggered Scroll Reveals
    --------------------------------------------------------- */
    var acts = Array.from(document.querySelectorAll(".cs-act"));

    acts.forEach(function (act) {
        var staggerItems = act.querySelectorAll(".cs-stagger");
        staggerItems.forEach(function (el, idx) {
            el.style.setProperty("--stagger-i", idx);
        });
    });

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        acts.forEach(function (act) { act.classList.add("cs-in"); });
    } else {
        var actObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("cs-in");
                    actObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.06, rootMargin: "0px 0px -8% 0px" });

        acts.forEach(function (act) { actObserver.observe(act); });
    }

    /* ---------------------------------------------------------
       2. Video Playback Helpers (Guaranteed Off-Screen Pause)
    --------------------------------------------------------- */
    var autoVideos = Array.from(document.querySelectorAll("video[data-autoplay]"));
    var videoObserver = null;

    function isVideoVisibleInViewport(video) {
        if (!video) return false;
        if (video.closest(".cs-wf-panel:not(.is-active)") || video.closest(".cs-sub-panel:not(.is-active)")) {
            return false;
        }
        var rect = video.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return false;
        var vh = window.innerHeight || document.documentElement.clientHeight || 0;
        var visibleHeight = Math.min(rect.bottom, vh) - Math.max(rect.top, 0);
        return visibleHeight > Math.min(rect.height * 0.2, 80);
    }

    function playVideoSafely(video) {
        if (!video || video.dataset.userPaused === "true") return;
        if (prefersReducedMotion) {
            video.controls = true;
            return;
        }
        if (!isVideoVisibleInViewport(video)) {
            video.pause();
            return;
        }
        if (video.preload !== "auto") {
            video.preload = "auto";
        }
        var p = video.play();
        if (p && typeof p.catch === "function") {
            p.catch(function () {});
        }
    }

    function syncAllAutoVideos() {
        if (prefersReducedMotion || document.hidden) {
            autoVideos.forEach(function (v) { v.pause(); });
            return;
        }
        autoVideos.forEach(function (v) {
            if (isVideoVisibleInViewport(v)) {
                playVideoSafely(v);
            } else if (!v.paused) {
                v.pause();
            }
        });
    }

    /* ---------------------------------------------------------
       3. Scroll Progress Line, Sticky TOC Shadow & Hero Scale
    --------------------------------------------------------- */
    var tocBar = document.querySelector(".cs-toc-bar");
    var progressFill = document.getElementById("cs-read-progress-fill");
    var heroShell = document.querySelector(".cs-hero-media .cs-video-shell");
    var scrollTicking = false;

    function updateOnScroll() {
        scrollTicking = false;

        var scrollTop = window.scrollY || window.pageYOffset || 0;
        var docHeight = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
        var progress = Math.min(Math.max(scrollTop / docHeight, 0), 1);

        if (progressFill) {
            progressFill.style.transform = "scaleX(" + progress.toFixed(4) + ")";
        }

        // Above the first act (e.g. after jumping back to the top) keep "01" lit.
        if (acts.length && acts[0].getBoundingClientRect().top > window.innerHeight * 0.4) {
            document.querySelectorAll(".cs-toc-link").forEach(function (link, i) {
                link.classList.toggle("is-active", i === 0);
            });
        }

        if (tocBar) {
            var rect = tocBar.getBoundingClientRect();
            tocBar.classList.toggle("is-stuck", rect.top <= 1 && scrollTop > 40);
        }

        if (heroShell && !prefersReducedMotion) {
            var hRect = heroShell.getBoundingClientRect();
            var vh = window.innerHeight || 1;
            var ratio = Math.min(Math.max((vh - hRect.top) / (vh * 0.65), 0), 1);
            var scale = 0.965 + ratio * 0.035;
            heroShell.style.transform = "scale(" + scale.toFixed(4) + ")";
        }

        syncAllAutoVideos();
    }

    window.addEventListener("scroll", function () {
        if (!scrollTicking) {
            scrollTicking = true;
            requestAnimationFrame(updateOnScroll);
        }
    }, { passive: true });

    document.addEventListener("visibilitychange", function () {
        syncAllAutoVideos();
    });

    /* Sticky TOC Active Act Tracking */
    var tocLinks = Array.from(document.querySelectorAll(".cs-toc-link"));
    var trackedSections = tocLinks
        .map(function (link) {
            var id = link.getAttribute("href");
            return id ? document.querySelector(id) : null;
        })
        .filter(Boolean);

    if ("IntersectionObserver" in window && trackedSections.length > 0) {
        var tocObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var activeId = "#" + entry.target.id;
                tocLinks.forEach(function (link) {
                    link.classList.toggle("is-active", link.getAttribute("href") === activeId);
                });
            });
        }, { rootMargin: "-22% 0px -60% 0px", threshold: 0.01 });

        trackedSections.forEach(function (sec) { tocObserver.observe(sec); });
    }

    /* ---------------------------------------------------------
       4. Interactive Video HUD (Click Pause + 2px Scrub + Fullscreen)
    --------------------------------------------------------- */
    var videoShells = Array.from(document.querySelectorAll(".cs-video-shell"));

    function uiText(key, english) {
        return window.portfolioText ? window.portfolioText(key, english) : english;
    }

    videoShells.forEach(function (shell) {
        var video = shell.querySelector("video");
        if (!video) return;

        var hud = document.createElement("div");
        hud.className = "cs-video-hud";

        var toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "cs-vid-btn";
        toggleBtn.textContent = uiText("js.pause", "❚❚ Pause");

        var fsBtn = document.createElement("button");
        fsBtn.type = "button";
        fsBtn.className = "cs-vid-btn";
        fsBtn.setAttribute("aria-label", uiText("js.fullscreenLabel", "Watch the video full screen"));
        fsBtn.textContent = uiText("js.fullscreen", "⤢ Full screen");

        hud.appendChild(toggleBtn);
        if (video.requestFullscreen || video.webkitEnterFullscreen) {
            hud.appendChild(fsBtn);
        }

        var scrub = document.createElement("div");
        scrub.className = "cs-video-scrub";
        scrub.setAttribute("aria-label", uiText("js.scrub", "Click to jump to a point in the video"));
        scrub.innerHTML = '<div class="cs-video-track"><span class="cs-video-bar"></span></div>';
        var bar = scrub.querySelector(".cs-video-bar");

        shell.appendChild(hud);
        shell.appendChild(scrub);

        function syncPlayState() {
            var paused = video.paused;
            shell.classList.toggle("is-paused", paused);
            toggleBtn.textContent = paused ? uiText("js.play", "▶ Play") : uiText("js.pause", "❚❚ Pause");
        }

        function togglePlayback(event) {
            if (event) event.stopPropagation();
            if (video.paused) {
                video.dataset.userPaused = "false";
                if (video.preload !== "auto") video.preload = "auto";
                var p = video.play();
                if (p && p.catch) p.catch(function () {});
            } else {
                video.dataset.userPaused = "true";
                video.pause();
            }
            syncPlayState();
        }

        video.addEventListener("click", togglePlayback);
        toggleBtn.addEventListener("click", togglePlayback);

        fsBtn.addEventListener("click", function (event) {
            event.stopPropagation();
            if (video.requestFullscreen) {
                video.requestFullscreen().catch(function () {});
            } else if (video.webkitEnterFullscreen) {
                video.webkitEnterFullscreen();
            }
        });

        scrub.addEventListener("click", function (event) {
            event.stopPropagation();
            if (!video.duration || isNaN(video.duration)) return;
            var rect = scrub.getBoundingClientRect();
            var ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
            video.currentTime = ratio * video.duration;
            bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
        });

        video.addEventListener("play", syncPlayState);
        video.addEventListener("pause", syncPlayState);
        video.addEventListener("timeupdate", function () {
            if (!video.duration || isNaN(video.duration)) return;
            var ratio = Math.min(Math.max(video.currentTime / video.duration, 0), 1);
            bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
        });
    });

    if (prefersReducedMotion) {
        autoVideos.forEach(function (v) { v.controls = true; });
    } else if ("IntersectionObserver" in window && autoVideos.length > 0) {
        videoObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                var video = entry.target;
                if (entry.isIntersecting && isVideoVisibleInViewport(video)) {
                    playVideoSafely(video);
                } else {
                    video.pause();
                }
            });
        }, { threshold: [0, 0.25] });

        autoVideos.forEach(function (v) { videoObserver.observe(v); });
    }

    /* ---------------------------------------------------------
       5. Docked 5-Step Workflow Console + Sliding Indicator
    --------------------------------------------------------- */
    var tabs = Array.from(document.querySelectorAll("[data-cs-tab]"));
    var panels = Array.from(document.querySelectorAll("[data-cs-panel]"));
    var indicator = document.getElementById("cs-stepper-indicator");
    var prevBtn = document.getElementById("cs-step-prev");
    var nextBtn = document.getElementById("cs-step-next");
    var currentStep = 0;

    function positionIndicator() {
        var activeTab = tabs[currentStep];
        if (!indicator || !activeTab) return;
        indicator.style.width = activeTab.offsetWidth + "px";
        indicator.style.transform = "translateX(" + activeTab.offsetLeft + "px)";
    }

    function setWorkflowStep(index) {
        if (tabs.length === 0 || panels.length === 0) return;

        currentStep = (index + panels.length) % panels.length;

        tabs.forEach(function (tab, i) {
            var active = i === currentStep;
            tab.classList.toggle("is-active", active);
            tab.setAttribute("aria-selected", String(active));
        });

        panels.forEach(function (panel, i) {
            var active = i === currentStep;
            panel.classList.toggle("is-active", active);
            panel.hidden = !active;

            panel.querySelectorAll("video[data-autoplay]").forEach(function (video) {
                if (videoObserver) {
                    videoObserver.unobserve(video);
                    videoObserver.observe(video);
                }
                if (active && isVideoVisibleInViewport(video)) {
                    playVideoSafely(video);
                } else {
                    video.pause();
                }
            });
        });

        positionIndicator();
    }

    tabs.forEach(function (tab, i) {
        tab.addEventListener("click", function () {
            setWorkflowStep(i);
        });
    });

    if (prevBtn) {
        prevBtn.addEventListener("click", function () {
            setWorkflowStep(currentStep - 1);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener("click", function () {
            setWorkflowStep(currentStep + 1);
        });
    }

    window.addEventListener("resize", function () {
        positionIndicator();
        syncAllAutoVideos();
    });
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(positionIndicator);
    }
    setWorkflowStep(0);
    updateOnScroll();

    /* Step 4 Inner Sub-Toggle (Multi-Track Editor vs Export Page) */
    var subButtons = Array.from(document.querySelectorAll("[data-step4-btn]"));
    var subPanels = Array.from(document.querySelectorAll("[data-step4-panel]"));

    subButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
            var targetKey = btn.dataset.step4Btn;
            subButtons.forEach(function (b) {
                b.classList.toggle("is-active", b === btn);
            });
            subPanels.forEach(function (panel) {
                var active = panel.dataset.step4Panel === targetKey;
                panel.classList.toggle("is-active", active);
                panel.querySelectorAll("video[data-autoplay]").forEach(function (v) {
                    if (videoObserver) {
                        videoObserver.unobserve(v);
                        videoObserver.observe(v);
                    }
                    if (active && isVideoVisibleInViewport(v)) {
                        playVideoSafely(v);
                    } else {
                        v.pause();
                    }
                });
            });
        });
    });

    /* ---------------------------------------------------------
       6. Cursor Radial Spotlight on Cards
    --------------------------------------------------------- */
    if (!prefersReducedMotion) {
        document.querySelectorAll(".cs-spotlight-card").forEach(function (card) {
            card.addEventListener("mousemove", function (event) {
                var rect = card.getBoundingClientRect();
                card.style.setProperty("--mx", (event.clientX - rect.left) + "px");
                card.style.setProperty("--my", (event.clientY - rect.top) + "px");
            });
        });
    }

    /* ---------------------------------------------------------
       7. Interactive Hover-Trace Architecture Diagram
    --------------------------------------------------------- */
    var archCard = document.querySelector(".cs-arch-card");
    if (archCard) {
        var archItems = Array.from(archCard.querySelectorAll("[data-arch-id]"));

        function clearTrace() {
            archCard.classList.remove("is-tracing");
            archItems.forEach(function (el) { el.classList.remove("is-lit"); });
        }

        function highlightTrace(sourceEl) {
            var selfId = sourceEl.dataset.archId;
            var linked = (sourceEl.dataset.archLinks || "").split(/\s+/).filter(Boolean);
            var activeSet = new Set([selfId].concat(linked));

            archCard.classList.add("is-tracing");
            archItems.forEach(function (el) {
                el.classList.toggle("is-lit", activeSet.has(el.dataset.archId));
            });
        }

        archItems.forEach(function (el) {
            if (!el.classList.contains("cs-arch-connector")) {
                el.setAttribute("tabindex", "0");
            }
            el.addEventListener("mouseenter", function () { highlightTrace(el); });
            el.addEventListener("focus", function () { highlightTrace(el); });
            el.addEventListener("mouseleave", clearTrace);
            el.addEventListener("blur", clearTrace);
        });
    }
})();
