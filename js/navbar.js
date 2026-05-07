document.addEventListener("DOMContentLoaded", function () {
    const navbarContainer = document.getElementById("navbar-placeholder");

    if (!navbarContainer) {
        return;
    }

    const isProjectPage = window.location.pathname.includes("/projects/");
    const basePath = isProjectPage ? "../" : "";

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
                            <a href="${basePath}category.html?tag=all">All Projects</a>
                            <a href="${basePath}category.html?tag=Unity">Unity</a>
                            <a href="${basePath}category.html?tag=Flutter">Flutter</a>
                            <a href="${basePath}category.html?tag=Web">Web</a>
                            <a href="${basePath}category.html?tag=UWP">UWP / .NET</a>
                            <a href="${basePath}category.html?tag=Big Data">Big Data</a>
                            <a href="${basePath}category.html?tag=Mobile App">Mobile App</a>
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