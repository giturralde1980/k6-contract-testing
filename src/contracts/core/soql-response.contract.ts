import { Contract } from '@contracts/core/types';

// Valida el wrapper que Salesforce envuelve en toda respuesta SOQL
export const soqlResponseContract: Contract = {
  name: 'SF SOQL Response',
  schema: {
    totalSize: { type: 'number', required: true, minimum: 0 },
    done:      { type: 'boolean', required: true },
    records:   { type: 'array', required: true },
  },
};
