import { AxiosError } from 'axios';
import { ApiError } from '@/types/auth';

/**
 * Extract error message from API response
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const apiError = error.response?.data as ApiError;

    // Handle validation errors (422)
    if (apiError?.errors) {
      const firstErrorKey = Object.keys(apiError.errors)[0];
      const firstError = apiError.errors[firstErrorKey]?.[0];
      return firstError || apiError.message || 'Terjadi kesalahan validasi';
    }

    // Handle other API errors
    if (apiError?.message) {
      return apiError.message;
    }

    // Handle network errors
    if (error.code === 'ERR_NETWORK') {
      return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
    }

    // Handle timeout
    if (error.code === 'ECONNABORTED') {
      return 'Request timeout. Silakan coba lagi.';
    }

    // Handle by status code
    switch (error.response?.status) {
      case 400:
        return 'Request tidak valid';
      case 401:
        return 'Sesi Anda telah berakhir. Silakan login kembali.';
      case 403:
        return 'Anda tidak memiliki akses ke resource ini';
      case 404:
        return 'Resource tidak ditemukan';
      case 422:
        return 'Data yang Anda masukkan tidak valid';
      case 429:
        return 'Terlalu banyak request. Silakan coba beberapa saat lagi.';
      case 500:
        return 'Terjadi kesalahan pada server. Silakan coba lagi nanti.';
      case 503:
        return 'Layanan sedang dalam pemeliharaan. Silakan coba lagi nanti.';
      default:
        return error.message || 'Terjadi kesalahan yang tidak diketahui';
    }
  }

  // Handle non-Axios errors
  if (error instanceof Error) {
    return error.message;
  }

  return 'Terjadi kesalahan yang tidak diketahui';
}

/**
 * Extract all validation errors from API response
 */
export function getValidationErrors(error: unknown): Record<string, string> | null {
  if (error instanceof AxiosError) {
    const apiError = error.response?.data as ApiError;
    if (apiError?.errors) {
      // Convert array of errors to single string per field
      return Object.entries(apiError.errors).reduce(
        (acc, [key, messages]) => {
          acc[key] = messages[0] || 'Invalid value';
          return acc;
        },
        {} as Record<string, string>
      );
    }
  }
  return null;
}

/**
 * Check if error is a specific status code
 */
export function isErrorStatus(error: unknown, status: number): boolean {
  if (error instanceof AxiosError) {
    return error.response?.status === status;
  }
  return false;
}

/**
 * Check if error is network error
 */
export function isNetworkError(error: unknown): boolean {
  if (error instanceof AxiosError) {
    return error.code === 'ERR_NETWORK' || !error.response;
  }
  return false;
}

/**
 * Check if error is validation error (422)
 */
export function isValidationError(error: unknown): boolean {
  return isErrorStatus(error, 422);
}

/**
 * Check if error is authentication error (401)
 */
export function isAuthError(error: unknown): boolean {
  return isErrorStatus(error, 401);
}
