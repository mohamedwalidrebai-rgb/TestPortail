document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       GSAP NAVBAR ANIMATION
    ===================================== */

    if (typeof gsap !== "undefined") {

        gsap.from("#header", {
            y: -80,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out"
        });

        gsap.from("#navmenu > ul > li", {
            y: -20,
            opacity: 0,
            duration: 0.5,
            stagger: 0.05,
            delay: 0.2,
            ease: "power2.out"
        });

        gsap.from(".language", {
            x: 30,
            opacity: 0,
            duration: 0.6,
            delay: 0.4
        });

    }

    /* =====================================
       LANGUAGE SELECTOR
    ===================================== */

    const dropdown = document.querySelector(".lang-dropdown");
    const selected = document.querySelector(".lang-selected");
    const items = document.querySelectorAll(".lang-menu li");
    const input = document.getElementById("langInput");
    const form = document.getElementById("langForm");

    if (dropdown && selected) {

        selected.addEventListener("click", (e) => {
            e.stopPropagation();
            dropdown.classList.toggle("active");
        });

        items.forEach(item => {

            item.addEventListener("click", () => {

                selected.innerHTML =
                    item.innerText +
                    ' <i class="bi bi-chevron-down"></i>';

                if (input) {
                    input.value = item.dataset.lang;
                }

                if (form) {
                    form.submit();
                }

            });

        });

        document.addEventListener("click", (e) => {

            if (!dropdown.contains(e.target)) {
                dropdown.classList.remove("active");
            }

        });

    }

    /* =====================================
       MOBILE MENU
    ===================================== */

    const menuToggle = document.querySelector(".menu-toggle");
    const navmenu = document.querySelector("#navmenu");

    if (menuToggle && navmenu) {

        menuToggle.addEventListener("click", (e) => {

            e.stopPropagation();

            navmenu.classList.toggle("active");

            const icon = menuToggle.querySelector("i");

            if (navmenu.classList.contains("active")) {

                icon.classList.remove("bi-list");
                icon.classList.add("bi-x");

                gsap.fromTo(
                    "#navmenu",
                    {
                        opacity: 0,
                        y: -20
                    },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.3
                    }
                );

            } else {

                icon.classList.remove("bi-x");
                icon.classList.add("bi-list");

            }

        });

        document.addEventListener("click", (e) => {

            if (
                window.innerWidth <= 1350 &&
                !navmenu.contains(e.target) &&
                !menuToggle.contains(e.target)
            ) {

                navmenu.classList.remove("active");

                const icon = menuToggle.querySelector("i");

                icon.classList.remove("bi-x");
                icon.classList.add("bi-list");

            }

        });

    }

    /* =====================================
       MOBILE DROPDOWNS
    ===================================== */

    document
        .querySelectorAll("#navmenu .dropdown > a")
        .forEach(link => {

            const parentLi = link.parentElement;
            const submenu = parentLi.querySelector(":scope > ul");

            if (!submenu) return;

            link.addEventListener("click", (e) => {

                if (window.innerWidth > 1350) return;

                e.preventDefault();
                e.stopPropagation();

                document
                    .querySelectorAll("#navmenu .dropdown.active")
                    .forEach(item => {

                        if (item !== parentLi) {
                            item.classList.remove("active");
                        }

                    });

                parentLi.classList.toggle("active");

                if (parentLi.classList.contains("active")) {

                    gsap.fromTo(
                        submenu,
                        {
                            height: 0,
                            opacity: 0
                        },
                        {
                            height: "auto",
                            opacity: 1,
                            duration: 0.3,
                            ease: "power2.out"
                        }
                    );

                }

            });

        });

    /* =====================================
       HEADER SCROLL EFFECT
    ===================================== */

    const header = document.getElementById("header");

    window.addEventListener("scroll", () => {

        if (window.scrollY > 50) {

            header.classList.add("scrolled");

        } else {

            header.classList.remove("scrolled");

        }

    });

});

/******************************************************************************************************** */
