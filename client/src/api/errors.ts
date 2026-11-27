import { isAxiosError } from "axios";

export function getErrorMessage(e: unknown, fallback: string): string{
    if (isAxiosError<{ error?: string }>(e)){
        return e.response?.data?.error || fallback;
    }
    return fallback;
}