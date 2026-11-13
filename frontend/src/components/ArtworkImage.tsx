import {Box, Image, Text} from "@mantine/core";
import {useState} from "react";

type ArtworkImageProps = {
    thumbnail: string | null;
    title: string;
    height?: number;
    fit?: "cover" | "contain";
    className?: string;
    placeholderClassName?: string;
};

function getImageUrl(thumbnail: string): string {
    if (/^https?:\/\//i.test(thumbnail)) return thumbnail;
    return `https://www.artic.edu/iiif/2/${encodeURIComponent(thumbnail)}/full/843,/0/default.jpg`;
}

export default function ArtworkImage({
    thumbnail,
    title,
    height,
    fit = "contain",
    className,
    placeholderClassName = "artwork-card-placeholder",
}: ArtworkImageProps) {
    const [failed, setFailed] = useState(false);

    if (!thumbnail || failed) {
    return (
        <Box
            className={placeholderClassName}
            p="md"
            style={{
                width: "100%",
                height,                                   // detail page: fixed height (480)
                aspectRatio: height ? undefined : "4 / 3", // cards: fill a 4:3 frame
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "var(--mantine-color-gray-1)", // so the empty frame is visible
            }}
        >
            <Text c="dimmed" size="sm">Image unavailable</Text>
        </Box>
    );
}

    return (
        <Image
            className={className}
            src={getImageUrl(thumbnail)}
            alt={title}
            referrerPolicy="no-referrer"
            loading="lazy"
            h={height}
            fit={fit}
            onError={() => setFailed(true)}
        />
    );
}
