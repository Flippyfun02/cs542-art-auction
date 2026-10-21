import '@mantine/core/styles.css';
import "./App.css";
import {Button, Center, Container, Loader, MantineProvider, Text} from "@mantine/core"
import {useEffect, useState} from "react";
import {getArtwork} from "./services/api.ts";
import type {Artwork} from "./types.ts";
import Homepage from "./components/Homepage.tsx";
import ArtworkDetail from "./components/ArtworkDetail.tsx";

export default function App() {
    const [artwork, setArtwork] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [pathname, setPathname] = useState(window.location.pathname);

    useEffect(() => {
        const handlePopState = () => setPathname(window.location.pathname);
        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    }, []);

    useEffect(() => {
        async function fetchArtwork() {
            try {
                setArtwork(await getArtwork());
            } catch (fetchError) {
                console.error("Failed to load artwork:", fetchError);
                setError("Could not load artwork. Check that the backend is running and try again.");
            } finally {
                setLoading(false);
            }
        }

        void fetchArtwork();
    }, []);

    function openArtwork(item: Artwork) {
        const nextPath = `/artwork/${encodeURIComponent(item.artwork_id)}`;
        window.history.pushState({}, "", nextPath);
        setPathname(nextPath);
    }

    function goHome() {
        window.history.pushState({}, "", "/");
        setPathname("/");
    }

    const artworkId = pathname.match(/^\/artwork\/([^/]+)\/?$/)?.[1];
    const selectedArtwork = artworkId
        ? artwork.find(item => item.artwork_id === decodeURIComponent(artworkId))
        : undefined;

    return (
        <MantineProvider>
            <Container size="xl" py="xl">
                {loading ? (
                    <Center py="xl"><Loader aria-label="Loading artwork" /></Center>
                ) : error ? (
                    <Text role="alert" c="red">{error}</Text>
                ) : artworkId ? (
                    selectedArtwork ? (
                        <ArtworkDetail artwork={selectedArtwork} onBack={goHome} />
                    ) : (
                        <Center>
                            <Text role="alert">
                                Artwork not found.{" "}
                                <Button variant="subtle" onClick={goHome}>Return to gallery</Button>
                            </Text>
                        </Center>
                    )
                ) : (
                    <Homepage artwork={artwork} onArtworkSelect={openArtwork} />
                )}
            </Container>
        </MantineProvider>
    );
}