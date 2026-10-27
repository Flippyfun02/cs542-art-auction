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
}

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