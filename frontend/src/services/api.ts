import type {Artwork, FilterOptions} from "../types.ts";

const PORT = "http://localhost:8000";

async function parseResponse<T>(response: Response, fallbackMessage: string): Promise<T> {
    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.details || errorData?.error || fallbackMessage);
    }

    return await response.json();
}

export async function getArtwork() {
    const response = await fetch(`${PORT}/artwork`, {
        method: "GET",
        headers: {"Content-Type": "application/json"},
    });
    return parseResponse<Artwork[]>(response, "Could not fetch artwork")
}

export async function getFilterOptions() {
    const response = await fetch(`${PORT}/artwork/filter-options`, {
        method: "GET",
        headers: {"Content-Type": "application/json"},
    });
    return parseResponse<FilterOptions>(response, "Could not fetch filter options")
}