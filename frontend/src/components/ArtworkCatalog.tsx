import {Box, Card, Image, SimpleGrid, Stack, Text} from '@mantine/core';
import type {Artwork} from "../types.ts";

type ArtworkCatalogProps = {
    artwork: Artwork[];
    onArtworkSelect: (artwork: Artwork) => void;
};

export default function ArtworkCatalog({artwork, onArtworkSelect}: ArtworkCatalogProps) {
    if (artwork.length === 0) {
        return <Text c="dimmed" mt="xl">No artwork matches your filters.</Text>;
    }

    return (
        <SimpleGrid cols={{base: 1, sm: 2, md: 3}} spacing="lg">
            {artwork.map(art => (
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
                    {art.thumbnail ? (
                        <Image className="artwork-card-image" src={art.thumbnail} alt={art.title} />
                    ) : (
                        <Box className="artwork-card-placeholder" aria-hidden="true">Artwork</Box>
                    )}
                    {/*<Stack className="artwork-card-copy" gap={4}>*/}
                    {/*    <Text fw={600} size="lg">{art.title}</Text>*/}
                    {/*    <Text c="dimmed" size="sm">{art.year_made || "Year unknown"}</Text>*/}
                    {/*    <Text size="sm" mt="xs" lineClamp={2}>{art.description}</Text>*/}
                    {/*</Stack>*/}
                </Card>
            ))}
        </SimpleGrid>
    );
}