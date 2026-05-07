import { Contract } from '../core/types';

export const userContract: Contract = {
  name: 'User',
  schema: {
    id: { type: 'number', required: true },
    name: { type: 'string', required: true, minLength: 1, maxLength: 100 },
    username: { type: 'string', required: true, minLength: 1, maxLength: 50 },
    email: { type: 'string', required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
    phone: { type: 'string', required: false },
    website: { type: 'string', required: false },
    address: {
      type: 'object',
      required: false,
      properties: {
        street: { type: 'string', required: true },
        suite: { type: 'string', required: false },
        city: { type: 'string', required: true },
        zipcode: { type: 'string', required: true },
      },
    },
    company: {
      type: 'object',
      required: false,
      properties: {
        name: { type: 'string', required: true },
        catchPhrase: { type: 'string', required: false },
        bs: { type: 'string', required: false },
      },
    },
  },
};

export const userListContract: Contract = {
  name: 'UserList',
  schema: {
    // Each item in the array conforms to userContract.schema
    // validated via assertArrayContract helper
  },
};
