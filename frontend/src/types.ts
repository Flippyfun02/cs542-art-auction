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
    yearMin: number,
    yearMax: number,
}

export type FilterBarProps = {
  filters: Filters;
  setFilters: (f: Filters) => void;
};