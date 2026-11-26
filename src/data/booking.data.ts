export interface BookingDates {
  checkin: string;
  checkout: string;
}

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string;
}

export interface CreatedBookingResponse {
  bookingid: number;
  booking: Booking;
}

export interface AuthCredentials {
  username: string;
  password: string;
}

export const BOOKER_AUTH_CREDENTIALS: AuthCredentials = {
  username: process.env.BOOKER_USERNAME ?? 'admin',
  password: process.env.BOOKER_PASSWORD ?? 'password123',
};

/**
 * Generates an isolated booking payload with a unique suffix to prevent data collisions.
 */
export function createBookingPayload(overrides: Partial<Booking> = {}): Booking {
  const uniqueSuffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  return {
    firstname: `Alex-${uniqueSuffix}`,
    lastname: 'Morgan',
    totalprice: 250,
    depositpaid: true,
    bookingdates: {
      checkin: '2026-12-01',
      checkout: '2026-12-05',
    },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
