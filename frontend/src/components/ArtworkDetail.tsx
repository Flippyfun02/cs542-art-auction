import {Badge, Box, Button, Group, Stack, Text, Title, Grid} from "@mantine/core";
import type {Artwork} from "../types.ts";
import ArtworkImage from "./ArtworkImage.tsx";
import { IconArrowNarrowLeft } from '@tabler/icons-react'

type ArtworkDetailProps = {artwork: Artwork; onBack: () => void};

export default function ArtworkDetail({artwork, onBack}: ArtworkDetailProps) {
    return (
        <Stack gap="xl">
            <Button variant="subtle" onClick={onBack} style={{alignSelf: "flex-start"}} leftSection={<IconArrowNarrowLeft stroke={1}/>}>
                Back to Collection
            </Button>

            {/* justify="space-between" pushes the columns to the far left and right edges */}
            <Grid justify="space-between" align="flex-start">

                {/* Text Column with Stack for uniform spacing */}
                <Grid.Col span={{ base: 12, md: 6 }}>
                    <Stack gap="md">
                        <Box maw={720}>
                            <Title order={1}>{artwork.title}</Title>
                        </Box>

                        <Group gap="md">
                            {artwork.gallery && <Badge variant="filled" size="xl">{artwork.gallery}</Badge>}
                            {artwork.medium && <Badge size = "xl">{artwork.medium}</Badge>}
                            {artwork.place_origin && <Badge variant="outline" size="xl">{artwork.place_origin}</Badge>}
                        </Group>

                        <Group space-between gap="xl">
                            <Text c="dimmed" size="xl">Artist: {artwork.artist || "Unknown"} </Text>
                            <Text c="dimmed" size="xl">Year Made: {artwork.year_made || "Unknown"}</Text>
                        </Group>

                        <Text size ="lg">{artwork.dimensions}</Text>
                    </Stack>
                </Grid.Col>

                {/* Image Column moved to the right with padding */}
                <Grid.Col span={{ base: 12, md: 5 }} p="md" style={{ display: "flex", justifyContent: "flex-end" }}>
                    <ArtworkImage
                        thumbnail={artwork.thumbnail}
                        title={artwork.title}
                        height={480}
                        className="artwork-detail-image"
                        placeholderClassName="artwork-detail-image-placeholder"
                    />
                </Grid.Col>
            </Grid>
        </Stack>
    );
}
