import '@mantine/core/styles.css';
import "./App.css";
import {Container, MantineProvider, Text} from "@mantine/core";
import {useEffect, useState} from "react";
import type {Artwork} from "./types.ts";
import Homepage from "./components/Homepage.tsx";
import ArtworkDetailRoute from "./components/ArtworkDetailRoute.tsx";
import AppShellLayout from "./components/AppShellLayout.tsx";
import '@fontsource-variable/fraunces';
import '@fontsource-variable/inter';

const user = {firstName: "Jane", lastName: "Doe", role: "Buyer"}; // TODO: replace with real user state

export default function App() {
    const [pathname, setPathname] = useState(window.location.pathname);

    useEffect(() => {
        const handlePopState = () => setPathname(window.location.pathname);
        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    }, []);

    function navigate(path: string) {
        if (path === window.location.pathname) return;
        window.history.pushState({}, "", path);
        setPathname(path);
    }

    const goHome = () => navigate("/");
    const openArtwork = (item: Artwork) =>
        navigate(`/artwork/${encodeURIComponent(item.artwork_id)}`);

    function renderPage() {
        const artworkId = pathname.match(/^\/artwork\/([^/]+)\/?$/)?.[1];
        if (artworkId) {
            return <ArtworkDetailRoute artworkId={decodeURIComponent(artworkId)} onBack={goHome} />;
        }
        if (pathname === "/") return <Homepage onArtworkSelect={openArtwork} />;
        return <Text role="alert">Page not found.</Text>;
    }

    return (
        <MantineProvider>
            <AppShellLayout
                pathname={pathname}
                onNavigate={navigate}
                user={user}
                onLogout={() => console.log("logout")}
            >
                <Container size="xl" py="md">{renderPage()}</Container>
            </AppShellLayout>
        </MantineProvider>
    );
}