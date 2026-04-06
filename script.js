// script.js

const USERS_KEY = "travelon-users";
const CURRENT_USER_KEY = "travelon-current-user";

document.addEventListener("DOMContentLoaded", () => {
    const navToggle = document.querySelector(".nav-toggle");
    const navMenu = document.querySelector(".nav-menu");
    const navLinks = document.querySelectorAll(".nav-link");
    const header = document.querySelector(".header");

    // ==========================
    // 1. Mobile Navbar Toggle
    // ==========================
    if (navToggle && navMenu) {
        navToggle.addEventListener("click", () => {
            navMenu.classList.toggle("active");
        });

        navMenu.addEventListener("click", (e) => {
            if (e.target.classList.contains("nav-link")) {
                navMenu.classList.remove("active");
            }
        });
    }

    // ==========================
    // 2. Smooth Scroll (index)
    // ==========================
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        link.addEventListener("click", (e) => {
            const href = link.getAttribute("href");
            if (!href || href === "#") return;

            const targetId = href.substring(1);
            const targetEl = document.getElementById(targetId);
            if (!targetEl) return;

            e.preventDefault();
            const headerHeight = header ? header.offsetHeight : 0;
            const targetPosition =
                targetEl.getBoundingClientRect().top + window.scrollY - headerHeight;

            window.scrollTo({
                top: targetPosition,
                behavior: "smooth",
            });
        });
    });

    // ==========================
    // 3. Active Nav Link on Scroll (index)
    // ==========================
    const sections = document.querySelectorAll("section[id]");
    function updateActiveNav() {
        let currentId = "";
        sections.forEach((section) => {
            const rect = section.getBoundingClientRect();
            if (
                rect.top <= window.innerHeight / 2 &&
                rect.bottom >= window.innerHeight / 2
            ) {
                currentId = section.id;
            }
        });
        navLinks.forEach((link) => {
            link.classList.remove("active");
            const href = link.getAttribute("href");
            if (href && href.substring(1) === currentId) {
                link.classList.add("active");
            }
        });
    }
    window.addEventListener("scroll", updateActiveNav);
    updateActiveNav();

    // ==========================
    // 4. Contact Form (index)
    // ==========================
    const contactForm = document.querySelector(".contact-form");
    if (contactForm) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const name = contactForm.querySelector("#name").value.trim();
            const email = contactForm.querySelector("#email").value.trim();
            const subject = contactForm.querySelector("#subject").value.trim();
            const message = contactForm.querySelector("#message").value.trim();

            if (!name || !email || !subject || !message) {
                showFormMessage(
                    contactForm,
                    "Please fill in all the fields before sending.",
                    "error"
                );
                return;
            }
            if (!isValidEmail(email)) {
                showFormMessage(
                    contactForm,
                    "Please enter a valid email address.",
                    "error"
                );
                return;
            }
            showFormMessage(
                contactForm,
                "Thank you for your message! We'll get back to you soon.",
                "success"
            );
            contactForm.reset();
        });
    }

    // ==========================
    // 5. Newsletter Form (any page)
    // ==========================
    const newsletterForm = document.querySelector(".newsletter-form");
    if (newsletterForm) {
        newsletterForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const emailInput = newsletterForm.querySelector('input[type="email"]');
            const email = emailInput ? emailInput.value.trim() : "";

            if (!email || !isValidEmail(email)) {
                showFormMessage(
                    newsletterForm,
                    "Please enter a valid email address to subscribe.",
                    "error"
                );
                return;
            }
            showFormMessage(
                newsletterForm,
                "Subscribed successfully! Welcome to TravelOn newsletter.",
                "success"
            );
            newsletterForm.reset();
        });
    }

    // ==========================
    // 6. Story Form (index) -> user-story.html
    // ==========================
    const storyForm = document.getElementById("storyForm");
    const storyMsg = document.getElementById("story-form-message");

    if (storyForm) {
        storyForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const name = document.getElementById("story-name").value.trim();
            const title = document.getElementById("story-title").value.trim();
            const location = document.getElementById("story-location").value.trim();
            const content = document.getElementById("story-content").value.trim();

            if (!title || !content) {
                showStoryMessage(
                    "Please at least add a story title and your story.",
                    "error"
                );
                return;
            }

            const now = new Date();
            const dateString = now.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
            });

            const storyData = {
                name: name || "Anonymous traveler",
                title,
                location,
                content,
                date: dateString,
            };

            localStorage.setItem(
                "travelon-current-story",
                JSON.stringify(storyData)
            );

            showStoryMessage("Opening your story page…", "success");
            window.location.href = "user-story.html";
        });
    }

    function showStoryMessage(text, type) {
        if (!storyMsg) return;
        storyMsg.textContent = text;
        storyMsg.classList.remove("form-message--error", "form-message--success");
        storyMsg.classList.add(
            type === "error" ? "form-message--error" : "form-message--success"
        );
    }

    // ==========================
    // 7. AUTH: Sign Up
    // ==========================
    const signupForm = document.getElementById("signupForm");
    const signupMsg = document.getElementById("signup-message");

    if (signupForm) {
        signupForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const name = document.getElementById("signup-name").value.trim();
            const email = document.getElementById("signup-email").value.trim();
            const password = document.getElementById("signup-password").value.trim();
            const confirm = document.getElementById("signup-confirm").value.trim();

            if (!name || !email || !password || !confirm) {
                setMessage(signupMsg, "Please fill in all fields.", "error");
                return;
            }
            if (!isValidEmail(email)) {
                setMessage(signupMsg, "Please enter a valid email.", "error");
                return;
            }
            if (password.length < 4) {
                setMessage(
                    signupMsg,
                    "Password should be at least 4 characters.",
                    "error"
                );
                return;
            }
            if (password !== confirm) {
                setMessage(signupMsg, "Passwords do not match.", "error");
                return;
            }

            const users = loadUsers();
            if (users.some((u) => u.email === email)) {
                setMessage(
                    signupMsg,
                    "An account with this email already exists.",
                    "error"
                );
                return;
            }

            const newUser = { name, email, password };
            users.push(newUser);
            saveUsers(users);
            saveCurrentUser(newUser);

            setMessage(signupMsg, "Account created! You can now login.", "success");
            setTimeout(() => {
                window.location.href = "login.html";
            }, 900);
        });
    }

    // ==========================
    // 8. AUTH: Login + Navbar UI
    // ==========================
    const loginForm = document.getElementById("loginForm");
    const loginMsg = document.getElementById("login-message");

    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const email = document.getElementById("login-email").value.trim();
            const password = document.getElementById("login-password").value.trim();

            if (!email || !password) {
                setMessage(loginMsg, "Please enter email and password.", "error");
                return;
            }

            const users = loadUsers();
            const user = users.find(
                (u) => u.email === email && u.password === password
            );

            if (!user) {
                setMessage(loginMsg, "Invalid email or password.", "error");
                return;
            }

            saveCurrentUser(user);
            setMessage(loginMsg, "Login successful!", "success");

            setTimeout(() => {
                window.location.href = "index.html"; // redirect to home
            }, 800);
        });
    }

    // Navbar chip + login link
    const navUserChip = document.getElementById("navUserChip");
    const navUserChipText = document.getElementById("navUserChipText");
    const navUserMenu = document.getElementById("navUserMenu");
    const navLogoutLink = document.getElementById("navLogoutLink");
    const loginNavLink = document.getElementById("loginNavLink");

    const currentUser = loadCurrentUser();

    if (currentUser) {
        if (loginNavLink) loginNavLink.style.display = "none";
        if (navUserChip && navUserChipText) {
            const first = currentUser.name
                ? currentUser.name.split(" ")[0]
                : "Traveler";
            navUserChipText.textContent = `Hi, ${first}`;
            navUserChip.style.display = "inline-flex";
        }
    } else {
        if (loginNavLink) loginNavLink.style.display = "inline-block";
        if (navUserChip) navUserChip.style.display = "none";
        if (navUserMenu) navUserMenu.classList.remove("open");
    }

    // toggle dropdown
    if (navUserChip && navUserMenu) {
        navUserChip.addEventListener("click", (e) => {
            e.stopPropagation();
            navUserMenu.classList.toggle("open");
        });

        document.addEventListener("click", () => {
            navUserMenu.classList.remove("open");
        });
    }

    // logout
    if (navLogoutLink) {
        navLogoutLink.addEventListener("click", (e) => {
            e.preventDefault();
            localStorage.removeItem(CURRENT_USER_KEY);
            window.location.href = "index.html";
        });
    }

    // ==========================
    // 9. AUTH: Forgot Password (demo)
    // ==========================
    const forgotForm = document.getElementById("forgotForm");
    const forgotMsg = document.getElementById("forgot-message");

    if (forgotForm) {
        forgotForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const email = document.getElementById("forgot-email").value.trim();

            if (!email) {
                setMessage(forgotMsg, "Please enter your email.", "error");
                return;
            }

            const users = loadUsers();
            const user = users.find((u) => u.email === email);

            if (!user) {
                setMessage(
                    forgotMsg,
                    "No account found with this email (demo only).",
                    "error"
                );
                return;
            }

            setMessage(
                forgotMsg,
                "In a real app, a reset link would be sent. (Demo message.)",
                "success"
            );
        });
    }

    // ==========================
    // 10. Destinations & Categories Modals
    // ==========================
    const destinationDetails = [
        {
            name: "Agra",
            state: "Uttar Pradesh",
            description:
                "Home to the iconic Taj Mahal and Agra Fort, Agra is a city steeped in Mughal history. Visit at sunrise for a magical experience.",
            attractions: ["Taj Mahal", "Agra Fort", "Mehtab Bagh", "Itimad-ud-Daulah"]
        },
        {
            name: "Jaipur",
            state: "Rajasthan",
            description:
                "The Pink City offers royal palaces, forts, and vibrant bazaars. Perfect mix of culture, history and shopping.",
            attractions: ["Hawa Mahal", "Amber Fort", "City Palace", "Jantar Mantar"]
        },
        {
            name: "Kerala",
            state: "God's Own Country",
            description:
                "Known for its serene backwaters, lush greenery, and beaches. Ideal for a slow, relaxing vacation.",
            attractions: ["Backwaters", "Tea plantations", "Kochi", "Varkala Beach"]
        },
        {
            name: "Goa",
            state: "Beach Paradise",
            description:
                "Golden beaches, Portuguese architecture, and vibrant nightlife – Goa has it all.",
            attractions: ["Baga Beach", "Old Goa", "Basilica of Bom Jesus", "Dudhsagar Falls"]
        },
        {
            name: "Ladakh",
            state: "Jammu & Kashmir",
            description:
                "High-altitude desert with stunning landscapes and monasteries. A dream for bikers and trekkers.",
            attractions: ["Pangong Lake", "Nubra Valley", "Khardung La Pass", "Hemis Monastery"]
        },
        {
            name: "Varanasi",
            state: "Uttar Pradesh",
            description:
                "One of the oldest living cities in the world, famous for its ghats, Ganga Aarti, and spiritual atmosphere.",
            attractions: ["Dashashwamedh Ghat", "Kashi Vishwanath Temple", "Sarnath"]
        }
    ];

    const categoryDetails = [
        {
            name: "Heritage Sites",
            description: "Ancient monuments and historical places across India.",
            extra: "Perfect for history lovers who enjoy forts, palaces, and UNESCO World Heritage sites."
        },
        {
            name: "Adventure",
            description: "Thrilling experiences and outdoor activities.",
            extra: "Trekking, rafting, paragliding, and more for adrenaline seekers."
        },
        {
            name: "Beaches",
            description: "Pristine coastlines and beach destinations.",
            extra: "Relax by the sea, enjoy water sports, and witness beautiful sunsets."
        },
        {
            name: "Spiritual",
            description: "Sacred places and pilgrimage sites.",
            extra: "Ideal to unwind, meditate, and connect with your spiritual side."
        },
        {
            name: "Hill Stations",
            description: "Cool retreats in the mountains.",
            extra: "Perfect summer escapes with misty hills, greenery, and pleasant weather."
        },
        {
            name: "Wildlife",
            description: "National parks and wildlife sanctuaries.",
            extra: "Great for safaris and spotting tigers, elephants, and exotic birds."
        }
    ];

    // Destination modal behavior
    const destinationModal = document.getElementById("destinationModal");
    const destinationModalContent = document.getElementById("destinationModalContent");
    const closeDestinationModalBtn = document.getElementById("closeDestinationModal");
    const destinationCards = document.querySelectorAll(".destinations-grid .destination-card");

    destinationCards.forEach((card, index) => {
        card.addEventListener("click", () => {
            const dest = destinationDetails[index];
            if (!dest) return;

            destinationModalContent.innerHTML = `
                <h2 class="modal-title">${dest.name}</h2>
                <div class="modal-meta">
                    <span><strong>Region:</strong> ${dest.state}</span>
                </div>
                <div class="modal-body">
                    <p>${dest.description}</p>
                    ${
                        dest.attractions
                            ? `
                        <h4 style="margin-top: 1.2rem; color:#e63946;">Must-visit spots:</h4>
                        <ul style="margin-left:1.2rem; line-height:1.7;">
                            ${dest.attractions.map(a => `<li>${a}</li>`).join("")}
                        </ul>
                    `
                            : ""
                    }
                </div>
            `;
            if (destinationModal) {
                destinationModal.classList.add("active");
                document.body.style.overflow = "hidden";
            }
        });
    });

    function closeDestinationModal() {
        if (!destinationModal) return;
        destinationModal.classList.remove("active");
        document.body.style.overflow = "auto";
    }

    if (closeDestinationModalBtn) {
        closeDestinationModalBtn.addEventListener("click", closeDestinationModal);
    }
    if (destinationModal) {
        destinationModal.addEventListener("click", (e) => {
            if (e.target === destinationModal) closeDestinationModal();
        });
    }

    // Category modal behavior
    const categoryModal = document.getElementById("categoryModal");
    const categoryModalContent = document.getElementById("categoryModalContent");
    const closeCategoryModalBtn = document.getElementById("closeCategoryModal");
    const categoryCards = document.querySelectorAll(".categories-grid .category-card");

    categoryCards.forEach((card, index) => {
        card.addEventListener("click", () => {
            const cat = categoryDetails[index];
            if (!cat) return;

            categoryModalContent.innerHTML = `
                <h2 class="modal-title">${cat.name}</h2>
                <div class="modal-meta">
                    <span>${cat.description}</span>
                </div>
                <div class="modal-body">
                    <p>${cat.extra}</p>
                </div>
            `;
            if (categoryModal) {
                categoryModal.classList.add("active");
                document.body.style.overflow = "hidden";
            }
        });
    });

    function closeCategoryModal() {
        if (!categoryModal) return;
        categoryModal.classList.remove("active");
        document.body.style.overflow = "auto";
    }

    if (closeCategoryModalBtn) {
        closeCategoryModalBtn.addEventListener("click", closeCategoryModal);
    }
    if (categoryModal) {
        categoryModal.addEventListener("click", (e) => {
            if (e.target === categoryModal) closeCategoryModal();
        });
    }

    // ==========================
    // Helpers
    // ==========================
    function showFormMessage(formEl, text, type) {
        let msgEl = formEl.querySelector(".form-message");
        if (!msgEl) {
            msgEl = document.createElement("div");
            msgEl.classList.add("form-message");
            formEl.appendChild(msgEl);
        }
        setMessage(msgEl, text, type);
    }

    function isValidEmail(email) {
        return email.includes("@") && email.includes(".");
    }

    function loadUsers() {
        try {
            return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function saveCurrentUser(user) {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    }

    function loadCurrentUser() {
        try {
            return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
        } catch {
            return null;
        }
    }

    function setMessage(el, text, type) {
        if (!el) return;
        el.textContent = text;
        el.classList.remove("form-message--error", "form-message--success");
        el.classList.add(
            type === "error" ? "form-message--error" : "form-message--success"
        );
    }
});
