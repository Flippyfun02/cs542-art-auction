import {useState} from "react";
import {LoadingOverlay, Box, Stack, Text, Title} from '@mantine/core';
import {useDebouncedValue} from "@mantine/hooks";
import type {Artwork, Filters} from "../types.ts";
import FilterBar from "./FilterBar.tsx";
import ArtworkCatalog from "./ArtworkCatalog.tsx";
import {useArtwork} from "../hooks/useArtwork.ts";

type HomepageProps = {
    onArtworkSelect: (artwork: Artwork) => void;
};

const DEFAULT_FILTERS: Filters = {
    name: "",
    artists: [],
    galleries: [],
    mediums: [],
    origins: [],
    yearMin: -3000,
    yearMax: 2015,
    sort: "title",
};

export default function Homepage({onArtworkSelect}: HomepageProps) {
    const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
    // The FilterBar stays responsive because it reads `filters`; only the fetch waits on the debounced copy
    const [debouncedFilters] = useDebouncedValue(filters, 300);
    const {artwork, loading, error} = useArtwork(debouncedFilters);

    return (
        <Stack component="main" gap="xl">
            <Stack component="header" className="gallery-header" gap="xs">
                <Text className="eyebrow">ART COLLECTION</Text>
                <Title order={1}>Stories full of purpose.</Title>
                {/* every room deserves a story */}
                {/* stories handpicked for you */}
                <Text c="dimmed">Explore the collection and select an artwork to learn more.</Text>
            </Stack>

            <FilterBar filters={filters} setFilters={setFilters} />

            {error ? (
                <Text role="alert" c="red">{error}</Text>
            ) : (
                <Box pos="relative" mih={200}>
                    <LoadingOverlay visible={loading} aria-label="Loading artwork" />
                    <ArtworkCatalog artwork={artwork} onArtworkSelect={onArtworkSelect} />
                </Box>
            )}
        </Stack>
    );
}