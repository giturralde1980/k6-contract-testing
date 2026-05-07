import { Contract } from '../core/types';

export const postContract: Contract = {
  name: 'Post',
  schema: {
    id: { type: 'number', required: true, minimum: 1 },
    userId: { type: 'number', required: true, minimum: 1 },
    title: { type: 'string', required: true, minLength: 1, maxLength: 500 },
    body: { type: 'string', required: true, minLength: 1 },
  },
};
