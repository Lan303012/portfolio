/* =========================================================
   Project Data File
   File: js/projects-data.js
   Purpose:
   Store all project summary information in one place.
   Home page, navbar, skill section, category page, and
   project detail pages will read from this file.
========================================================= */

const projects = [
    {
        id: 1,
        title: "Educational Game Development",
        slug: "village-of-mist",
        date: "2025-02",
        year: 2025,
        month: "February",
        category: "Game Development",
        tags: ["Unity", "C#", "2D Game"],
        image: "assets/screenshots/VillageOfMist/Village.png",
        summary: "This is my final year project at university. The project is a 2D educational game developed using Unity, with air pollution as the main theme. Players can explore a village environment and play four different mini-games.",
        detailPage: "projects/GameDevelopment/Village-of-Mist.html",
        featured: true
    },
    {
        id: 2,
        title: "Money Saving Mobile App",
        slug: "pocketsave-mobile-app",
        date: "2026-01",
        year: 2026,
        month: "January",
        category: "App Development",
        tags: ["Flutter", "Dart", "SQLite", "Provider", "Mobile App"],
        image: "assets/screenshots/PocketSave/Thumbnail.png",
        summary: "PocketSave is a simple offline money-recording and savings app built with Flutter. It supports ledger records, savings goals, monthly summaries, bilingual interface support, local reminders, and backup/export features.",
        detailPage: "projects/AppDevelopment/PocketSave.html",
        featured: true
    },
];

/* =========================================================
   Helper Functions
========================================================= */

function normalizeText(value) {
    return String(value || "").trim().toLowerCase();
}

function encodeUrlValue(value) {
    return encodeURIComponent(String(value || "").trim());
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
                        count: 0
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
