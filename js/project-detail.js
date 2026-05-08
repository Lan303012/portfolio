/* =========================================================
   Project Detail Page Script
   File: js/project-detail.js
   Purpose:
   Use projects-data.js to keep project detail metadata,
   category, and tags consistent with project summary cards.
========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    renderProjectDetailMeta();
    enhanceScreenshotGallery();
});

function renderProjectDetailMeta() {
    if (typeof getProjectByDetailPath !== "function") {
        return;
    }

    const project = getProjectByDetailPath(window.location.pathname);

    if (!project) {
        return;
    }

    const titleElement = document.getElementById("project-detail-title");
    const metaElement = document.getElementById("project-detail-meta");
    const tagContainer = document.getElementById("project-detail-tags");
    const technologyContainer = document.getElementById("project-technology-tags");

    if (titleElement) {
        titleElement.textContent = project.title;
    }

    if (metaElement) {
        metaElement.textContent = createMetaText(project);
    }

    if (tagContainer) {
        tagContainer.innerHTML = createDetailTagLinks(project.tags);
    }

    if (technologyContainer) {
        technologyContainer.innerHTML = createDetailTagLinks(project.tags);
    }

    document.title = `${project.title} | My Portfolio`;
}

function createMetaText(project) {
    const metaParts = [`${project.month} ${project.year}`];

    if (project.category) {
        metaParts.push(project.category);
    }

    return metaParts.join(" | ");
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
    const basePath = getProjectDetailBasePath();

    return (tags || []).map(function (tag) {
        return `<a href="${basePath}category.html?tag=${encodeUrlValue(tag)}" class="tag tag-link">${tag}</a>`;
    }).join("");
}


/* =========================================================
   Screenshot Carousel and Fullscreen Preview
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

        controls.appendChild(prevButton);
        controls.appendChild(nextButton);

        gallery.parentNode.insertBefore(wrapper, gallery);
        wrapper.appendChild(controls);
        wrapper.appendChild(gallery);

        prevButton.addEventListener("click", function () {
            scrollScreenshotGallery(gallery, -1);
        });

        nextButton.addEventListener("click", function () {
            scrollScreenshotGallery(gallery, 1);
        });

        const images = gallery.querySelectorAll("img");
        images.forEach(function (image) {
            image.setAttribute("tabindex", "0");
            image.setAttribute("role", "button");
            image.setAttribute("aria-label", "Open screenshot preview");

            image.addEventListener("click", function () {
                openImageLightbox(image);
            });

            image.addEventListener("keydown", function (event) {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openImageLightbox(image);
                }
            });
        });
    });
}

function scrollScreenshotGallery(gallery, direction) {
    const firstCard = gallery.querySelector(".screenshot-card");
    const scrollAmount = firstCard ? firstCard.offsetWidth + 22 : 520;

    gallery.scrollBy({
        left: direction * scrollAmount,
        behavior: "smooth"
    });
}

function openImageLightbox(image) {
    const lightbox = getOrCreateImageLightbox();
    const lightboxImage = lightbox.querySelector(".image-lightbox-img");
    const lightboxCaption = lightbox.querySelector(".image-lightbox-caption");
    const captionElement = image.closest(".screenshot-card")?.querySelector(".screenshot-caption");

    lightboxImage.src = image.src;
    lightboxImage.alt = image.alt || "Project screenshot";
    lightboxCaption.textContent = captionElement ? captionElement.textContent.trim() : "";
    lightbox.classList.add("show");
    document.body.style.overflow = "hidden";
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
        <div class="image-lightbox-content">
            <img class="image-lightbox-img" src="" alt="Project screenshot">
            <p class="image-lightbox-caption"></p>
        </div>
    `;

    document.body.appendChild(lightbox);

    lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox || event.target.classList.contains("image-lightbox-close")) {
            closeImageLightbox();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeImageLightbox();
        }
    });

    return lightbox;
}
