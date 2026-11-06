import {useEffect, useState} from "react";
import {Button, Center, Loader, Stack, Text} from "@mantine/core";
import {getActiveListingByArtworkId} from "../services/api.ts";
import type {ListingArtwork} from "../types.ts";
import ArtworkDetail from "./ArtworkDetail.tsx";

type Props = {
    artworkId: string;
    onBack: () => void;
};

export default function ListingDetailRoute({artworkId, onBack}: Props) {
    const [listing, setListing] = useState<ListingArtwork | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();

        getActiveListingByArtworkId(artworkId, controller.signal)
            .then(setListing)
            .catch(err => {
                if (controller.signal.aborted) return;
                console.error("Failed to load listing:", err);
                setError("Could not load this listing.");
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [artworkId]);

    async function refreshListing() {
        const updatedListing = await getActiveListingByArtworkId(artworkId);
        setListing(updatedListing);
    }

    if (loading) return <Center py="xl"><Loader aria-label="Loading listing" /></Center>;
    if (error) return <Text role="alert" c="red">{error}</Text>;

    if (!listing) {
        return (
            <Stack gap="md">
                <Button variant="subtle" onClick={onBack}>Back to Listings</Button>
                <Text role="alert">This listing is no longer available.</Text>
            </Stack>
        );
    }

    return (
        <ArtworkDetail
            artwork={listing}
            onBack={onBack}
            onRefresh={refreshListing}
            backLabel="Back to Listings"
            sellerName={listing.seller_name}
        />
    );
}
