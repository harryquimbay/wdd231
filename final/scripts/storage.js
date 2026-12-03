
const STORAGE_KEY = "gaijinTabiFavorites";

export function getFavorites() {
    try {
        const storedFavorites = localStorage.getItem(STORAGE_KEY);
        const favorites = JSON.parse(storedFavorites || "[]");

        return Array.isArray(favorites)
            ? favorites.filter((id) => Number.isInteger(id))
            : [];
    } catch (error) {
        console.error("Unable to retrieve favorites:", error);
        return [];
    }
}

export function saveFavorites(favorites) {
    try {
        const uniqueFavorites = [...new Set(favorites)];

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(uniqueFavorites)
        );

        return true;
    } catch (error) {
        console.error("Unable to save favorites:", error);
        return false;
    }
}

export function isFavorite(id) {
    return getFavorites().includes(id);
}

export function addFavorite(id) {
    const favorites = getFavorites();

    if (!favorites.includes(id)) {
        favorites.push(id);
    }

    return saveFavorites(favorites);
}

export function removeFavorite(id) {
    const favorites = getFavorites().filter(
        (favoriteId) => favoriteId !== id
    );

    return saveFavorites(favorites);
}

export function toggleFavorite(id) {
    return isFavorite(id)
        ? removeFavorite(id)
        : addFavorite(id);
}
