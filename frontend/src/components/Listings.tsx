import {Box, LoadingOverlay, Stack, Text, Title} from "@mantine/core";
import ListingCatalog from "./ListingCatalog.tsx";
import type {ListingsPageProps} from "../types.ts";
import {useActiveListings} from "../hooks/useActiveListings.ts";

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
                    <ListingCatalog
                        listings={listings}
                        onArtworkSelect={onListingSelect}
                    />
                </Box>
            )}
        </Stack>
    )
}