import {Box, Image, Text} from "@mantine/core";
import {useState} from "react";

type ArtworkImageProps = {
    thumbnail: string | null;
    title: string;
    height?: number;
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
    className,
    placeholderClassName = "artwork-card-placeholder",
}: ArtworkImageProps) {
    const [failed, setFailed] = useState(false);

    if (!thumbnail || failed) {
        return (
            <Box
                className={placeholderClassName}
                p="md"
                style={{height, width: "100%", display: "flex", alignItems: "center", justifyContent: "center"}}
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
            fit="contain"
            onError={() => setFailed(true)}
        />
    );
}
