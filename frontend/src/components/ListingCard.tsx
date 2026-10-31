import {Card, Stack, Text} from "@mantine/core";
import type {ListingCardData} from "../types.ts";
import ArtworkImage from "./ArtworkImage.tsx";

type ListingCardProps = {
    listing: ListingCardData;
    onSelect?: (artworkId: string) => void;
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});

export default function ListingCard({listing, onSelect}: ListingCardProps) {
    return (
        <Card
            component="button"
            type="button"
            className="artwork-card"
            shadow="sm"
            padding={0}
            radius="md"
            withBorder
            onClick={() => onSelect?.(listing.artwork_id)}
        >
            <ArtworkImage
                key={listing.thumbnail}
                thumbnail={listing.thumbnail}
                title={listing.title}
                className="artwork-card-image"
            />
            <Stack className="artwork-card-copy" gap={4} p="md" ta="left">
                <Text fw={600} size="lg">{listing.title}</Text>
                <Text fw={600}>
                    {currencyFormatter.format(listing.price)}
                </Text>
                <Text c="dimmed" size="sm">
                    <span>{listing.artist ?? "Unknown"}</span>
                    <span aria-hidden="true" style={{userSelect: "none", margin: "0 0.75em"}}>•</span>
                    <span>{listing.year_made ?? "Unknown"}</span>
                </Text>
            </Stack>
        </Card>
    );
}
