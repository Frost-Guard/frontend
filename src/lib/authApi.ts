import { api } from "./api";

export type User = {
    user_id: string;
    email: string;
    profile: Profile;
};

type AuthResponse = {
    access_token: string;
    user: User;
};
export type Profile = {
    id: string;
    name: string;
    clinic_phone: string | null;
    caregiver_name: string | null;
    caregiver_email: string | null;
    fever_limit_c: number;
    lat: number | null;
    lon: number | null;
    city: string | null;
    created_at: string;
};



export async function login(email: string, password: string) {
    const { data } = await api.post<AuthResponse>("/auth/login", {
        email,
        password,
    });
    return data;
}

export async function register(payload: {
    full_name: string;
    email: string;
    password: string;
}) {
    const { data } = await api.post<AuthResponse>("/auth/register", payload);
    return data;
}

export async function getMe() {
    const { data } = await api.get<User>("/auth/me");
    return data;
}