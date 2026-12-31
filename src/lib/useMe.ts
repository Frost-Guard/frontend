import { useQuery } from "@tanstack/react-query";
import { getMe } from "./authApi.ts";
import { TOKEN_KEY } from "./api.ts";

export function useMe() {
    const token = localStorage.getItem(TOKEN_KEY);
    return useQuery({
        queryKey: ["me"],
        queryFn: getMe,
        retry: false,
        enabled: Boolean(token) && navigator.onLine,
        networkMode: "offlineFirst",
        staleTime: 1000 * 60 * 5,
    });
}