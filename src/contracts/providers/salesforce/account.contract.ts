import { Contract } from '@contracts/core/types';

// Campos estándar de Account que cualquier org tiene
export const accountContract: Contract = {
  name: 'SF Account',
  schema: {
    Id:             { type: 'string', required: true, minLength: 15 },
    Name:           { type: 'string', required: true, minLength: 1 },
    Type:           { type: 'string', required: false },
    Industry:       { type: 'string', required: false },
    Phone:          { type: 'string', required: false },
    Website:        { type: 'string', required: false },
    BillingCity:    { type: 'string', required: false },
    BillingCountry: { type: 'string', required: false },
    OwnerId:        { type: 'string', required: true, minLength: 15 },
    CreatedDate:    { type: 'string', required: true },
    LastModifiedDate: { type: 'string', required: true },
  },
};

// Subcontrato: solo lo que necesita un consumer que consulta cuentas para mostrar en lista
export const accountSummaryContract: Contract = {
  name: 'SF Account (summary)',
  schema: {
    Id:   { type: 'string', required: true, minLength: 15 },
    Name: { type: 'string', required: true, minLength: 1 },
    Type: { type: 'string', required: false },
  },
};
