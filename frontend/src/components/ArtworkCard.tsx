import {Card, Group, NumberFormatter, Stack, Text} from "@mantine/core";
import type {Artwork} from "../types";
import ArtworkImage from "./ArtworkImage";
import {SaveButton} from "./SaveArtworkButton.tsx";

type Size = "sm" | "md" | "lg";

type ArtworkCardProps = {
    artwork: Artwork;
    onSelect?: (artwork: Artwork) => void;
    onArtistSelect?: (artwork: Artwork) => void;
    size?: Size | null
    showPrice?: boolean
    showSave?: boolean
};

const dimensions: Record<Size, { card: number; image: number }> = {
    sm: {card: 300, image: 150},
    md: {card: 350, image: 225},
    lg: {card: 480, image: 405},
};

export default function ArtworkCard({artwork, onSelect, onArtistSelect, size=null, showPrice=false, showSave=false}: ArtworkCardProps) {
    const dims = size ? dimensions[size] : undefined;

    return (
        <Card
            component="div"
            className="artwork-card"
            shadow="sm"
            padding={0}
            radius="md"
            withBorder
            onClick={() => onSelect?.(artwork)}
            w="100%"
            h={dims?.card}
        >
            <ArtworkImage
                key={artwork.thumbnail}
                thumbnail={artwork.thumbnail}
                title={artwork.title}
                className="artwork-card-image"
                height={dims?.image}
                fit="cover"
            />
            <Stack className="artwork-card-copy" gap={4} p="md" ta="left">
                <Group justify="space-between" align="flex-start" wrap="nowrap">
                    <Text fw={600} size="lg" lineClamp={2} style={{flex: 1, minWidth: 0}}>
                        {artwork.title}
                    </Text>
                    {showSave && (
                        <SaveButton artworkID={artwork.artwork_id} initialSaved={artwork.saved}/>
                    )}
                </Group>
                {/*<Text fw={700} size="xl">{currencyFormatter.format(artwork.price)}</Text>*/}
                {showPrice && artwork.price != null && (
                    <Text>
                        {artwork.sold ? "SOLD" : (
                            <NumberFormatter
                                prefix="$"
                                value={artwork.price}
                                thousandSeparator
                                decimalScale={2}
                                fixedDecimalScale
                            />
                        )}
                    </Text>
                )}
                <Text c="dimmed" size="sm">
                    {artwork.artist ? (
                        <Text
                            component="span"
                            role={onArtistSelect ? "button" : undefined}
                            tabIndex={onArtistSelect ? 0 : undefined}
                            style={onArtistSelect ? {cursor: "pointer", textDecoration: "underline"} : undefined}
                            onClick={onArtistSelect ? event => {
                                event.stopPropagation();
                                onArtistSelect(artwork);
                            } : undefined}
                            onKeyDown={onArtistSelect ? event => {
                                if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    onArtistSelect(artwork);
                                }
                            } : undefined}
                        >
                            {artwork.artist}
                        </Text>
                    ) : <span>Unknown</span>}
                    <span aria-hidden="true" style={{userSelect: "none", margin: "0 0.75em"}}>•</span>
                    <span>{artwork.year_made ?? "Unknown"}</span>
                </Text>
            </Stack>
        </Card>
    );
}