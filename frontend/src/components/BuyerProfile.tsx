import {useEffect, useState} from "react";
import {Alert, Avatar, Badge, Button, Divider, Grid, Group, Loader, MultiSelect, NumberInput, Paper, SimpleGrid, Stack, Text, TextInput, Title} from "@mantine/core";
import {Carousel} from "@mantine/carousel";
import {IconArrowLeft, IconCheck, IconDeviceFloppy, IconHeart, IconPalette, IconShoppingBag, IconUser, IconWallet, IconCashBanknote} from "@tabler/icons-react";
import {getBuyerProfile, getBuyerBudget, getBuyerArtists, getBuyerGalleries, getBuyerPurchasedArtworks, getArtists, getGalleries, updateBuyerProfile, updateBuyerPreferences} from "../services/api"
import type {ArtistResponse, GalleryResponse} from "../services/api";
import type {Artwork} from "../types";
import type {BuyerProfileData} from "../hooks/useBuyerProfile";
import ArtworkCard from "./ArtworkCard";
import "../styles/BuyerProfile.css";

type Props = {
    userId: string;
    onBrowse: () => void;
    onPurchases: () => void;
    onProfileUpdated: (firstName: string, lastName: string) => void;
    onArtworkSelect: (artwork: Artwork) => void;
    onArtistSelect?: (artwork: Artwork) => void;
};

export default function BuyerProfile({
    userId,
    onBrowse,
    onPurchases,
    onProfileUpdated,
    onArtworkSelect,
    onArtistSelect,
}: Props) {
    const [draft, setDraft] = useState<BuyerProfileData>({
        firstName: "",
        lastName: "",
        email: "",
        budget: 0,
        artists: [],
        galleries: [],
    });

    const [saved, setSaved] = useState<BuyerProfileData | null>(null);
    const [artists, setArtists] = useState<ArtistResponse[]>([]);
    const [galleries, setGalleries] = useState<GalleryResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadAttempt, setLoadAttempt] = useState(0);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const [purchased, setPurchased] = useState<Artwork[]>([]);
    const [purchasedLoading, setPurchasedLoading] = useState(true);
    const [purchasedError, setPurchasedError] = useState("");

    const dirty = saved !== null &&
        JSON.stringify(draft) !== JSON.stringify(saved);

    useEffect(() => {
        let active = true;

        async function loadProfile() {
            setLoading(true);
            setError("");

            try {
                const [
                    buyer,
                    budget,
                    followedArtists,
                    favoriteGalleries,
                    artistOptions,
                    galleryOptions,
                ] = await Promise.all([
                    getBuyerProfile(userId),
                    getBuyerBudget(userId),
                    getBuyerArtists(userId),
                    getBuyerGalleries(userId),
                    getArtists(),
                    getGalleries(),
                ]);

                if (!active) return;

                setArtists(artistOptions);
                setGalleries(galleryOptions);

                const profile: BuyerProfileData = {
                    firstName: buyer.first_name,
                    lastName: buyer.last_name,
                    email: buyer.email,
                    budget,
                    artists: followedArtists.map(
                        item => item.artist_name
                    ),
                    galleries: favoriteGalleries.map(
                        item => item.gallery_title
                    ),
                };

                setDraft(profile);
                setSaved(profile);
            } catch (err) {
                if (!active) return;

                setError(
                    err instanceof Error
                        ? err.message
                        : "Could not load your buyer profile."
                );
            } finally {
                if (active) setLoading(false);
            }
        }

        loadProfile();

        return () => {
            active = false;
        };
    }, [userId, loadAttempt]);

    useEffect(() => {
        const controller = new AbortController();
        setPurchasedLoading(true);
        setPurchasedError("");

        getBuyerPurchasedArtworks(userId, controller.signal)
            .then(data => {if (!controller.signal.aborted) setPurchased(data);})
            .catch(err => {
                if (!controller.signal.aborted) {
                    setPurchasedError(err instanceof Error ? err.message : "Could not load your purchases.");
                }
            })
            .finally(() => {if (!controller.signal.aborted) setPurchasedLoading(false);});

        return () => controller.abort();
    }, [userId]);

    function update<K extends keyof BuyerProfileData>(
        key: K,
        value: BuyerProfileData[K]
    ) {
        setDraft(current => ({
            ...current,
            [key]: value,
        }));

        setNotice("");
        setError("");
    }

    async function save(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!draft.firstName.trim() || !draft.lastName.trim()) {
            setError("Please enter your first and last name.");
            return;
        }

        if (!Number.isFinite(draft.budget) || draft.budget < 0) {
            setError("Please enter a valid, non-negative budget.");
            return;
        }

        setSaving(true);
        setError("");
        setNotice("");

        try {
            const next: BuyerProfileData = {
                ...draft,
                firstName: draft.firstName.trim(),
                lastName: draft.lastName.trim(),
                email: draft.email.trim(),
            };

            const artistIds = next.artists.map(name => {
                const artist = artists.find(
                    item => item.artist_name === name
                );

                if (!artist) {
                    throw new Error(
                        `Could not find artist: ${name}`
                    );
                }

                return artist.artist_id;
            });

            const galleryIds = next.galleries.map(name => {
                const gallery = galleries.find(
                    item => item.gallery_title === name
                );

                if (!gallery) {
                    throw new Error(
                        `Could not find gallery: ${name}`
                    );
                }

                return gallery.gallery_id;
            });

            // Persist personal details and budget.
            await updateBuyerProfile(userId, {
                first_name: next.firstName,
                last_name: next.lastName,
                email: next.email,
                budget: next.budget,
            });

            // Persist artist and gallery preferences.
            await updateBuyerPreferences(userId, {
                favorite_artists: artistIds,
                favorite_galleries: galleryIds,
            });

            setDraft(next);
            setSaved(next);

            // Update the name displayed in the application header.
            onProfileUpdated(next.firstName, next.lastName);

            setNotice("Your profile has been saved successfully.");
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Could not save your profile. Please try again."
            );
        } finally {
            setSaving(false);
        }
    }

    if (loading) {
        return <Text>Loading your buyer profile...</Text>;
    }

    if (!saved) {
        return (
            <Stack gap="md">
                <Button
                    variant="subtle"
                    leftSection={<IconArrowLeft size={16} />}
                    onClick={onBrowse}
                >
                    Back to gallery
                </Button>
                <Alert color="red" role="alert">
                    {error || "Could not load your buyer profile."}
                </Alert>
                <Button
                    onClick={() => setLoadAttempt(attempt => attempt + 1)}
                    variant="default"
                >
                    Try again
                </Button>
            </Stack>
        );
    }

    const initials =
        `${draft.firstName.charAt(0)}${draft.lastName.charAt(0)}`
            .toUpperCase();

    const currency = new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    });

    const totalSpent = purchased.reduce((sum, item) => sum + (item.price ?? 0), 0);

    return (
        <Stack gap="xl" className="buyer-profile">
            <div>
                <Button
                    variant="subtle"
                    leftSection={<IconArrowLeft size={16} />}
                    onClick={onBrowse}
                    px={0}
                >
                    Back to gallery
                </Button>

                <Text className="profile-eyebrow" mt="lg">
                    YOUR COLLECTOR SPACE
                </Text>
                <Title order={1} className="profile-title" mt="xs">
                    Buyer profile
                </Title>
                <Text c="dimmed" mt="sm">
                    Manage your details, your budget, and the art you love.
                </Text>
            </div>

            <Grid align="flex-start">
                <Grid.Col span={{ base: 12, md: 4 }}>
                    <Paper
                        withBorder
                        radius="lg"
                        p="xl"
                        className="profile-summary"
                    >
                        <Stack align="center" gap="md">
                            <Avatar
                                size={88}
                                color="plum"
                                radius="xl"
                            >
                                {initials}
                            </Avatar>

                            <div className="profile-name">
                                <Title order={2}>
                                    {draft.firstName} {draft.lastName}
                                </Title>
                                <Badge variant="light" mt="sm">
                                    Buyer
                                </Badge>
                            </div>

                            <Text c="dimmed" size="sm" ta="center">
                                Build a collection that feels like you.
                            </Text>
                        </Stack>

                        <Divider my="xl" />

                        <Stack gap="lg">
                            <Group gap="sm">
                                <IconWallet size={20} />
                                <div>
                                    <Text size="xs" c="dimmed">
                                        Collection budget (USD)
                                    </Text>
                                    <Text fw={600}>
                                        {draft.budget > 0
                                            ? currency.format(draft.budget)
                                            : "Not set"}
                                    </Text>
                                </div>
                            </Group>

                            <Group gap="sm">
                                <IconPalette size={20} />
                                <Text size="sm">
                                    {draft.artists.length} followed artists
                                </Text>
                            </Group>

                            <Group gap="sm">
                                <IconHeart size={20} />
                                <Text size="sm">
                                    {draft.galleries.length} favorite galleries
                                </Text>
                            </Group>

                            <Group gap="sm">
                                <IconShoppingBag size={20} />
                                <Text size="sm">
                                    {purchasedLoading
                                        ? "Loading purchases..."
                                        : `${purchased.length} purchased artworks`}
                                </Text>
                            </Group>
                            <Group gap="sm">
                                <IconCashBanknote size={20} />
                                <div>
                                    <Text size="xs" c="dimmed">Total spent (USD)</Text>
                                    <Text fw={600}>
                                        {purchasedLoading ? "—" : currency.format(totalSpent)}
                                    </Text>
                                </div>
                            </Group>
                        </Stack>

                        <Button
                            fullWidth
                            mt="xl"
                            variant="light"
                            onClick={onBrowse}
                        >
                            Explore the collection
                        </Button>
                    </Paper>
                </Grid.Col>

                <Grid.Col span={{ base: 12, md: 8 }}>
                    <form onSubmit={save}>
                        <Stack gap="lg">
                            <Paper withBorder radius="lg" p="xl">
                                <Group gap="sm" mb="xs">
                                    <IconUser size={22} />
                                    <Title order={2} size="h3">
                                        Personal details
                                    </Title>
                                </Group>

                                <Text size="sm" c="dimmed" mb="lg">
                                    Choose how your name appears in your profile.
                                </Text>

                                <SimpleGrid
                                    cols={{ base: 1, sm: 2 }}
                                    spacing="md"
                                >
                                    <TextInput
                                        label="First name"
                                        autoComplete="given-name"
                                        required
                                        maxLength={50}
                                        value={draft.firstName}
                                        onChange={event =>
                                            update(
                                                "firstName",
                                                event.currentTarget.value
                                            )
                                        }
                                    />

                                    <TextInput
                                        label="Last name"
                                        autoComplete="family-name"
                                        required
                                        maxLength={50}
                                        value={draft.lastName}
                                        onChange={event =>
                                            update(
                                                "lastName",
                                                event.currentTarget.value
                                            )
                                        }
                                    />
                                </SimpleGrid>

                                <TextInput
                                    label="Email address"
                                    type="email"
                                    autoComplete="email"
                                    maxLength={100}
                                    mt="md"
                                    value={draft.email}
                                    onChange={event =>
                                        update(
                                            "email",
                                            event.currentTarget.value
                                        )
                                    }
                                    readOnly
                                />
                            </Paper>

                            <Paper withBorder radius="lg" p="xl">
                                <Group gap="sm" mb="xs">
                                    <IconWallet size={22} />
                                    <Title order={2} size="h3">
                                        Collection budget
                                    </Title>
                                </Group>

                                <Text size="sm" c="dimmed" mb="lg">
                                    Set a personal collecting goal.
                                </Text>

                                <NumberInput
                                    label="Budget (USD)"
                                    prefix="$ "
                                    min={0}
                                    max={9999999999.99}
                                    decimalScale={2}
                                    thousandSeparator=","
                                    hideControls
                                    value={draft.budget}
                                    onChange={value =>
                                        update(
                                            "budget",
                                            typeof value === "number"
                                                ? value
                                                : 0
                                        )
                                    }
                                />
                            </Paper>

                            <Paper withBorder radius="lg" p="xl">
                                <Group gap="sm" mb="xs">
                                    <IconHeart size={22} />
                                    <Title order={2} size="h3">
                                        Art preferences
                                    </Title>
                                </Group>

                                <Text size="sm" c="dimmed" mb="lg">
                                    Choose the artists and galleries you love.
                                </Text>

                                <Stack gap="md">
                                    <MultiSelect
                                        label="Followed artists"
                                        placeholder="Search artists"
                                        searchable
                                        clearable
                                        data={artists.map(item => ({
                                            value: item.artist_name,
                                            label: item.artist_name,
                                        }))}
                                        value={draft.artists}
                                        onChange={value =>
                                            update("artists", value)
                                        }
                                        nothingFoundMessage="No artists found"
                                    />

                                    <MultiSelect
                                        label="Favorite galleries"
                                        placeholder="Search galleries"
                                        searchable
                                        clearable
                                        data={galleries.map(item => ({
                                            value: item.gallery_title,
                                            label: item.gallery_title,
                                        }))}
                                        value={draft.galleries}
                                        onChange={value =>
                                            update("galleries", value)
                                        }
                                        nothingFoundMessage="No galleries found"
                                    />
                                </Stack>
                            </Paper>

                            {error && (
                                <Alert color="red" role="alert">
                                    {error}
                                </Alert>
                            )}

                            {notice && (
                                <Alert
                                    color="green"
                                    icon={<IconCheck size={18} />}
                                    role="status"
                                >
                                    {notice}
                                </Alert>
                            )}
                            <Paper withBorder radius="lg" p="xl">
                                <Group gap="sm" mb="xs">
                                    <IconShoppingBag size={22} />
                                    <Title order={2} size="h3">
                                        Purchased artwork
                                    </Title>
                                </Group>

                                <Text size="sm" c="dimmed" mb="lg">
                                    Pieces you've bought. Select one to view its details.
                                </Text>

                                {purchasedError ? (
                                    <Alert color="red" role="alert">
                                        {purchasedError}
                                    </Alert>
                                ) : purchasedLoading ? (
                                    <Group role="status" gap="sm">
                                        <Loader size="sm" />
                                        <Text size="sm" c="dimmed">Loading purchases...</Text>
                                    </Group>
                                ) : purchased.length === 0 ? (
                                    <Text size="sm" c="dimmed">
                                        You haven't purchased any artwork yet.
                                    </Text>
                                ) : (
                                    <Carousel
                                        withIndicators
                                        slideSize={{ base: "100%", sm: "50%", md: "33.33%" }}
                                        slideGap="xs"
                                        emblaOptions={{
                                            loop: purchased.length > 3,
                                            align: "start",
                                            slidesToScroll: 1,
                                        }}
                                    >
                                        {purchased.map(item => (
                                            <Carousel.Slide key={item.artwork_id}>
                                                <ArtworkCard
                                                    artwork={item}
                                                    size="md"
                                                    showPrice
                                                    onSelect={onArtworkSelect}
                                                    onArtistSelect={onArtistSelect}
                                                />
                                            </Carousel.Slide>
                                        ))}
                                    </Carousel>
                                )}

                                <Button style={{marginTop: "20px"}} onClick={onPurchases}>View Complete Collection</Button>
                            </Paper>
                            <Group
                                justify="space-between"
                                className="profile-actions"
                            >
                                <Text size="sm" c="dimmed" aria-live="polite">
                                    {dirty
                                        ? "You have unsaved changes."
                                        : "Your profile is up to date."}
                                </Text>

                                <Group>
                                    <Button
                                        variant="default"
                                        disabled={!dirty || saving}
                                        onClick={() => {
                                            setDraft(saved);
                                            setNotice("");
                                            setError("");
                                        }}
                                    >
                                        Cancel changes
                                    </Button>

                                    <Button
                                        type="submit"
                                        loading={saving}
                                        disabled={!dirty || saving}
                                        leftSection={
                                            <IconDeviceFloppy size={16} />
                                        }
                                    >
                                        Save changes
                                    </Button>
                                </Group>
                            </Group>
                        </Stack>
                    </form>
                </Grid.Col>
            </Grid>
        </Stack>
    );
}
