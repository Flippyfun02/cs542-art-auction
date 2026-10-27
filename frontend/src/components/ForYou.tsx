import {Box, LoadingOverlay, Stack, Text, Title} from "@mantine/core";
import FilterBar from "./FilterBar.tsx";
import ArtworkCatalog from "./ArtworkCatalog.tsx";
import {useState} from "react";
import {type ArtPageProps, DEFAULT_FILTERS, type Filters} from "../types.ts";
import {useDebouncedValue} from "@mantine/hooks";
import {useArtwork} from "../hooks/useArtwork.ts";

import { Carousel } from '@mantine/carousel';

function ArtCarousel() {
  return (
    <Carousel withIndicators height={200}>
      <Carousel.Slide>1</Carousel.Slide>
      <Carousel.Slide>2</Carousel.Slide>
      <Carousel.Slide>3</Carousel.Slide>
      {/* ...other slides */}
    </Carousel>
  );
}


export default function ForYou({onArtworkSelect}: ArtPageProps) {
    const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
    // The FilterBar stays responsive because it reads `filters`; only the fetch waits on the debounced copy
    const [debouncedFilters] = useDebouncedValue(filters, 300);
    const {artwork, loading, error} = useArtwork(debouncedFilters);

    return (
        <Stack component="main" gap="xl">
            <Stack component="header" className="gallery-header" gap="xs">
                <Text className="eyebrow">LISTINGS</Text>
                <Title order={1}>Stories handpicked for you.</Title>
                <Text c="dimmed">Explore your favorite artwork and select one to learn more.</Text>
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
    )
}