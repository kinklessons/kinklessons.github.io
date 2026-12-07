
document.addEventListener("DOMContentLoaded", () => {

    /* ==========================================
       BREADCRUMB NAVIGATION
       ========================================== */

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

    // Generate breadcrumbs only when the required elements exist.
    if (main && container) {

        const categoryKey = main.dataset.breadcrumbCategory;
        const pageTitle = main.dataset.breadcrumbTitle;

        const category = categories[categoryKey];

        if (category && pageTitle) {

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
        }
    }


    /* ==========================================
       PREVIOUS / NEXT ARTICLE NAVIGATION
       ========================================== */

    initializeArticleNavigation();

    async function initializeArticleNavigation() {

        // Only run on individual article pages.
        // Pages without this attribute are ignored.
        const article = document.querySelector(
            "main[data-article-group]"
        );

        if (!article) return;

        const group = article.dataset.articleGroup;

        try {

            // Load the existing header navigation.
            const response = await fetch("/components/header.html");

            if (!response.ok) {
                throw new Error("Unable to load header navigation");
            }

            const headerHTML = await response.text();

            const parser = new DOMParser();
            const headerDocument = parser.parseFromString(
                headerHTML,
                "text/html"
            );

            // Find the matching article group in the header.
            const groupElement = Array.from(
                headerDocument.querySelectorAll(
                    ".nav-dropdown[data-article-group]"
                )
            ).find(element =>
                element.dataset.articleGroup === group
            );

            if (!groupElement) {
                console.warn(
                    `No article navigation group found for: ${group}`
                );
                return;
            }

            // Extract the article links in their header order.
            const articles = Array.from(
                groupElement.querySelectorAll("a[href]")
            )
                .map(link => {
                    const url = new URL(
                        link.getAttribute("href"),
                        window.location.origin + "/"
                    );

                    return {
                        title: link.textContent.trim(),
                        url: url
                    };
                })
                .filter(item =>
                    item.title &&
                    item.url.origin === window.location.origin &&
                    !item.url.hash
                );

            // Normalize paths to handle trailing slashes.
            const normalizePath = path => {
                const normalized = path
                    .replace(/\/+$/, "")
                    .toLowerCase();

                return normalized || "/";
            };

            const currentPath = normalizePath(
                window.location.pathname
            );

            // Find the current article in the navigation list.
            const currentIndex = articles.findIndex(item =>
                normalizePath(item.url.pathname) === currentPath
            );

            // Do nothing if the current page isn't in the group.
            if (currentIndex === -1 || articles.length < 2) return;

            const previous = articles[currentIndex - 1];
            const next = articles[currentIndex + 1];

            // Create the navigation container.
            const navigation = document.createElement("nav");
            navigation.className = "article-navigation";
            navigation.setAttribute(
                "aria-label",
                "Article navigation"
            );

            // Previous article
            if (previous) {

                const previousLink = document.createElement("a");
                previousLink.href = previous.url.href;
                previousLink.className = "article-nav-link previous";

                const label = document.createElement("span");
                label.className = "article-nav-label";
                label.textContent = "← Previous Article";

                const title = document.createElement("strong");
                title.textContent = previous.title;

                previousLink.append(label, title);
                navigation.appendChild(previousLink);

            } else {

                // Keep the first article aligned with the next link.
                const spacer = document.createElement("div");
                spacer.className = "article-nav-spacer";
                navigation.appendChild(spacer);
            }

            // Next article
            if (next) {

                const nextLink = document.createElement("a");
                nextLink.href = next.url.href;
                nextLink.className = "article-nav-link next";

                const label = document.createElement("span");
                label.className = "article-nav-label";
                label.textContent = "Next Article →";

                const title = document.createElement("strong");
                title.textContent = next.title;

                nextLink.append(label, title);
                navigation.appendChild(nextLink);
            }

            // Insert navigation at the designated placeholder.
            const placeholder = document.getElementById(
                "article-navigation-placeholder"
            );

            if (placeholder) {
                placeholder.appendChild(navigation);
            } else {
                article.appendChild(navigation);
            }

        } catch (error) {

            // A navigation failure should never break breadcrumbs.
            console.error(
                "Article navigation error:",
                error
            );
        }
    }

});
