import {API, APIError} from './index';
import axios from 'axios';
import { secureStore } from '@/utils';

export type User = {
  id: string;

  googleId: string;

  name: string;
  email: string;
  avatar: string | null;
  role: string;
};

export type Progress = {
  vocabulary: {
  isLearned: string[];
  },
  grammar: {
  isLearned: string[];
  },
  sentence: {
  isLearned: string[];
  }
}

type AuthResponse = {
  data: {
    user: User;
    progress: Progress;
  };
};

type LoginResponse = {
  data: {
    accessToken: string;
    refreshToken: string;
    user: User;
  };
};

type RenewTokenResponse = {
  accessToken: string;
  refreshToken: string;
};

export const API_AUTH = {
  login: async (idToken: string | null): Promise<LoginResponse['data']> => {
    // if(!idToken)
      // idToken = await getItemAsync('googleIdToken');
    if (!idToken) throw new Error('Google idToken missing');

    try {
      const res = await axios.post<LoginResponse>(
        `${process.env.EXPO_PUBLIC_URL_BACKEND}/api/auth/login`,
        {},
        {
          headers: {
            Authorization: `Bearer ${idToken}`,
            'Content-Type': 'application/json',
          },
          timeout: 15000,
        }
      );

      const payload = res.data.data;
      await secureStore.setItemAsync('accessToken', payload.accessToken);
      await secureStore.setItemAsync('refreshToken', payload.refreshToken);

      return payload;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new APIError(
          error.response?.status || 500,
          error.response?.data?.message || error.message,
          error.response?.data?.code,
          error
        );
      }

      throw error;
    }
  },

  me: async (): Promise<{user: User; progress: Progress}> => {
    const accessToken = await secureStore.getItemAsync('accessToken');
    if(!accessToken){
      console.log('accesstoken is null..............')
    }
    const response = await API<AuthResponse>('get', '/auth/me', {}, {accessToken: accessToken});
    // console.log('///////////////////////////////////////')
    // console.log('response in API AUTH ME: ', response.data.progress)
    // console.log('///////////////////////////////////////')
    // if(response)

    return {user: response.data.user, progress: response.data.progress};
  },

  renewAccessToken: async (refreshToken?: string): Promise<RenewTokenResponse> => {
    const token = refreshToken ?? await secureStore.getItemAsync('refreshToken');

    if (!token) {
      throw new Error('Refresh token missing');
    }

    try {
      const response = await axios.post(
        `${process.env.EXPO_PUBLIC_URL_BACKEND}/api/auth/renew-access-token`,
        { refreshToken: token },
        { headers: { 'Content-Type': 'application/json' } }
      );

      const payload = response.data.data as RenewTokenResponse;
      await secureStore.setItemAsync('accessToken', payload.accessToken);
      await secureStore.setItemAsync('refreshToken', payload.refreshToken);

      return payload;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new APIError(
          error.response?.status || 500,
          error.response?.data?.message || error.message,
          error.response?.data?.code,
          error
        );
      }

      throw error;
    }
  },

  logout: async (): Promise<void> => {
    const accessToken = await secureStore.getItemAsync('accessToken');
    if (!accessToken) {
      return;
    }
    await API('post', '/auth/logout');
  },
  // ========================================================================
  // Lấy thông tin người dùng hiện tại (dựa vào access token)
    




}