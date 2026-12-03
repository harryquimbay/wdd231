
export const travelRates = {
    accommodation: {
        budget: 6000,
        standard: 12000,
        premium: 25000
    },
    food: {
        budget: 2500,
        standard: 4500,
        premium: 8000
    },
    transportation: {
        budget: 800,
        standard: 1500,
        premium: 4000
    },
    activities: {
        budget: 1000,
        standard: 3000,
        premium: 7000
    }
};

export function formatCurrency(amount) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "JPY",
        maximumFractionDigits: 0
    }).format(amount);
}

export function calculateBudget(trip) {
    const travelers = Number(trip.travelers);
    const duration = Number(trip.duration);
    const rooms = Number(trip.rooms);

    const nights = Math.max(0, duration - 1);

    const accommodation =
        rooms * nights *
        travelRates.accommodation[trip.accommodation];

    const food =
        travelers * duration *
        travelRates.food[trip.food];

    const transportation =
        travelers * duration *
        travelRates.transportation[trip.transportation];

    const activities =
        travelers * duration *
        travelRates.activities[trip.activities];

    const expenses = {
        accommodation,
        food,
        transportation,
        activities
    };

    const total = Object.values(expenses).reduce(
        (sum, expense) => sum + expense,
        0
    );

    return {
        ...expenses,
        nights,
        total,
        perPerson: total / travelers,
        perDay: total / duration
    };
}

export function validateTrip(trip) {
    const travelers = Number(trip.travelers);
    const duration = Number(trip.duration);
    const rooms = Number(trip.rooms);

    const validDestinations = ["Tokyo", "Osaka", "Kyoto"];

    const validPreferences = [
        "budget",
        "standard",
        "premium"
    ];

    const validTravelers =
        Number.isInteger(travelers) &&
        travelers >= 1 &&
        travelers <= 10;

    const validDuration =
        Number.isInteger(duration) &&
        duration >= 1 &&
        duration <= 90;

    const validRooms =
        Number.isInteger(rooms) &&
        rooms >= 1 &&
        rooms <= travelers;

    const validCities =
        Array.isArray(trip.destinations) &&
        trip.destinations.length > 0 &&
        trip.destinations.every(
            (city) => validDestinations.includes(city)
        );

    const validRates = [
        trip.accommodation,
        trip.food,
        trip.transportation,
        trip.activities
    ].every(
        (preference) => validPreferences.includes(preference)
    );

    const budget = Number(trip.budget);

    const validBudget =
        trip.budget === "" ||
        trip.budget === null ||
        trip.budget === undefined ||
        (
            Number.isInteger(budget) &&
            budget >= 1 &&
            budget <= 100000000
        );

    return validTravelers &&
        validDuration &&
        validRooms &&
        validCities &&
        validRates &&
        validBudget;
}

const tripForm = document.querySelector("#trip-form");

if (tripForm) {
    initializePlanner();
}

function initializePlanner() {
    const travelersInput = document.querySelector("#travelers");
    const roomsInput = document.querySelector("#rooms");

    const destinationInputs = [
        ...tripForm.querySelectorAll(
            'input[name="destinations"]'
        )
    ];

    const estimateAccommodation = document.querySelector(
        "#estimate-accommodation"
    );

    const estimateFood = document.querySelector(
        "#estimate-food"
    );

    const estimateTransportation = document.querySelector(
        "#estimate-transportation"
    );

    const estimateActivities = document.querySelector(
        "#estimate-activities"
    );

    const estimateTotal = document.querySelector(
        "#estimate-total"
    );

    const budgetStatus = document.querySelector(
        "#budget-status"
    );

    function getTripData() {
        const formData = new FormData(tripForm);

        return {
            travelers: formData.get("travelers"),
            duration: formData.get("duration"),
            rooms: formData.get("rooms"),
            budget: formData.get("budget"),
            destinations: formData.getAll("destinations"),
            accommodation: formData.get("accommodation"),
            food: formData.get("food"),
            transportation: formData.get("transportation"),
            activities: formData.get("activities")
        };
    }





function restoreTripData() {
    const params = new URLSearchParams(window.location.search);

    if (!params.has("travelers")) {
        return;
    }

    const savedTrip = {
        travelers: params.get("travelers"),
        duration: params.get("duration"),
        rooms: params.get("rooms"),
        budget: params.get("budget"),
        destinations: params.getAll("destinations"),
        accommodation: params.get("accommodation"),
        food: params.get("food"),
        transportation: params.get("transportation"),
        activities: params.get("activities")
    };

    if (!validateTrip(savedTrip)) {
        return;
    }

    const fields = [
        "travelers",
        "duration",
        "rooms",
        "budget",
        "accommodation",
        "food",
        "transportation",
        "activities"
    ];

    fields.forEach((field) => {
        const input = tripForm.elements.namedItem(field);

        if (input) {
            input.value = savedTrip[field] ?? "";
        }
    });

    destinationInputs.forEach((input) => {
        input.checked = savedTrip.destinations.includes(
            input.value
        );
    });
}




    function validateDestinations() {
        const hasDestination = destinationInputs.some(
            (input) => input.checked
        );

        destinationInputs[0].setCustomValidity(
            hasDestination
                ? ""
                : "Please select at least one destination."
        );

        return hasDestination;
    }

    function validateRooms() {
        const travelers = Number(travelersInput.value);
        const rooms = Number(roomsInput.value);

        const validRooms = rooms <= travelers;

        roomsInput.setCustomValidity(
            validRooms
                ? ""
                : "The number of rooms cannot exceed the number of travelers."
        );

        return validRooms;
    }

    function clearEstimate() {
        [
            estimateAccommodation,
            estimateFood,
            estimateTransportation,
            estimateActivities,
            estimateTotal
        ].forEach((element) => {
            element.textContent = "—";
        });

        budgetStatus.textContent =
            "Complete all required fields to view your estimate.";

        budgetStatus.classList.remove(
            "within-budget",
            "over-budget"
        );
    }

    function updateEstimate() {
        validateDestinations();
        validateRooms();

        const trip = getTripData();

        if (!validateTrip(trip)) {
            clearEstimate();
            return;
        }

        const estimate = calculateBudget(trip);

        estimateAccommodation.textContent =
            formatCurrency(estimate.accommodation);

        estimateFood.textContent =
            formatCurrency(estimate.food);

        estimateTransportation.textContent =
            formatCurrency(estimate.transportation);

        estimateActivities.textContent =
            formatCurrency(estimate.activities);

        estimateTotal.textContent =
            formatCurrency(estimate.total);

        updateBudgetStatus(trip.budget, estimate.total);
    }

    function updateBudgetStatus(budget, total) {
        budgetStatus.classList.remove(
            "within-budget",
            "over-budget"
        );

        if (!budget) {
            budgetStatus.textContent =
                "Enter an available budget to compare your expenses.";

            return;
        }

        const difference = Number(budget) - total;

        if (difference >= 0) {
            budgetStatus.textContent =
                `Within budget. Remaining: ${formatCurrency(difference)}.`;

            budgetStatus.classList.add("within-budget");
        } else {
            budgetStatus.textContent =
                `Over budget by ${formatCurrency(Math.abs(difference))}.`;

            budgetStatus.classList.add("over-budget");
        }
    }

    tripForm.addEventListener("input", updateEstimate);

    tripForm.addEventListener("change", updateEstimate);

    tripForm.addEventListener("submit", (event) => {
        validateDestinations();
        validateRooms();

        if (
            !tripForm.checkValidity() ||
            !validateTrip(getTripData())
        ) {
            event.preventDefault();
            tripForm.reportValidity();
        }
    });

    tripForm.addEventListener("reset", () => {
        window.setTimeout(updateEstimate, 0);
    });

    restoreTripData();
    updateEstimate();
}
