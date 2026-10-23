import {useState} from 'react';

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

function readProfile(): BuyerProfileData {
    try {
        const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        if (value && typeof value.firstName === 'string' && typeof value.lastName === 'string'
            && typeof value.email === 'string' && typeof value.budget === 'number'
            && Number.isFinite(value.budget) && value.budget >= 0
            && Array.isArray(value.artists) && value.artists.every((v: unknown) => typeof v === 'string')
            && Array.isArray(value.galleries) && value.galleries.every((v: unknown) => typeof v === 'string')) {
            return value;
        }
    } catch { /* A missing or unreadable browser profile starts with defaults. */ }
    return INITIAL_PROFILE;
}

export function useBuyerProfile() {
    const [profile, setProfile] = useState<BuyerProfileData>(readProfile);
    function saveProfile(next: BuyerProfileData) {
        // Update the UI only after persistence succeeds; the caller handles storage errors.
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setProfile(next);
    }
    return {profile, saveProfile};
}
