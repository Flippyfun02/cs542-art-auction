import {useEffect, useState} from 'react';
import {Alert, Avatar, Badge, Button, Divider, Grid, Group, Loader, Paper, SimpleGrid, Stack, Text, TextInput, Title} from '@mantine/core';
import {IconArrowLeft, IconChartBar, IconPercentage, IconUser, IconCashBanknote} from '@tabler/icons-react';
import type {AccountUser} from '../types';
import {getSellerSalesSummary} from '../services/api';
import type {SellerSalesSummary} from '../services/api';
import '../styles/BuyerProfile.css';

type Props = {account: AccountUser; onBrowse: () => void};

export default function SellerProfile({account, onBrowse}: Props) {
    const [summary, setSummary] = useState<SellerSalesSummary | null>(null);
    const [error, setError] = useState('');
    const [retry, setRetry] = useState(0);
    const commission = account.commission_rate == null ? null : Number(account.commission_rate);
    const commissionLabel = commission !== null && Number.isFinite(commission)
        ? `${new Intl.NumberFormat('en-US', {maximumFractionDigits: 2}).format(commission)}%` : 'Not set';
    const firstName = account.firstName || '';
    const lastName = account.lastName || '';

    useEffect(() => {
        const controller = new AbortController();
        getSellerSalesSummary(account.user_id, controller.signal)
            .then(data => {if (!controller.signal.aborted) setSummary(data);})
            .catch(err => {
                if (!controller.signal.aborted) setError(err instanceof Error ? err.message : 'Could not load your sales summary.');
            });
        return () => controller.abort();
    }, [account.user_id, retry]);

    return (
        <Stack gap="xl" className="buyer-profile">
            <div>
                <Button variant="subtle" leftSection={<IconArrowLeft size={16}/>} onClick={onBrowse} px={0}>Back to gallery</Button>
                <Text className="profile-eyebrow" mt="lg">YOUR SELLER SPACE</Text>
                <Title order={1} className="profile-title" mt="xs">Seller profile</Title>
                <Text c="dimmed" mt="sm">Your account details, commission rate, and sales at a glance.</Text>
            </div>
            <Grid gap="xl" align="flex-start">
                <Grid.Col span={{base: 12, md: 4}}>
                    <Paper withBorder radius="lg" p="xl" className="profile-summary">
                        <Stack align="center" gap="md">
                            <Avatar size={88} color="plum" radius="xl">{firstName.charAt(0)}{lastName.charAt(0)}</Avatar>
                            <div className="profile-name">
                                <Title order={2}>{`${firstName} ${lastName}`.trim() || 'Seller'}</Title>
                                <Badge variant="light" mt="sm">Seller</Badge>
                            </div>
                            <Text c="dimmed" size="sm" ta="center">Connect remarkable art with its next collector.</Text>
                        </Stack>
                        <Divider my="xl"/>
                        <Stack gap="lg">
                            <Group gap="sm" align="flex-start"><IconCashBanknote size={20}/><div style={{minWidth: 0, flex: 1}}><Text size="xs" c="dimmed">Revenue (USD)</Text><Text size="xl" fw={600}>{new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(summary?.total_revenue ?? 0)}</Text></div></Group>
                            <Group gap="sm"><IconPercentage size={20}/><div><Text size="xs" c="dimmed">Commission Rate</Text><Text fw={600}>{commissionLabel}</Text></div></Group>
                        </Stack>
                        <Button fullWidth mt="xl" variant="light" onClick={onBrowse}>Explore the collection</Button>
                    </Paper>
                </Grid.Col>
                <Grid.Col span={{base: 12, md: 8}}>
                    <Stack gap="lg">
                        <Paper withBorder radius="lg" p="xl">
                            <Group gap="sm" mb="xs"><IconUser size={22}/><Title order={2} size="h3">Personal details</Title></Group>
                            <Text size="sm" c="dimmed" mb="lg">Account information from your seller record.</Text>
                            <SimpleGrid cols={{base: 1, sm: 2}} spacing="md">
                                <TextInput label="First name" value={firstName} readOnly/>
                                <TextInput label="Last name" value={lastName} readOnly/>
                            </SimpleGrid>
                            <TextInput label="Email address" description="Your account email cannot be changed here." type="email" mt="md" value={account.email} readOnly/>
                            {/*<TextInput label="Seller ID" mt="md" value={account.user_id} readOnly/>*/}
                        </Paper>
                        <Paper withBorder radius="lg" p="xl">
                            <Group gap="sm" mb="xs"><IconPercentage size={22}/><Title order={2} size="h3">Commission</Title></Group>
                            <Text size="sm" c="dimmed" mb="lg">The commission rate recorded for your seller account.</Text>
                            <TextInput label="Commission rate" value={commissionLabel} readOnly/>
                        </Paper>
                        <Paper withBorder radius="lg" p="xl">
                            <Group gap="sm" mb="xs"><IconChartBar size={22}/><Title order={2} size="h3">Sales overview</Title></Group>
                            <Text size="sm" c="dimmed" mb="lg">A summary of your listing records. Sales revenue is shown before commission.</Text>
                            {error ? <Alert color="red" title="Sales summary unavailable" role="alert">{error}<Button variant="subtle" size="xs" mt="sm" onClick={() => {setError(''); setSummary(null); setRetry(value => value + 1);}}>Try again</Button></Alert> : summary ? (
                                <SimpleGrid cols={{base: 1, sm: 3}} spacing="md">
                                    <div><Text size="sm" c="dimmed">Total listings</Text><Text size="xl" fw={600}>{summary.total_listings}</Text></div>
                                    <div><Text size="sm" c="dimmed">Artworks sold</Text><Text size="xl" fw={600}>{summary.total_sold}</Text></div>
                                    <div><Text size="sm" c="dimmed">Revenue (USD)</Text><Text size="xl" fw={600}>{new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(summary.total_revenue)}</Text></div>
                                </SimpleGrid>
                            ) : <Group role="status" gap="sm"><Loader size="sm"/><Text size="sm" c="dimmed">Loading sales summary...</Text></Group>}
                        </Paper>
                    </Stack>
                </Grid.Col>
            </Grid>
        </Stack>
    );
}
