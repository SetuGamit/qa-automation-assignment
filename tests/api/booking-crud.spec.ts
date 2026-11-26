import { test, expect } from '../../src/fixtures/api.fixtures';
import {
  Booking,
  CreatedBookingResponse,
  createBookingPayload,
} from '../../src/data/booking.data';

test.describe('Booking API - CRUD Lifecycle', () => {
  test(
    'creates a booking and retrieves it by ID',
    { tag: ['@smoke', '@regression'] },
    async ({ bookingClient, trackBooking }) => {
      const payload = createBookingPayload({
        totalprice: 320,
        additionalneeds: 'Late checkout',
      });

      const createResponse = await bookingClient.createBooking(payload);
      expect(createResponse.status()).toBe(200);

      const created = (await createResponse.json()) as CreatedBookingResponse;
      expect(created.bookingid).toEqual(expect.any(Number));
      expect(created.bookingid).toBeGreaterThan(0);
      trackBooking(created.bookingid);

      expect(created.booking).toEqual(payload);

      const getResponse = await bookingClient.getBooking(created.bookingid);
      expect(getResponse.status()).toBe(200);

      const fetched = (await getResponse.json()) as Booking;
      expect(fetched).toEqual(payload);
    },
  );

  test(
    'updates an existing booking completely with PUT',
    { tag: '@regression' },
    async ({ bookingClient, authToken, createManagedBooking }) => {
      const { bookingid } = await createManagedBooking();

      const updatedPayload = createBookingPayload({
        firstname: `Updated-${Date.now()}`,
        lastname: 'Taylor',
        totalprice: 499,
        depositpaid: false,
        bookingdates: {
          checkin: '2026-12-10',
          checkout: '2026-12-15',
        },
        additionalneeds: 'Airport shuttle',
      });

      const putResponse = await bookingClient.updateBooking(
        bookingid,
        updatedPayload,
        authToken,
      );
      expect(putResponse.status()).toBe(200);

      const updatedBody = (await putResponse.json()) as Booking;
      expect(updatedBody).toEqual(updatedPayload);

      const getResponse = await bookingClient.getBooking(bookingid);
      expect(getResponse.status()).toBe(200);
      expect(await getResponse.json()).toEqual(updatedPayload);
    },
  );

  test(
    'partially updates an existing booking with PATCH',
    { tag: '@regression' },
    async ({ bookingClient, authToken, createManagedBooking }) => {
      const { bookingid, booking: original } = await createManagedBooking();

      const patchPayload = {
        firstname: `Patched-${Date.now()}`,
        totalprice: 777,
        additionalneeds: 'Extra pillows',
      };

      const patchResponse = await bookingClient.partialUpdateBooking(
        bookingid,
        patchPayload,
        authToken,
      );
      expect(patchResponse.status()).toBe(200);

      const patchedBody = (await patchResponse.json()) as Booking;
      expect(patchedBody).toEqual({
        ...original,
        ...patchPayload,
      });

      const getResponse = await bookingClient.getBooking(bookingid);
      expect(getResponse.status()).toBe(200);
      expect(await getResponse.json()).toEqual({
        ...original,
        ...patchPayload,
      });
    },
  );

  test(
    'deletes a booking and verifies it no longer exists',
    { tag: ['@smoke', '@regression'] },
    async ({ bookingClient, authToken, createManagedBooking }) => {
      const { bookingid } = await createManagedBooking();

      // Restful-Booker returns 201 Created for a successful DELETE
      const deleteResponse = await bookingClient.deleteBooking(bookingid, authToken);
      expect(deleteResponse.status()).toBe(201);

      const getAfterDeleteResponse = await bookingClient.getBooking(bookingid);
      expect(getAfterDeleteResponse.status()).toBe(404);
    },
  );
});
