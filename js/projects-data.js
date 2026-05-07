/* =========================================================
   Project Data File
   File: js/projects-data.js
   Purpose:
   Store all project summary information in one place.
   Home page and category page will use this data to generate
   project cards automatically.
========================================================= */

const projects = [
    {
        id: 1,
        title: "Sample Unity Game Project",
        slug: "sample-unity-game-project",
        date: "2026-05",
        year: 2026,
        month: "May",
        tags: ["Unity", "C#", "Game Development"],
        image: "assets/screenshots/sample1.png",
        summary: "This is a sample Unity game project. The real project summary will be added later.",
        detailPage: "projects/sample-project-1.html",
        featured: true
    },
    {
        id: 2,
        title: "Sample Flutter Mobile App",
        slug: "sample-flutter-mobile-app",
        date: "2026-03",
        year: 2026,
        month: "March",
        tags: ["Flutter", "Dart", "Mobile App", "SQLite"],
        image: "assets/screenshots/sample2.png",
        summary: "This is a sample Flutter mobile application. The real project summary will be added later.",
        detailPage: "projects/sample-project-2.html",
        featured: true
    },
    {
        id: 3,
        title: "Sample Web Portfolio System",
        slug: "sample-web-portfolio-system",
        date: "2026-01",
        year: 2026,
        month: "January",
        tags: ["Web", "HTML", "CSS", "JavaScript"],
        image: "assets/screenshots/sample3.png",
        summary: "This is a sample web-based project. The real project summary will be added later.",
        detailPage: "projects/sample-project-3.html",
        featured: true
    },
    {
        id: 4,
        title: "Sample Food Ordering System",
        slug: "sample-food-ordering-system",
        date: "2025-05",
        year: 2025,
        month: "May",
        tags: ["UWP", "C#", "ASP.NET Core", "Web API"],
        image: "assets/screenshots/sample4.png",
        summary: "This is a sample food ordering system project. The real project summary will be added later.",
        detailPage: "projects/sample-project-4.html",
        featured: false
    },
    {
        id: 5,
        title: "Sample Big Data Assignment",
        slug: "sample-big-data-assignment",
        date: "2025-04",
        year: 2025,
        month: "April",
        tags: ["Big Data", "Python", "PySpark", "Google Colab"],
        image: "assets/screenshots/sample5.png",
        summary: "This is a sample big data analytics project. The real project summary will be added later.",
        detailPage: "projects/sample-project-5.html",
        featured: false
    }
];

/* =========================================================
   Helper Functions
========================================================= */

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

/* Get projects by tag */
function getProjectsByTag(tag) {
    if (!tag || tag.toLowerCase() === "all") {
        return getProjectsSortedByDate();
    }

    return getProjectsSortedByDate().filter(function (project) {
        return project.tags.some(function (projectTag) {
            return projectTag.toLowerCase() === tag.toLowerCase();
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