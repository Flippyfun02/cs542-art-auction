import {Button, Group, MultiSelect, NumberInput, RangeSlider, TextInput} from "@mantine/core";
import {IconSearch} from "@tabler/icons-react";
import type {FilterBarProps, FilterOptions} from "../types.ts";
import {getFilterOptions} from "../services/api.ts";
import {useEffect, useState} from "react";

export default function FilterBar({filters, setFilters}: FilterBarProps) {
    const [options, setOptions] = useState<FilterOptions | null>(null);

    useEffect(() => {
        getFilterOptions()
            .then(setOptions)
            .catch((err) => console.error("Failed to load filter options", err));
    }, []);

    const yearMin = options?.yearMin ?? -3000;
    const yearMax = options?.yearMax ?? 2015;

    return (
        <Group grow>
            <TextInput
                placeholder="Search by title..."
                value={filters.name}
                onChange={(e) => setFilters({...filters, name: e.currentTarget.value})}
                leftSection={<IconSearch size={14}/>}
            />
            <MultiSelect
                placeholder="Artist"
                data={options?.artists ?? []}
                value={filters.artists}
                onChange={(v) => setFilters({...filters, artists: v})}
                searchable
                clearable
                nothingFoundMessage="Nothing found..."
            />
            <MultiSelect
                placeholder="Gallery"
                data={options?.galleries ?? []}
                value={filters.galleries}
                onChange={(v) => setFilters({...filters, galleries: v})}
                searchable
                clearable
                nothingFoundMessage="Nothing found..."
            />
            <MultiSelect
                placeholder="Medium"
                data={options?.mediums ?? []}
                value={filters.mediums}
                onChange={(v) => setFilters({...filters, mediums: v})}
                searchable
                clearable
                nothingFoundMessage="Nothing found..."
            />
            <MultiSelect
                placeholder="Place of Origin"
                data={options?.origins ?? []}
                value={filters.origins}
                onChange={(v) => setFilters({...filters, origins: v})}
                searchable
                clearable
                nothingFoundMessage="Nothing found..."
            />
            <Group grow>
                <NumberInput
                    placeholder="Min Year"
                    hideControls
                    allowDecimal={false}
                    min={yearMin}
                    max={yearMax}
                    onChange={(v) =>
                        setFilters({...filters, yearMin: typeof v === "number" ? v : yearMin})
                    }
                />
                <NumberInput
                    placeholder="Max Year"
                    hideControls
                    allowDecimal={false}
                    min={yearMin}
                    max={yearMax}
                    onChange={(v) =>
                        setFilters({...filters, yearMax: typeof v === "number" ? v : yearMax})
                    }
                />
            </Group>
        </Group>
    )
}