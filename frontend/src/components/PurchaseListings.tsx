import {useEffect, useState} from "react";
import {Alert, Button, LoadingOverlay, Box, Stack, Text, Title} from "@mantine/core";
import type {Artwork} from "../types.ts";
import {getBuyerPurchases} from "../services/api.ts";
import ArtworkCatalog from "./ArtworkCatalog.tsx";

export default function PurchaseListings({buyerId, onBack, onArtworkSelect}: {
    buyerId: string;
    onBack: () => void;
    onArtworkSelect: (artwork: Artwork) => void;
}) {
    const [items, setItems] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setError("");
        getBuyerPurchases(buyerId, controller.signal).then(data => {
            if (!controller.signal.aborted) setItems(data);
        }).catch(() => {
            if (!controller.signal.aborted) setError("Could not load purchased listings. Please try again.");
        }).finally(() => {
            if (!controller.signal.aborted) setLoading(false);
        });
        return () => controller.abort();
    }, [buyerId, attempt]);
    return <Stack component="main" gap="xl">
        <Button variant="subtle" onClick={onBack} style={{alignSelf: "flex-start"}}>Back to profile</Button>
        <Stack component="header" className="gallery-header" gap="xs">
            <Text className="eyebrow">YOUR PURCHASES</Text>
            <Title order={1}>Purchase Listing</Title>
            <Text c="dimmed">Explore the artworks you have purchased and their purchase prices.</Text>
        </Stack>
        {error ? <Alert color="red" role="alert">{error}<Button variant="subtle" onClick={() => setAttempt(value => value + 1)}>Try again</Button></Alert>
            : <Box pos="relative" mih={200}>
                <LoadingOverlay visible={loading} />
                {!loading && (items.length ? <ArtworkCatalog artwork={items} onArtworkSelect={onArtworkSelect} showPrice />
                    : <Text c="dimmed" role="status">You have not purchased any listings yet.</Text>)}
            </Box>}
    </Stack>;
}
