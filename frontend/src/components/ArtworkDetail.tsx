import {useEffect, useState} from "react";
import {Box, Button, Center, Grid, Image, Loader, Paper, Stack, Text, Title} from "@mantine/core";
import {getArtworkById} from "../services/api.ts";
import type {Artwork} from "../types.ts";

type ArtworkDetailProps = {
    artwork: Artwork;
    onBack: () => void;
};

export function ArtworkDetail({artwork, onBack}: ArtworkDetailProps) {
    return (
        <Stack component="main" className="artwork-detail" gap={0}>
            <Button variant="subtle" onClick={onBack} mb="lg">
                ← Back to gallery
            </Button>
            <Grid gap={{base: "xl", md: 48}} align="start">
                <Grid.Col span={{base: 12, md: 7}}>
                    {artwork.thumbnail ? (
                        <Image
                            src={artwork.thumbnail}
                            alt={artwork.title}
                            radius="md"
                            className="artwork-detail-image"
                        />
                    ) : (
                        <Box className="artwork-detail-placeholder" role="img" aria-label="Artwork image unavailable">
                            Artwork image unavailable
                        </Box>
                    )}
                </Grid.Col>
                <Grid.Col span={{base: 12, md: 5}}>
                    <Text className="eyebrow">ARTWORK DETAILS</Text>
                    <Title order={1} mt="xs">{artwork.title}</Title>
                    <Text c="dimmed" mt="sm">
                        {artwork.year_made || "Year unknown"}
                        {artwork.place_origin ? ` · ${artwork.place_origin}` : ""}
                    </Text>
                    <Paper withBorder radius="md" p="lg" mt="xl">
                        <Title order={3} size="h4" mb="md">About this work</Title>
                        <Text>{artwork.description || "No description is available."}</Text>
                        <Stack component="dl" className="artwork-facts" gap="sm">
                            <Box component="div" className="artwork-fact">
                                <Text component="dt" c="dimmed">Artist ID</Text>
                                <Text component="dd">{artwork.artist_id || "Not listed"}</Text>
                            </Box>
                            <Box component="div" className="artwork-fact">
                                <Text component="dt" c="dimmed">Medium</Text>
                                <Text component="dd">{artwork.medium || "Not listed"}</Text>
                            </Box>
                            <Box component="div" className="artwork-fact">
                                <Text component="dt" c="dimmed">Dimensions</Text>
                                <Text component="dd">{artwork.dimensions || "Not listed"}</Text>
                            </Box>
                            <Box component="div" className="artwork-fact">
                                <Text component="dt" c="dimmed">Gallery ID</Text>
                                <Text component="dd">{artwork.gallery_id || "Not listed"}</Text>
                            </Box>
                        </Stack>
                    </Paper>
                </Grid.Col>
            </Grid>
        </Stack>
    );
}

type RouteProps = {artworkId: string; onBack: () => void};

export default function ArtworkDetailRoute({artworkId, onBack}: RouteProps) {
    const [artwork, setArtwork] = useState<Artwork | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);

        getArtworkById(artworkId, controller.signal)
            .then(setArtwork)
            .catch(err => {
                if (controller.signal.aborted) return;
                console.error(err);
                setError("Could not load this artwork.");
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [artworkId]);

    if (loading) return <Center py="xl"><Loader aria-label="Loading artwork" /></Center>;
    if (error) return <Text role="alert" c="red">{error}</Text>;
    if (!artwork) {
        return (
            <Center>
                <Text role="alert">
                    Artwork not found.{" "}
                    <Button variant="subtle" onClick={onBack}>Return to gallery</Button>
                </Text>
            </Center>
        );
    }
    return <ArtworkDetail artwork={artwork} onBack={onBack} />;
}