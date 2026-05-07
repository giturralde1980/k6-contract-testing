import { Options } from 'k6/options';
import { sleep } from 'k6';
import { postContract } from '@contracts/examples/post.contract';
import { get, post, put, del } from '@utils/http';
import { assertStatus, assertContract, assertArrayContract, assertResponseTime } from '@utils/assertions';

export const options: Options = {
  vus: 1,
  iterations: 1,
  thresholds: {
    checks: ['rate==1.0'],
    http_req_duration: ['p(95)<2000'],
  },
};

export default function () {
  testGetAllPosts();
  sleep(0.5);

  testGetSinglePost();
  sleep(0.5);

  testCreatePost();
  sleep(0.5);

  testUpdatePost();
  sleep(0.5);

  testDeletePost();
}

function testGetAllPosts(): void {
  const res = get('/posts');

  assertStatus(res, 200);
  assertResponseTime(res, 2000);
  assertArrayContract(res, postContract);
}

function testGetSinglePost(): void {
  const res = get('/posts/1');

  assertStatus(res, 200);
  assertResponseTime(res, 2000);
  assertContract(res, postContract);
}

function testCreatePost(): void {
  const payload = {
    userId: 1,
    title: 'Contract test post',
    body: 'This post was created by a k6 contract test.',
  };

  const res = post('/posts', payload);

  assertStatus(res, 201);
  assertResponseTime(res, 2000);
}

function testUpdatePost(): void {
  const payload = {
    id: 1,
    userId: 1,
    title: 'Updated title',
    body: 'Updated body content.',
  };

  const res = put('/posts/1', payload);

  assertStatus(res, 200);
  assertResponseTime(res, 2000);
  assertContract(res, postContract);
}

function testDeletePost(): void {
  const res = del('/posts/1');

  assertStatus(res, 200);
  assertResponseTime(res, 2000);
}
