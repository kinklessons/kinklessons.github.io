
document.addEventListener("DOMContentLoaded", () => {

    const categories = {
        learn: {
            label: "Learn",
            href: "/learn.html"
        },
        play: {
            label: "Play",
            href: "/play.html"
        },
        relationships: {
            label: "Relationships & Dynamics",
            href: "/relationships_dynamics.html"
        },
        resources: {
            label: "Tools and Resources",
            href: "/tools_resources.html"
        }
    };

    const main = document.querySelector(
        "main[data-breadcrumb-category]"
    );

    const container = document.getElementById(
        "breadcrumb-placeholder"
    );

    if (!main || !container) return;

    const categoryKey = main.dataset.breadcrumbCategory;
    const pageTitle = main.dataset.breadcrumbTitle;

    const category = categories[categoryKey];

    if (!category || !pageTitle) return;

    const nav = document.createElement("nav");
    nav.className = "breadcrumbs";
    nav.setAttribute("aria-label", "Breadcrumb");

    const list = document.createElement("ol");

    // Home
    const home = document.createElement("li");
    const homeLink = document.createElement("a");
    homeLink.href = "/";
    homeLink.textContent = "Home";
    home.appendChild(homeLink);
    list.appendChild(home);

    // Category
    const categoryItem = document.createElement("li");
    const categoryLink = document.createElement("a");
    categoryLink.href = category.href;
    categoryLink.textContent = category.label;
    categoryItem.appendChild(categoryLink);
    list.appendChild(categoryItem);

    // Current page
    const current = document.createElement("li");
    current.textContent = pageTitle;
    current.setAttribute("aria-current", "page");
    list.appendChild(current);

    nav.appendChild(list);
    container.appendChild(nav);

    // Generate BreadcrumbList structured data
    const schema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": 1,
                "name": "Home",
                "item": "https://kinklessons.com/"
            },
            {
                "@type": "ListItem",
                "position": 2,
                "name": category.label,
                "item": new URL(
                    category.href,
                    "https://kinklessons.com"
                ).href
            },
            {
                "@type": "ListItem",
                "position": 3,
                "name": pageTitle
            }
        ]
    };

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(schema);

    document.head.appendChild(script);
});
