import '@mantine/core/styles.css';
import "./App.css";
import {Container, MantineProvider, Text} from "@mantine/core";
import {useEffect, useState} from "react";
import type {Artwork} from "./types.ts";
import Homepage from "./components/Homepage.tsx";
import ArtworkDetailRoute from "./components/ArtworkDetail.tsx";
import AppShellLayout from "./components/AppShellLayout.tsx";
import Login from "./components/Login.tsx";

export default function App() {
    // user is null when browsing as a guest
    const [user, setUser] = useState<any>(null);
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
        if (pathname === "/buyer/profile") {
            return <BuyerProfile profile={profile} onSave={saveProfile} onBrowse={goHome} />;
        }
        const artworkId = pathname.match(/^\/artwork\/([^/]+)\/?$/)?.[1];
        if (artworkId) {
            return (
                <ArtworkDetailRoute 
                    artworkId={decodeURIComponent(artworkId)} 
                    onBack={goHome} 
                    user={user}
                    onRequireLogin={() => navigate("/login")}
                />
            );
        }
        if (pathname === "/") return <Homepage onArtworkSelect={openArtwork} />;
        if (pathname === "/login") {
            return (
                <Login 
                    onLoginSuccess={(userData) => {
                        setUser(userData);
                        goHome();
                    }} 
                />
            );
        }
        return <Text role="alert">Page not found.</Text>;
    }

    return (
        <MantineProvider>
            <AppShellLayout
                pathname={pathname}
                onNavigate={navigate}
                user={user}
                onLoginClick={() => navigate("/login")}
                onLogout={() => setUser(null)}
            >
                <Container size="xl" py="md">{renderPage()}</Container>
            </AppShellLayout>
        </MantineProvider>
    );
}
