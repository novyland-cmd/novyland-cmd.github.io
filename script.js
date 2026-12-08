"use strict";

const currentYearElement = document.querySelector("#current-year");

if (currentYearElement) {
    currentYearElement.textContent = new Date().getFullYear();
}

const newsletterDialog = document.querySelector("#newsletter-dialog");

if (newsletterDialog) {
    const openButton = document.querySelector("#newsletter-open");
    const closeButton = document.querySelector("#newsletter-close");
    const hideCheckbox = document.querySelector("#newsletter-hide");
    const storageKey = "novyland.newsletter.hide";

    try {
        hideCheckbox.checked = localStorage.getItem(storageKey) === "true";
    } catch {
        // Le navigateur peut bloquer le stockage local.
    }

    hideCheckbox.addEventListener("change", () => {
        try {
            if (hideCheckbox.checked) {
                localStorage.setItem(storageKey, "true");
            } else {
                localStorage.removeItem(storageKey);
            }
        } catch {
            // Le formulaire reste accessible si le stockage local est bloqué.
        }
    });

    openButton.addEventListener("click", () => newsletterDialog.showModal());
    closeButton.addEventListener("click", () => newsletterDialog.close());

    if (!hideCheckbox.checked) {
        newsletterDialog.showModal();
    }
}
