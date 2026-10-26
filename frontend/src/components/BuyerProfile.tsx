import {useEffect, useState} from 'react';
import {Alert, Avatar, Badge, Button, Divider, Grid, Group, MultiSelect, NumberInput, Paper, SimpleGrid, Stack, Text, TextInput, Title} from '@mantine/core';
import {IconArrowLeft, IconCheck, IconDeviceFloppy, IconHeart, IconPalette, IconUser, IconWallet} from '@tabler/icons-react';
import type {BuyerProfileData} from '../hooks/useBuyerProfile';
import type {AccountUser, FilterOptions} from '../types';
import {getFilterOptions} from '../services/api';
import './BuyerProfile.css';

type Props = {
    profile: BuyerProfileData;
    account: AccountUser | null;
    onSave: (profile: BuyerProfileData) => void;
    onBrowse: () => void;
};

export default function BuyerProfile({profile, account, onSave, onBrowse}: Props) {
    const [draft, setDraft] = useState({...profile});
    const [options, setOptions] = useState<FilterOptions | null>(null);
    const [optionsError, setOptionsError] = useState(false);
    const [loading, setLoading] = useState(true);
    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');
    const dirty = JSON.stringify(draft) !== JSON.stringify(profile);
    const followedArtistCount = account
        ? account.followed_artist_count ?? account.favorite_artists?.length ?? 0
        : profile.artists.length;
    const favoriteGalleryCount = account
        ? account.favorite_gallery_count ?? account.favorite_galleries?.length ?? 0
        : profile.galleries.length;

    useEffect(() => {
        let active = true;
        getFilterOptions().then(data => {if (active) setOptions(data);})
            .catch(() => {if (active) setOptionsError(true);})
            .finally(() => {if (active) setLoading(false);});
        return () => {active = false;};
    }, []);

    function update<K extends keyof BuyerProfileData>(key: K, value: BuyerProfileData[K]) {
        setDraft(current => ({...current, [key]: value}));
        setNotice('');
        setError('');
    }

    function save(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!draft.firstName.trim() || !draft.lastName.trim()) {
            setError('Please enter your first and last name.');
            return;
        }
        const next = {...draft, firstName: draft.firstName.trim(), lastName: draft.lastName.trim(), email: profile.email};
        try {
            onSave(next);
            setDraft(next);
            setNotice('Your profile has been saved in this browser.');
            setError('');
        } catch {
            setError('Your browser could not save these changes. Please allow local storage and try again.');
        }
    }

    return (
        <Stack gap="xl" className="buyer-profile">
            <div>
                <Button variant="subtle" leftSection={<IconArrowLeft size={16}/>} onClick={onBrowse} px={0}>Back to gallery</Button>
                <Text className="profile-eyebrow" mt="lg">YOUR COLLECTOR SPACE</Text>
                <Title order={1} className="profile-title" mt="xs">Buyer profile</Title>
                <Text c="dimmed" mt="sm">A place for your details, your budget, and the art you love.</Text>
            </div>
            <Grid gap="xl" align="flex-start">
                <Grid.Col span={{base: 12, md: 4}}>
                    <Paper withBorder radius="lg" p="xl" className="profile-summary">
                        <Stack align="center" gap="md">
                            <Avatar size={88} color="plum" radius="xl">{profile.firstName.charAt(0)}{profile.lastName.charAt(0)}</Avatar>
                            <div className="profile-name">
                                <Title order={2}>{profile.firstName} {profile.lastName}</Title>
                                <Badge variant="light" mt="sm">Buyer</Badge>
                            </div>
                            <Text c="dimmed" size="sm" ta="center">Build a collection that feels like you.</Text>
                        </Stack>
                        <Divider my="xl"/>
                        <Stack gap="lg">
                            <Group gap="sm"><IconWallet size={20}/><div><Text size="xs" c="dimmed">Collection budget (USD)</Text><Text fw={600}>{profile.budget > 0 ? new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(profile.budget) : 'Not set'}</Text></div></Group>
                            <Group gap="sm" align="flex-start"><IconPalette size={20}/><div style={{flex: 1, minWidth: 0}}><Text size="sm">{followedArtistCount} followed artists</Text>{!!account?.favorite_artists?.length && <Text size="xs" c="dimmed" mt={4} style={{overflowWrap: 'anywhere'}}>{account.favorite_artists.join(', ')}</Text>}</div></Group>
                            <Group gap="sm" align="flex-start"><IconHeart size={20}/><div style={{flex: 1, minWidth: 0}}><Text size="sm">{favoriteGalleryCount} favorite galleries</Text>{!!account?.favorite_galleries?.length && <Text size="xs" c="dimmed" mt={4} style={{overflowWrap: 'anywhere'}}>{account.favorite_galleries.join(', ')}</Text>}</div></Group>
                        </Stack>
                        <Button fullWidth mt="xl" variant="light" onClick={onBrowse}>Explore the collection</Button>
                    </Paper>
                </Grid.Col>
                <Grid.Col span={{base: 12, md: 8}}>
                    <form onSubmit={save}>
                        <Stack gap="lg">
                            <Paper withBorder radius="lg" p="xl">
                                <Group gap="sm" mb="xs"><IconUser size={22}/><Title order={2} size="h3">Personal details</Title></Group>
                                <Text size="sm" c="dimmed" mb="lg">Choose how your name appears in your collector profile.</Text>
                                <SimpleGrid cols={{base: 1, sm: 2}} spacing="md">
                                    <TextInput label="First name" autoComplete="given-name" required maxLength={50} value={draft.firstName} onChange={e => update('firstName', e.currentTarget.value)}/>
                                    <TextInput label="Last name" autoComplete="family-name" required maxLength={50} value={draft.lastName} onChange={e => update('lastName', e.currentTarget.value)}/>
                                </SimpleGrid>
                                <TextInput label="Email address" description="Your account email cannot be changed here." type="email" autoComplete="email" mt="md" placeholder="Sign in to view your email" value={profile.email} readOnly/>
                            </Paper>
                            <Paper withBorder radius="lg" p="xl">
                                <Group gap="sm" mb="xs"><IconWallet size={22}/><Title order={2} size="h3">Collection budget</Title></Group>
                                <Text size="sm" c="dimmed" mb="lg">Set a personal collecting goal. This is not an account balance or spending limit.</Text>
                                <NumberInput label="Budget (USD)" prefix="$ " placeholder="Set your budget" min={0} max={9999999999.99} decimalScale={2} fixedDecimalScale thousandSeparator="," hideControls value={draft.budget || ''} onChange={value => update('budget', typeof value === 'number' ? value : 0)}/>
                            </Paper>
                            <Paper withBorder radius="lg" p="xl">
                                <Group gap="sm" mb="xs"><IconHeart size={22}/><Title order={2} size="h3">Art preferences</Title></Group>
                                <Text size="sm" c="dimmed" mb="lg">Keep track of the artists and galleries that inspire you.</Text>
                                {optionsError && <Alert color="yellow" mb="md">Art preferences could not be loaded. Your existing selections are preserved. Reopen this page to try again.</Alert>}
                                <Stack gap="md">
                                    <MultiSelect label="Followed artists" placeholder={loading ? 'Loading artists...' : 'Search artists'} searchable clearable disabled={loading || optionsError} data={Array.from(new Set([...(options?.artists ?? []), ...draft.artists]))} value={draft.artists} onChange={value => update('artists', value)} nothingFoundMessage="No artists found"/>
                                    <MultiSelect label="Favorite galleries" placeholder={loading ? 'Loading galleries...' : 'Search galleries'} searchable clearable disabled={loading || optionsError} data={Array.from(new Set([...(options?.galleries ?? []), ...draft.galleries]))} value={draft.galleries} onChange={value => update('galleries', value)} nothingFoundMessage="No galleries found"/>
                                </Stack>
                            </Paper>
                            <Paper withBorder radius="lg" p="xl">
                                <Group gap="sm" mb="xs"><IconHeart size={22}/><Title order={2} size="h3">Personal preferences</Title></Group>
                                <Text size="sm" c="dimmed" mb="lg">The artist and gallery preferences recorded for your account.</Text>
                                <Stack gap="md">
                                    <div>
                                        <Text size="sm" fw={600} mb="xs">Favorite artists</Text>
                                        {account?.favorite_artists?.length ? <Group gap="xs">{account.favorite_artists.map(name => <Badge key={name} variant="light" style={{height: 'auto', whiteSpace: 'normal', padding: '6px 10px'}}>{name}</Badge>)}</Group> : <Text size="sm" c="dimmed">{account ? 'No favorite artist selected.' : 'Sign in to view your favorite artists.'}</Text>}
                                    </div>
                                    <div>
                                        <Text size="sm" fw={600} mb="xs">Favorite galleries</Text>
                                        {account?.favorite_galleries?.length ? <Group gap="xs">{account.favorite_galleries.map(name => <Badge key={name} variant="light" style={{height: 'auto', whiteSpace: 'normal', padding: '6px 10px'}}>{name}</Badge>)}</Group> : <Text size="sm" c="dimmed">{account ? 'No favorite gallery selected.' : 'Sign in to view your favorite galleries.'}</Text>}
                                    </div>
                                </Stack>
                            </Paper>
                            {error && <Alert color="red" role="alert">{error}</Alert>}
                            {notice && <Alert color="green" icon={<IconCheck size={18}/>} role="status">{notice}</Alert>}
                            <Group justify="space-between" className="profile-actions">
                                <Text size="sm" c="dimmed" aria-live="polite">{dirty ? 'You have unsaved changes.' : 'Your profile is up to date.'}</Text>
                                <Group>
                                    <Button variant="default" disabled={!dirty} onClick={() => {setDraft({...profile}); setNotice(''); setError('');}}>Cancel changes</Button>
                                    <Button type="submit" disabled={!dirty} leftSection={<IconDeviceFloppy size={16}/>}>Save changes</Button>
                                </Group>
                            </Group>
                        </Stack>
                    </form>
                </Grid.Col>
            </Grid>
        </Stack>
    );
}
