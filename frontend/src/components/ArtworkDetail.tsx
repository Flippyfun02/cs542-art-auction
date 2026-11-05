import {Badge, Box, Button, Group, Stack, Text, Title, Grid, NumberInput, Space} from "@mantine/core";
import type {Artwork} from "../types.ts";
import ArtworkImage from "./ArtworkImage.tsx";
import {IconArrowNarrowLeft} from '@tabler/icons-react'
import {useEffect, useState} from "react";
import {createListing, updateListing} from "../services/api.ts"
import {useAuth} from "../services/AuthContext.tsx";

type ArtworkDetailProps = {
    artwork: Artwork;
    onBack: () => void;
    onRefresh: () => Promise<void>;
    backLabel?: string;
    price?: number;
    sellerName?: string | null;
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});

export default function ArtworkDetail({
                                          artwork,
                                          onBack,
                                          onRefresh,
                                          backLabel = "Back to Collection",
                                      }: ArtworkDetailProps) {
    const [artPrice, setArtPrice] = useState<number | string>(artwork.price ?? "")
    const [error, setError] = useState<string>("")
    const {user} = useAuth()
    const [loading, setLoading] = useState<boolean>(false)

    useEffect(() => {
        setArtPrice(artwork.price ?? "");
    }, [artwork.price]);

    const type = artPrice != artwork.price ? "update" : "create"

    const canEditPrice =
        user?.role === "Seller" &&
        artwork.seller_id != null &&
        String(user.user_id) === String(artwork.seller_id);

    async function handleListing() {
        if (typeof artPrice !== "number") {
            setError("No price set.")
            return
        }
        if (user === null) {
            setError("User must be logged in.")
            return
        }

        try {
            if (type === "create") {
                await createListing(artwork.artwork_id, String(user.user_id), artPrice);
            }
            else {
                await updateListing(artwork.artwork_id, String(user.user_id), artPrice);
            }
            await onRefresh();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Something went wrong");
        } finally {
            setLoading(false);
        }
    }

    return (
        <Stack gap="xl">
            <Button variant="subtle" onClick={onBack} style={{alignSelf: "flex-start"}}
                    leftSection={<IconArrowNarrowLeft stroke={1}/>}>
                {backLabel}
            </Button>

            {/* justify="space-between" pushes the columns to the far left and right edges */}
            <Grid justify="space-between" align="flex-start">

                {/* Text Column with Stack for uniform spacing */}
                <Grid.Col span={{base: 12, md: 6}}>
                    <Stack gap="md">
                        <Box maw={720}>
                            <Title order={1}>{artwork.title}</Title>
                        </Box>

                        <Group gap="md">
                            {artwork.gallery && <Badge variant="filled" size="xl">{artwork.gallery}</Badge>}
                            {artwork.medium && <Badge size="xl">{artwork.medium}</Badge>}
                            {artwork.place_origin && <Badge variant="outline" size="xl">{artwork.place_origin}</Badge>}
                        </Group>

                        <Group gap="xs">
                            {artwork.price != null && (
                                <Text fw={700} size="xl">{currencyFormatter.format(artwork.price)}</Text>
                            )}
                            ,
                            {artwork.seller_name !== null && (
                                <Text c="dimmed" size="lg">Managed By: {artwork.seller_name || "Unknown"}</Text>
                            )}
                        </Group>


                        <Group space-between gap="xl">
                            <Text c="dimmed" size="xl">Artist: {artwork.artist || "Unknown"} </Text>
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
                                    onChange={setArtPrice}
                                    hideControls
                                />
                                <Button
                                    onClick={handleListing}
                                >
                                    {artwork.price ? "Update Listing" : "List"}
                                </Button>
                            </>
                        )}
                    </Stack>
                </Grid.Col>

                {/* Image Column moved to the right with padding */
                }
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
    )
        ;
}
