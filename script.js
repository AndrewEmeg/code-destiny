// Detect if device is mobile/touch
const isTouchDevice =
    "ontouchstart" in window || navigator.maxTouchPoints > 0;
const isMobile = window.innerWidth <= 768;

// Optimize observer options for mobile
const observerOptions = {
    threshold: isMobile ? 0.05 : 0.1,
    rootMargin: isMobile
        ? "0px 0px -30px 0px"
        : "0px 0px -50px 0px",
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
        }
    });
}, observerOptions);

// Observe all sections
document.querySelectorAll(".section").forEach((section) => {
    observer.observe(section);
});

// Parallax effect for hero (disabled on mobile for performance)
if (!isMobile && !isTouchDevice) {
    let ticking = false;
    window.addEventListener("scroll", () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const scrolled = window.pageYOffset;
                const hero = document.querySelector(".hero");
                if (hero && scrolled < window.innerHeight) {
                    hero.style.transform = `translateY(${
                        scrolled * 0.5
                    }px)`;
                }
                ticking = false;
            });
            ticking = true;
        }
    });
}

// Add stagger animation to cards on scroll
const cards = document.querySelectorAll(
    ".framework-card, .benefit-item, .week-item, .capstone-day"
);
cards.forEach((card, index) => {
    observer.observe(card);
});

// Smooth reveal for problem list items
const problemItems = document.querySelectorAll(".problem-list li");
const problemObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = "1";
                    entry.target.style.transform = "translateX(0)";
                }, index * (isMobile ? 50 : 100));
            }
        });
    },
    { threshold: 0.1 }
);

problemItems.forEach((item) => {
    problemObserver.observe(item);
});

// Add mouse move parallax effect (desktop only)
if (!isTouchDevice) {
    let mouseMoveTicking = false;
    document.addEventListener("mousemove", (e) => {
        if (!mouseMoveTicking) {
            window.requestAnimationFrame(() => {
                const cards = document.querySelectorAll(
                    ".framework-card, .benefit-item"
                );
                cards.forEach((card) => {
                    const rect = card.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;

                    if (
                        x >= 0 &&
                        x <= rect.width &&
                        y >= 0 &&
                        y <= rect.height
                    ) {
                        const centerX = rect.width / 2;
                        const centerY = rect.height / 2;
                        const moveX = (x - centerX) / 20;
                        const moveY = (y - centerY) / 20;
                        card.style.transform = `perspective(1000px) rotateY(${moveX}deg) rotateX(${-moveY}deg) translateZ(10px)`;
                    }
                });
                mouseMoveTicking = false;
            });
            mouseMoveTicking = true;
        }
    });

    // Reset card transforms on mouse leave
    document
        .querySelectorAll(".framework-card, .benefit-item")
        .forEach((card) => {
            card.addEventListener("mouseleave", () => {
                card.style.transform = "";
            });
        });
}

// Handle window resize for responsive adjustments
let resizeTimer;
window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        // Recalculate mobile state
        const newIsMobile = window.innerWidth <= 768;
        if (newIsMobile && !isTouchDevice) {
            // Disable parallax on mobile resize
            const hero = document.querySelector(".hero");
            if (hero) {
                hero.style.transform = "";
            }
        }
    }, 250);
});

// Prevent horizontal scroll on mobile
document.addEventListener(
    "touchmove",
    (e) => {
        if (e.touches.length > 1) {
            e.preventDefault();
        }
    },
    { passive: false }
);

// Optimize animations for reduced motion preference
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.style.setProperty(
        "--animation-duration",
        "0.01s"
    );
    const style = document.createElement("style");
    style.textContent = `
        *, *::before, *::after {
            animation-duration: 0.01s !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01s !important;
        }
    `;
    document.head.appendChild(style);
}
