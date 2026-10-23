import {useEffect, useState} from "react";
import {getArtwork} from "../services/api.ts";
import type {Artwork, Filters} from "../types.ts";

export function useArtwork(filters: Filters) {
    const [artwork, setArtwork] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const controller = new AbortController();
        setLoading(true);

        getArtwork(filters, controller.signal)
            .then(data => {
                if (controller.signal.aborted) return;
                setArtwork(data);
                setError(null);
            })
            .catch(err => {
                if (controller.signal.aborted) return; // superseded by a newer request, ignore
                console.error("Failed to load artwork:", err);
                setError("Could not load artwork. Try again.");
            })
            .finally(() => {
                if (!controller.signal.aborted) setLoading(false);
            });

        return () => controller.abort(); // cancels the in-flight request when filters change
    }, [filters]);

    return {artwork, loading, error};
}
