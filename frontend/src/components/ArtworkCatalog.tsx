import {Card, SimpleGrid, Stack, Text} from '@mantine/core';
import type {Artwork} from "../types.ts";
import ArtworkImage from "./ArtworkImage.tsx";

type ArtworkCatalogProps = {
    artwork: Artwork[];
    onArtworkSelect: (artwork: Artwork) => void;
};

export default function ArtworkCatalog({artwork, onArtworkSelect}: ArtworkCatalogProps) {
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

    console.log(artwork[0])

    return (
        <SimpleGrid cols={{base: 1, sm: 2, md: 3}} spacing="lg">
            {columns.map((columnItems, colIndex) => (
                <Stack key={colIndex} gap="lg">
                    {columnItems.map(art => (
                        <Card
                            key={art.artwork_id}
                            component="button"
                            type="button"
                            className="artwork-card"
                            shadow="sm"
                            padding={0}
                            radius="md"
                            withBorder
                            onClick={() => onArtworkSelect(art)}
                        >
                            <ArtworkImage
                                key={art.thumbnail}
                                thumbnail={art.thumbnail}
                                title={art.title}
                                className="artwork-card-image"
                            />
                            <Stack className="artwork-card-copy" gap={4} p="md" ta="left">
                                <Text fw={600} size="lg">{art.title}</Text>
                                <Text c="dimmed" size="sm">
                                    <span>{art.artist ?? "Unknown"}</span>
                                    <span aria-hidden="true" style={{userSelect: "none", margin: "0 0.75em"}}>•</span>
                                    <span>{art.year_made ?? "Unknown"}</span>
                                </Text>
                            </Stack>
                        </Card>
                    ))}
                </Stack>
            ))}
        </SimpleGrid>
    );
}