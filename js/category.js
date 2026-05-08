/* =========================================================
   Category Page Script
   File: js/category.js
   Purpose:
   Read the selected category or tag from URL and display
   matching projects.
   Examples:
   category.html?category=all
   category.html?category=Game%20Development
   category.html?tag=Unity
========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    renderCategoryPage();
});

/* ---------- Get selected filter from URL ---------- */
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

/* ---------- Format category title ---------- */
function formatCategoryTitle(filter) {
    if (!filter.value || normalizeText(filter.value) === "all") {
        return "All Projects";
    }

    if (filter.type === "tag") {
        return filter.value + " Projects";
    }

    return filter.value;
}

/* ---------- Create project tag HTML ---------- */
function createCategoryProjectTags(tags) {
    return (tags || []).map(function (tag) {
        return `<a href="category.html?tag=${encodeUrlValue(tag)}" class="project-tag">${tag}</a>`;
    }).join("");
}

/* ---------- Create project card ---------- */
function createCategoryProjectCard(project) {
    return `
        <article class="project-card">
            <img 
                src="${project.image}" 
                alt="${project.title}" 
                class="project-image"
            >

            <div class="project-content">
                <p class="project-date">${project.month} ${project.year}</p>
                <h3 class="project-title">${project.title}</h3>

                <div class="project-tags">
                    ${createCategoryProjectTags(project.tags)}
                </div>

                <p class="project-summary">
                    ${project.summary}
                </p>

                <a href="${project.detailPage}" class="btn btn-primary btn-small">
                    View Details
                </a>
            </div>
        </article>
    `;
}

/* ---------- Render category page ---------- */
function renderCategoryPage() {
    const selectedFilter = getSelectedFilterFromUrl();

    const titleElement = document.getElementById("category-title");
    const descriptionElement = document.getElementById("category-description");
    const projectsGrid = document.getElementById("category-projects-grid");

    if (!projectsGrid) {
        return;
    }

    const filteredProjects = selectedFilter.type === "tag"
        ? getProjectsByTag(selectedFilter.value)
        : getProjectsByCategory(selectedFilter.value);

    titleElement.textContent = formatCategoryTitle(selectedFilter);

    if (normalizeText(selectedFilter.value) === "all") {
        descriptionElement.textContent = `Showing all ${filteredProjects.length} project(s), arranged by latest date.`;
    } else if (selectedFilter.type === "tag") {
        descriptionElement.textContent = `Showing ${filteredProjects.length} project(s) using the ${selectedFilter.value} tag.`;
    } else {
        descriptionElement.textContent = `Showing ${filteredProjects.length} project(s) under the ${selectedFilter.value} category.`;
    }

    if (filteredProjects.length === 0) {
        projectsGrid.innerHTML = `
            <div class="card">
                <h3>No projects found</h3>
                <p class="section-description">
                    There are currently no projects under this selection.
                </p>
                <a href="category.html?category=all" class="btn btn-primary">
                    View All Projects
                </a>
            </div>
        `;
        return;
    }

    projectsGrid.innerHTML = filteredProjects.map(function (project) {
        return createCategoryProjectCard(project);
    }).join("");
}
