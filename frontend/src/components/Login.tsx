import {useState, useEffect} from "react";
import {Button, Container, Paper, TextInput, NumberInput, Select, Title, Text, Stack, Group} from "@mantine/core";

type User = {
    user_id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: "Buyer";
    budget?: number;
};

type AuthProps = {
    onLoginSuccess: (user: User) => void;
};

type Artist = {
    artist_id: string;
    artistName: string;
    artist_name: string;
    category?: string;
};

type Gallery = {
    gallery_id: string;
    galleryTitle?: string;
    gallery_title?: string;
};

export default function Login({onLoginSuccess}: AuthProps) {
    const [isSignUp, setIsSignUp] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [budget, setBudget] = useState<number | ''>(5000);
    const [favoriteArtistId, setFavoriteArtistId] = useState<string | null>(null);
    const [favoriteGalleryId, setFavoriteGalleryId] = useState<string | null>(null);
    
    const [artists, setArtists] = useState<Artist[]>([]);
    const [galleries, setGalleries] = useState<Gallery[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Fetch artists and galleries when signing up
    useEffect(() => {
        if (isSignUp) {
            fetch("http://localhost:8000/artists")
                .then(res => res.json())
                .then(data => setArtists(data))
                .catch(err => console.error("Failed to load artists", err));

            fetch("http://localhost:8000/galleries")
                .then(res => res.json())
                .then(data => setGalleries(data))
                .catch(err => console.error("Failed to load galleries", err));
        }
    }, [isSignUp]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const endpoint = isSignUp ? "http://localhost:8000/auth/signup" : "http://localhost:8000/auth/login";
        const body = isSignUp 
            ? { 
                firstName, 
                lastName, 
                email, 
                budget: Number(budget) || 5000, 
                password,
                favorite_artist_id: favoriteArtistId,
                favorite_gallery_id: favoriteGalleryId
              }
            : { email };

        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(errData.detail || "Account under that email was not found. Please check your email or sign up for a new account.");
            }

            const userData: User = await response.json();
            onLoginSuccess(userData);
        } catch (err: any) {
            setError(err.message || "Could not connect to server");
        } finally {
            setLoading(false);
        }
    };

    const artistOptions = artists.map(a => {
        const name = a.artist_name || a.artistName || "Unknown Artist";
        return {
            value: a.artist_id,
            label: `${name}${a.category ? ` (${a.category})` : ""}`
        };
    });

    const galleryOptions = galleries.map(g => ({
        value: g.gallery_id,
        label: g.galleryTitle || g.gallery_title || "Gallery"
    }));

    return (
        <Container size={420} my={-15}>
            <Title ta="center" mb="md" fw={900} fz="h2">
                {isSignUp ? "Create an Account" : "Welcome to the Art Institute of Chicago's Digital Archive"}
            </Title>
            <Text c="dimmed" size="sm" ta="center" mt={5}>
                {isSignUp ? "Sign up to start browsing and buying" : "Enter your account email and password to sign in."}
            </Text>

            <Paper withBorder shadow="md" p={30} mt={30} radius="md">
                <form onSubmit={handleSubmit}>
                    <Stack>
                        {isSignUp && (
                            <>
                                <TextInput
                                    label="First Name"
                                    placeholder="Jane"
                                    required
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.currentTarget.value)}
                                />
                                <TextInput
                                    label="Last Name"
                                    placeholder="Doe"
                                    required
                                    value={lastName}
                                    onChange={(e) => setLastName(e.currentTarget.value)}
                                />
                                <NumberInput
                                    label="Initial Budget ($)"
                                    placeholder="5000"
                                    value={budget}
                                    onChange={(val) => setBudget(val)}
                                />
                                <Select
                                    label="Favorite Artist"
                                    placeholder="Search artists..."
                                    searchable
                                    clearable
                                    data={artistOptions}
                                    value={favoriteArtistId}
                                    onChange={setFavoriteArtistId}
                                />
                                <Select
                                    label="Favorite Gallery"
                                    placeholder="Search galleries..."
                                    searchable
                                    clearable
                                    data={galleryOptions}
                                    value={favoriteGalleryId}
                                    onChange={setFavoriteGalleryId}
                                />
                            </>
                        )}
                        <TextInput
                            label="Email"
                            placeholder="your.email@example.com"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.currentTarget.value)}
                        />
                        <TextInput
                            label="Password"
                            placeholder="••••••••"
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.currentTarget.value)}
                        />
                        {error && <Text c="red" size="sm">{error}</Text>}
                        <Button type="submit" fullWidth mt="xl" loading={loading}>
                            {isSignUp ? "Sign Up" : "Sign In"}
                        </Button>
                    </Stack>
                </form>

                <Group justify="center" mt="lg">
                    <Button 
                        variant="subtle" 
                        size="sm" 
                        onClick={() => { setIsSignUp(!isSignUp); setError(null); }}
                    >
                        {isSignUp ? "Already have an account? Sign in" : "Need an account? Sign up"}
                    </Button>
                </Group>
            </Paper>
        </Container>
    );
}