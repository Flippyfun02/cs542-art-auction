import {useEffect, useRef, useState} from "react";
import {Alert, Button, Center, Group, Loader, Modal, Stack, Text} from "@mantine/core";
import {getActiveListingByArtworkId, purchaseListing} from "../services/api.ts";
import {useAuth} from "../services/AuthContext.tsx";
import type {Artwork, ListingArtwork} from "../types.ts";
import ArtworkDetail from "./ArtworkDetail.tsx";

type Props = {
    artworkId: string;
    onBack: () => void;
    onViewPurchases: () => void;
    onSignIn: () => void;
    onArtistSelect?: (artwork: Artwork) => void;
};

export default function ListingDetailRoute({artworkId, onBack, onViewPurchases, onSignIn, onArtistSelect}: Props) {
    const {user} = useAuth();
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [purchasing, setPurchasing] = useState(false);
    const [purchased, setPurchased] = useState(false);
    const [purchaseError, setPurchaseError] = useState("");
    const submitting = useRef(false);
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

    async function confirmPurchase() {
        if (submitting.current || user?.role !== "Buyer" || !listing?.seller_id) return;
        submitting.current = true;
        setPurchasing(true);
        setPurchaseError("");
        try {
            await purchaseListing(listing.artwork_id, listing.seller_id, String(user.user_id));
            // The active-listing endpoint returns 404 after a sale. Keep success separate.
            setPurchased(true);
            setConfirmOpen(false);
        } catch (err) {
            setPurchaseError(err instanceof Error ? err.message : "Could not complete your purchase.");
            try {
                const current = await getActiveListingByArtworkId(artworkId);
                setListing(current);
                if (!current) setConfirmOpen(false);
            } catch {
                // Preserve the purchase error if the availability check also fails.
            }
        } finally {
            submitting.current = false;
            setPurchasing(false);
        }
    }

    if (loading) return <Center py="xl"><Loader aria-label="Loading listing" /></Center>;
    if (error) return <Text role="alert" c="red">{error}</Text>;

    if (purchased) return <Stack gap="md">
        <Alert color="green" title="Purchase successful" role="status">
            Your purchase of {listing?.title} is complete. You can find it in your purchased listings.
        </Alert>
        <Group><Button onClick={onViewPurchases}>View purchases</Button>
            <Button variant="subtle" onClick={onBack}>Back to Listings</Button></Group>
    </Stack>;

    if (!listing) {
        return (
            <Stack gap="md">
                <Button variant="subtle" onClick={onBack}>Back to Listings</Button>
                <Text role="alert">This listing is no longer available.</Text>
            </Stack>
        );
    }

    return (
        <Stack gap="lg">
        <ArtworkDetail
            artwork={listing}
            onBack={onBack}
            onRefresh={refreshListing}
            backLabel="Back"
            sellerName={listing.seller_name}
            onArtistSelect={onArtistSelect}
        />
        {purchaseError && <Alert color="red" role="alert">{purchaseError}</Alert>}
        {user?.role === "Buyer" && <Button disabled={!listing.seller_id || listing.price == null}
            onClick={() => {setPurchaseError(""); setConfirmOpen(true);}}>Buy now</Button>}
        {!user && <Button onClick={onSignIn}>Sign in to purchase</Button>}
        <Modal opened={confirmOpen} onClose={() => {if (!submitting.current) setConfirmOpen(false);}}
            title="Confirm purchase" closeOnClickOutside={!purchasing} closeOnEscape={!purchasing}
            withCloseButton={!purchasing}>
            <Stack>
                <Text>{listing.title}</Text>
                <Text fw={600}>Purchase price: {new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"}).format(listing.price ?? 0)}</Text>
                <Text size="sm">Confirm that you would like to purchase this artwork.</Text>
                <Group justify="flex-end">
                    <Button variant="default" disabled={purchasing} onClick={() => setConfirmOpen(false)}>Cancel</Button>
                    <Button loading={purchasing} disabled={user?.role !== "Buyer"} onClick={confirmPurchase}>Confirm purchase</Button>
                </Group>
            </Stack>
        </Modal>
        </Stack>
    );
}
