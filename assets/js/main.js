
document.addEventListener("DOMContentLoaded", () => {
    const preloader = document.getElementById("preloader");
    const particlesContainer = document.getElementById("particles");

    const menuButton = document.getElementById("menuButton");
    const menuOverlay = document.getElementById("menuOverlay");

    const navigationTrack = document.getElementById("navigationTrack");
    const scrollLeft = document.getElementById("scrollLeft");
    const scrollRight = document.getElementById("scrollRight");

    // PRELOADER
    const hidePreloader = () => {
        if (preloader) {
            preloader.classList.add("loaded");
        }
    };

    window.addEventListener("load", hidePreloader);
    setTimeout(hidePreloader, 1800);

    // BACKGROUND PARTICLES
    if (particlesContainer) {
        const particleCount = 45;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement("span");

            particle.className = "particle";
            particle.style.left = `${Math.random() * 100}%`;
            particle.style.top = `${Math.random() * 100}%`;
            particle.style.animationDuration = `${5 + Math.random() * 10}s`;
            particle.style.animationDelay = `${Math.random() * -12}s`;
            particle.style.opacity = `${0.15 + Math.random() * 0.55}`;

            particlesContainer.appendChild(particle);
        }
    }

    // MOBILE MENU
    if (menuButton && menuOverlay) {
        const toggleMenu = () => {
            const isActive = menuButton.classList.toggle("active");

            menuOverlay.classList.toggle("active", isActive);
            document.body.classList.toggle("menu-open", isActive);

            menuButton.setAttribute("aria-expanded", String(isActive));
            menuButton.setAttribute(
                "aria-label",
                isActive ? "Close menu" : "Open menu"
            );
        };

        const closeMenu = () => {
            menuButton.classList.remove("active");
            menuOverlay.classList.remove("active");
            document.body.classList.remove("menu-open");

            menuButton.setAttribute("aria-expanded", "false");
            menuButton.setAttribute("aria-label", "Open menu");
        };

        menuButton.addEventListener("click", toggleMenu);

        menuOverlay.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                closeMenu();
            }
        });
    }

    // HORIZONTAL NAVIGATION
    if (navigationTrack) {
        const getScrollAmount = () => navigationTrack.clientWidth * 0.75;

        if (scrollLeft) {
            scrollLeft.addEventListener("click", () => {
                navigationTrack.scrollBy({
                    left: -getScrollAmount(),
                    behavior: "smooth"
                });
            });
        }

        if (scrollRight) {
            scrollRight.addEventListener("click", () => {
                navigationTrack.scrollBy({
                    left: getScrollAmount(),
                    behavior: "smooth"
                });
            });
        }

        // Mouse wheel horizontal scrolling
        navigationTrack.addEventListener("wheel", (event) => {
            if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
                event.preventDefault();

                navigationTrack.scrollBy({
                    left: event.deltaY,
                    behavior: "auto"
                });
            }
        }, { passive: false });
    }

    // HERO PARALLAX
    const heroDecoration = document.querySelector(".hero-decoration");

    if (heroDecoration && window.matchMedia("(pointer: fine)").matches) {
        document.addEventListener("mousemove", (event) => {
            const x = (event.clientX / window.innerWidth - 0.5) * 12;
            const y = (event.clientY / window.innerHeight - 0.5) * 12;

            heroDecoration.style.transform =
                `translate(${x}px, ${y}px)`;
        });
    }

    // FOOTER YEAR
    const yearElement = document.getElementById("currentYear");

    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }

    console.log("VANGUARD // SYSTEM ONLINE");
});
