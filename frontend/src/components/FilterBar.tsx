import {Badge, Button, Collapse, Group, MultiSelect, NumberInput, Paper, Stack, TextInput} from "@mantine/core";
import {useDisclosure} from "@mantine/hooks";
import {IconChevronDown, IconChevronUp, IconSearch} from "@tabler/icons-react";
import type {FilterBarProps, FilterOptions} from "../types.ts";
import {DEFAULT_FILTERS} from "../types.ts";
import {getFilterOptions} from "../services/api.ts";
import {useEffect, useState} from "react";

const DEFAULT_YEAR_MIN = DEFAULT_FILTERS.yearMin;
const DEFAULT_YEAR_MAX = DEFAULT_FILTERS.yearMax;

export default function FilterBar({filters, setFilters}: FilterBarProps) {
    const [options, setOptions] = useState<FilterOptions | null>(null);
    const [moreOpen, {toggle: toggleMore}] = useDisclosure(false);

    useEffect(() => {
        getFilterOptions()
            .then(setOptions)
            .catch((err) => console.error("Failed to load filter options", err));
    }, []);

    const yearMin = options?.year_min ?? DEFAULT_YEAR_MIN;
    const yearMax = options?.year_max ?? DEFAULT_YEAR_MAX;

    // Counts active second-tier filters so they stay visible when the section is collapsed
    const hiddenActiveCount =
        (filters.mediums.length > 0 ? 1 : 0) +
        (filters.origins.length > 0 ? 1 : 0) +
        (filters.yearMin !== DEFAULT_YEAR_MIN || filters.yearMax !== DEFAULT_YEAR_MAX ? 1 : 0);

    return (
        <Paper
            // bg="oxblood.0"
            p="md"
            radius="md"
            withBorder
            // style={{borderColor: "var(--mantine-color-oxblood-2)"}}
        >
            <Stack gap="sm">
                {/* Tier 1 */}
                <Group wrap="nowrap" align="flex-start" gap="sm">
                    <Group grow align="flex-start" style={{flex: 1}}>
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
                    </Group>
                    <Button
                        variant="subtle"
                        onClick={toggleMore}
                        aria-expanded={moreOpen}
                        aria-controls="more-filters"
                        w={150}
                        style={{flexShrink: 0}}
                        rightSection={moreOpen ? <IconChevronUp size={14}/> : <IconChevronDown size={14}/>}
                    >
                        {moreOpen ? "Fewer filters" : "More filters"}
                        {!moreOpen && hiddenActiveCount > 0 && (
                            <Badge size="xs" circle ml={6}>{hiddenActiveCount}</Badge>
                        )}
                    </Button>
                </Group>

                {/* Tier 2 */}
                <Collapse expanded={moreOpen} id="more-filters">
                    <Group grow align="flex-start">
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
                        <NumberInput
                            placeholder="Min Year"
                            hideControls
                            allowDecimal={false}
                            min={yearMin}
                            max={yearMax}
                            value={filters.yearMin === DEFAULT_YEAR_MIN ? "" : filters.yearMin}
                            onChange={(v) =>
                                setFilters({...filters, yearMin: typeof v === "number" ? v : DEFAULT_YEAR_MIN})
                            }
                        />
                        <NumberInput
                            placeholder="Max Year"
                            hideControls
                            allowDecimal={false}
                            min={yearMin}
                            max={yearMax}
                            value={filters.yearMax === DEFAULT_YEAR_MAX ? "" : filters.yearMax}
                            onChange={(v) =>
                                setFilters({...filters, yearMax: typeof v === "number" ? v : DEFAULT_YEAR_MAX})
                            }
                        />
                    </Group>
                </Collapse>
            </Stack>
        </Paper>
    );
}
