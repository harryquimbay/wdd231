
import {
    calculateBudget,
    formatCurrency,
    validateTrip,
    travelRates
} from "./plan.js";

const params = new URLSearchParams(window.location.search);

const resultsContent = document.querySelector("#results-content");
const resultsError = document.querySelector("#results-error");
const resultsStatus = document.querySelector("#results-status");
const budgetComparison = document.querySelector("#budget-comparison");
const destinationGrid = document.querySelector("#result-destination-grid");
const editPlan = document.querySelector("#edit-plan");
const printPlan = document.querySelector("#print-plan");

const destinationData = {
    Tokyo: {
        japaneseName: "東京",
        image: "images/tokyo.webp",
        alt: "Tokyo city skyline"
    },
    Osaka: {
        japaneseName: "大阪",
        image: "images/osaka.webp",
        alt: "Osaka cityscape"
    },
    Kyoto: {
        japaneseName: "京都",
        image: "images/kyoto.webp",
        alt: "Traditional Japanese architecture in Kyoto"
    }
};

function getTripData() {
    return {
        travelers: params.get("travelers"),
        duration: params.get("duration"),
        rooms: params.get("rooms"),
        budget: params.get("budget"),
        destinations: [...new Set(params.getAll("destinations"))],
        accommodation: params.get("accommodation"),
        food: params.get("food"),
        transportation: params.get("transportation"),
        activities: params.get("activities")
    };
}

function setText(id, value) {
    document.getElementById(id).textContent = value;
}

function formatPreference(preference) {
    return preference.charAt(0).toUpperCase() +
        preference.slice(1);
}

function formatRate(category, preference, unit) {
    const rate = travelRates[category][preference];

    return `${formatPreference(preference)} — ${formatCurrency(rate)} ${unit}`;
}

function displayTripSummary(trip, estimate) {
    setText("result-travelers", trip.travelers);

    setText(
        "result-duration",
        `${trip.duration} ${Number(trip.duration) === 1 ? "day" : "days"}`
    );

    setText(
        "result-nights",
        `${estimate.nights} ${estimate.nights === 1 ? "night" : "nights"}`
    );

    setText("result-rooms", trip.rooms);

    setText(
        "result-destinations",
        trip.destinations.join(", ")
    );

    setText(
        "result-accommodation",
        formatRate(
            "accommodation",
            trip.accommodation,
            "per room/night"
        )
    );

    setText(
        "result-food",
        formatRate(
            "food",
            trip.food,
            "per person/day"
        )
    );

    setText(
        "result-transportation",
        formatRate(
            "transportation",
            trip.transportation,
            "per person/day"
        )
    );

    setText(
        "result-activities",
        formatRate(
            "activities",
            trip.activities,
            "per person/day"
        )
    );

    setText(
        "result-budget",
        trip.budget
            ? formatCurrency(Number(trip.budget))
            : "Not specified"
    );
}

function displayExpenses(estimate) {
    setText(
        "result-cost-accommodation",
        formatCurrency(estimate.accommodation)
    );

    setText(
        "result-cost-food",
        formatCurrency(estimate.food)
    );

    setText(
        "result-cost-transportation",
        formatCurrency(estimate.transportation)
    );

    setText(
        "result-cost-activities",
        formatCurrency(estimate.activities)
    );

    setText(
        "result-total",
        formatCurrency(estimate.total)
    );

    setText(
        "result-per-person",
        formatCurrency(estimate.perPerson)
    );

    setText(
        "result-per-day",
        formatCurrency(estimate.perDay)
    );
}

function displayBudgetComparison(budget, total) {
    if (!budget) {
        budgetComparison.hidden = true;
        return;
    }

    const availableBudget = Number(budget);
    const difference = availableBudget - total;

    const comparisonStatus = document.querySelector(
        "#comparison-status"
    );

    setText(
        "comparison-budget",
        formatCurrency(availableBudget)
    );

    setText(
        "comparison-total",
        formatCurrency(total)
    );

    setText(
        "comparison-difference",
        formatCurrency(difference)
    );

    comparisonStatus.classList.remove(
        "within-budget",
        "over-budget"
    );

    if (difference >= 0) {
        comparisonStatus.textContent =
            `Within budget. You have ${formatCurrency(difference)} remaining.`;

        comparisonStatus.classList.add("within-budget");
    } else {
        comparisonStatus.textContent =
            `Your estimated expenses exceed your budget by ${formatCurrency(Math.abs(difference))}.`;

        comparisonStatus.classList.add("over-budget");
    }

    budgetComparison.hidden = false;
}

function createDestinationCard(city) {
    const destination = destinationData[city];

    return `
        <article class="destination-card">

            <img
                src="${destination.image}"
                alt="${destination.alt}"
                width="600"
                height="400"
                loading="lazy">

            <div class="destination-content">

                <div class="destination-name">

                    <h3>${city}</h3>

                    <span lang="ja">
                        ${destination.japaneseName}
                    </span>

                </div>

                <a
                    href="explore.html?city=${encodeURIComponent(city)}"
                    class="destination-link"
                    aria-label="Explore attractions in ${city}">

                    <span aria-hidden="true">&rarr;</span>

                </a>

            </div>

        </article>
    `;
}

function displayDestinations(destinations) {
    destinationGrid.innerHTML = destinations
        .map(createDestinationCard)
        .join("");
}

function showError() {
    resultsContent.hidden = true;
    resultsError.hidden = false;

    resultsStatus.textContent =
        "Unable to generate your travel plan.";
}

function initializeResults() {
    const trip = getTripData();

    if (!validateTrip(trip)) {
        showError();
        return;
    }

    const estimate = calculateBudget(trip);

    displayTripSummary(trip, estimate);
    displayExpenses(estimate);

    displayBudgetComparison(
        trip.budget,
        estimate.total
    );

    displayDestinations(trip.destinations);

    const editURL = new URL(
        "plan.html",
        window.location.href
    );

    editURL.search = params.toString();

    editPlan.href = editURL.href;

    printPlan.addEventListener("click", () => {
        window.print();
    });

    resultsError.hidden = true;
    resultsContent.hidden = false;

    resultsStatus.textContent =
        "Your personalized travel plan is ready.";
}

initializeResults();
