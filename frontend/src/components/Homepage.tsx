import {Table, TextInput} from '@mantine/core';
import {getArtwork} from "../services/api.ts";
import {useEffect, useState} from "react";
import type {Artwork} from "../types.ts";
import {IconSearch} from "@tabler/icons-react";

export default function Homepage() {
    const [artwork, setArtwork] = useState<Artwork[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchMyArtwork() {
            try {
                setLoading(true);
                const data = await getArtwork();
                setArtwork(data);
            } catch (error) {
                console.error("Failed to load artwork:", error);
            } finally {
                setLoading(false);
            }
        }

        void fetchMyArtwork();
    }, []);

    console.log("artwork")
    console.log(artwork ?? artwork[5])

    return (
        <>
            <TextInput
                placeholder="Search by name..."
                // value={nameFilter}
                // onChange={(e) => setNameFilter(e.currentTarget.value)}
                leftSection={<IconSearch size={14} />}
                size="sm"
            />
            <Table>
                <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Title</Table.Th>
                      <Table.Th>Artist</Table.Th>
                      <Table.Th>Gallery</Table.Th>
                      <Table.Th>Description</Table.Th>
                    </Table.Tr>
              </Table.Thead>
                <Table.Tbody>
                    {artwork.map(art => (
                        <Table.Tr key={art.artwork_id}>
                            <Table.Td>{art.title}</Table.Td>
                            <Table.Td>{art.artist_id}</Table.Td>
                            <Table.Td>{art.gallery_id}</Table.Td>
                            <Table.Td>{art.description}</Table.Td>
                        </Table.Tr>
                    ))}
                </Table.Tbody>
            </Table>
        </>
    )
}