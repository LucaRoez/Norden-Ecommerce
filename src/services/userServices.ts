/* import {
    doc,
    getDoc,
    updateDoc,
} from "firebase/firestore";

import { db } from "@/config/firebase";
*/      // implementación avanzada

import type { User } from "@/interfaces/user";

/*
export const getUserProfile = async (
    userId: string
): Promise<UserProfile | null> => {
    const userRef = doc(db, "users", userId);
    const snapshot = await getDoc(userRef);

    if (!snapshot.exists()) return null;

    return {
        id: snapshot.id,
        ...snapshot.data(),
    } as UserProfile;
};

export const updateUserProfile = async (
    userId: string,
    data: Partial<Omit<UserProfile, "id">>
): Promise<void> => {
    const userRef = doc(db, "users", userId);

    await updateDoc(userRef, data);
};
*/      // implementación avanzada

const USERS_PROFILE_KEY = "norden_user_profiles";
const INITIAL_USER_PROFILES: User[] = [];

const getStoredProfiles = (): User[] => {
    return JSON.parse(
        localStorage.getItem(USERS_PROFILE_KEY) ??
        JSON.stringify(INITIAL_USER_PROFILES)
    );
};

export const getUserProfile = (userId: string): User | null => {
    const profiles = getStoredProfiles();

    return profiles.find(profile => profile.id === userId) ?? null;
};

export const createUserProfile = (profile: User): void => {
    const profiles = getStoredProfiles();

    if (profiles.some(user => user.id === profile.id)) {
        throw new Error("El perfil de usuario ya existe.");
    }

    localStorage.setItem(
        USERS_PROFILE_KEY,
        JSON.stringify([...profiles, profile])
    );
};

export const updateUserProfile = (
    userId: string,
    data: Partial<Omit<User, "id">>
): void => {
    const profiles = getStoredProfiles();
    const index = profiles.findIndex(user => user.id === userId);

    if (index === -1) {
        throw new Error("No se encontró el perfil del usuario.");
    }

    profiles[index] = {
        ...profiles[index],
        ...data,
    };

    localStorage.setItem(USERS_PROFILE_KEY, JSON.stringify(profiles));
};

export const deleteUserProfile = (userId: string): void => {
    const profiles = getStoredProfiles();

    localStorage.setItem(
        USERS_PROFILE_KEY,
        JSON.stringify(profiles.filter(user => user.id !== userId))
    );
};