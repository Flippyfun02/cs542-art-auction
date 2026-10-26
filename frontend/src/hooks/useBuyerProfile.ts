import {useState} from 'react';
import type {AccountUser} from '../types';

export type BuyerProfileData = {
    firstName: string;
    lastName: string;
    email: string;
    budget: number;
    artists: string[];
    galleries: string[];
};

const STORAGE_KEY = 'art-auction:buyer-profile:v1';
const INITIAL_PROFILE: BuyerProfileData = {
    firstName: 'Jane', lastName: 'Doe', email: '', budget: 0, artists: [], galleries: [],
};

export function profileFromAccount(account: AccountUser | null, saved: BuyerProfileData | null): BuyerProfileData {
    if (!account) return saved ?? INITIAL_PROFILE;
    const budget = Number(account.budget ?? 0);
    return {
        firstName: saved?.firstName ?? account.firstName ?? '',
        lastName: saved?.lastName ?? account.lastName ?? '',
        email: account.email,
        budget: saved?.budget ?? (Number.isFinite(budget) ? budget : 0),
        artists: saved?.artists ?? [],
        galleries: saved?.galleries ?? [],
    };
}

function readProfile(account: AccountUser | null): BuyerProfileData {
    try {
        const key = account ? `${STORAGE_KEY}:${account.user_id}` : STORAGE_KEY;
        const value = JSON.parse(localStorage.getItem(key) || 'null');
        if (value && typeof value.firstName === 'string' && typeof value.lastName === 'string'
            && typeof value.email === 'string' && typeof value.budget === 'number'
            && Number.isFinite(value.budget) && value.budget >= 0
            && Array.isArray(value.artists) && value.artists.every((v: unknown) => typeof v === 'string')
            && Array.isArray(value.galleries) && value.galleries.every((v: unknown) => typeof v === 'string')) {
            return profileFromAccount(account, value);
        }
    } catch { /* A missing or unreadable browser profile starts with defaults. */ }
    return profileFromAccount(account, null);
}

export function useBuyerProfile(account: AccountUser | null) {
    const key = account ? `${STORAGE_KEY}:${account.user_id}` : STORAGE_KEY;
    const [stored, setStored] = useState(() => ({key, profile: readProfile(account)}));
    const profile = profileFromAccount(account, stored.key === key ? stored.profile : readProfile(account));
    function saveProfile(next: BuyerProfileData) {
        // Update the UI only after persistence succeeds; the caller handles storage errors.
        const saved = {...next, email: account?.email ?? profile.email};
        localStorage.setItem(key, JSON.stringify(saved));
        setStored({key, profile: saved});
    }
    return {profile, saveProfile};
}
