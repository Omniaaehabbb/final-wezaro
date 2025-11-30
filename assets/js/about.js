// ===============================
// Smooth Scroll for Internal Links
// ===============================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute("href"));
        if (target) {
            target.scrollIntoView({ behavior: "smooth" });
        }
    });
});

// ===============================
// Fade-in Animation on Scroll
// ===============================
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("show");
        }
    });
}, { threshold: 0.2 });

document.querySelectorAll(".about-card, .team-card").forEach(el => observer.observe(el));

// ===============================
// Navbar Shadow on Scroll
// ===============================
window.addEventListener("scroll", () => {
    const header = document.querySelector("header");
    if (window.scrollY > 50) {
        header.classList.add("shadow-sm");
    } else {
        header.classList.remove("shadow-sm");
    }
});

// ===============================
// Profile Button Dropdown Fix (Optional)
// ===============================
// للتأكد إن الزرار شغال حتى لو بوتستراب مش مشغّل Dropdown تلقائيًا
const profileBtn = document.querySelector(".dropdown-toggle");
const dropdownMenu = document.querySelector(".dropdown-menu");

if (profileBtn && dropdownMenu) {
    profileBtn.addEventListener("click", (e) => {
        e.preventDefault();
        dropdownMenu.classList.toggle("show");
    });

    // إغلاق القائمة عند الضغط خارجها
    document.addEventListener("click", function (e) {
        if (!e.target.closest(".dropdown")) {
            dropdownMenu.classList.remove("show");
        }
    });
}
