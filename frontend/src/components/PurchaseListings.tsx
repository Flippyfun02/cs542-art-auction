import {useEffect, useState} from "react";
import {Alert, Button, Stack, Text, Title} from "@mantine/core";
import type {Artwork} from "../types.ts";
import {getBuyerPurchases} from "../services/api.ts";
import ArtworkCatalog from "./ArtworkCatalog.tsx";
import {IconArrowNarrowLeft} from "@tabler/icons-react";

export default function PurchaseListings({buyerId, onBack, onArtworkSelect, onArtistSelect}: {
    buyerId: string; onBack: () => void; onArtworkSelect: (item: Artwork) => void;
    onArtistSelect?: (item: Artwork) => void;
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
            if (!controller.signal.aborted) setError("Could not load your purchases. Please try again.");
        }).finally(() => {
            if (!controller.signal.aborted) setLoading(false);
        });
        return () => controller.abort();
    }, [buyerId, attempt]);
    return <Stack component="main" gap="xl">
        <Button variant="subtle" onClick={onBack} style={{alignSelf: "flex-start"}}leftSection={<IconArrowNarrowLeft stroke={1}/>}>Back to Profile</Button>
        <Title order={1}>Purchase Listing</Title>
        <Text c="dimmed">Explore your purchased artworks and their purchase prices.</Text>
        {loading ? <Text role="status">Loading purchases...</Text> : error ?
            <Alert color="red" role="alert">{error}<Button onClick={() => setAttempt(v => v + 1)}>Try again</Button></Alert> :
            items.length ? <ArtworkCatalog artwork={items} onArtworkSelect={onArtworkSelect} onArtistSelect={onArtistSelect} showPrice /> :
                <Text role="status">You have not purchased any listings yet.</Text>}
    </Stack>;
}
