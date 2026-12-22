// ===== Helpers =====
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

// ===== 1. Mobile navigation =====
const menuToggle = $("#menu-toggle");
const navLinks = $("#nav-links");

function closeMenu() {
    navLinks.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "☰";
}

menuToggle.addEventListener("click", function () {
    const open = navLinks.classList.toggle("active");
    menuToggle.setAttribute("aria-expanded", open);
    menuToggle.textContent = open ? "✕" : "☰";
});

$$(".nav-links a").forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

// ===== 2. Header shrink + back-to-top button =====
const header = $("#header");
const backToTop = $("#back-to-top");

function onScroll() {
    header.classList.toggle("scrolled", window.scrollY > 50);
    backToTop.classList.toggle("show", window.scrollY > 400);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

backToTop.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" })
);

// ===== 3. Highlight the nav link of the section in view =====
const navAnchors = $$(".nav-links a");
const spy = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                navAnchors.forEach((a) =>
                    a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
                );
            }
        });
    },
    { rootMargin: "-45% 0px -50% 0px" }
);
$$("section[id]").forEach((section) => spy.observe(section));

// ===== 4. Typing effect =====
const typed = $("#typed-text");
const roles = ["BSc.IT Student", "Web Developer", "Database Enthusiast"];
let roleIndex = 0, charIndex = 0, deleting = false;

function type() {
    const word = roles[roleIndex];
    charIndex += deleting ? -1 : 1;
    typed.textContent = word.slice(0, charIndex);

    let delay = deleting ? 50 : 100;
    if (!deleting && charIndex === word.length) {
        deleting = true;
        delay = 1500;
    } else if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 400;
    }
    setTimeout(type, delay);
}
type();

// ===== 5. Reveal sections + animate skill bars =====
function animateSkills(section) {
    $$(".skill-bar", section).forEach((bar) => {
        const target = Number(bar.dataset.percent);
        $(".progress", bar).style.width = target + "%";

        // count the percentage text up
        const label = $(".percent", bar.parentElement);
        let current = 0;
        const timer = setInterval(() => {
            current += 1;
            label.textContent = current + "%";
            if (current >= target) clearInterval(timer);
        }, 1500 / target);
    });
}

const revealObserver = new IntersectionObserver(
    (entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("visible");
            if (entry.target.id === "skills") animateSkills(entry.target);
            observer.unobserve(entry.target);
        });
    },
    { threshold: 0.15 }
);
$$(".reveal").forEach((el) => revealObserver.observe(el));

// ===== 6. Project filter =====
const filterButtons = $$(".filter-btn");
const projectCards = $$(".project-card");

filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("active"));
        button.classList.add("active");

        const filter = button.dataset.filter;
        projectCards.forEach((card) => {
            const show = filter === "all" || card.dataset.category === filter;
            card.classList.toggle("hide", !show);
        });
    });
});

// Hide broken project images so the gradient background shows instead
$$(".project-img img").forEach((img) => {
    img.addEventListener("error", () => (img.style.display = "none"));
});

// ===== 7. Dark / light theme (remembered) =====
const themeToggle = $("#theme-toggle");

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeToggle.textContent = theme === "dark" ? "🌙" : "☀️";
}

let savedTheme = "dark";
try { savedTheme = localStorage.getItem("theme") || "dark"; } catch (e) {}
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) {}
});

// ===== 8. Footer year =====
$("#year").textContent = new Date().getFullYear();

// ===== 9. Contact form validation =====
const contactForm = $("#contact-form");
const formMessage = $("#form-message");

const rules = {
    name: (v) => (v.length >= 2 ? "" : "Please enter your name (at least 2 characters)."),
    email: (v) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Please enter a valid email address.",
    message: (v) => (v.length >= 10 ? "" : "Message must be at least 10 characters.")
};

function validateField(input) {
    const error = rules[input.id](input.value.trim());
    $("#" + input.id + "-error").textContent = error;
    input.classList.toggle("invalid", error !== "");
    input.setAttribute("aria-invalid", error !== "");
    return error === "";
}

const fields = ["name", "email", "message"].map((id) => document.getElementById(id));

fields.forEach((input) => {
    input.addEventListener("blur", () => validateField(input));
    input.addEventListener("input", () => {
        if (input.classList.contains("invalid")) validateField(input);
    });
});

contactForm.addEventListener("submit", function (event) {
    event.preventDefault();
    formMessage.className = "";

    const allValid = fields.map(validateField).every(Boolean);
    if (!allValid) {
        formMessage.textContent = "Please fix the errors above.";
        formMessage.className = "error";
        fields.find((f) => f.classList.contains("invalid")).focus();
        return;
    }

    // Save the message in the browser (no server needed).
    // To store it in a real database, replace this block with a fetch() call
    // to your backend, e.g. fetch("/api/contact", { method: "POST", ... }).
    const entry = {
        name: fields[0].value.trim(),
        email: fields[1].value.trim(),
        message: fields[2].value.trim(),
        date: new Date().toISOString()
    };
    try {
        const saved = JSON.parse(localStorage.getItem("messages") || "[]");
        saved.push(entry);
        localStorage.setItem("messages", JSON.stringify(saved));
    } catch (e) {}

    formMessage.textContent = "Thank you, " + entry.name + "! Your message has been sent.";
    contactForm.reset();
    fields.forEach((f) => f.classList.remove("invalid"));
});
