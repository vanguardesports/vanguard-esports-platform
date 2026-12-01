
document.addEventListener("DOMContentLoaded", () => {
    const body = document.body;
    const loader = document.getElementById("site-loader");
    const menuToggle = document.getElementById("menuToggle");
    const fullscreenMenu = document.getElementById("fullscreenMenu");
    const menuLinks = fullscreenMenu
        ? fullscreenMenu.querySelectorAll("a")
        : [];

    // Загрузка сайта
    const hideLoader = () => {
        if (loader) {
            loader.classList.add("loaded");
        }
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        hideLoader();
    } else {
        window.addEventListener("load", () => {
            setTimeout(hideLoader, 350);
        }, { once: true });

        // Защита от слишком долгой загрузки
        setTimeout(hideLoader, 2500);
    }

    // Открытие и закрытие меню
    const closeMenu = () => {
        if (!menuToggle || !fullscreenMenu) return;

        menuToggle.classList.remove("active");
        fullscreenMenu.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        fullscreenMenu.setAttribute("aria-hidden", "true");
        body.classList.remove("menu-open");
    };

    const openMenu = () => {
        if (!menuToggle || !fullscreenMenu) return;

        menuToggle.classList.add("active");
        fullscreenMenu.classList.add("active");
        menuToggle.setAttribute("aria-expanded", "true");
        fullscreenMenu.setAttribute("aria-hidden", "false");
        body.classList.add("menu-open");
    };

    if (menuToggle && fullscreenMenu) {
        menuToggle.addEventListener("click", () => {
            const isOpen = fullscreenMenu.classList.contains("active");

            if (isOpen) {
                closeMenu();
            } else {
                openMenu();
            }
        });

        menuLinks.forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeMenu();
            }
        });
    }
});
