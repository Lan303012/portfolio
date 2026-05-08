document.addEventListener("DOMContentLoaded", function () {
    const navbarContainer = document.getElementById("navbar-placeholder");

    if (!navbarContainer) {
        return;
    }

    const basePath = getNavbarBasePath();

    navbarContainer.innerHTML = `
        <nav class="navbar">
            <div class="navbar-container">
                <a href="${basePath}index.html" class="logo">My Portfolio</a>

                <button class="menu-toggle" id="menu-toggle" aria-label="Toggle navigation menu">
                    ☰
                </button>

                <ul class="nav-links" id="nav-links">
                    <li>
                        <a href="${basePath}index.html">Home</a>
                    </li>

                    <li class="dropdown">
                        <span class="dropdown-title" id="projects-dropdown">
                            Projects ▼
                        </span>

                        <div class="dropdown-menu" id="dropdown-menu">
                            ${createProjectDropdownLinks(basePath)}
                        </div>
                    </li>

                    <li>
                        <a href="${basePath}resume.html">Resume</a>
                    </li>

                    <li>
                        <a href="${basePath}index.html#contact">Contact</a>
                    </li>
                </ul>
            </div>
        </nav>
    `;

    setupMobileMenu();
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
        return `<a href="${basePath}category.html?category=${encodeUrlValue(category)}">${category}</a>`;
    }).join("");

    return links;
}

function setupMobileMenu() {
    const menuToggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");
    const projectsDropdown = document.getElementById("projects-dropdown");
    const dropdownMenu = document.getElementById("dropdown-menu");

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", function () {
            navLinks.classList.toggle("show");
        });
    }

    if (projectsDropdown && dropdownMenu) {
        projectsDropdown.addEventListener("click", function () {
            dropdownMenu.classList.toggle("show");
        });
    }
}
