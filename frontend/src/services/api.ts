import type {Artwork, FilterOptions, Filters} from "../types.ts";

const PORT = "http://localhost:8000";

async function parseResponse<T>(response: Response, fallbackMessage: string): Promise<T> {
    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.details || errorData?.error || fallbackMessage);
    }
    return await response.json();
}

function buildArtworkParams(filters: Filters): URLSearchParams {
    const params = new URLSearchParams();

    const name = filters.name.trim();
    if (name) params.set("name", name);

    // Arrays become repeated keys: ?artist=1&artist=2
    filters.artists.forEach(v => params.append("artist", String(v)));
    filters.galleries.forEach(v => params.append("gallery", String(v)));
    filters.mediums.forEach(v => params.append("medium", v));
    filters.origins.forEach(v => params.append("origin", v));

    params.set("year_min", String(filters.yearMin));
    params.set("year_max", String(filters.yearMax));

    params.set("sort", filters.sort);
    return params;
}

export async function getArtwork(filters: Filters, signal?: AbortSignal) {
    const response = await fetch(`${PORT}/artwork?${buildArtworkParams(filters)}`, {
        signal,
        method: "GET",
        headers: {"Content-Type": "application/json"},
    });
    return parseResponse<Artwork[]>(response, "Could not fetch artwork")
}

export async function getArtworkById(id: string | number, signal?: AbortSignal) {
    const response = await fetch(`${PORT}/artwork/${encodeURIComponent(String(id))}`, {signal});
    if (response.status === 404) return null;
    return parseResponse<Artwork>(response, `Could not fetch artwork ${id}`);
}

export async function getFilterOptions() {
    const response = await fetch(`${PORT}/artwork/filter-options`, {
        method: "GET",
        headers: {"Content-Type": "application/json"},
    });
    return parseResponse<FilterOptions>(response, "Could not fetch filter options")
}

export type SellerSalesSummary = {
    seller_id: string;
    total_listings: number;
    total_sold: number;
    total_revenue: number;
};

export async function getSellerSalesSummary(sellerId: string, signal?: AbortSignal) {
    const response = await fetch(`${PORT}/seller/${encodeURIComponent(sellerId)}/sales-summary`, {signal});
    return parseResponse<SellerSalesSummary>(response, 'Could not load your sales summary.');
}
