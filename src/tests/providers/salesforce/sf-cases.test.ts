import { Options } from 'k6/options';
import { sleep } from 'k6';
import { authenticate, SalesforceToken } from '@utils/salesforce/auth';
import { sfGet, sfQuery, SoqlResponse } from '@utils/salesforce/http';
import { assertStatus, assertContract, assertArrayContract, assertResponseTime } from '@utils/assertions';
import { soqlResponseContract } from '@contracts/core/soql-response.contract';
import { caseContract } from '@contracts/providers/salesforce/case.contract';
import { buildJsonSummary } from '@utils/summary';

export function handleSummary(data: unknown) {
  return { 'reports/data/sf-cases.json': buildJsonSummary(data as never, 'SF Cases') };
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
  return { token: authenticate() };
}

export default function ({ token }: { token: SalesforceToken }): void {
  testQueryCases(token);
  sleep(0.5);

  testGetCaseById(token);
}

function testQueryCases(token: SalesforceToken): void {
  const res = sfQuery<unknown>(
    `SELECT Id, CaseNumber, Subject, Description, Status, Priority, Origin, Type,
     IsClosed, IsEscalated, IsDeleted, AccountId, ContactId, OwnerId,
     CreatedById, CreatedDate, LastModifiedDate,
     Backup_Agent__c, EngineeringReqNumber__c, PotentialLiability__c, Product__c, SLAViolation__c
     FROM Case LIMIT 10`,
    token,
  );

  assertStatus(res, 200);
  assertResponseTime(res, 5000);
  assertContract(res, soqlResponseContract);

  const soql = res.body as SoqlResponse<unknown>;
  assertArrayContract({ ...res, body: soql.records }, caseContract);
}

function testGetCaseById(token: SalesforceToken): void {
  const listRes = sfQuery<{ Id: string }>('SELECT Id FROM Case LIMIT 1', token);
  const soql = listRes.body as SoqlResponse<{ Id: string }>;

  if (soql.totalSize === 0) {
    console.warn('No hay Cases en esta org, saltando test individual');
    return;
  }

  const caseId = soql.records[0].Id;

  const res = sfGet(
    `/sobjects/Case/${caseId}?fields=Id,CaseNumber,Subject,Description,Status,Priority,Origin,Type,IsClosed,IsEscalated,IsDeleted,AccountId,ContactId,OwnerId,CreatedById,CreatedDate,LastModifiedDate,Backup_Agent__c,EngineeringReqNumber__c,PotentialLiability__c,Product__c,SLAViolation__c`,
    token,
  );

  assertStatus(res, 200);
  assertResponseTime(res, 5000);
  assertContract(res, caseContract);
}
