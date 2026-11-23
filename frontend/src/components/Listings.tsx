import {Box, Button, Group, LoadingOverlay, NumberInput, Paper, Stack, Switch, Text, Title} from "@mantine/core";
import {useEffect, useState} from "react";
import {DEFAULT_FILTERS, type Filters} from "../types.ts";
import FilterBar from "./FilterBar.tsx";
import {useAuth} from "../services/AuthContext.tsx";
import {getBuyerBudget} from "../services/api.ts";
import type {ListingsPageProps} from "../types.ts";
import {useActiveListings} from "../hooks/useActiveListings.ts";
import ArtworkCatalog from "./ArtworkCatalog.tsx";

type ListingsProps = ListingsPageProps & {
    onArtistSelect?: (artwork: import("../types.ts").Artwork) => void;
};

export default function Listings({onListingSelect, onArtistSelect}: ListingsProps) {
    const {listings, loading, error} = useActiveListings();
    const {user} = useAuth();
    const buyerId = user?.role === "Buyer" ? String(user.user_id) : null;
    const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
    const [budgetState, setBudgetState] = useState<{id: string; value: number | null; error: boolean} | null>(null);
    const [budgetEnabled, setBudgetEnabled] = useState(true);
    const [budgetAttempt, setBudgetAttempt] = useState(0);
    const budgetReady = buyerId !== null && budgetState?.id === buyerId;
    const budget = budgetReady ? budgetState.value : null;
    const validBudget = budget !== null && Number.isFinite(budget) && budget > 0;
    useEffect(() => {
        let active = true;
        if (!buyerId) return;
        setBudgetState(null);
        setBudgetEnabled(true);
        getBuyerBudget(buyerId).then(value => {
            if (active) setBudgetState({id: buyerId, value: Number(value), error: false});
        }).catch(() => {
            if (active) setBudgetState({id: buyerId, value: null, error: true});
        });
        return () => {active = false;};
    }, [buyerId, budgetAttempt]);
    const [minimum, setMinimum] = useState<string | number>("");
    const [maximum, setMaximum] = useState<string | number>("");
    const [range, setRange] = useState<{min?: number; max?: number}>({});
    const min = minimum === "" ? undefined : Number(minimum);
    const max = maximum === "" ? undefined : Number(maximum);
    const invalid = min !== undefined && max !== undefined && min > max;
    const filteredListings = listings.filter(artwork => {
        if (!artwork.title.toLowerCase().includes(filters.name.trim().toLowerCase())) return false;
        if (filters.artists.length && !filters.artists.includes(artwork.artist ?? "")) return false;
        if (filters.galleries.length && !filters.galleries.includes(artwork.gallery ?? "")) return false;
        if (filters.mediums.length && !filters.mediums.includes(artwork.medium)) return false;
        if (filters.origins.length && !filters.origins.includes(artwork.place_origin)) return false;
        if (artwork.year_made == null || artwork.year_made < filters.yearMin || artwork.year_made > filters.yearMax) return false;
        if (budgetEnabled && validBudget && Number(artwork.price) > budget!) return false;
        if (range.min === undefined && range.max === undefined && !(budgetEnabled && validBudget)) return true;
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

            <FilterBar filters={filters} setFilters={setFilters} />

            <Paper component="form" p="md" radius="md" withBorder onSubmit={event => {
                event.preventDefault();
                if (!invalid) setRange({min, max});
            }}>
                <Stack gap="sm">
                    {buyerId && <Stack gap="xs">
                        <Switch label="Within my budget" checked={budgetEnabled && validBudget}
                            disabled={!validBudget} onChange={event => setBudgetEnabled(event.currentTarget.checked)} />
                        <Text size="sm" c="dimmed">
                            {!budgetReady ? "Loading your budget..." : budgetState?.error ? "Could not load your budget. You can still use the other filters." : validBudget
                                ? `Your budget: ${new Intl.NumberFormat("en-US", {style: "currency", currency: "USD"}).format(budget!)}`
                                : "Set a budget greater than zero in your profile to use budget filtering."}
                        </Text>
                        {budgetState?.error && <Button variant="subtle" onClick={() => setBudgetAttempt(v => v + 1)}>Retry budget</Button>}
                    </Stack>}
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
                            setFilters(DEFAULT_FILTERS);
                            setBudgetEnabled(false);
                        }}>Clear filters</Button>
                    </Group>
                    {invalid && <Text c="red" size="sm" role="alert">Minimum price must not exceed maximum price.</Text>}
                </Stack>
            </Paper>

            {error ? (
                <Text role="alert" c="red">{error}</Text>
            ) : (
                <Box pos="relative" mih={200}>
                    <LoadingOverlay visible={loading || (buyerId !== null && !budgetReady)} aria-label="Loading artwork" />
                    {!loading && filteredListings.length === 0 ? (
                        <Text c="dimmed" role="status">No listings match your filters.</Text>
                    ) : <ArtworkCatalog
                        artwork={filteredListings}
                        onArtworkSelect={artwork => onListingSelect(artwork.artwork_id)}
                        onArtistSelect={onArtistSelect}
                        showPrice
                    />}
                </Box>
            )}
        </Stack>
    )
}
