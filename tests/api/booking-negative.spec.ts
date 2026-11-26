import { test, expect } from '../../src/fixtures/api.fixtures';
import { createBookingPayload } from '../../src/data/booking.data';

test.describe('Booking API - Negative Scenarios', () => {
  test(
    'rejects invalid payload when creating a booking',
    { tag: '@regression' },
    async ({ bookingClient }) => {
      const incompletePayload = {
        firstname: 'IncompleteOnly',
      };

      const response = await bookingClient.createBooking(incompletePayload);
      // Restful-Booker responds with 500 when required fields are missing
      expect(response.status()).toBe(500);
    },
  );

  test(
    'rejects incomplete payload when updating a booking with PUT',
    { tag: '@regression' },
    async ({ bookingClient, authToken, createManagedBooking }) => {
      const { bookingid } = await createManagedBooking();

      const response = await bookingClient.updateBooking(
        bookingid,
        { firstname: 'MissingRequiredFields' },
        authToken,
      );
      expect(response.status()).toBe(400);
    },
  );

  test(
    'returns 404 when retrieving a non-existent booking ID',
    { tag: '@regression' },
    async ({ bookingClient }) => {
      const nonExistentId = 999999999;
      const response = await bookingClient.getBooking(nonExistentId);
      expect(response.status()).toBe(404);
    },
  );

  test(
    'fails to update or delete a non-existent booking ID',
    { tag: '@regression' },
    async ({ bookingClient, authToken }) => {
      const nonExistentId = 999999999;

      const putResponse = await bookingClient.updateBooking(
        nonExistentId,
        createBookingPayload(),
        authToken,
      );
      expect(putResponse.status()).toBe(405);

      const deleteResponse = await bookingClient.deleteBooking(
        nonExistentId,
        authToken,
      );
      expect(deleteResponse.status()).toBe(405);
    },
  );

  test(
    'does not issue a token for invalid auth credentials',
    { tag: '@regression' },
    async ({ bookingClient }) => {
      const response = await bookingClient.requestToken({
        username: 'invalid',
        password: 'wrong-password',
      });

      // Restful-Booker returns HTTP 200 with a failure reason instead of 401
      expect(response.status()).toBe(200);
      const body = (await response.json()) as { token?: string; reason?: string };
      expect(body.token).toBeUndefined();
      expect(body.reason).toBe('Bad credentials');
    },
  );

  test(
    'forbids PUT, PATCH, and DELETE without valid authentication token',
    { tag: '@regression' },
    async ({ bookingClient, createManagedBooking }) => {
      const { bookingid } = await createManagedBooking();

      const putWithoutToken = await bookingClient.updateBooking(
        bookingid,
        createBookingPayload(),
      );
      expect(putWithoutToken.status()).toBe(403);

      const patchWithInvalidToken = await bookingClient.partialUpdateBooking(
        bookingid,
        { firstname: 'Unauthorized' },
        'invalid-token-123',
      );
      expect(patchWithInvalidToken.status()).toBe(403);

      const deleteWithoutToken = await bookingClient.deleteBooking(bookingid);
      expect(deleteWithoutToken.status()).toBe(403);
    },
  );
});
