import { baseApi } from './baseApi';
import type {
  AuthSession,
  AuthUser,
  GoogleAuthConfig,
  MessageResult,
  OtpPurpose,
  OtpRequestResult,
  ResetChallenge,
} from '@/storefront/types';

export interface RequestOtpArgs {
  identifier: string;
  purpose?: OtpPurpose;
  /** Optional full name captured on first sign-in. */
  name?: string;
}

export interface VerifyOtpArgs {
  identifier: string;
  code: string;
  purpose?: OtpPurpose;
  name?: string;
}

export interface PasswordLoginArgs {
  identifier: string;
  password: string;
}

export interface ResetPasswordArgs {
  resetToken: string;
  password: string;
  confirmPassword: string;
}

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /** Public auth settings (e.g. whether Google sign-in is available). */
    getAuthConfig: builder.query<GoogleAuthConfig, void>({
      query: () => '/auth/config',
    }),

    requestOtp: builder.mutation<OtpRequestResult, RequestOtpArgs>({
      query: (body) => ({ url: '/auth/otp/request', method: 'POST', body }),
    }),

    /** Verifies a login OTP and returns a signed session. */
    verifyOtp: builder.mutation<AuthSession, VerifyOtpArgs>({
      query: (body) => ({ url: '/auth/otp/verify', method: 'POST', body: { ...body, purpose: 'login' } }),
      invalidatesTags: [{ type: 'Auth', id: 'ME' }],
    }),

    /** Verifies a reset OTP and returns the short-lived reset token. */
    verifyResetOtp: builder.mutation<ResetChallenge, VerifyOtpArgs>({
      query: (body) => ({ url: '/auth/otp/verify', method: 'POST', body: { ...body, purpose: 'reset' } }),
    }),

    passwordLogin: builder.mutation<AuthSession, PasswordLoginArgs>({
      query: (body) => ({ url: '/auth/password/login', method: 'POST', body }),
      invalidatesTags: [{ type: 'Auth', id: 'ME' }],
    }),

    /** Exchanges a Google Identity Services ID token for a session. */
    googleLogin: builder.mutation<AuthSession, { credential: string }>({
      query: (body) => ({ url: '/auth/google', method: 'POST', body }),
      invalidatesTags: [{ type: 'Auth', id: 'ME' }],
    }),

    resetPassword: builder.mutation<MessageResult, ResetPasswordArgs>({
      query: (body) => ({ url: '/auth/password/reset', method: 'POST', body }),
    }),

    getMe: builder.query<AuthUser, void>({
      query: () => '/auth/me',
      providesTags: [{ type: 'Auth', id: 'ME' }],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAuthConfigQuery,
  useRequestOtpMutation,
  useVerifyOtpMutation,
  useVerifyResetOtpMutation,
  usePasswordLoginMutation,
  useGoogleLoginMutation,
  useResetPasswordMutation,
  useGetMeQuery,
} = authApi;
