import {SimpleGrid, Stack, Text} from "@mantine/core";
import type {ListingCardData} from "../types.ts";
import ListingCard from "./ListingCard.tsx";

type ListingCatalogProps = {
    listings: ListingCardData[];
    onArtworkSelect: (artworkId: string) => void;
};

export default function ListingCatalog({listings, onArtworkSelect}: ListingCatalogProps) {
    if (listings.length === 0) {
        return <Text c="dimmed" mt="xl">No artworks are currently listed for sale.</Text>;
    }

    const sortedListings = [...listings].sort((a, b) =>
        a.title.localeCompare(b.title, undefined, {sensitivity: "base"})
    );
    const columns: ListingCardData[][] = Array.from({length: 3}, () => []);

    sortedListings.forEach((listing, index) => {
        columns[index % columns.length].push(listing);
    });

    return (
        <SimpleGrid cols={{base: 1, sm: 2, md: 3}} spacing="lg">
            {columns.map((columnListings, columnIndex) => (
                <Stack key={columnIndex} gap="lg">
                    {columnListings.map(listing => (
                        <ListingCard
                            key={listing.artwork_id}
                            listing={listing}
                            onSelect={onArtworkSelect}
                        />
                    ))}
                </Stack>
            ))}
        </SimpleGrid>
    );
}
