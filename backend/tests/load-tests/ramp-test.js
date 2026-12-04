import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = (__ENV.BASE_URL || 'http://localhost:5050').replace(/\/$/, '');
const TARGET_PATH = __ENV.TARGET_PATH || '/api/tasks';

export const options = {
  stages: [
    { duration: '10s', target: 20 },   // Warm-up
    { duration: '20s', target: 100 },  // Gradual ramp-up to 100 users
    { duration: '30s', target: 100 },  // Hold steady
    { duration: '10s', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
  },
};

export default function () {
  const res = http.get(`${BASE_URL}${TARGET_PATH}`, {
    headers: {
      'Content-Type': 'application/json',
    },
  });

  check(res, {
    'status is 200 or 401': (r) => r.status === 200 || r.status === 401,
  });

  sleep(1);
}