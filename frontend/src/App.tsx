import '@mantine/core/styles.css';
import '@mantine/carousel/styles.css';
import "./styles/App.css";
import {Container, MantineProvider, Text} from "@mantine/core";
import {useEffect, useState} from "react";
import type {Artwork} from "./types.ts";
import Homepage from "./components/Homepage.tsx";
import ArtworkDetailRoute from "./components/ArtworkDetailRoute.tsx";
import AppShellLayout from "./components/AppShellLayout.tsx";
import Login from "./components/Login.tsx";
import '@fontsource-variable/fraunces';
import '@fontsource-variable/inter';
import {cssVariablesResolver, theme} from "./styles/theme.ts";
import BuyerProfile from "./components/BuyerProfile.tsx";
// import {useBuyerProfile} from "./hooks/useBuyerProfile.ts";
import SellerProfile from "./components/SellerProfile.tsx";
import Listings from "./components/Listings.tsx";
import PurchaseListings from "./components/PurchaseListings.tsx";
import ForYou from "./components/ForYou.tsx"
import ArtistPage from "./components/ArtistPage.tsx";
import {useAuth} from "./services/AuthContext.tsx";

export default function App() {
    // user is null when browsing as a guest
    // const [user, setUser] = useState<any>(() => {
    //     const savedUser = sessionStorage.getItem("user");
    //     return savedUser ? JSON.parse(savedUser) : null;
    // });
    const {user, login, logout, updateUser} = useAuth();
    const [pathname, setPathname] = useState(window.location.pathname);
    //const {profile, saveProfile} = useBuyerProfile();

    useEffect(() => {
        const handlePopState = () => setPathname(window.location.pathname);
        window.addEventListener("popstate", handlePopState);
        return () => window.removeEventListener("popstate", handlePopState);
    }, []);

    function navigate(path: string) {
        if (path === window.location.pathname) return;
        window.history.pushState({ from: window.location.pathname }, "", path);
        setPathname(path);
    }

    const goHome = () => navigate("/");
    const goBack = () => {
        if (window.history.state?.from) {
            window.history.back();
        }else {
            goHome();
        }
    };

    const backLabels: Record<string, string> = {
    "/for-you": "Back to For You",
    "/listings": "Back to Listings",
    };
    const backLabel = backLabels[window.history.state?.from] ?? "Back to Collection";

    const openArtwork = (item: Artwork) =>
        navigate(`/artwork/${encodeURIComponent(item.artwork_id)}`);
    const openListing = (artworkId: string) =>
        navigate(`/listings/artwork/${encodeURIComponent(artworkId)}`);
    const openArtist = (artwork: Artwork) =>
        artwork.artist_id && navigate(`/artist/${encodeURIComponent(artwork.artist_id)}`);

    function renderPage() {
        if (pathname === "/buyer/purchases") {
            if (user?.role !== "Buyer") return <Text role="alert">Please sign in with a buyer account to view your purchases.</Text>;
            return <PurchaseListings key={user.user_id} buyerId={String(user.user_id)}
                onBack={() => navigate("/buyer/profile")} onArtworkSelect={openArtwork} onArtistSelect={openArtist} />;
        }
        if (pathname === "/seller/profile" || (pathname === "/buyer/profile" && user?.role === "Seller")) {
            if (user?.role === "Seller") return <SellerProfile key={user.user_id} account={user} onBrowse={goHome} onListingSelect={openListing} onArtistSelect={openArtist} />;
            return <Text role="alert">Please sign in with a seller account to view your seller profile.</Text>;
        }
        if (pathname === "/buyer/profile") {
            if (!user) {
                return <Text role="alert">
                    Please log in to view your profile.
                </Text>;
            }

            if (user.role !== "Buyer") {
                return <Text role="alert">
                    Only buyers can view this profile.
                </Text>;
            }

            return (
                <BuyerProfile
                    userId={String(user.user_id)}
                    onBrowse={goHome}
                    onPurchases={() => navigate("/buyer/purchases")}
                    onProfileUpdated={(firstName, lastName) => updateUser({firstName, lastName})}
                    onArtworkSelect={openArtwork}
                    onArtistSelect={openArtist}
                />
            );
        }
        const listingArtworkId = pathname.match(/^\/listings\/artwork\/([^/]+)\/?$/)?.[1];
        if (listingArtworkId) {
            return (
                <ArtworkDetailRoute
                    artworkId={decodeURIComponent(listingArtworkId)}
                    onBack={goBack}
                    backLabel={backLabel}
                    onArtistSelect={openArtist}
                />
                // <ListingDetailRoute
                //     onViewPurchases={() => navigate("/buyer/purchases")}
                //     onSignIn={() => navigate("/login")}
                //     key={listingArtworkId}
                //     artworkId={decodeURIComponent(listingArtworkId)}
                //     onBack={() => navigate("/listings")}
                // />
            );
        }
        const artworkId = pathname.match(/^\/artwork\/([^/]+)\/?$/)?.[1];
        if (artworkId) {
            return (
                <ArtworkDetailRoute
                    artworkId={decodeURIComponent(artworkId)}
                    onBack={goBack}
                    backLabel={backLabel}
                    onArtistSelect={openArtist}
                />
            );
        }
        const artistId = pathname.match(/^\/artist\/([^/]+)\/?$/)?.[1];
        if (artistId) {
            return (
                <ArtistPage
                    artistId={decodeURIComponent(artistId)}
                    onBack={goBack}
                    onArtworkSelect={openArtwork}
                />
            );
        }
        if (pathname === "/") return <Homepage onArtworkSelect={openArtwork} onArtistSelect={openArtist} />;
        if (pathname === "/listings") return <Listings onListingSelect={openListing} onArtistSelect={openArtist} />;
        if (pathname === "/for-you") return <ForYou user={user} onArtworkSelect={openArtwork} onArtistSelect={openArtist} onLoginClick={() => navigate("/login")} />;
        if (pathname === "/login") {
            return (
                <Login
                    onLoginSuccess={(userData) => {
                        sessionStorage.setItem("user", JSON.stringify(userData));
                        login(userData);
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
                onLogout={() => {logout(); goHome();}}
            >
                <Container size="xl" py="md">{renderPage()}</Container>
            </AppShellLayout>
        </MantineProvider>
    );
}
