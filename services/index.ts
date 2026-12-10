import axios, { AxiosError } from 'axios';
import { secureStore } from '@/utils';

const getAccessToken = async () => {
    // const accessToken = await secureStore.getItemAsync('accessToken');
    // const user = 
    return await secureStore.getItemAsync('accessToken');
};

// ============================================================================
// API Error Handler - Xử lý các lỗi chung
// ============================================================================
export class APIError extends Error {
    constructor(
        public statusCode: number,
        public message: string,
        public code?: string,
        public originalError?: AxiosError
    ) {
        super(message);
        this.name = 'APIError';
    }
}

const handleAPIError = (error: any): never => {
    if (error instanceof APIError) {
        if (error.code !== 'AUTH_ACCESS_TOKEN_EXPIRED') {
            console.error(`[API Error ${error.statusCode}] ${error.message}`);
        }
        throw error;
    }

    if (axios.isAxiosError(error)) {
        const statusCode = error.response?.status || 500;
        const message = error.response?.data?.message || error.message;
        const code = error.response?.data?.code;

        if (code !== 'AUTH_ACCESS_TOKEN_EXPIRED') {
            console.error(`[API Error ${statusCode}] ${message}`);
        }
        throw new APIError(statusCode, message, code, error);
    }

    console.error('[API Error] Unexpected error:', error);
    throw new APIError(500, error?.message || 'Unexpected error');
};

// ============================================================================
// Base API Function - Async version với error handling
// ============================================================================
export const API = async <T> (
    METHOD: string = 'get',
    url: string = '/',
    data: any = {},
    headers: any = {},
) => {
    try {
        const token = headers.accessToken || await getAccessToken();
        console.log("Đây là accessToken: ", token)

        if (!token) {
            throw new APIError(401, 'User not authenticated. Please sign in first.');
            // return;
        }

        const response = await axios({
            method: METHOD.toLocaleLowerCase(),
            url: process.env.EXPO_PUBLIC_URL_BACKEND + '/api' + url,
            data: data,
            timeout: 15000,
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
                ...headers,
            },
        });

        return response.data as T;
    } catch (error) {
        return handleAPIError(error);
    }
};