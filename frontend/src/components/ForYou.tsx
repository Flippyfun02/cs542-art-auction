import { useEffect, useMemo, useState } from "react";
import { Box, Button, Center, Loader, Paper, Stack, Text, Title } from "@mantine/core";
import { Carousel } from "@mantine/carousel";
import {type ArtPageProps, type Artwork, DEFAULT_FILTERS, type UserProfile} from "../types.ts";
import ArtworkCard from "./ArtworkCard.tsx";
import { useArtwork } from "../hooks/useArtwork.ts";
import { getBuyerArtists, getBuyerGalleries, getBuyerSavedArtworks } from "../services/api.ts";

type ForYouProps = ArtPageProps & {
    user: UserProfile | null;
    onLoginClick?: () => void;
    onArtistSelect?: (artwork: Artwork) => void;
};

type ArtworkCarouselProps = {
    title: string;
    hasPreferences: boolean;
    emptyPreferencesMessage: string;
    noArtworkMessage: string;
    artwork: Artwork[];
    loading: boolean;
    error: string | null;
    onSelect: (artwork: Artwork) => void;
    onArtistSelect?: (artwork: Artwork) => void;
};

function ArtworkCarousel({
    title,
    hasPreferences,
    emptyPreferencesMessage,
    noArtworkMessage,
    artwork,
    loading,
    error,
    onSelect,
    onArtistSelect,
}: ArtworkCarouselProps) {
    let content;

    if (!hasPreferences) {
        content = <Text c="dimmed" size="sm">{emptyPreferencesMessage}</Text>;
    } else if (error) {
        content = <Text role="alert" c="red" size="sm">{error}</Text>;
    } else if (loading) {
        content = (
            <Center py="lg">
                <Loader size="sm" aria-label={`Loading ${title.toLowerCase()}`} />
            </Center>
        );
    } else if (artwork.length === 0) {
        content = <Text c="dimmed" size="sm">{noArtworkMessage}</Text>;
    } else {
        content = (
            <Carousel
                withIndicators
                slideSize={{ base: "100%", sm: "50%", md: "33.33%" }}
                slideGap="xs"
                emblaOptions={{
                    // Looping with only a few slides makes Embla duplicate or glitch
                    loop: artwork.length > 3,
                    align: "start",
                    slidesToScroll: 1,
                }}
            >
                {artwork.map((item) => (
                    <Carousel.Slide key={item.artwork_id}>
                        <ArtworkCard artwork={item} onSelect={onSelect} onArtistSelect={onArtistSelect} size="md" showPrice/>
                    </Carousel.Slide>
                ))}
            </Carousel>
        );
    }

    return (
        <Box>
            <Title className="gallery-title" size="h2" mb="sm">{title}</Title>
            {content}
        </Box>
    );
}

export default function ForYou({ user, onArtworkSelect, onArtistSelect, onLoginClick }: ForYouProps) {
    const userId = user?.user_id;
    const isBuyer = user?.role?.toLowerCase() === "buyer";

    const [followedArtists, setFollowedArtists] = useState<string[]>([]);
    const [favoriteGalleries, setFavoriteGalleries] = useState<string[]>([]);
    const [prefsLoading, setPrefsLoading] = useState(true);
    const [prefError, setPrefError] = useState<string | null>(null);

    // Depend on the id (a string), not the user object, so unrelated user
    // updates (e.g. renaming in the profile) don't refetch preferences.
    useEffect(() => {
        if (!userId || !isBuyer) {
            setFollowedArtists([]);
            setFavoriteGalleries([]);
            setPrefsLoading(false);
            return;
        }

        let active = true;
        setPrefsLoading(true);
        setPrefError(null);

        // No per-call .catch(() => []): a failed request should surface as an
        // error instead of looking like "you have no favorites".
        Promise.all([getBuyerGalleries(userId), getBuyerArtists(userId)])
            .then(([galleriesRes, artistsRes]) => {
                if (!active) return;
                setFavoriteGalleries(galleriesRes.map((g) => g.gallery_title).filter(Boolean));
                setFollowedArtists(artistsRes.map((a) => a.artist_name).filter(Boolean));
            })
            .catch((err) => {
                if (!active) return;
                setPrefError(err instanceof Error ? err.message : "Failed to load your preferences.");
            })
            .finally(() => {
                if (active) setPrefsLoading(false);
            });

        return () => {
            active = false;
        };
    }, [userId, isBuyer]);

    // Memoize filter objects. useArtwork depends on the object's identity, so a
    // fresh literal on every render causes an endless fetch -> setState -> render loop.
    const galleryFilters = useMemo(
        () => ({ ...DEFAULT_FILTERS, galleries: favoriteGalleries }),
        [favoriteGalleries],
    );
    const artistFilters = useMemo(
        () => ({ ...DEFAULT_FILTERS, artists: followedArtists }),
        [followedArtists],
    );

    // An empty filter returns the whole catalog from the backend, so skip the
    // request entirely until there is something to filter by.
    const {
        artwork: galleryArtwork,
        loading: galleryLoading,
        error: galleryError,
    } = useArtwork(galleryFilters, !prefsLoading && favoriteGalleries.length > 0);

    const {
        artwork: artistArtwork,
        loading: artistLoading,
        error: artistError,
    } = useArtwork(artistFilters, !prefsLoading && followedArtists.length > 0);

    const [savedArtwork, setSavedArtwork] = useState<Artwork[]>([]);
    const [savedLoading, setSavedLoading] = useState(true);
    const [savedError, setSavedError] = useState<string | null>(null);
    useEffect(() => {
    if (!userId || !isBuyer) {
        setSavedArtwork([]);
        setSavedLoading(false);
        return;
    }

    const controller = new AbortController();
    setSavedLoading(true);
    setSavedError(null);

    getBuyerSavedArtworks(userId, controller.signal)
        .then((data) => {
            if (!controller.signal.aborted) setSavedArtwork(data);
        })
        .catch((err) => {
            if (controller.signal.aborted) return;
            setSavedError(err instanceof Error ? err.message : "Could not load your saved artwork.");
        })
        .finally(() => {
            if (!controller.signal.aborted) setSavedLoading(false);
        });

    return () => controller.abort();
}, [userId, isBuyer]);

    if (!user) {
        return (
            <Paper withBorder p="xl" radius="md" ta="center" my="xl">
                <Text c="dimmed" mb="lg">
                    Please sign in to view your favorite galleries, followed artists, and personalized listings.
                </Text>
                {onLoginClick && <Button onClick={onLoginClick}>Sign in</Button>}
            </Paper>
        );
    }

    if (!isBuyer) {
        return (
            <Paper withBorder p="xl" radius="md" ta="center" my="xl">
                <Text c="dimmed">Personalized picks are available for buyer accounts.</Text>
            </Paper>
        );
    }

    return (
        <Stack component="main" gap="xl">
            <Stack component="header" className="gallery-header" gap="xs">
                <Text className="eyebrow">FOR YOU</Text>
                <Title order={1}>Stories handpicked for you.</Title>
                <Text c="dimmed">Explore your favorite artwork and select one to learn more.</Text>
            </Stack>

            {prefError ? (
                <Text role="alert" c="red">{prefError}</Text>
            ) : prefsLoading ? (
                <Center py="xl">
                    <Loader aria-label="Loading your preferences" />
                </Center>
            ) : (
                <Stack gap="md">
                    <ArtworkCarousel
                        title="Favorite Galleries"
                        hasPreferences={favoriteGalleries.length > 0}
                        emptyPreferencesMessage="No favorite galleries added yet. Update your profile to add some!"
                        noArtworkMessage="No artwork found for your favorite galleries."
                        artwork={galleryArtwork}
                        loading={galleryLoading}
                        error={galleryError}
                        onSelect={onArtworkSelect}
                        onArtistSelect={onArtistSelect}
                    />

                    <ArtworkCarousel
                        title="Followed Artists"
                        hasPreferences={followedArtists.length > 0}
                        emptyPreferencesMessage="You aren't following any artists yet. Update your profile!"
                        noArtworkMessage="No artwork found for your followed artists."
                        artwork={artistArtwork}
                        loading={artistLoading}
                        error={artistError}
                        onSelect={onArtworkSelect}
                        onArtistSelect={onArtistSelect}
                    />

                    <Box>
                        <ArtworkCarousel
                            title="Saved Artwork"
                            hasPreferences={true}
                            emptyPreferencesMessage=""
                            noArtworkMessage="You haven't saved any artwork yet."
                            artwork={savedArtwork}
                            loading={savedLoading}
                            error={savedError}
                            onSelect={onArtworkSelect}
                            onArtistSelect={onArtistSelect}
                        />
                    </Box>
                </Stack>
            )}
        </Stack>
    );
}
