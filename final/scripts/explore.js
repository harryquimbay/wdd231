
import { getFavorites, toggleFavorite } from "./storage.js";

const attractionsGrid = document.querySelector("#attractions-grid");
const cityFilter = document.querySelector("#city-filter");
const categoryFilter = document.querySelector("#category-filter");
const favoritesFilter = document.querySelector("#favorites-filter");
const favoritesCount = document.querySelector("#favorites-count");
const resetFilters = document.querySelector("#reset-filters");
const resultsCount = document.querySelector("#results-count");

const attractionDialog = document.querySelector("#attraction-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogContent = document.querySelector("#dialog-content");
const closeDialog = document.querySelector("#close-dialog");

let attractions = [];
let favorites = getFavorites();
let showFavoritesOnly = false;
let lastFocusedElement = null;

async function loadAttractions() {
    try {
        const response = await fetch(
            new URL("../data/attractions.json", import.meta.url)
        );

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
            throw new Error("Invalid attraction data.");
        }

        attractions = data;

        applyURLFilters();
        updateFavoritesCount();
        displayAttractions();

    } catch (error) {
        console.error("Unable to load attractions:", error);

        resultsCount.textContent =
            "Unable to load attractions. Please refresh the page.";

        attractionsGrid.innerHTML = "";

    } finally {
        attractionsGrid.setAttribute("aria-busy", "false");
    }
}

function applyURLFilters() {
    const params = new URLSearchParams(window.location.search);
    const selectedCity = params.get("city");

    const validCities = ["Tokyo", "Osaka", "Kyoto"];

    if (validCities.includes(selectedCity)) {
        cityFilter.value = selectedCity;
    }
}

function getFilteredAttractions() {
    return attractions.filter((attraction) => {
        const matchesCity =
            cityFilter.value === "all" ||
            attraction.city === cityFilter.value;

        const matchesCategory =
            categoryFilter.value === "all" ||
            attraction.category === categoryFilter.value;

        const matchesFavorites =
            !showFavoritesOnly ||
            favorites.includes(attraction.id);

        return matchesCity &&
            matchesCategory &&
            matchesFavorites;
    });
}

function createAttractionCard(attraction) {
    const saved = favorites.includes(attraction.id);

    return `
        <article class="attraction-card">

            <img
                src="${attraction.image}"
                alt="${attraction.alt}"
                width="300"
                height="200"
                loading="lazy">

            <div class="attraction-content">

                <h3>${attraction.name}</h3>

                <p class="attraction-japanese" lang="ja">
                    ${attraction.japaneseName}
                </p>

                <div class="attraction-meta">

                    <span class="attraction-city">
                        ${attraction.city}
                    </span>

                    <span class="attraction-category">
                        ${attraction.category}
                    </span>

                </div>

                <p class="attraction-admission">
                    <strong>Admission:</strong>
                    ${attraction.admission}
                </p>

                <div class="attraction-actions">

                    <button
                        class="button button-primary details-button"
                        type="button"
                        data-action="details"
                        data-id="${attraction.id}"
                        aria-label="View details for ${attraction.name}">
                        View Details
                    </button>

                    <button
                        class="favorite-button ${saved ? "saved" : ""}"
                        type="button"
                        data-action="favorite"
                        data-id="${attraction.id}"
                        aria-label="Favorite ${attraction.name}"
                        aria-pressed="${saved}">
                        <span aria-hidden="true">
                            ${saved ? "♥" : "♡"}
                        </span>
                    </button>

                </div>

            </div>

        </article>
    `;
}

function displayAttractions() {
    const filteredAttractions = getFilteredAttractions();

    const count = filteredAttractions.length;

    resultsCount.textContent =
        `Showing ${count} of ${attractions.length} attractions`;

    if (count === 0) {
        attractionsGrid.innerHTML = `
            <div class="empty-state">
                <h3>No attractions found</h3>
                <p>
                    ${showFavoritesOnly
                        ? "No saved attractions match your current filters."
                        : "Try selecting a different destination or category."
                    }
                </p>
            </div>
        `;

        return;
    }

    attractionsGrid.innerHTML = filteredAttractions
        .map(createAttractionCard)
        .join("");
}

function updateFavoritesCount() {
    favoritesCount.textContent = attractions.filter(
        (attraction) => favorites.includes(attraction.id)
    ).length;

    favoritesFilter.setAttribute(
        "aria-pressed",
        String(showFavoritesOnly)
    );

    favoritesFilter.classList.toggle(
        "active",
        showFavoritesOnly
    );
}

function handleFavorite(id) {
    const success = toggleFavorite(id);

    if (!success) {
        resultsCount.textContent =
            "Unable to save your favorite. Please try again.";

        return;
    }

    favorites = getFavorites();

    updateFavoritesCount();
    displayAttractions();

    const updatedButton = attractionsGrid.querySelector(
        `[data-action="favorite"][data-id="${id}"]`
    );

    if (updatedButton) {
        updatedButton.focus();
    } else {
        favoritesFilter.focus();
    }
}

function showAttractionDetails(attraction, trigger) {
    lastFocusedElement = trigger;

    dialogTitle.textContent = attraction.name;

    dialogContent.innerHTML = `
        <img
            class="dialog-image"
            src="${attraction.image}"
            alt="${attraction.alt}"
            width="300"
            height="200">

        <p class="dialog-japanese" lang="ja">
            ${attraction.japaneseName}
        </p>

        <p class="dialog-description">
            ${attraction.description}
        </p>

        <dl class="dialog-information">

            <dt>Destination</dt>
            <dd>${attraction.city}</dd>

            <dt>Category</dt>
            <dd>${attraction.category}</dd>

            <dt>Admission</dt>
            <dd>${attraction.admission}</dd>

            <dt>Address</dt>
            <dd>${attraction.address}</dd>

        </dl>

        <p class="dialog-notice">
            Admission prices and opening hours may change.
            Check the official website before visiting.
        </p>

        <a
            class="button button-primary"
            href="${attraction.website}"
            target="_blank"
            rel="noopener noreferrer">
            Visit Website (opens in a new tab)
        </a>
    `;

    attractionDialog.showModal();
    closeDialog.focus();
}

attractionsGrid.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const id = Number(button.dataset.id);

    const attraction = attractions.find(
        (item) => item.id === id
    );

    if (!attraction) {
        return;
    }

    if (button.dataset.action === "details") {
        showAttractionDetails(attraction, button);
    }

    if (button.dataset.action === "favorite") {
        handleFavorite(id);
    }
});

cityFilter.addEventListener("change", displayAttractions);

categoryFilter.addEventListener("change", displayAttractions);

favoritesFilter.addEventListener("click", () => {
    showFavoritesOnly = !showFavoritesOnly;

    updateFavoritesCount();
    displayAttractions();
});

resetFilters.addEventListener("click", () => {
    cityFilter.value = "all";
    categoryFilter.value = "all";
    showFavoritesOnly = false;

    const url = new URL(window.location.href);

    url.searchParams.delete("city");

    window.history.replaceState(null, "", url);

    updateFavoritesCount();
    displayAttractions();
});

closeDialog.addEventListener("click", () => {
    attractionDialog.close();
});

attractionDialog.addEventListener("close", () => {
    if (lastFocusedElement?.isConnected) {
        lastFocusedElement.focus();
    }

    lastFocusedElement = null;
});

window.addEventListener("storage", (event) => {
    if (
        event.key === "gaijinTabiFavorites" ||
        event.key === null
    ) {
        favorites = getFavorites();

        updateFavoritesCount();
        displayAttractions();
    }
});

loadAttractions();
