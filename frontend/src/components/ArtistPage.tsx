import {useEffect, useMemo, useState} from "react";
import {Alert, Button, Loader, Stack, Text, Title} from "@mantine/core";
import {IconArrowNarrowLeft} from "@tabler/icons-react";
import type {Artwork, Filters} from "../types.ts";
import {DEFAULT_FILTERS} from "../types.ts";
import {getArtists, getArtwork} from "../services/api.ts";
import ArtworkCatalog from "./ArtworkCatalog.tsx";

type Props = {
    artistId: string;
    onBack: () => void;
    onArtworkSelect: (artwork: Artwork) => void;
};

export default function ArtistPage({artistId, onBack, onArtworkSelect}: Props) {
    const [artistName, setArtistName] = useState("");
    const [artworks, setArtworks] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError("");

        getArtists()
            .then(async artists => {
                const artist = artists.find(item => item.artist_id === artistId);
                if (!artist) throw new Error("Artist not found.");
                setArtistName(artist.artist_name);

                const filters: Filters = {
                    ...DEFAULT_FILTERS,
                    artists: [artist.artist_name],
                };
                const rows = await getArtwork(filters, undefined, controller.signal);
                if (!controller.signal.aborted) setArtworks(rows);
            })
            .catch(err => {
                if (!controller.signal.aborted) {
                    setError(err instanceof Error ? err.message : "Could not load this artist.");
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [artistId]);

    const pageTitle = useMemo(() => artistName || "Artist", [artistName]);

    return (
        <Stack component="main" gap="xl">
            <Button
                variant="subtle"
                onClick={onBack}
                leftSection={<IconArrowNarrowLeft stroke={1}/>}
                style={{alignSelf: "flex-start"}}
            >
                Back
            </Button>
            <Stack gap="xs">
                <Text className="eyebrow">ARTIST</Text>
                <Title order={1}>{pageTitle}</Title>
                <Text c="dimmed">Explore all artworks by this artist.</Text>
            </Stack>
            {loading ? (
                <Loader aria-label="Loading artist artworks"/>
            ) : error ? (
                <Alert color="red" role="alert">{error}</Alert>
            ) : artworks.length ? (
                <ArtworkCatalog
                    artwork={artworks}
                    onArtworkSelect={onArtworkSelect}
                    onArtistSelect={openArtwork => onArtworkSelect(openArtwork)}
                />
            ) : (
                <Text c="dimmed" role="status">No artworks found for this artist.</Text>
            )}
        </Stack>
    );
}
