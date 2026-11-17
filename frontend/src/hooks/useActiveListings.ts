import {useEffect, useState} from "react";
import {getActiveListings} from "../services/api.ts";
import type {Artwork} from "../types.ts";
import {useAuth} from "../services/AuthContext.tsx";

export function useActiveListings() {
    const [listings, setListings] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const {user} = useAuth()

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);
        setListings([]);
        setError(null);

        getActiveListings(user?.user_id, controller.signal)
            .then(data => {
                if (controller.signal.aborted) return;
                setListings(data);
                setError(null);
            })
            .catch(err => {
                if (controller.signal.aborted) return;
                console.error("Failed to load active listings:", err);
                setError("Could not load listings. Try again.");
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [user?.user_id]);

    return {listings, loading, error};
}
