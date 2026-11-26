import { test as base, expect } from '@playwright/test';
import { BookingClient } from '../api/BookingClient';
import {
  Booking,
  CreatedBookingResponse,
  createBookingPayload,
} from '../data/booking.data';

export interface ApiFixtures {
  bookingClient: BookingClient;
  authToken: string;
  trackBooking: (bookingId: number) => void;
  createManagedBooking: (overrides?: Partial<Booking>) => Promise<CreatedBookingResponse>;
}

/**
 * Custom Playwright API fixtures with isolated booking creation and automatic cleanup.
 */
export const test = base.extend<ApiFixtures>({
  bookingClient: async ({ request }, use) => {
    await use(new BookingClient(request));
  },

  authToken: async ({ bookingClient }, use) => {
    const token = await bookingClient.createToken();
    await use(token);
  },

  trackBooking: async ({ bookingClient, authToken }, use) => {
    const trackedIds = new Set<number>();
    await use((bookingId: number) => {
      trackedIds.add(bookingId);
    });

    for (const bookingId of trackedIds) {
      const response = await bookingClient.deleteBooking(bookingId, authToken);
      // 201 = deleted by cleanup; 404/405 = already deleted during the test
      if (![200, 201, 204, 404, 405].includes(response.status())) {
        throw new Error(
          `Cleanup failed for booking ${bookingId}: HTTP ${response.status()}`,
        );
      }
    }
  },

  createManagedBooking: async ({ bookingClient, trackBooking }, use) => {
    await use(async (overrides?: Partial<Booking>) => {
      const payload = createBookingPayload(overrides);
      const response = await bookingClient.createBooking(payload);
      expect(response.status()).toBe(200);

      const created = (await response.json()) as CreatedBookingResponse;
      trackBooking(created.bookingid);
      return created;
    });
  },
});

export { expect };
