/* =========================================================
   Project Detail Page Script
   File: js/project-detail.js
   Purpose:
   - Sync project metadata, category, tags, and per-project
     theme automatically from projects-data.js
   - Enhance screenshot gallery with scroll controls and
     fullscreen lightbox (with Prev/Next & keyboard support)
========================================================= */

let lightboxImages = [];
let lightboxCurrentIndex = 0;

document.addEventListener("DOMContentLoaded", function () {
    renderProjectDetailMeta();
    enhanceScreenshotGallery();
    enhanceStoryImages();
    initHeroReveal();
    initRevealObserver();
});

function renderProjectDetailMeta() {
    if (typeof getProjectByDetailPath !== "function") {
        return;
    }

    const project = getProjectByDetailPath(window.location.pathname);

    if (!project) {
        return;
    }

    const theme = getProjectTheme(project);
    const mainElement = document.querySelector("main");

    if (mainElement) {
        mainElement.setAttribute("data-theme", theme);
    }

    const titleElement = document.getElementById("project-detail-title");
    const metaElement = document.getElementById("project-detail-meta");
    const tagContainer = document.getElementById("project-detail-tags");
    const technologyContainer = document.getElementById("project-technology-tags");

    if (titleElement) {
        const revealLine = titleElement.querySelector(".reveal-line");
        if (revealLine) {
            revealLine.textContent = project.title;
        } else {
            titleElement.textContent = project.title;
        }
    }

    if (metaElement) {
        metaElement.innerHTML = `<span class="category-badge-dot" aria-hidden="true"></span>${escapeHtml(createMetaText(project))}`;
    }

    const taglineElement = document.getElementById("project-detail-tagline");
    if (taglineElement) {
        if (project.tagline) {
            taglineElement.textContent = project.tagline;
        } else {
            taglineElement.remove();
        }
    }

    if (tagContainer) {
        tagContainer.innerHTML = createDetailTagLinks(project.tags, theme);
    }

    if (technologyContainer) {
        technologyContainer.innerHTML = createDetailTagLinks(project.tags, theme);
    }

    if (project.mediaStyle === "phone-pair") {
        document.querySelectorAll(".screenshot-grid").forEach(function (grid) {
            grid.setAttribute("data-gallery", "portrait");
        });
    }

    document.title = `${project.title} | Tee Wei Ning`;
}

function createMetaText(project) {
    const metaParts = [formatShortDate(project)];

    if (project.category) {
        metaParts.push(project.category);
    }

    if (project.updated && typeof formatMonthValue === "function") {
        metaParts.push("Updated " + formatMonthValue(project.updated));
    }

    return metaParts.join(" · ");
}

function getProjectDetailBasePath() {
    const pathParts = window.location.pathname.replace(/\\/g, "/").split("/").filter(Boolean);
    const projectsIndex = pathParts.indexOf("projects");

    if (projectsIndex === -1) {
        return "";
    }

    const levelsFromProjectPageToRoot = pathParts.length - projectsIndex - 1;
    return "../".repeat(levelsFromProjectPageToRoot);
}

function createDetailTagLinks(tags) {
    return (tags || []).map(function (tag) {
        return `<span class="project-tag">${escapeHtml(tag)}</span>`;
    }).join("");
}

/* =========================================================
   Screenshot Carousel and Fullscreen Lightbox
========================================================= */

function enhanceScreenshotGallery() {
    const galleries = document.querySelectorAll(".screenshot-grid");

    galleries.forEach(function (gallery) {
        if (gallery.dataset.enhanced === "true") {
            return;
        }

        gallery.dataset.enhanced = "true";

        const wrapper = document.createElement("div");
        wrapper.className = "screenshot-carousel-wrapper";

        const controls = document.createElement("div");
        controls.className = "screenshot-carousel-controls";

        const hint = document.createElement("span");
        hint.className = "gallery-hint";
        hint.textContent = "Click any image to view fullscreen";

        const btnGroup = document.createElement("div");
        btnGroup.className = "carousel-btn-group";

        const prevButton = document.createElement("button");
        prevButton.type = "button";
        prevButton.className = "screenshot-scroll-btn";
        prevButton.setAttribute("aria-label", "Scroll screenshots left");
        prevButton.textContent = "‹";

        const nextButton = document.createElement("button");
        nextButton.type = "button";
        nextButton.className = "screenshot-scroll-btn";
        nextButton.setAttribute("aria-label", "Scroll screenshots right");
        nextButton.textContent = "›";

        btnGroup.appendChild(prevButton);
        btnGroup.appendChild(nextButton);
        controls.appendChild(hint);
        controls.appendChild(btnGroup);

        gallery.parentNode.insertBefore(wrapper, gallery);
        wrapper.appendChild(controls);
        wrapper.appendChild(gallery);

        prevButton.addEventListener("click", function () {
            scrollScreenshotGallery(gallery, -1);
        });

        nextButton.addEventListener("click", function () {
            scrollScreenshotGallery(gallery, 1);
        });

        const images = Array.from(gallery.querySelectorAll("img"));

        images.forEach(function (image, idx) {
            image.setAttribute("tabindex", "0");
            image.setAttribute("role", "button");
            image.setAttribute("aria-label", "Open screenshot preview");

            image.addEventListener("click", function () {
                openImageLightbox(images, idx);
            });

            image.addEventListener("keydown", function (event) {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openImageLightbox(images, idx);
                }
            });
        });
    });
}

function scrollScreenshotGallery(gallery, direction) {
    const firstCard = gallery.querySelector(".screenshot-card");
    const scrollAmount = firstCard ? firstCard.offsetWidth + 20 : 480;

    gallery.scrollBy({
        left: direction * scrollAmount,
        behavior: "smooth"
    });
}

function openImageLightbox(images, startIndex) {
    lightboxImages = images;
    lightboxCurrentIndex = startIndex;

    const lightbox = getOrCreateImageLightbox();
    updateLightboxDisplay();
    lightbox.classList.add("show");
    document.body.style.overflow = "hidden";
}

function updateLightboxDisplay() {
    const lightbox = document.querySelector(".image-lightbox");
    const currentImage = lightboxImages[lightboxCurrentIndex];

    if (!lightbox || !currentImage) {
        return;
    }

    const lightboxImage = lightbox.querySelector(".image-lightbox-img");
    const lightboxCaption = lightbox.querySelector(".image-lightbox-caption");
    const captionElement = currentImage.closest(".screenshot-card")?.querySelector(".screenshot-caption")
        || currentImage.closest("figure")?.querySelector("figcaption");

    lightboxImage.src = currentImage.src;
    lightboxImage.alt = currentImage.alt || "Project screenshot";

    const captionText = captionElement ? captionElement.textContent.trim() : "";
    const counter = `${lightboxCurrentIndex + 1} / ${lightboxImages.length}`;
    lightboxCaption.textContent = captionText ? `${captionText}  (${counter})` : counter;
}

function stepLightbox(delta) {
    if (lightboxImages.length === 0) {
        return;
    }

    lightboxCurrentIndex = (lightboxCurrentIndex + delta + lightboxImages.length) % lightboxImages.length;
    updateLightboxDisplay();
}

function closeImageLightbox() {
    const lightbox = document.querySelector(".image-lightbox");

    if (!lightbox) {
        return;
    }

    lightbox.classList.remove("show");
    document.body.style.overflow = "";
}

function getOrCreateImageLightbox() {
    let lightbox = document.querySelector(".image-lightbox");

    if (lightbox) {
        return lightbox;
    }

    lightbox = document.createElement("div");
    lightbox.className = "image-lightbox";
    lightbox.innerHTML = `
        <button type="button" class="image-lightbox-close" aria-label="Close screenshot preview">&times;</button>
        <button type="button" class="image-lightbox-nav image-lightbox-prev" aria-label="Previous screenshot">‹</button>
        <div class="image-lightbox-content">
            <img class="image-lightbox-img" src="" alt="Project screenshot">
            <p class="image-lightbox-caption"></p>
        </div>
        <button type="button" class="image-lightbox-nav image-lightbox-next" aria-label="Next screenshot">›</button>
    `;

    document.body.appendChild(lightbox);

    lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox || event.target.classList.contains("image-lightbox-close")) {
            closeImageLightbox();
        } else if (event.target.classList.contains("image-lightbox-prev")) {
            stepLightbox(-1);
        } else if (event.target.classList.contains("image-lightbox-next")) {
            stepLightbox(1);
        }
    });

    document.addEventListener("keydown", function (event) {
        if (!lightbox.classList.contains("show")) {
            return;
        }

        if (event.key === "Escape") {
            closeImageLightbox();
        } else if (event.key === "ArrowLeft") {
            stepLightbox(-1);
        } else if (event.key === "ArrowRight") {
            stepLightbox(1);
        }
    });

    return lightbox;
}

/* Long-form project pages: every image inside a story figure opens the lightbox */
function enhanceStoryImages() {
    const images = Array.from(document.querySelectorAll(".story-figure img"));

    images.forEach(function (image, idx) {
        image.setAttribute("tabindex", "0");
        image.setAttribute("role", "button");
        image.setAttribute("aria-label", "Open image preview");

        image.addEventListener("click", function () {
            openImageLightbox(images, idx);
        });

        image.addEventListener("keydown", function (event) {
            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openImageLightbox(images, idx);
            }
        });
    });
}
