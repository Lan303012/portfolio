/* =========================================================
   Home Page Script
   File: js/main.js
   Purpose:
   - Interactive Featured Spotlight with per-project themes
   - Scalable All Projects grid with live category filter
     and optional chronological Timeline toggle
   - Copy-email interaction & Japanese scroll choreography
========================================================= */

let activeCategoryFilter = "all";
let activeArchiveView = "grid";
let activeSpotlightIndex = 0;

document.addEventListener("DOMContentLoaded", function () {
    renderSpotlightSection();
    renderFilterPills();
    renderProjectsArchive();
    setupViewSwitcher();
    setupCopyEmailButton();
    initHeroReveal();
    initRevealObserver();
});

/* ---------- Featured Spotlight ---------- */
function renderSpotlightSection() {
    const tabsContainer = document.getElementById("spotlight-tabs");
    const cardContainer = document.getElementById("featured-spotlight-container");

    if (!cardContainer) {
        return;
    }

    const featuredProjects = getFeaturedProjects();

    if (featuredProjects.length === 0) {
        cardContainer.innerHTML = `<p class="empty-message">No featured projects available.</p>`;
        return;
    }

    if (activeSpotlightIndex >= featuredProjects.length) {
        activeSpotlightIndex = 0;
    }

    if (tabsContainer) {
        if (featuredProjects.length > 1) {
            tabsContainer.innerHTML = featuredProjects.map(function (project, idx) {
                const theme = getProjectTheme(project);
                const label = project.shortTitle || project.title;
                const isActive = idx === activeSpotlightIndex;

                return `
                    <button type="button" class="spotlight-tab${isActive ? " active" : ""}" data-theme="${theme}" data-spotlight-index="${idx}">
                        <span class="theme-dot"></span>
                        ${escapeHtml(label)}
                    </button>
                `;
            }).join("");

            tabsContainer.querySelectorAll(".spotlight-tab").forEach(function (btn) {
                btn.addEventListener("click", function () {
                    activeSpotlightIndex = Number(btn.dataset.spotlightIndex) || 0;
                    renderSpotlightSection();
                });
            });
        } else {
            tabsContainer.innerHTML = "";
        }
    }

    const current = featuredProjects[activeSpotlightIndex];
    const theme = getProjectTheme(current);
    const liveButton = current.liveUrl
        ? `<a href="${current.liveUrl}" target="_blank" rel="noopener" class="btn btn-outline btn-small">Play Online ↗</a>`
        : "";

    cardContainer.innerHTML = `
        <article class="spotlight-card reveal-item is-visible" data-theme="${theme}">
            <div class="spotlight-media">
                ${renderProjectStageMarkup(current, "", false)}
            </div>

            <div class="spotlight-body">
                <div>
                    <div class="project-meta-row">
                        <span class="category-badge">
                            <span class="category-badge-dot"></span>
                            ${escapeHtml(current.category)}
                        </span>
                        <span class="project-date">${escapeHtml(formatShortDate(current))}</span>
                    </div>

                    <h3 class="spotlight-title">
                        <a href="${current.detailPage}">${escapeHtml(current.title)}</a>
                    </h3>
                    ${createTaglineMarkup(current)}

                    <p class="spotlight-summary">
                        ${escapeHtml(current.summary)}
                    </p>

                    <div class="project-tags">
                        ${createProjectTagLinks(current.tags, "")}
                    </div>
                </div>

                <div class="spotlight-footer">
                    <div class="spotlight-actions">
                        ${liveButton}
                        <a href="${current.detailPage}" class="btn btn-primary btn-small">
                            View Details →
                        </a>
                    </div>
                </div>
            </div>
        </article>
    `;
}

/* ---------- Live Category Filter Pills ---------- */
function renderFilterPills() {
    const filterContainer = document.getElementById("archive-filter-pills");

    if (!filterContainer) {
        return;
    }

    const categories = getAllCategories();
    const allItems = getProjectsSortedByDate();

    let html = `
        <button type="button" class="filter-pill${activeCategoryFilter === "all" ? " active" : ""}" data-category-filter="all">
            All (${allItems.length})
        </button>
    `;

    html += categories.map(function (category) {
        const theme = getCategoryTheme(category);
        const isActive = normalizeText(activeCategoryFilter) === normalizeText(category);

        return `
            <button type="button" class="filter-pill${isActive ? " active" : ""}" data-theme="${theme}" data-category-filter="${escapeHtml(category)}">
                <span class="theme-dot"></span>
                ${escapeHtml(category)}
            </button>
        `;
    }).join("");

    filterContainer.innerHTML = html;

    filterContainer.querySelectorAll(".filter-pill").forEach(function (button) {
        button.addEventListener("click", function () {
            activeCategoryFilter = button.dataset.categoryFilter || "all";
            renderFilterPills();
            renderProjectsArchive();
        });
    });
}

/* ---------- Archive View Switcher (Grid / Timeline) ---------- */
function setupViewSwitcher() {
    const switchButtons = document.querySelectorAll("[data-archive-view]");

    switchButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            activeArchiveView = button.dataset.archiveView || "grid";
            switchButtons.forEach(function (btn) {
                btn.classList.toggle("active", btn === button);
            });
            updateArchiveVisibility();
        });
    });
}

function updateArchiveVisibility() {
    const gridEl = document.getElementById("all-projects-grid");
    const timelineEl = document.getElementById("timeline-container");

    if (!gridEl || !timelineEl) {
        return;
    }

    if (activeArchiveView === "timeline") {
        gridEl.classList.add("hidden");
        timelineEl.classList.remove("hidden");
    } else {
        timelineEl.classList.add("hidden");
        gridEl.classList.remove("hidden");
    }

    initRevealObserver();
}

/* ---------- Render Scalable Grid & Timeline ---------- */
function renderProjectsArchive() {
    const gridContainer = document.getElementById("all-projects-grid");
    const timelineContainer = document.getElementById("timeline-container");

    if (!gridContainer || !timelineContainer) {
        return;
    }

    const filteredProjects = getProjectsByCategory(activeCategoryFilter);

    if (filteredProjects.length === 0) {
        gridContainer.innerHTML = `<p class="empty-message">No projects available.</p>`;
        timelineContainer.innerHTML = `<p class="empty-message">No projects available.</p>`;
        updateArchiveVisibility();
        return;
    }

    gridContainer.classList.toggle("grid-two-col", filteredProjects.length <= 2);

    gridContainer.innerHTML = filteredProjects.map(function (project, idx) {
        return createThemedProjectCard(project, "", idx);
    }).join("");

    const groupedProjects = groupProjectsByYear(filteredProjects);
    const years = Object.keys(groupedProjects).sort(function (a, b) {
        return Number(b) - Number(a);
    });

    timelineContainer.innerHTML = years.map(function (year) {
        const itemsHtml = groupedProjects[year].map(function (project, idx) {
            return createTimelineItem(project, idx);
        }).join("");

        return `
            <div class="year-group">
                <div class="year-group-header">
                    <h3 class="year-title">${escapeHtml(year)}</h3>
                    <span class="year-line" aria-hidden="true"></span>
                </div>
                <div class="timeline-list">
                    ${itemsHtml}
                </div>
            </div>
        `;
    }).join("");

    updateArchiveVisibility();
}

function createTimelineItem(project, index) {
    const theme = getProjectTheme(project);
    const delay = ((index || 0) % 4) * 65;
    const liveButton = project.liveUrl
        ? `<a href="${project.liveUrl}" target="_blank" rel="noopener" class="card-live-link jp-link">Play Online ↗</a>`
        : "";

    return `
        <article class="timeline-item reveal-item" data-theme="${theme}" style="transition-delay: ${delay}ms;">
            <a href="${project.detailPage}" class="timeline-media" aria-label="View ${escapeHtml(project.title)}">
                ${renderProjectStageMarkup(project, "", true)}
            </a>

            <div class="timeline-content">
                <div class="project-meta-row">
                    <span class="category-badge">
                        <span class="category-badge-dot"></span>
                        ${escapeHtml(project.category)}
                    </span>
                    <span class="project-date">${escapeHtml(formatShortDate(project))}</span>
                </div>

                <h3>
                    <a href="${project.detailPage}">${escapeHtml(project.title)}</a>
                </h3>
                ${createTaglineMarkup(project)}

                <p class="timeline-summary">
                    ${escapeHtml(project.summary)}
                </p>

                <div class="project-tags">
                    ${createProjectTagLinks(project.tags, "")}
                </div>

                <div class="timeline-actions">
                    <a href="${project.detailPage}" class="card-cta-pill">
                        View Details <span class="jp-arrow">→</span>
                    </a>
                    ${liveButton}
                </div>
            </div>
        </article>
    `;
}

/* ---------- Copy Email Interaction ---------- */
function setupCopyEmailButton() {
    const copyBtn = document.getElementById("copy-email-btn");

    if (!copyBtn) {
        return;
    }

    copyBtn.addEventListener("click", function () {
        const email = copyBtn.dataset.email || "teewning@gmail.com";
        copyTextToClipboard(email, "Email copied: " + email);
    });
}
