import {useEffect, useState} from "react";
import {getArtwork} from "../services/api.ts";
import type {Artwork, Filters} from "../types.ts";
import {useAuth} from "../services/AuthContext.tsx";

export function useArtwork(filters: Filters, enabled = true) {
    const [artwork, setArtwork] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState(enabled);
    const [error, setError] = useState<string | null>(null);
    const {user} = useAuth()

    useEffect(() => {
        if (!enabled) {
            setArtwork([]);
            setLoading(false);
            setError(null);
            return;
        }

        const controller = new AbortController();
        setLoading(true);

        getArtwork(filters, user?.user_id, controller.signal)
            .then(data => {
                if (controller.signal.aborted) return;
                setArtwork(data);
                setError(null);
            })
            .catch(err => {
                if (controller.signal.aborted) return;
                console.error("Failed to load artwork:", err);
                setError("Could not load artwork. Try again.");
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort();
    }, [filters, enabled]);

    return {artwork, loading, error};
}