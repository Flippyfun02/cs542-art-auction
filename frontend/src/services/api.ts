import type {Artwork, FilterOptions, Filters, ListingArtwork} from "../types.ts";

const PORT = "http://localhost:8000";

export async function getBuyerPurchases(buyerId: string, signal?: AbortSignal): Promise<Artwork[]> {
    const response = await fetch(`${PORT}/buyer/${encodeURIComponent(buyerId)}/purchases`, {signal});
    return parseResponse<Artwork[]>(response, "Could not load your purchases.");
}

export async function purchaseListing(artworkId: string, sellerId: string, buyerId: string) {
    const response = await fetch(`${PORT}/listings/purchase`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({artwork_id: artworkId, seller_id: sellerId, buyer_id: buyerId}),
    });
    return parseResponse<{message: string}>(response, "Could not complete your purchase. Please try again.");
}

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

export async function getArtwork(filters: Filters, userID?: string, signal?: AbortSignal) {
    const params = buildArtworkParams(filters);
    if (userID) params.set("user_id", userID);

    const response = await fetch(`${PORT}/artwork?${params}`, { signal });
    return parseResponse<Artwork[]>(response, "Could not fetch artwork");
}

export async function getArtworkById(id: string | number, userID?: string, signal?: AbortSignal) {
    const url = `${PORT}/artwork/${encodeURIComponent(String(id))}` +
        (userID ? `?user_id=${encodeURIComponent(userID)}` : "");
    const response = await fetch(url, {signal});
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

export async function toggleArtworkSave(artworkID: string | number, userID: string, saved: boolean) {
    console.log("id: ", artworkID, "userID: ", userID, "saved: ", saved)
    const response = await fetch(
        `${PORT}/artwork/${encodeURIComponent(String(artworkID))}/save?user_id=${encodeURIComponent(userID)}`,
        {
            method: saved ? "POST" : "DELETE",
            headers: {"Content-Type": "application/json"},
        })
    if (!response.ok) {
        let message = `Failed to ${saved ? "save" : "unsave"} artwork (${response.status})`;
        try {
            const body = await response.json();
            if (body?.detail) message = typeof body.detail === "string" ? body.detail : message;
        } catch {
            // response had no JSON body; keep the default message
        }
        throw new Error(message);
    }
    return response.json();
}

export async function getActiveListings(
    userId?: string,
    signal?: AbortSignal,
): Promise<Artwork[]> {
    const pageSize = 100;
    const listings: Artwork[] = [];

    for (let page = 1; ; page += 1) {
        const params = new URLSearchParams({
            page: String(page),
            page_size: String(pageSize),
        });
        if (userId) params.set("user_id", userId);

        const response = await fetch(`${PORT}/listings/active?${params}`, {signal});
        const pageListings = await parseResponse<Artwork[]>(
            response,
            "Could not fetch active listings",
        );
        listings.push(...pageListings);

        if (pageListings.length < pageSize) return listings;
    }
}

export async function getActiveListingByArtworkId(
    artworkId: string,
    signal?: AbortSignal,
): Promise<ListingArtwork | null> {
    const response = await fetch(
        `${PORT}/listings/active/${encodeURIComponent(artworkId)}`,
        {signal},
    );
    if (response.status === 404) return null;
    return parseResponse<ListingArtwork>(response, "Could not fetch listing");
}

export async function createListing(artworkId: string, sellerId: string, price: number) {
    const response = await fetch(`${PORT}/listings/create`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            artwork_id: artworkId,
            seller_id: sellerId,
            price,
        }),
    })
    if (!response.ok) {
        let message = `Failed to create listing (${response.status})`;
        try {
            const body = await response.json();
            if (body?.detail) message = typeof body.detail === "string" ? body.detail : message;
        } catch {
            // response had no JSON body; keep the default message
        }
        throw new Error(message);
    }
    return response.json();
}

export async function updateListing(artworkId: string, sellerId: string, price: number) {
    const response = await fetch(`${PORT}/listings/update`, {
        method: "PATCH",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            artwork_id: artworkId,
            seller_id: sellerId,
            price,
        }),
    })
    if (!response.ok) {
        let message = `Failed to update listing (${response.status})`;
        try {
            const body = await response.json();
            if (body?.detail) message = typeof body.detail === "string" ? body.detail : message;
        } catch {
            // response had no JSON body; keep the default message
        }
        throw new Error(message);
    }
    return response.json();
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

export type BuyerProfileResponse = {
    user_id: string;
    first_name: string;
    last_name: string;
    email: string;
    budget?: number;
};

export type ArtistResponse = {
    artist_id: string;
    artist_name: string;
};

export type GalleryResponse = {
    gallery_id: string;
    gallery_title: string;
};

async function apiRequest<T>(
    path: string,
    init?: RequestInit
): Promise<T> {
    const options: RequestInit = {
        ...init,
        headers: {
            "Content-Type": "application/json",
            ...init?.headers,
        },
    };

    // Retry only read requests after network failures during development reloads.
    // Writes are never retried automatically because they may already have succeeded.
    const attempts = (init?.method ?? "GET").toUpperCase() === "GET" ? 4 : 1;
    for (let attempt = 0; attempt < attempts; attempt++) {
        let response: Response;
        try {
            response = await fetch(`${PORT}${path}`, options);
        } catch (error) {
            if (!(error instanceof TypeError) || options.signal?.aborted || attempt === attempts - 1) throw error;
            await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
            continue;
        }
        return parseResponse<T>(response, "Request failed");
    }

    throw new Error("Could not connect to the server. Please try again.");
}

export function getBuyerProfile(userId: string) {
    return apiRequest<BuyerProfileResponse>(
        `/buyer/${encodeURIComponent(userId)}`
    );
}

export async function getBuyerBudget(userId: string) {
    const rows = await apiRequest<
        { user_id: string; budget: number }[]
    >(`/buyer/${encodeURIComponent(userId)}/budget`);

    return rows[0]?.budget ?? 0;
}

export function updateBuyerProfile(
    userId: string,
    profile: {
        first_name: string;
        last_name: string;
        email: string;
        budget: number;
    }
) {
    return apiRequest<BuyerProfileResponse>(
        `/buyer/${encodeURIComponent(userId)}`,
        {
            method: "PUT",
            body: JSON.stringify(profile),
        }
    );
}

export function getBuyerArtists(userId: string) {
    return apiRequest<{ artist_name: string }[]>(
        `/buyer/${encodeURIComponent(userId)}/follows_artist`
    );
}

export function getBuyerGalleries(userId: string) {
    return apiRequest<{ gallery_title: string }[]>(
        `/buyer/${encodeURIComponent(userId)}/favorites_gallery`
    );
}

export function getArtists() {
    return apiRequest<ArtistResponse[]>("/artists");
}

export function getGalleries() {
    return apiRequest<GalleryResponse[]>("/galleries");
}

export function updateBuyerPreferences(
    userId: string,
    preferences: {
        favorite_artists: string[];
        favorite_galleries: string[];
    }
) {
    return apiRequest<{ message: string }>(
        `/buyer/${encodeURIComponent(userId)}/preferences`,
        {
            method: "PUT",
            body: JSON.stringify(preferences),
        }
    );
}

export function getBuyerSavedArtworks(userId: string, signal?: AbortSignal) {
    return apiRequest<Artwork[]>(
        `/buyer/${encodeURIComponent(userId)}/saved_artworks`,
        {signal}
    );
}

export function getSellerListings(sellerId: string, signal?: AbortSignal) {
    return apiRequest<Artwork[]>(
        `/seller/${encodeURIComponent(sellerId)}/listings`,
        {signal}
    );
}

export function getBuyerPurchasedArtworks(userId: string, signal?: AbortSignal) {
    return apiRequest<Artwork[]>(
        `/buyer/${encodeURIComponent(userId)}/purchased_artworks`,
        {signal}
    );
}
