/* =========================================================
   Project Data & Shared UI Helpers
   File: js/projects-data.js
   Purpose:
   Single source of truth for project metadata, per-project
   theme presets, card rendering, and scroll reveal motion.

   Available theme presets in css/theme.css:
   "amber" | "forest" | "cobalt" | "terracotta" | "violet" | "teal"
========================================================= */

const projects = [
    {
        id: 3,
        title: "Clip Studio",
        tagline: "A personal workstation that turns livestreams into subtitled clips, in whatever spare time I have",
        shortTitle: "Clip Studio",
        slug: "clip-studio",
        date: "2026-10",
        year: 2026,
        month: "October",
        category: "Tools",
        theme: "violet",
        mediaStyle: "landscape",
        tags: ["Python", "FastAPI", "FFmpeg", "faster-whisper", "Claude Code"],
        image: "assets/screenshots/ClipStudio/editor.jpg?v=2",
        summary: "Once my internship started, I only had spare moments left, so I built this tool to keep making livestream clips. Paste a stream's URL to get the full transcript, download only the parts needed, and create draft subtitles and thumbnails. I can carry on from a laptop or phone when I'm away from home.",
        zh: {
            tagline: "把直播变成带字幕切片的个人工作站，在外面也能用零碎时间做",
            summary: "实习后只剩零碎时间，我给自己做了这个工具来继续做直播切片。贴上直播网址就能拿到整场字幕、只下载需要的片段、生成字幕初版和缩图，在外面用笔记本或手机也能接着做。"
        },
        detailPage: "projects/Tools/Clip-Studio.html",
        updated: "2026-12",
        featured: true
    },
    {
        id: 1,
        title: "Village of Mist",
        tagline: "A story-driven 2D educational game about air pollution",
        shortTitle: "Village of Mist",
        slug: "village-of-mist",
        date: "2025-02",
        year: 2025,
        month: "February",
        category: "Game Development",
        theme: "forest",
        mediaStyle: "landscape",
        tags: ["Unity", "C#"],
        image: "assets/screenshots/VillageOfMist/Dialog.png",
        summary: "My final year project at university. Players explore a village, follow the story and play four mini-games, and their scores decide whether the game ends well or badly.",
        detailPage: "projects/GameDevelopment/Village-of-Mist.html",
        updated: "2026-05",
        liveUrl: "https://lan303012.github.io/VillageOfMistWeb/",
        featured: false
    },
    {
        id: 2,
        title: "PocketSave",
        tagline: "An offline money tracker with savings goals and monthly reports",
        shortTitle: "PocketSave",
        slug: "pocketsave-mobile-app",
        date: "2026-01",
        year: 2026,
        month: "January",
        category: "App Development",
        theme: "amber",
        mediaStyle: "phone-pair",
        tags: ["Flutter", "Dart", "SQLite", "Provider"],
        image: "assets/screenshots/PocketSave/Home.png",
        previewImages: [
            "assets/screenshots/PocketSave/Home.png",
            "assets/screenshots/PocketSave/Summary.png"
        ],
        summary: "Record income and expenses, track progress towards savings goals and review monthly charts. Everything is stored on the device, with English and Chinese support and CSV/JSON export.",
        detailPage: "projects/AppDevelopment/PocketSave.html",
        updated: "2026-05",
        featured: false
    }
];

/* Language: English by default. "zh" comes from ?lang=zh or the
   saved choice in localStorage ("portfolio-lang"). Projects with a
   zh block then show their Chinese text. */
window.portfolioLang = (function () {
    var lang = new URLSearchParams(window.location.search).get("lang");
    if (!lang) {
        try { lang = localStorage.getItem("portfolio-lang"); } catch (e) {}
    }
    return lang === "zh" ? "zh" : "en";
})();

if (window.portfolioLang === "zh") {
    projects.forEach(function (project) {
        if (project.zh) Object.assign(project, project.zh);
    });
}

/* =========================================================
   Helper Functions
========================================================= */

function normalizeText(value) {
    return String(value || "").trim().toLowerCase();
}

function encodeUrlValue(value) {
    return encodeURIComponent(String(value || "").trim());
}

function escapeHtml(value) {
    return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function formatShortDate(project) {
    const monthText = String(project.month || "").trim();
    const shortMonth = monthText.length > 3 ? monthText.slice(0, 3) : monthText;
    return [shortMonth, project.year].filter(Boolean).join(" ");
}

/* "2026-05" -> "May 2026" */
function formatMonthValue(value) {
    const parts = String(value || "").split("-");
    const year = parts[0];
    const monthIndex = Number(parts[1]) - 1;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    if (!year || isNaN(monthIndex) || !months[monthIndex]) {
        return "";
    }

    return months[monthIndex] + " " + year;
}

function getProjectTheme(project) {
    if (project && project.theme) {
        return project.theme;
    }

    const cat = normalizeText(project && project.category);

    if (cat.includes("game")) {
        return "forest";
    }
    if (cat.includes("app") || cat.includes("mobile")) {
        return "amber";
    }
    if (cat.includes("web") || cat.includes("system")) {
        return "cobalt";
    }

    return "teal";
}

function getCategoryTheme(categoryName) {
    const matching = projects.find(function (project) {
        return normalizeText(project.category) === normalizeText(categoryName);
    });

    if (matching) {
        return getProjectTheme(matching);
    }

    return getProjectTheme({ category: categoryName });
}

function getTagTheme(tagName) {
    const matching = projects.find(function (project) {
        return (project.tags || []).some(function (tag) {
            return normalizeText(tag) === normalizeText(tagName);
        });
    });

    return matching ? getProjectTheme(matching) : "amber";
}

/* Sort projects by latest date first */
function getProjectsSortedByDate() {
    return [...projects].sort(function (a, b) {
        return new Date(b.date) - new Date(a.date);
    });
}

/* Get only featured projects */
function getFeaturedProjects() {
    return getProjectsSortedByDate().filter(function (project) {
        return project.featured === true;
    });
}

/* Get a project using the current project detail page path */
function getProjectByDetailPath(pathname) {
    const cleanPath = String(pathname || "").replace(/\\/g, "/");

    return projects.find(function (project) {
        return cleanPath.endsWith(project.detailPage);
    });
}

/* Get all unique categories from project data */
function getAllCategories() {
    const categoryMap = {};

    projects.forEach(function (project) {
        const category = String(project.category || "").trim();

        if (category) {
            categoryMap[normalizeText(category)] = category;
        }
    });

    return Object.values(categoryMap).sort(function (a, b) {
        return a.localeCompare(b);
    });
}

/* Get all unique tags with project usage count */
function getAllTagsWithCounts() {
    const tagMap = {};

    projects.forEach(function (project) {
        const uniqueTagsInProject = [];

        (project.tags || []).forEach(function (tag) {
            const cleanTag = String(tag || "").trim();
            const key = normalizeText(cleanTag);

            if (cleanTag && !uniqueTagsInProject.includes(key)) {
                uniqueTagsInProject.push(key);

                if (!tagMap[key]) {
                    tagMap[key] = {
                        name: cleanTag,
                        count: 0,
                        theme: getProjectTheme(project)
                    };
                }

                tagMap[key].count += 1;
            }
        });
    });

    return Object.values(tagMap).sort(function (a, b) {
        if (b.count !== a.count) {
            return b.count - a.count;
        }

        return a.name.localeCompare(b.name);
    });
}

/* Get projects by category */
function getProjectsByCategory(category) {
    if (!category || normalizeText(category) === "all") {
        return getProjectsSortedByDate();
    }

    return getProjectsSortedByDate().filter(function (project) {
        return normalizeText(project.category) === normalizeText(category);
    });
}

/* Get projects by tag */
function getProjectsByTag(tag) {
    if (!tag || normalizeText(tag) === "all") {
        return getProjectsSortedByDate();
    }

    return getProjectsSortedByDate().filter(function (project) {
        return (project.tags || []).some(function (projectTag) {
            return normalizeText(projectTag) === normalizeText(tag);
        });
    });
}

/* Group projects by year */
function groupProjectsByYear(projectList) {
    const groupedProjects = {};

    projectList.forEach(function (project) {
        if (!groupedProjects[project.year]) {
            groupedProjects[project.year] = [];
        }

        groupedProjects[project.year].push(project);
    });

    return groupedProjects;
}

/* =========================================================
   Shared UI Builders (Cards, Exhibition Stages, Animations)
========================================================= */

function renderProjectStageMarkup(project, basePath, fixedRatio) {
    const prefix = basePath || "";
    const ratioClass = fixedRatio ? " project-stage-ratio" : "";
    const titleSafe = escapeHtml(project.title);

    if (project.mediaStyle === "phone-pair" && Array.isArray(project.previewImages) && project.previewImages.length >= 2) {
        return `
            <div class="project-stage${ratioClass}">
                <div class="stage-phone-pair">
                    <div class="stage-phone jp-media-zoom">
                        <img src="${prefix}${project.previewImages[0]}" alt="${titleSafe} screen 1" loading="lazy">
                    </div>
                    <div class="stage-phone stage-phone-secondary jp-media-zoom">
                        <img src="${prefix}${project.previewImages[1]}" alt="${titleSafe} screen 2" loading="lazy">
                    </div>
                </div>
            </div>
        `;
    }

    return `
        <div class="project-stage${ratioClass}">
            <div class="stage-landscape-frame jp-media-zoom">
                <img src="${prefix}${project.image}" alt="${titleSafe}" loading="lazy">
            </div>
        </div>
    `;
}

function createProjectTagLinks(tags, basePath, limit) {
    const prefix = basePath || "";
    const list = typeof limit === "number" ? (tags || []).slice(0, limit) : (tags || []);

    return list.map(function (tag) {
        return `<span class="project-tag">${escapeHtml(tag)}</span>`;
    }).join("");
}

/* One-line "what is this" under every project name */
function createTaglineMarkup(project) {
    return project.tagline
        ? `<p class="project-tagline">${escapeHtml(project.tagline)}</p>`
        : "";
}

function createThemedProjectCard(project, basePath, index) {
    const prefix = basePath || "";
    const theme = getProjectTheme(project);
    const delay = ((index || 0) % 3) * 75;
    const liveLink = project.liveUrl
        ? `<a href="${project.liveUrl}" target="_blank" rel="noopener" class="card-live-link jp-link">Play Online ↗</a>`
        : `<span></span>`;

    return `
        <article class="project-card reveal-item" data-theme="${theme}" style="transition-delay: ${delay}ms;">
            <div class="project-accent-bar"></div>

            <a href="${prefix}${project.detailPage}" class="project-card-media" aria-label="View ${escapeHtml(project.title)} details">
                ${renderProjectStageMarkup(project, prefix, true)}
            </a>

            <div class="project-content">
                <div>
                    <div class="project-meta-row">
                        <span class="category-badge">
                            <span class="category-badge-dot"></span>
                            ${escapeHtml(project.category)}
                        </span>
                        <span class="project-date">${escapeHtml(formatShortDate(project))}</span>
                    </div>

                    <h3 class="project-title">
                        <a href="${prefix}${project.detailPage}">${escapeHtml(project.title)}</a>
                    </h3>
                    ${createTaglineMarkup(project)}

                    <p class="project-summary">
                        ${escapeHtml(project.summary)}
                    </p>

                    <div class="project-tags">
                        ${createProjectTagLinks(project.tags, prefix, 4)}
                    </div>
                </div>

                <div class="project-card-footer">
                    ${liveLink}
                    <a href="${prefix}${project.detailPage}" class="card-cta-pill">
                        View Details <span class="jp-arrow">→</span>
                    </a>
                </div>
            </div>
        </article>
    `;
}

/* =========================================================
   Motion Choreography & Toast Helpers
========================================================= */

let portfolioRevealObserver = null;

function initHeroReveal() {
    const heroGroups = document.querySelectorAll(".hero-reveal");

    if (heroGroups.length === 0) {
        return;
    }

    requestAnimationFrame(function () {
        heroGroups.forEach(function (group) {
            group.classList.add("is-revealed");
        });
    });
}

function initRevealObserver() {
    const items = document.querySelectorAll(".reveal-item:not(.is-visible)");

    if (items.length === 0) {
        return;
    }

    if (typeof IntersectionObserver !== "function") {
        items.forEach(function (item) {
            item.classList.add("is-visible");
        });
        return;
    }

    if (portfolioRevealObserver) {
        portfolioRevealObserver.disconnect();
    }

    portfolioRevealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                portfolioRevealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });

    items.forEach(function (item) {
        portfolioRevealObserver.observe(item);
    });
}

let toastHideTimer = null;

function showToast(message) {
    let toast = document.getElementById("portfolio-toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "portfolio-toast";
        toast.className = "toast";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastHideTimer);
    toastHideTimer = setTimeout(function () {
        toast.classList.remove("show");
    }, 2200);
}

function copyTextToClipboard(text, successMessage) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
            function () {
                showToast(successMessage || "Copied: " + text);
            },
            function () {
                showToast(text);
            }
        );
    } else {
        showToast(text);
    }
}
