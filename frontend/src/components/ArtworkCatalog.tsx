import {Box, Card, Image, SimpleGrid, Text} from '@mantine/core';
import type {Artwork} from "../types.ts";
import {useState} from "react";

type ArtworkCatalogProps = {
    artwork: Artwork[];
    onArtworkSelect: (artwork: Artwork) => void;
};

function getImageUrl(thumbnail: string): string {
    // Existing URLs can be used directly; imported AIC image IDs need a IIIF URL.
    if (/^https?:\/\//i.test(thumbnail)) return thumbnail;
    return `https://www.artic.edu/iiif/2/${encodeURIComponent(thumbnail)}/full/843,/0/default.jpg`;
}

function ArtworkImage({thumbnail, title}: {thumbnail: string; title: string}) {
    const [failed, setFailed] = useState(false);

    if (!thumbnail || failed) {
        return (
            <Box className="artwork-card-placeholder" p="md">
                <Text fw={600}>{title}</Text>
                <Text c="dimmed" size="sm">Image unavailable</Text>
            </Box>
        );
    }

    return (
        <Image
            className="artwork-card-image"
            src={getImageUrl(thumbnail)}
            alt={title}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setFailed(true)}
        />
    );
}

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
                    <ArtworkImage key={art.thumbnail} thumbnail={art.thumbnail} title={art.title} />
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
