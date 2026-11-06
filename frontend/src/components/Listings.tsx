import {Box, LoadingOverlay, Stack, Text, Title} from "@mantine/core";
import type {ListingsPageProps} from "../types.ts";
import {useActiveListings} from "../hooks/useActiveListings.ts";
import ArtworkCatalog from "./ArtworkCatalog.tsx";

export default function Listings({onListingSelect}: ListingsPageProps) {
    const {listings, loading, error} = useActiveListings();

    return (
        <Stack component="main" gap="xl">
            <Stack component="header" className="gallery-header" gap="xs">
                <Text className="eyebrow">LISTINGS</Text>
                <Title order={1}>Every room deserves a story.</Title>
                <Text c="dimmed">Explore available artworks and their listing prices.</Text>
            </Stack>

            {error ? (
                <Text role="alert" c="red">{error}</Text>
            ) : (
                <Box pos="relative" mih={200}>
                    <LoadingOverlay visible={loading} aria-label="Loading artwork" />
                    <ArtworkCatalog
                        artwork={listings}
                        onArtworkSelect={artwork => onListingSelect(artwork.artwork_id)}
                        showPrice
                    />
                </Box>
            )}
        </Stack>
    )
}