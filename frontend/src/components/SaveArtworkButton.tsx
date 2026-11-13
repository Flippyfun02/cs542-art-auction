import {useAuth} from "../services/AuthContext.tsx";
import {useState} from "react";
import {toggleArtworkSave} from "../services/api.ts";
import {ActionIcon} from "@mantine/core";
import {IconHeart, IconHeartFilled} from "@tabler/icons-react";

export function SaveButton({ artworkID, initialSaved }: { artworkID: string | number; initialSaved: boolean }) {
    const { user } = useAuth(); // however you get the user
    const [saved, setSaved] = useState(initialSaved);

    if (!user?.user_id || user.role !== "Buyer") return null;

    async function toggleSave(e: React.MouseEvent) {
        if (!user?.user_id) return null;
        e.preventDefault();
        e.stopPropagation(); // important if the card is wrapped in a Link
        const next = !saved;
        setSaved(next);
        try {
            await toggleArtworkSave(artworkID, user.user_id, next);
        } catch (err) {
            setSaved(!next);
            console.error(err);
        }
    }

    return (
        <ActionIcon
            size="lg"
            radius="lg"
            variant={saved ? "filled" : "outline"}
            onClick={(e) => {
                e.stopPropagation(); // don't trigger the card's onClick
                toggleSave(e);
            }}
            style={{ flexShrink: 0 }}
        >
            {saved ? <IconHeartFilled size={18} /> : <IconHeart size={18} />}
        </ActionIcon>
    );
}