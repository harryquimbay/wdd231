
import { attractions } from "../data/discover.mjs";

const discoverCards = document.querySelector("#discover-cards");
const visitMessage = document.querySelector("#visit-message");

const attractionDialog = document.querySelector("#attraction-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogAddress = document.querySelector("#dialog-address");
const dialogDescription = document.querySelector("#dialog-description");
const dialogWebsite = document.querySelector("#dialog-website");
const closeDialog = document.querySelector("#close-dialog");

function displayAttractions() {
    attractions.forEach((attraction, index) => {
        const card = document.createElement("article");

        card.classList.add("discover-card");
        card.id = attraction.id;

        card.innerHTML = `
            <h2>${attraction.name}</h2>

            <figure>
                <img
                    src="${attraction.image}"
                    alt="${attraction.alt}"
                    width="300"
                    height="200"
                    loading="${index === 0 ? "eager" : "lazy"}"
                >
            </figure>

            <address>${attraction.address}</address>

            <p>${attraction.description}</p>

            <button
                type="button"
                class="learn-more"
                aria-label="Learn more about ${attraction.name}"
            >
                Learn More
            </button>
        `;

        const learnMore = card.querySelector(".learn-more");

        learnMore.addEventListener("click", () => {
            showAttraction(attraction);
        });

        discoverCards.appendChild(card);
    });
}

function showAttraction(attraction) {
    dialogTitle.textContent = attraction.name;
    dialogAddress.textContent = attraction.address;
    dialogDescription.textContent = attraction.description;
    dialogWebsite.href = attraction.website;

    attractionDialog.showModal();
}

closeDialog.addEventListener("click", () => {
    attractionDialog.close();
});

function displayVisitMessage() {
    const currentVisit = Date.now();
    const lastVisit = localStorage.getItem("discoverLastVisit");
    const millisecondsPerDay = 1000 * 60 * 60 * 24;

    if (lastVisit === null) {
        visitMessage.textContent =
            "Welcome! Let us know if you have any questions.";
    } else {
        const timeDifference = currentVisit - Number(lastVisit);
        const daysDifference = Math.floor(
            timeDifference / millisecondsPerDay
        );

        if (daysDifference < 1) {
            visitMessage.textContent = "Back so soon! Awesome!";
        } else if (daysDifference === 1) {
            visitMessage.textContent = "You last visited 1 day ago.";
        } else {
            visitMessage.textContent =
                `You last visited ${daysDifference} days ago.`;
        }
    }

    localStorage.setItem("discoverLastVisit", currentVisit.toString());
}

displayAttractions();
displayVisitMessage();
