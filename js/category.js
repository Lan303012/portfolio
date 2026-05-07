/* =========================================================
   Category Page Script
   File: js/category.js
   Purpose:
   Read the selected tag from URL and display matching projects.
   Example:
   category.html?tag=Unity
   category.html?tag=Flutter
   category.html?tag=all
========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    renderCategoryPage();
});

/* ---------- Get tag from URL ---------- */
function getSelectedTagFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const tag = params.get("tag");

    if (!tag) {
        return "all";
    }

    return tag;
}

/* ---------- Format category title ---------- */
function formatCategoryTitle(tag) {
    if (!tag || tag.toLowerCase() === "all") {
        return "All Projects";
    }

    return tag + " Projects";
}

/* ---------- Create project tag HTML ---------- */
function createCategoryProjectTags(tags) {
    return tags.map(function (tag) {
        return `<span class="project-tag">${tag}</span>`;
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
    const selectedTag = getSelectedTagFromUrl();

    const titleElement = document.getElementById("category-title");
    const descriptionElement = document.getElementById("category-description");
    const projectsGrid = document.getElementById("category-projects-grid");

    if (!projectsGrid) {
        return;
    }

    const filteredProjects = getProjectsByTag(selectedTag);

    titleElement.textContent = formatCategoryTitle(selectedTag);

    if (selectedTag.toLowerCase() === "all") {
        descriptionElement.textContent = `Showing all ${filteredProjects.length} project(s), arranged by latest date.`;
    } else {
        descriptionElement.textContent = `Showing ${filteredProjects.length} project(s) related to ${selectedTag}.`;
    }

    if (filteredProjects.length === 0) {
        projectsGrid.innerHTML = `
            <div class="card">
                <h3>No projects found</h3>
                <p class="section-description">
                    There are currently no projects under this category.
                </p>
                <a href="category.html?tag=all" class="btn btn-primary">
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