import { Options } from 'k6/options';
import { sleep } from 'k6';
import { authenticate, SalesforceToken } from '@utils/salesforce/auth';
import { sfGet, sfQuery, SoqlResponse } from '@utils/salesforce/http';
import { assertStatus, assertContract, assertArrayContract, assertResponseTime } from '@utils/assertions';
import { soqlResponseContract } from '@contracts/core/soql-response.contract';
import { accountContract, accountSummaryContract } from '@contracts/providers/salesforce/account.contract';
import { buildJsonSummary } from '@utils/summary';

export function handleSummary(data: unknown) {
  return { 'reports/data/sf-accounts.json': buildJsonSummary(data as never, 'SF Accounts') };
}

export const options: Options = {
  vus: 1,
  iterations: 1,
  thresholds: {
    checks: ['rate==1.0'],
    http_req_duration: ['p(95)<5000'],
  },
};

// setup() corre una sola vez antes del test y pasa el token a default()
export function setup(): { token: SalesforceToken } {
  const token = authenticate();
  return { token };
}

export default function ({ token }: { token: SalesforceToken }): void {
  testQueryAccounts(token);
  sleep(0.5);

  testGetAccountById(token);
  sleep(0.5);

  testQueryAccountsWithFields(token);
}

function testQueryAccounts(token: SalesforceToken): void {
  const res = sfQuery<unknown>(
    'SELECT Id, Name, Type, OwnerId, CreatedDate, LastModifiedDate FROM Account LIMIT 10',
    token,
  );

  assertStatus(res, 200);
  assertResponseTime(res, 5000);
  assertContract(res, soqlResponseContract);

  // Valida cada record del array contra el contrato de Account
  const soql = res.body as SoqlResponse<unknown>;
  assertArrayContract({ ...res, body: soql.records }, accountContract);
}

function testGetAccountById(token: SalesforceToken): void {
  // Primero obtenemos un Id real con una query mínima
  const listRes = sfQuery<{ Id: string }>('SELECT Id FROM Account LIMIT 1', token);

  if ((listRes.body as SoqlResponse<{ Id: string }>).totalSize === 0) {
    console.warn('No accounts found in org, skipping single-account test');
    return;
  }

  const accountId = (listRes.body as SoqlResponse<{ Id: string }>).records[0].Id;

  // Ahora pedimos el objeto completo por Id
  const res = sfGet(
    `/sobjects/Account/${accountId}?fields=Id,Name,Type,Industry,Phone,Website,BillingCity,BillingCountry,OwnerId,CreatedDate,LastModifiedDate`,
    token,
  );

  assertStatus(res, 200);
  assertResponseTime(res, 5000);
  assertContract(res, accountContract);
}

function testQueryAccountsWithFields(token: SalesforceToken): void {
  // Subcontrato: consumer que solo necesita Id, Name y Type
  const res = sfQuery<unknown>('SELECT Id, Name, Type FROM Account LIMIT 5', token);

  assertStatus(res, 200);
  assertContract(res, soqlResponseContract);

  const soql = res.body as SoqlResponse<unknown>;
  assertArrayContract({ ...res, body: soql.records }, accountSummaryContract);
}
