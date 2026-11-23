import {useCallback, useEffect, useState} from "react";
import {Button, Center, Loader, Text} from "@mantine/core";
import {getArtworkById} from "../services/api.ts";
import type {Artwork} from "../types.ts";
import ArtworkDetail from "./ArtworkDetail.tsx";
import {useAuth} from "../services/AuthContext.tsx";

type Props = {
    artworkId: string;
    onBack: () => void;
    backLabel?: string;
    onArtistSelect?: (artwork: Artwork) => void;
};

export default function ArtworkDetailRoute({artworkId, onBack, backLabel, onArtistSelect}: Props) {
    const [artwork, setArtwork] = useState<Artwork | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const {user} = useAuth();
    const userId = user?.user_id;

    const fetchArtwork = useCallback(
        (signal?: AbortSignal) => getArtworkById(artworkId, userId, signal),
        [artworkId, userId],
    );

    // Initial load, and reload when the artwork or the signed-in user changes
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);

        fetchArtwork(controller.signal)
            .then(data => {
                if (!controller.signal.aborted) setArtwork(data);
            })
            .catch(err => {
                if (controller.signal.aborted) return;
                console.error(err);
                setError("Could not load this artwork.");
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [fetchArtwork]);

    // Used by ArtworkDetail after listing/updating. It doesn't touch `loading`,
    // so the page doesn't flash a spinner or unmount and lose its success message.
    const refresh = useCallback(async () => {
        setArtwork(await fetchArtwork());
    }, [fetchArtwork]);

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
    return <ArtworkDetail
        artwork={artwork}
        onBack={onBack}
        backLabel={backLabel}
        onRefresh={refresh}
        onArtistSelect={onArtistSelect}
    />;
}