export type AccountUser = {
    user_id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: "Buyer" | "Seller";
    budget?: number | string;
    favorite_artists?: string[];
    favorite_galleries?: string[];
    followed_artist_count?: number;
    favorite_gallery_count?: number;
    commission_rate?: number | string | null;
};

export type Artwork = {
    artwork_id : string,
    title : string,
    dimensions : string,
    medium : string,
    thumbnail : string,
    place_origin : string,
    year_made : number,
    gallery_id : string,
    artist_id : string,

    artist? : string,
    gallery?: string

    price?: number | null;
    seller_id?: string | null;
    seller_name?: string | null;
}

export type ListingCardData = {
    artwork_id: string;
    title: string;
    thumbnail: string | null;
    year_made: number | null;
    artist: string | null;
    price: number;
};

export type ListingArtwork = {
    artwork_id: string;
    title: string;
    thumbnail: string | null;
    year_made: number | null;
    artist: string | null;
    seller_id: string;
    seller_name: string | null;
    listing_time: string;
    price: number;
    dimensions: string | null;
    medium: string | null;
    place_origin: string | null;
    gallery: string | null;
};

export type ArtworkDetailData = {
    title: string;
    dimensions: string | null;
    medium: string | null;
    thumbnail: string | null;
    place_origin: string | null;
    year_made: number | null;
    artist?: string | null;
    gallery?: string | null;
};

export type Filters = {
    name: string,
    artists: string[],
    galleries: string[],
    mediums: string[],
    origins: string[],
    yearMin: number,
    yearMax: number,
    sort: string,
}

export type FilterOptions = {
    artists: string[],
    galleries: string[],
    mediums: string[],
    origins: string[],
    year_min: number | null,
    year_max: number | null,
}

export type FilterBarProps = {
  filters: Filters;
  setFilters: (f: Filters) => void;
};

export const DEFAULT_FILTERS: Filters = {
    name: "",
    artists: [],
    galleries: [],
    mediums: [],
    origins: [],
    yearMin: -4000,
    yearMax: 4000,
    sort: "title",
};
export type ArtPageProps = {
    onArtworkSelect: (artwork: Artwork) => void;
};

export type ListingsPageProps = {
    onListingSelect: (artworkId: string) => void;
};

// TODO: get rid of this

export type UserProfile = {
    user_id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
};