/* =========================================================
   Category Page Script
   File: js/category.js
   Purpose:
   Read selected category or tag from URL and render matching
   themed project cards with quick category switching.
========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    renderCategoryPage();
    initHeroReveal();
    initRevealObserver();
});

function getSelectedFilterFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const selectedCategory = params.get("category");
    const selectedTag = params.get("tag");

    if (selectedTag) {
        return {
            type: "tag",
            value: selectedTag
        };
    }

    if (selectedCategory) {
        return {
            type: "category",
            value: selectedCategory
        };
    }

    return {
        type: "category",
        value: "all"
    };
}

function formatCategoryTitle(filter) {
    if (!filter.value || normalizeText(filter.value) === "all") {
        return "All Projects";
    }

    if (filter.type === "tag") {
        return filter.value + " Projects";
    }

    return filter.value;
}

function renderCategoryQuickFilters(selectedFilter) {
    const filterBar = document.getElementById("category-filter-bar");

    if (!filterBar) {
        return;
    }

    const categories = getAllCategories();
    const isAll = selectedFilter.type === "category" && normalizeText(selectedFilter.value) === "all";

    let html = `
        <a href="category.html?category=all" class="filter-pill${isAll ? " active" : ""}">
            All Projects
        </a>
    `;

    html += categories.map(function (category) {
        const theme = getCategoryTheme(category);
        const isActive = selectedFilter.type === "category" && normalizeText(selectedFilter.value) === normalizeText(category);

        return `
            <a href="category.html?category=${encodeUrlValue(category)}" class="filter-pill${isActive ? " active" : ""}" data-theme="${theme}">
                <span class="theme-dot"></span>
                ${escapeHtml(category)}
            </a>
        `;
    }).join("");

    if (selectedFilter.type === "tag") {
        const tagTheme = getTagTheme(selectedFilter.value);
        html += `
            <span class="filter-pill active" data-theme="${tagTheme}">
                <span class="theme-dot"></span>
                Tag: ${escapeHtml(selectedFilter.value)}
            </span>
        `;
    }

    filterBar.innerHTML = html;
}

function renderCategoryPage() {
    const selectedFilter = getSelectedFilterFromUrl();

    const titleElement = document.getElementById("category-title");
    const descriptionElement = document.getElementById("category-description");
    const projectsGrid = document.getElementById("category-projects-grid");

    if (!projectsGrid) {
        return;
    }

    renderCategoryQuickFilters(selectedFilter);

    const filteredProjects = selectedFilter.type === "tag"
        ? getProjectsByTag(selectedFilter.value)
        : getProjectsByCategory(selectedFilter.value);

    const formattedTitle = formatCategoryTitle(selectedFilter);
    titleElement.textContent = formattedTitle;
    document.title = formattedTitle + " | Tee Wei Ning";

    if (normalizeText(selectedFilter.value) === "all") {
        descriptionElement.textContent = `${countProjects(filteredProjects.length)}, newest first.`;
    } else if (selectedFilter.type === "tag") {
        descriptionElement.textContent = `${countProjects(filteredProjects.length)} built with ${selectedFilter.value}.`;
    } else {
        descriptionElement.textContent = `${countProjects(filteredProjects.length)} in ${selectedFilter.value}.`;
    }

    if (filteredProjects.length === 0) {
        projectsGrid.classList.remove("grid-two-col");
        projectsGrid.innerHTML = `
            <div class="empty-card">
                <h3>No projects found</h3>
                <p>There are currently no projects under this selection.</p>
                <a href="category.html?category=all" class="btn btn-primary">
                    View All Projects
                </a>
            </div>
        `;
        return;
    }

    projectsGrid.classList.toggle("grid-two-col", filteredProjects.length <= 2);
    projectsGrid.innerHTML = filteredProjects.map(function (project, idx) {
        return createThemedProjectCard(project, "", idx);
    }).join("");
}

/* "1 project" / "3 projects" */
function countProjects(count) {
    return count + (count === 1 ? " project" : " projects");
}
