import {
    Alert,
    Badge,
    Box,
    Button,
    Collapse,
    Grid,
    Group,
    LoadingOverlay,
    NumberInput,
    Space,
    Stack,
    Text,
    Title,
} from "@mantine/core";
import type {Artwork} from "../types.ts";
import ArtworkImage from "./ArtworkImage.tsx";
import {IconAlertCircle, IconArrowNarrowLeft, IconCircleCheck} from '@tabler/icons-react'
import {useEffect, useState} from "react";
import {createListing, updateListing} from "../services/api.ts"
import {useAuth} from "../services/AuthContext.tsx";
import {SaveButton} from "./SaveArtworkButton.tsx";

type ArtworkDetailProps = {
    artwork: Artwork;
    onBack: () => void;
    onRefresh: () => Promise<void>;
    onArtistSelect?: (artwork: Artwork) => void;
    backLabel?: string;
    price?: number;
    sellerName?: string | null;
};

type Notice = {
    kind: "success" | "error";
    text: string;
    open: boolean;
};

const NOTICE_TRANSITION_MS = 150;

const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});

export default function ArtworkDetail({
                                          artwork,
                                          onBack,
                                          onRefresh,
                                          onArtistSelect,
                                          backLabel = "Back to Collection",
                                      }: ArtworkDetailProps) {
    const [artPrice, setArtPrice] = useState<number | string>(artwork.price ?? "")
    // The text stays in state while `open` is false so it doesn't vanish mid-animation
    const [notice, setNotice] = useState<Notice | null>(null)
    const {user} = useAuth()
    const [loading, setLoading] = useState<boolean>(false)

    function showNotice(kind: Notice["kind"], text: string) {
        setNotice({kind, text, open: true});
    }

    function hideNotice() {
        setNotice((n) => (n ? {...n, open: false} : n));
    }

    // Keep the input in sync with the artwork after a refresh
    useEffect(() => {
        setArtPrice(artwork.price ?? "");
    }, [artwork.price]);

    // Auto-dismiss success messages after a few seconds
    useEffect(() => {
        if (!notice?.open || notice.kind !== "success") return;
        const timeout = setTimeout(hideNotice, 5000);
        return () => clearTimeout(timeout);
    }, [notice]);

    const type = artwork.price != null ? "update" : "create"

    const canEditPrice =
        user?.role === "Seller" &&
        !artwork.sold &&
        (artwork.seller_id == null || String(artwork.seller_id) === String(user.user_id));

    function handlePriceChange(value: number | string) {
        // NumberInput can fire onChange when it reformats a value we set ourselves
        // (e.g. 12 -> "12.00" after a refresh). Ignore those so they don't close the message.
        if (value === artPrice) return;
        setArtPrice(value);
        hideNotice();
    }

    async function handleListing() {
        hideNotice();

        if (typeof artPrice !== "number") {
            showNotice("error", "Enter a price before listing this piece.")
            return
        }
        if (user === null) {
            showNotice("error", "You must be logged in to list a piece.")
            return
        }
        if (type === "update" && artPrice === artwork.price) {
            showNotice("error", "The price hasn't changed.")
            return
        }

        setLoading(true);
        try {
            if (type === "create") {
                await createListing(artwork.artwork_id, String(user.user_id), artPrice);
            } else {
                await updateListing(artwork.artwork_id, String(user.user_id), artPrice);
            }
            await onRefresh();
            showNotice(
                "success",
                type === "create"
                    ? `Listed for ${currencyFormatter.format(artPrice)}.`
                    : `Price updated to ${currencyFormatter.format(artPrice)}.`
            );
        } catch (e) {
            showNotice("error", e instanceof Error ? e.message : "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <LoadingOverlay
                visible={loading}
                zIndex={1000}
                overlayProps={{radius: "sm", blur: 2}}
                loaderProps={{type: "bars"}}
            />
            <Stack gap="xl">
                <Button variant="subtle" onClick={onBack} style={{alignSelf: "flex-start"}}
                        leftSection={<IconArrowNarrowLeft stroke={1}/>}>
                    {backLabel}
                </Button>

                {/* Collapse animates both height and opacity, so no separate Transition is needed.
                    A closed Collapse is display: none, so it adds no extra gap to the Stack. */}
                <Collapse expanded={notice?.open ?? false} transitionDuration={NOTICE_TRANSITION_MS}>
                    {notice && (
                        <Alert
                            color={notice.kind === "success" ? "green" : "red"}
                            variant="light"
                            title={notice.kind === "success" ? "Success" : "Couldn't save"}
                            icon={notice.kind === "success" ? <IconCircleCheck/> : <IconAlertCircle/>}
                            withCloseButton
                            onClose={hideNotice}
                        >
                            {notice.text}
                        </Alert>
                    )}
                </Collapse>

                {/* justify="space-between" pushes the columns to the far left and right edges */}
                <Grid justify="space-between" align="flex-start">

                    {/* Text Column with Stack for uniform spacing */}
                    <Grid.Col span={{base: 12, md: 6}}>
                        <Box pos="relative">
                            <Stack gap="md">
                                <Box maw={720}>
                                    <Title order={1}>{artwork.title}</Title>
                                </Box>

                                <Group gap="md">
                                    <SaveButton artworkID={artwork.artwork_id} initialSaved={artwork.saved}/>
                                    {artwork.gallery && <Badge variant="filled" size="xl">{artwork.gallery}</Badge>}
                                    {artwork.medium && <Badge size="xl">{artwork.medium}</Badge>}
                                    {artwork.place_origin &&
                                        <Badge variant="outline" size="xl">{artwork.place_origin}</Badge>}
                                </Group>

                                <Group gap="md">
                                    {artwork.price != null ? (
                                        <Text fw={700} size="xl">
                                            {artwork.sold ? "Sold for " : ""}
                                            {currencyFormatter.format(artwork.price)}
                                        </Text>
                                    ) : (
                                        artwork.sold && <Text fw={700} size="xl">Sold</Text>
                                    )}
                                    {artwork.seller_name !== null && (
                                        <Text c="dimmed" size="lg">Managed By: {artwork.seller_name || "Unknown"}</Text>
                                    )}
                                </Group>

                                <Group justify="space-between" gap="xl">
                                    {artwork.artist && onArtistSelect ? (
                                        <Text c="dimmed" size="xl">
                                            Artist:{" "}
                                            <Text
                                                component="span"
                                                role="button"
                                                tabIndex={0}
                                                style={{cursor: "pointer", textDecoration: "underline"}}
                                                onClick={() => onArtistSelect(artwork)}
                                                onKeyDown={event => {
                                                    if (event.key === "Enter" || event.key === " ") {
                                                        event.preventDefault();
                                                        onArtistSelect(artwork);
                                                    }
                                                }}
                                            >
                                                {artwork.artist}
                                            </Text>
                                        </Text>
                                    ) : (
                                        <Text c="dimmed" size="xl">Artist: {artwork.artist || "Unknown"}</Text>
                                    )}
                                    <Text c="dimmed" size="xl">Year Made: {artwork.year_made || "Unknown"}</Text>
                                </Group>

                                <Text size="lg">{artwork.dimensions}</Text>

                                {canEditPrice && (
                                    <>
                                        <Space h="md"/>
                                        <Title order={3}>List Piece</Title>
                                        <NumberInput
                                            prefix="$"
                                            allowNegative={false}
                                            decimalScale={2}
                                            fixedDecimalScale
                                            placeholder="Enter Price"
                                            value={artPrice}
                                            onChange={handlePriceChange}
                                            hideControls
                                            disabled={loading}
                                        />
                                        <Button onClick={handleListing} loading={loading}>
                                            {artwork.price != null ? "Update Listing" : "List"}
                                        </Button>
                                    </>
                                )}
                            </Stack>
                        </Box>
                    </Grid.Col>

                    {/* Image Column moved to the right with padding */}
                    <Grid.Col span={{base: 12, md: 5}} p="md" style={{display: "flex", justifyContent: "flex-end"}}>
                        <ArtworkImage
                            thumbnail={artwork.thumbnail}
                            title={artwork.title}
                            height={480}
                            className="artwork-detail-image"
                            placeholderClassName="artwork-detail-image-placeholder"
                        />
                    </Grid.Col>
                </Grid>
            </Stack>
        </>
    );
}