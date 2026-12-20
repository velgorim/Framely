
// =====================================
// 1. MOBILNÍ NAVIGACE
// =====================================

// Najdeme tlačítko navigace v HTML.
const menuButton = document.querySelector(".menu-toggle");

// Najdeme samotné navigační menu.
const navigation = document.querySelector(".site-nav");


// Ověříme, že oba prvky existují.
if (menuButton && navigation) {

    // Reakce na kliknutí na tlačítko.
    menuButton.addEventListener("click", function () {

        // Zjistíme, jestli je menu otevřené.
        const isOpen = navigation.classList.contains("is-open");

        // Přepneme viditelnost menu.
        navigation.classList.toggle("is-open");

        // Aktualizujeme informaci pro přístupnost.
        menuButton.setAttribute(
            "aria-expanded",
            String(!isOpen)
        );

        menuButton.setAttribute(
            "aria-label",
            isOpen ? "Otevřít navigaci" : "Zavřít navigaci"
        );

    });


    // Po kliknutí na odkaz menu zavřeme.
    navigation.querySelectorAll("a").forEach(function (link) {

        link.addEventListener("click", function () {

            navigation.classList.remove("is-open");

            menuButton.setAttribute("aria-expanded", "false");

            menuButton.setAttribute(
                "aria-label",
                "Otevřít navigaci"
            );

        });

    });

}


// =====================================
// 2. AKTUÁLNÍ ROK V PATIČCE
// =====================================

const yearElement = document.querySelector("#current-year");

if (yearElement) {

    const currentYear = new Date().getFullYear();

    yearElement.textContent = currentYear;

}

// =====================================
// 3. MODÁLNÍ OKNO DOTAZNÍKU
// =====================================

const surveyModal = document.querySelector("#survey-modal");
const closeModalButton = document.querySelector("#close-modal");

const surveyButtons = document.querySelectorAll(".js-open-survey");

let lastFocusedElement = null;

// Otevření okna
function openSurveyModal() {

    if (!surveyModal) return;

    lastFocusedElement = document.activeElement;

    surveyModal.classList.add("active");
    surveyModal.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

    // Načtení formuláře až po zobrazení okna
    const iframe = surveyModal.querySelector("iframe[data-src]");

    requestAnimationFrame(function () {

        if (
            iframe &&
            surveyModal.classList.contains("active") &&
            !iframe.hasAttribute("src")
        ) {

            iframe.src = iframe.dataset.src;

        }

    });

    closeModalButton?.focus();

}


// Zavření okna
function closeSurveyModal() {
    if (!surveyModal) return;

    surveyModal.classList.remove("active");
    surveyModal.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

    // Vrátíme kurzor na původní odkaz
    lastFocusedElement?.focus();
}

// Otevření po kliknutí na označený odkaz
surveyButtons.forEach(function(button) {
    button.addEventListener("click", function(event) {
        event.preventDefault();

        openSurveyModal();
    });
});

// Zavření křížkem
closeModalButton?.addEventListener(
    "click",
    closeSurveyModal
);

// Zavření kliknutím mimo okno
surveyModal?.addEventListener("click", function(event) {
    if (event.target === surveyModal) {
        closeSurveyModal();
    }
});

// Zavření klávesou Escape
document.addEventListener("keydown", function(event) {
    if (
        event.key === "Escape" &&
        surveyModal?.classList.contains("active")
    ) {
        closeSurveyModal();
    }
});

/* =================================
   PŘEPÍNÁNÍ KARET FRAMELY
================================= */

(function () {

    const card = document.querySelector("#performance-card");

    if (!card) return;

    const slides = card.querySelectorAll(".performance-slide");
    const dots = card.querySelectorAll(".performance-dot");
    const pauseButton = card.querySelector(".performance-pause");

    let currentSlide = 0;
    let slideTimer;
    let isTimerPaused = false;

    function showSlide(index) {

        slides[currentSlide].classList.remove("active");
        slides[currentSlide].setAttribute("aria-hidden", "true");

        dots[currentSlide].classList.remove("active");
        dots[currentSlide].setAttribute("aria-pressed", "false");

        currentSlide = index;

        slides[currentSlide].classList.add("active");
        slides[currentSlide].setAttribute("aria-hidden", "false");

        dots[currentSlide].classList.add("active");
        dots[currentSlide].setAttribute("aria-pressed", "true");

    }

    function startAutoSlide() {

        clearInterval(slideTimer);

        if (
            isTimerPaused ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
            return;
        }

        slideTimer = setInterval(function () {

            const nextSlide = (currentSlide + 1) % slides.length;

            showSlide(nextSlide);

        }, 3000);

    }

    dots.forEach(function (dot, index) {

        dot.addEventListener("click", function () {

            showSlide(index);
            startAutoSlide();

        });

    });

    // Tlačítko pozastavení a obnovení timeru

    if (pauseButton) {

        pauseButton.addEventListener("click", function () {

            isTimerPaused = !isTimerPaused;


            pauseButton.setAttribute(
                "aria-pressed",
                String(isTimerPaused)
            );

            pauseButton.setAttribute(
                "aria-label",
                isTimerPaused ? "Pokračovat" : "Pozastavit"
            );

            pauseButton.title = isTimerPaused
                ? "Pokračovat"
                : "Pozastavit";

            if (isTimerPaused) {
                clearInterval(slideTimer);
            } else {
                startAutoSlide();
            }

        });

    }

    card.addEventListener("mouseenter", function () {
        clearInterval(slideTimer);
    });

    card.addEventListener("mouseleave", startAutoSlide);

    // Automatické střídání vypneme při požadavku na omezení animací.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        startAutoSlide();
    }

})();

// =====================================
// 5. OVLÁDÁNÍ HARDWARE PRŮVODCE
// =====================================

const hardwareCards = document.querySelectorAll(".hardware-card");

hardwareCards.forEach(function (card) {

    card.addEventListener("toggle", function () {

        if (!card.open) return;

        // Zavření ostatních karet
        hardwareCards.forEach(function (otherCard) {

            if (otherCard !== card) {
                otherCard.open = false;
            }

        });

        // Plynulý posun k otevřené kartě
        requestAnimationFrame(function () {

            card.scrollIntoView({
                behavior: "smooth",
                block: card.offsetHeight > window.innerHeight - 100
                    ? "start"
                    : "center"
            });

        });

    });

});