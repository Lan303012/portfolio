/* =========================================================
   Shared Navigation Bar Script
   File: js/navbar.js
========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    const navbarContainer = document.getElementById("navbar-placeholder");

    if (!navbarContainer) {
        return;
    }

    const basePath = getNavbarBasePath();
    const currentPath = window.location.pathname.replace(/\\/g, "/").toLowerCase();
    const isHome = currentPath.endsWith("/") || currentPath.endsWith("/index.html") || currentPath === "index.html";
    const isProjects = currentPath.includes("category.html") || currentPath.includes("/projects/");

    navbarContainer.innerHTML = `
        <nav class="navbar" aria-label="Main navigation">
            <div class="navbar-container">
                <a href="${basePath}index.html" class="brand-link">
                    <span class="brand-mark" aria-hidden="true">T</span>
                    <span>Tee Wei Ning</span>
                </a>

                <div class="nav-right">
                    <ul class="nav-links" id="nav-links">
                        <li>
                            <a href="${basePath}index.html" class="jp-link${isHome ? " active" : ""}">Home</a>
                        </li>

                        <li class="dropdown" id="projects-dropdown-item">
                            <button type="button" class="dropdown-title${isProjects ? " active" : ""}" id="projects-dropdown" aria-expanded="false" aria-haspopup="true">
                                Projects <span class="dropdown-caret" aria-hidden="true">▾</span>
                            </button>

                            <div class="dropdown-menu" id="dropdown-menu">
                                ${createProjectDropdownLinks(basePath)}
                            </div>
                        </li>

                        <li>
                            <a href="${basePath}index.html#contact" class="jp-link">Contact</a>
                        </li>

                        <li class="nav-mobile-only">
                            <a href="${basePath}assets/resume.pdf" class="jp-link" target="_blank" rel="noopener">Resume ↗</a>
                        </li>
                    </ul>

                    <button type="button" class="theme-toggle" id="theme-toggle" aria-label="Switch to dark mode">
                        <svg class="icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path></svg>
                        <svg class="icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path></svg>
                    </button>

                    <a href="${basePath}assets/resume.pdf" class="nav-cta" target="_blank" rel="noopener">
                        Resume ↗
                    </a>

                    <button type="button" class="menu-toggle" id="menu-toggle" aria-label="Toggle navigation menu" aria-expanded="false">
                        ☰
                    </button>
                </div>
            </div>
        </nav>
    `;

    setupMobileMenu();
    setupThemeToggle();
});

function getNavbarBasePath() {
    const pathParts = window.location.pathname.replace(/\\/g, "/").split("/").filter(Boolean);
    const projectsIndex = pathParts.indexOf("projects");

    if (projectsIndex === -1) {
        return "";
    }

    const levelsFromProjectPageToRoot = pathParts.length - projectsIndex - 1;
    return "../".repeat(levelsFromProjectPageToRoot);
}

function createProjectDropdownLinks(basePath) {
    let links = `<a href="${basePath}category.html?category=all">All Projects</a>`;

    if (typeof getAllCategories !== "function") {
        return links;
    }

    const categories = getAllCategories();

    if (categories.length === 0) {
        return links;
    }

    links += categories.map(function (category) {
        const label = typeof escapeHtml === "function" ? escapeHtml(category) : category;
        return `<a href="${basePath}category.html?category=${encodeUrlValue(category)}">${label}</a>`;
    }).join("");

    return links;
}

function setupMobileMenu() {
    const menuToggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");
    const dropdownItem = document.getElementById("projects-dropdown-item");
    const projectsDropdown = document.getElementById("projects-dropdown");
    const dropdownMenu = document.getElementById("dropdown-menu");

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", function () {
            const isOpen = navLinks.classList.toggle("show");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
            menuToggle.textContent = isOpen ? "✕" : "☰";
        });
    }

    if (projectsDropdown && dropdownMenu && dropdownItem) {
        projectsDropdown.addEventListener("click", function (event) {
            event.stopPropagation();
            const isOpen = dropdownItem.classList.toggle("open");
            dropdownMenu.classList.toggle("show", isOpen);
            projectsDropdown.setAttribute("aria-expanded", String(isOpen));
        });

        document.addEventListener("click", function (event) {
            if (!dropdownItem.contains(event.target)) {
                dropdownItem.classList.remove("open");
                dropdownMenu.classList.remove("show");
                projectsDropdown.setAttribute("aria-expanded", "false");
            }
        });
    }
}

/* ---------- Light / Dark mode ---------- */
function getCurrentMode() {
    return document.documentElement.getAttribute("data-mode") === "dark" ? "dark" : "light";
}

function applyMode(mode) {
    document.documentElement.setAttribute("data-mode", mode);

    const toggle = document.getElementById("theme-toggle");
    if (toggle) {
        toggle.setAttribute("aria-label", mode === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }
}

function setupThemeToggle() {
    const toggle = document.getElementById("theme-toggle");

    applyMode(getCurrentMode());

    if (!toggle) {
        return;
    }

    toggle.addEventListener("click", function () {
        const nextMode = getCurrentMode() === "dark" ? "light" : "dark";
        applyMode(nextMode);

        try {
            localStorage.setItem("portfolio-mode", nextMode);
        } catch (e) {}
    });

    /* Follow the system setting until the visitor picks a mode themselves */
    if (window.matchMedia) {
        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = function (event) {
            let saved = null;
            try { saved = localStorage.getItem("portfolio-mode"); } catch (e) {}
            if (!saved) {
                applyMode(event.matches ? "dark" : "light");
            }
        };

        if (media.addEventListener) {
            media.addEventListener("change", onChange);
        }
    }
}
