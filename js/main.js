/* =========================================================
   Home Page Script
   File: js/main.js
   Purpose:
   Generate featured project cards and project timeline
   automatically using projects-data.js.
========================================================= */

document.addEventListener("DOMContentLoaded", function () {
    renderFeaturedProjects();
    renderProjectTimeline();
});

/* ---------- Create project tag HTML ---------- */
function createProjectTags(tags) {
    return tags.map(function (tag) {
        return `<span class="project-tag">${tag}</span>`;
    }).join("");
}

/* ---------- Create featured project card ---------- */
function createProjectCard(project) {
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
                    ${createProjectTags(project.tags)}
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

/* ---------- Render featured projects ---------- */
function renderFeaturedProjects() {
    const featuredContainer = document.getElementById("featured-projects-grid");

    if (!featuredContainer) {
        return;
    }

    const featuredProjects = getFeaturedProjects();

    if (featuredProjects.length === 0) {
        featuredContainer.innerHTML = `
            <p>No featured projects available.</p>
        `;
        return;
    }

    featuredContainer.innerHTML = featuredProjects.map(function (project) {
        return createProjectCard(project);
    }).join("");
}

/* ---------- Create timeline item ---------- */
function createTimelineItem(project) {
    return `
        <article class="timeline-item">
            <img 
                src="${project.image}" 
                alt="${project.title}" 
                class="timeline-image"
            >

            <div class="timeline-content">
                <p class="timeline-date">${project.month} ${project.year}</p>
                <h3>${project.title}</h3>

                <div class="project-tags">
                    ${createProjectTags(project.tags)}
                </div>

                <p class="timeline-summary">
                    ${project.summary}
                </p>

                <a href="${project.detailPage}" class="btn btn-outline btn-small">
                    View Details
                </a>
            </div>
        </article>
    `;
}

/* ---------- Render project timeline grouped by year ---------- */
function renderProjectTimeline() {
    const timelineContainer = document.getElementById("timeline-container");

    if (!timelineContainer) {
        return;
    }

    const sortedProjects = getProjectsSortedByDate();
    const groupedProjects = groupProjectsByYear(sortedProjects);

    const years = Object.keys(groupedProjects).sort(function (a, b) {
        return b - a;
    });

    if (years.length === 0) {
        timelineContainer.innerHTML = `
            <p>No projects available.</p>
        `;
        return;
    }

    timelineContainer.innerHTML = years.map(function (year) {
        const projectItems = groupedProjects[year].map(function (project) {
            return createTimelineItem(project);
        }).join("");

        return `
            <div class="year-group">
                <h3 class="year-title">${year}</h3>

                <div class="timeline-list">
                    ${projectItems}
                </div>
            </div>
        `;
    }).join("");
}