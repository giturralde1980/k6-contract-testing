import { Contract } from '@contracts/core/types';

export const contactContract: Contract = {
  name: 'SF Contact',
  schema: {
    Id:         { type: 'string', required: true, minLength: 15 },
    FirstName:  { type: 'string', required: false },
    LastName:   { type: 'string', required: true, minLength: 1 },
    Email:      { type: 'string', required: false },
    Phone:      { type: 'string', required: false },
    Title:      { type: 'string', required: false },
    AccountId:  { type: 'string', required: false, minLength: 15 },
    OwnerId:    { type: 'string', required: true, minLength: 15 },
    CreatedDate: { type: 'string', required: true },
  },
};
