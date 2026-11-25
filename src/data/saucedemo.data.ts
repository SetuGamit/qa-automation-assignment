export const SAUCEDEMO_USERS = {
  standard: process.env.SAUCEDEMO_USERNAME ?? 'standard_user',
  lockedOut: 'locked_out_user',
  problem: 'problem_user',
  performanceGlitch: 'performance_glitch_user',
  invalid: 'invalid_user',
} as const;

export const SAUCEDEMO_PASSWORD = process.env.SAUCEDEMO_PASSWORD ?? 'secret_sauce';

export const SAUCEDEMO_PRODUCTS = {
  backpack: {
    name: 'Sauce Labs Backpack',
    price: 29.99,
  },
  bikeLight: {
    name: 'Sauce Labs Bike Light',
    price: 9.99,
  },
  boltTShirt: {
    name: 'Sauce Labs Bolt T-Shirt',
    price: 15.99,
  },
  fleeceJacket: {
    name: 'Sauce Labs Fleece Jacket',
    price: 49.99,
  },
} as const;

export const CHECKOUT_CUSTOMER = {
  firstName: 'Alex',
  lastName: 'Morgan',
  postalCode: '94105',
} as const;

export const LOGIN_ERRORS = {
  lockedOut: 'Epic sadface: Sorry, this user has been locked out.',
  invalidCredentials:
    'Epic sadface: Username and password do not match any user in this service',
  missingUsername: 'Epic sadface: Username is required',
  missingPassword: 'Epic sadface: Password is required',
} as const;

export const CHECKOUT_ERRORS = {
  missingFirstName: 'Error: First Name is required',
  missingLastName: 'Error: Last Name is required',
  missingPostalCode: 'Error: Postal Code is required',
} as const;
