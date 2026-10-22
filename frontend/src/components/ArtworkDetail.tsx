import {Badge, Button, Group, Stack, Text, Title} from "@mantine/core";
import type {Artwork} from "../types.ts";

type ArtworkDetailProps = {artwork: Artwork; onBack: () => void};

export default function ArtworkDetail({artwork, onBack}: ArtworkDetailProps) {
    return (
        <Stack gap="md">
            <Button variant="subtle" onClick={onBack} style={{alignSelf: "flex-start"}}>
                ← Back to gallery
            </Button>
            <Title order={1}>{artwork.title}</Title>
            <Group gap="xs">
                {artwork.medium && <Badge>{artwork.medium}</Badge>}
                {artwork.place_origin && <Badge variant="outline">{artwork.place_origin}</Badge>}
            </Group>
            <Text c="dimmed">{artwork.year_made || "Year unknown"}</Text>
            <Text size="sm">{artwork.dimensions}</Text>
        </Stack>
    );
}