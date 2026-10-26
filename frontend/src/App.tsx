import '@mantine/core/styles.css';
import "./App.css";
import {Container, MantineProvider, Text} from "@mantine/core";
import {useEffect, useState} from "react";
import type {AccountUser, Artwork} from "./types.ts";
import Homepage from "./components/Homepage.tsx";
import ArtworkDetailRoute from "./components/ArtworkDetailRoute.tsx";
import AppShellLayout from "./components/AppShellLayout.tsx";
import Login from "./components/Login.tsx";
import '@fontsource-variable/fraunces';
import '@fontsource-variable/inter';
import {cssVariablesResolver, theme} from "./theme.ts";
import BuyerProfile from "./components/BuyerProfile.tsx";
import SellerProfile from "./components/SellerProfile.tsx";
import {useBuyerProfile} from "./hooks/useBuyerProfile.ts";

export default function App() {
    // user is null when browsing as a guest
    const [user, setUser] = useState<AccountUser | null>(null);
    const [pathname, setPathname] = useState(window.location.pathname);
    const {profile, saveProfile} = useBuyerProfile(user);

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
        if (pathname === "/seller/profile" || (pathname === "/buyer/profile" && user?.role === "Seller")) {
            if (user?.role === "Seller") return <SellerProfile key={user.user_id} account={user} onBrowse={goHome} />;
            return <Text role="alert">Please sign in with a seller account to view your seller profile.</Text>;
        }
        if (pathname === "/buyer/profile") {
            return <BuyerProfile key={user?.user_id ?? 'guest'} profile={profile} account={user} onSave={saveProfile} onBrowse={goHome} />;
        }
        const artworkId = pathname.match(/^\/artwork\/([^/]+)\/?$/)?.[1];
        if (artworkId) {
            return (
                <ArtworkDetailRoute
                    artworkId={decodeURIComponent(artworkId)}
                    onBack={goHome}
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
        <MantineProvider theme={theme} cssVariablesResolver={cssVariablesResolver} defaultColorScheme="light">
            <AppShellLayout
                pathname={pathname}
                onNavigate={navigate}
                user={user}
                onLoginClick={() => navigate("/login")}
                onLogout={() => {setUser(null); goHome();}}
            >
                <Container size="xl" py="md">{renderPage()}</Container>
            </AppShellLayout>
        </MantineProvider>
    );
}
