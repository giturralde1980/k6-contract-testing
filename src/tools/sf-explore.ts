import { Options } from 'k6/options';
import { authenticate, SalesforceToken } from '@utils/salesforce/auth';
import { sfQuery, SoqlResponse } from '@utils/salesforce/http';

// Uso: k6 run dist/sf-explore.js -e SF_OBJECT=Account
// Objetos soportados: cualquier SObject estándar o custom de tu org

export const options: Options = { vus: 1, iterations: 1 };

export function setup(): { token: SalesforceToken } {
  return { token: authenticate() };
}

export default function ({ token }: { token: SalesforceToken }): void {
  const object = (__ENV && __ENV.SF_OBJECT) || 'Case';
  const res = sfQuery<Record<string, unknown>>(`SELECT FIELDS(ALL) FROM ${object} LIMIT 1`, token);
  const body = res.body as SoqlResponse<Record<string, unknown>>;

  if (body.totalSize === 0) {
    console.log(`No hay registros de ${object} en esta org`);
    return;
  }

  const record = body.records[0];

  console.log(`\n=== ${object.toUpperCase()} FIELDS (${Object.keys(record).length}) ===`);

  // Separa los campos por tipo para que sea más fácil de leer al escribir el contrato
  const grouped: Record<string, string[]> = { string: [], number: [], boolean: [], null: [], object: [] };
  Object.entries(record).forEach(([key, value]) => {
    const type = value === null ? 'null' : typeof value;
    const group = grouped[type] ?? (grouped[type] = []);
    group.push(`  ${key}: ${JSON.stringify(value)}`);
  });

  Object.entries(grouped).forEach(([type, fields]) => {
    if (fields.length === 0) return;
    console.log(`\n-- ${type} --`);
    fields.forEach((f) => console.log(f));
  });
}
