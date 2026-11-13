import {Box, Button, Group, LoadingOverlay, NumberInput, Paper, Stack, Text, Title} from "@mantine/core";
import {useState} from "react";
import type {ListingsPageProps} from "../types.ts";
import {useActiveListings} from "../hooks/useActiveListings.ts";
import ArtworkCatalog from "./ArtworkCatalog.tsx";

export default function Listings({onListingSelect}: ListingsPageProps) {
    const {listings, loading, error} = useActiveListings();
    const [minimum, setMinimum] = useState<string | number>("");
    const [maximum, setMaximum] = useState<string | number>("");
    const [range, setRange] = useState<{min?: number; max?: number}>({});
    const min = minimum === "" ? undefined : Number(minimum);
    const max = maximum === "" ? undefined : Number(maximum);
    const invalid = min !== undefined && max !== undefined && min > max;
    const filteredListings = listings.filter(artwork => {
        if (range.min === undefined && range.max === undefined) return true;
        if (artwork.price == null) return false;
        const price = Number(artwork.price);
        return Number.isFinite(price)
            && (range.min === undefined || price >= range.min)
            && (range.max === undefined || price <= range.max);
    });

    return (
        <Stack component="main" gap="xl">
            <Stack component="header" className="gallery-header" gap="xs">
                <Text className="eyebrow">LISTINGS</Text>
                <Title order={1}>Every room deserves a story.</Title>
                <Text c="dimmed">Explore available artworks and their listing prices.</Text>
            </Stack>

            <Paper component="form" p="md" radius="md" withBorder onSubmit={event => {
                event.preventDefault();
                if (!invalid) setRange({min, max});
            }}>
                <Stack gap="sm">
                    <Group align="flex-end">
                        <NumberInput label="Minimum price (USD)" placeholder="No minimum"
                            min={0} decimalScale={2} hideControls value={minimum} onChange={setMinimum}
                            style={{flex: "1 1 200px"}} />
                        <NumberInput label="Maximum price (USD)" placeholder="No maximum"
                            min={0} decimalScale={2} hideControls value={maximum} onChange={setMaximum}
                            style={{flex: "1 1 200px"}} />
                        <Button type="submit" disabled={invalid}>Filter by price</Button>
                        <Button variant="subtle" onClick={() => {
                            setMinimum("");
                            setMaximum("");
                            setRange({});
                        }}>Clear filters</Button>
                    </Group>
                    {invalid && <Text c="red" size="sm" role="alert">Minimum price must not exceed maximum price.</Text>}
                </Stack>
            </Paper>

            {error ? (
                <Text role="alert" c="red">{error}</Text>
            ) : (
                <Box pos="relative" mih={200}>
                    <LoadingOverlay visible={loading} aria-label="Loading artwork" />
                    {!loading && filteredListings.length === 0 ? (
                        <Text c="dimmed" role="status">No listings match this price range.</Text>
                    ) : <ArtworkCatalog
                        artwork={filteredListings}
                        onArtworkSelect={artwork => onListingSelect(artwork.artwork_id)}
                        showPrice
                    />}
                </Box>
            )}
        </Stack>
    )
}
