import {Box, Card, Image, SimpleGrid, Stack, Text, TextInput, Title} from '@mantine/core';
import type {Artwork} from "../types.ts";
import {IconSearch} from "@tabler/icons-react";

type HomepageProps = {
    artwork: Artwork[];
    onArtworkSelect: (artwork: Artwork) => void;
};

export default function Homepage({artwork, onArtworkSelect}: HomepageProps) {
    return (
        <Stack component="main" gap="xl">
            <Stack component="header" className="gallery-header" gap="xs">
                <Text className="eyebrow">THE ART AUCTION</Text>
                <Title order={1}>Discover remarkable art</Title>
                <Text c="dimmed">Explore the collection and select an artwork to learn more.</Text>
            </Stack>
            <TextInput
                placeholder="Search by name..."
                leftSection={<IconSearch size={14} />}
                size="sm"
                className="gallery-search"
            />
            <SimpleGrid cols={{base: 1, sm: 2, md: 3}} spacing="lg" mt="xl">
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
                        <Stack className="artwork-card-copy" gap={4}>
                            <Text fw={600} size="lg">{art.title}</Text>
                            <Text c="dimmed" size="sm">{art.year_made || "Year unknown"}</Text>
                            <Text size="sm" mt="xs" lineClamp={2}>{art.description}</Text>
                        </Stack>
                    </Card>
                ))}
            </SimpleGrid>
            {artwork.length === 0 && <Text c="dimmed" mt="xl">No artwork is available yet.</Text>}
        </Stack>
    )
}