
const menuButton = document.querySelector("#menu");
const navigation = document.querySelector("#navigation");
const desktopView = window.matchMedia("(min-width: 900px)");

function setMenuState(isOpen) {
    navigation.classList.toggle("open", isOpen);

    menuButton.setAttribute("aria-expanded", String(isOpen));

    menuButton.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
    );

    menuButton.querySelector("span").textContent = isOpen ? "✕" : "☰";
}

menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";

    setMenuState(!isOpen);
});

navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        setMenuState(false);
    });
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.classList.contains("open")) {
        setMenuState(false);
        menuButton.focus();
    }
});

desktopView.addEventListener("change", () => {
    setMenuState(false);
});

setMenuState(false);
