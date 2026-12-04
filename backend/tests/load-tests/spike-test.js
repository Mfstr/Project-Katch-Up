import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:5050').replace(/\/$/, '');
const TARGET_PATH = __ENV.TARGET_PATH || '/api/tasks';

const statusCounts = new Counter('http_status_codes');
const seenStatuses = new Set();

export const options = {
  stages: [
    { duration: '5s', target: 10 },
    { duration: '2s', target: 200 },
    { duration: '15s', target: 200 },
    { duration: '5s', target: 10 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<1000'],
  },
};

export default function () {
  const res = http.get(`${BASE_URL}${TARGET_PATH}`, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  statusCounts.add(1, { status: String(res.status) });

  if (res.status !== 200 && res.status !== 401 && !seenStatuses.has(res.status)) {
    seenStatuses.add(res.status);
    console.log(`Unexpected status ${res.status} on ${res.url}: ${res.body}`);
  }

  check(res, {
  'status is 200, 401, or 429': (r) =>
    r.status === 200 || r.status === 401 || r.status === 429,
});

  sleep(0.5);
}