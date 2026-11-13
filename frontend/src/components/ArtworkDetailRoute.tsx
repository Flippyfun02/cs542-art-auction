import {useCallback, useEffect, useState} from "react";
import {Button, Center, Loader, Text} from "@mantine/core";
import {getArtworkById} from "../services/api.ts";
import type {Artwork} from "../types.ts";
import ArtworkDetail from "./ArtworkDetail.tsx";
import {useAuth} from "../services/AuthContext.tsx";

type Props = {artworkId: string; onBack: () => void};

export default function ArtworkDetailRoute({artworkId, onBack}: Props) {
    const [artwork, setArtwork] = useState<Artwork | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const {user} = useAuth()

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError(null);

        getArtworkById(artworkId, user?.user_id, controller.signal)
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

    const loadArtwork = useCallback(async () => {
        setArtwork(await getArtworkById(artworkId, user?.user_id));
    }, [artworkId]);

useEffect(() => { loadArtwork(); }, [loadArtwork]);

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
    return <ArtworkDetail artwork={artwork} onBack={onBack} onRefresh={loadArtwork}/>;
}