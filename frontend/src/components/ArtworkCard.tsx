import {Card, Stack, Text} from "@mantine/core";
import type {Artwork} from "../types";
import ArtworkImage from "./ArtworkImage";

type ArtworkCardProps = {
    artwork: Artwork;
    onSelect?: (artwork: Artwork) => void;
};

export default function ArtworkCard({artwork, onSelect}: ArtworkCardProps) {
    return (
        <Card
            component="button"
            type="button"
            className="artwork-card"
            shadow="sm"
            padding={0}
            radius="md"
            withBorder
            onClick={() => onSelect?.(artwork)}
        >
            <ArtworkImage
                key={artwork.thumbnail}
                thumbnail={artwork.thumbnail}
                title={artwork.title}
                className="artwork-card-image"
            />
            <Stack className="artwork-card-copy" gap={4} p="md" ta="left">
                <Text fw={600} size="lg">{artwork.title}</Text>
                <Text c="dimmed" size="sm">
                    <span>{artwork.artist ?? "Unknown"}</span>
                    <span aria-hidden="true" style={{userSelect: "none", margin: "0 0.75em"}}>•</span>
                    <span>{artwork.year_made ?? "Unknown"}</span>
                </Text>
            </Stack>
        </Card>
    );
}