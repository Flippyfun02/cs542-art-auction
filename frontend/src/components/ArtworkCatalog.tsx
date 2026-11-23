import {SimpleGrid, Stack, Text} from '@mantine/core';
import type {Artwork} from "../types.ts";
import ArtworkCard from "./ArtworkCard";
import {useAuth} from "../services/AuthContext.tsx";

type ArtworkCatalogProps = {
    artwork: Artwork[];
    onArtworkSelect: (artwork: Artwork) => void;
    onArtistSelect?: (artwork: Artwork) => void;
    showPrice?: boolean;
};

export default function ArtworkCatalog({artwork, onArtworkSelect, onArtistSelect, showPrice=false}: ArtworkCatalogProps) {
    const {user} = useAuth()

    if (artwork.length === 0) {
        return <Text c="dimmed" mt="xl">No artwork matches your filters.</Text>;
    }

    // 1. Sort artworks alphabetically by title
    const sortedArtwork = [...artwork].sort((a, b) =>
        a.title.localeCompare(b.title, undefined, {sensitivity: 'base'})
    );

    // 2. Distribute into 3 columns (matching SimpleGrid md: 3)
    const numColumns = 3;
    const columns: Artwork[][] = Array.from({length: numColumns}, () => []);

    sortedArtwork.forEach((item, index) => {
        columns[index % numColumns].push(item);
    });

    return (
        <SimpleGrid cols={{base: 1, sm: 2, md: 3}} spacing="lg">
            {columns.map((columnItems, colIndex) => (
                <Stack key={colIndex} gap="lg">
                    {columnItems.map(art => (
                        <ArtworkCard
                            key={art.artwork_id}
                            artwork={art}
                            onSelect={onArtworkSelect}
                            onArtistSelect={onArtistSelect}
                            showPrice={showPrice}
                            showSave={user?.role === "Buyer"}
                        />
                    ))}
                </Stack>
            ))}
        </SimpleGrid>
    );
}