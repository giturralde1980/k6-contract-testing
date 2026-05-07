import { Options } from 'k6/options';
import { sleep } from 'k6';
import { authenticate, SalesforceToken } from '@utils/salesforce/auth';
import { sfGet, sfQuery, SoqlResponse } from '@utils/salesforce/http';
import { assertStatus, assertContract, assertArrayContract, assertResponseTime } from '@utils/assertions';
import { soqlResponseContract } from '@contracts/core/soql-response.contract';
import { contactContract } from '@contracts/providers/salesforce/contact.contract';
import { buildJsonSummary } from '@utils/summary';

export function handleSummary(data: unknown) {
  return { 'reports/data/sf-contacts.json': buildJsonSummary(data as never, 'SF Contacts') };
}

export const options: Options = {
  vus: 1,
  iterations: 1,
  thresholds: {
    checks: ['rate==1.0'],
    http_req_duration: ['p(95)<5000'],
  },
};

export function setup(): { token: SalesforceToken } {
  const token = authenticate();
  return { token };
}

export default function ({ token }: { token: SalesforceToken }): void {
  testQueryContacts(token);
  sleep(0.5);

  testGetContactById(token);
}

function testQueryContacts(token: SalesforceToken): void {
  const res = sfQuery<unknown>(
    'SELECT Id, FirstName, LastName, Email, Phone, Title, AccountId, OwnerId, CreatedDate FROM Contact LIMIT 10',
    token,
  );

  assertStatus(res, 200);
  assertResponseTime(res, 5000);
  assertContract(res, soqlResponseContract);

  const soql = res.body as SoqlResponse<unknown>;
  assertArrayContract({ ...res, body: soql.records }, contactContract);
}

function testGetContactById(token: SalesforceToken): void {
  const listRes = sfQuery<{ Id: string }>('SELECT Id FROM Contact LIMIT 1', token);

  if ((listRes.body as SoqlResponse<{ Id: string }>).totalSize === 0) {
    console.warn('No contacts found in org, skipping single-contact test');
    return;
  }

  const contactId = (listRes.body as SoqlResponse<{ Id: string }>).records[0].Id;

  const res = sfGet(
    `/sobjects/Contact/${contactId}?fields=Id,FirstName,LastName,Email,Phone,Title,AccountId,OwnerId,CreatedDate`,
    token,
  );

  assertStatus(res, 200);
  assertResponseTime(res, 5000);
  assertContract(res, contactContract);
}
