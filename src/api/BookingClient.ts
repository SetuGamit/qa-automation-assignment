import { APIRequestContext, APIResponse } from '@playwright/test';
import { AuthCredentials, BOOKER_AUTH_CREDENTIALS } from '../data/booking.data';

/**
 * Thin API client wrapping Restful-Booker endpoints.
 */
export class BookingClient {
  constructor(private readonly request: APIRequestContext) {}

  async ping(): Promise<APIResponse> {
    return this.request.get('/ping');
  }

  async requestToken(
    credentials: Partial<AuthCredentials> = BOOKER_AUTH_CREDENTIALS,
  ): Promise<APIResponse> {
    return this.request.post('/auth', {
      data: credentials,
    });
  }

  async createToken(
    credentials: AuthCredentials = BOOKER_AUTH_CREDENTIALS,
  ): Promise<string> {
    const response = await this.requestToken(credentials);
    if (!response.ok()) {
      throw new Error(`Failed to obtain auth token: HTTP ${response.status()}`);
    }
    const body = (await response.json()) as { token?: string; reason?: string };
    if (!body.token) {
      throw new Error(`Auth token missing in response: ${JSON.stringify(body)}`);
    }
    return body.token;
  }

  async createBooking(payload: unknown): Promise<APIResponse> {
    return this.request.post('/booking', {
      data: payload,
    });
  }

  async getBooking(bookingId: number | string): Promise<APIResponse> {
    return this.request.get(`/booking/${bookingId}`);
  }

  async getBookingIds(params?: Record<string, string | number>): Promise<APIResponse> {
    return this.request.get('/booking', { params });
  }

  async updateBooking(
    bookingId: number | string,
    payload: unknown,
    token?: string,
  ): Promise<APIResponse> {
    return this.request.put(`/booking/${bookingId}`, {
      data: payload,
      headers: token ? { Cookie: `token=${token}` } : undefined,
    });
  }

  async partialUpdateBooking(
    bookingId: number | string,
    payload: unknown,
    token?: string,
  ): Promise<APIResponse> {
    return this.request.patch(`/booking/${bookingId}`, {
      data: payload,
      headers: token ? { Cookie: `token=${token}` } : undefined,
    });
  }

  async deleteBooking(bookingId: number | string, token?: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${bookingId}`, {
      headers: token ? { Cookie: `token=${token}` } : undefined,
    });
  }
}
