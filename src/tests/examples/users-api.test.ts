import { Options } from 'k6/options';
import { sleep } from 'k6';
import { userContract } from '@contracts/examples/user.contract';
import { get, post } from '@utils/http';
import { assertStatus, assertContract, assertArrayContract, assertResponseTime, assertHeaders } from '@utils/assertions';

export const options: Options = {
  vus: 1,
  iterations: 1,
  thresholds: {
    checks: ['rate==1.0'],
    http_req_duration: ['p(95)<2000'],
  },
};

export default function () {
  testGetAllUsers();
  sleep(0.5);

  testGetSingleUser();
  sleep(0.5);

  testCreateUser();
  sleep(0.5);

  testGetNonExistentUser();
}

function testGetAllUsers(): void {
  const res = get('/users');

  assertStatus(res, 200);
  assertResponseTime(res, 2000);
  assertHeaders(res, { 'content-type': 'application/json' });
  assertArrayContract(res, userContract);
}

function testGetSingleUser(): void {
  const res = get('/users/1');

  assertStatus(res, 200);
  assertResponseTime(res, 2000);
  assertContract(res, userContract);
}

function testCreateUser(): void {
  const payload = {
    name: 'Test User',
    username: 'testuser',
    email: 'test@example.com',
  };

  const res = post('/users', payload);

  // JSONPlaceholder returns 201 for POST
  assertStatus(res, 201);
  assertResponseTime(res, 2000);
}

function testGetNonExistentUser(): void {
  const res = get('/users/99999');

  assertStatus(res, 404);
}
