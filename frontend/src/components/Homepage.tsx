import {Table, TextInput} from '@mantine/core';
import {getArtwork} from "../services/api.ts";
import {useEffect, useState} from "react";
import type {Artwork, Filters} from "../types.ts";
import FilterBar from "./FilterBar.tsx";

export default function Homepage() {
    const [filters, setFilters] = useState<Filters>({
        name: "",
        artists: [],
        galleries: [],
        mediums: [],
        origins: [],
        yearMin: 0,
        yearMax: 3000,
        sort: "title",
    });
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
            <FilterBar filters={filters} setFilters={setFilters}/>
            <Table>
                <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Title</Table.Th>
                      <Table.Th>Artist</Table.Th>
                      <Table.Th>Gallery</Table.Th>
                      <Table.Th>Medium</Table.Th>
                    </Table.Tr>
              </Table.Thead>
                <Table.Tbody>
                    {artwork.map(art => (
                        <Table.Tr key={art.artwork_id}>
                            <Table.Td>{art.title}</Table.Td>
                            <Table.Td>{art.artist_id}</Table.Td>
                            <Table.Td>{art.gallery_id}</Table.Td>
                            <Table.Td>{art.medium}</Table.Td>
                        </Table.Tr>
                    ))}
                </Table.Tbody>
            </Table>
        </>
    )
}