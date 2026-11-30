'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadConfig } = require('../lib/config.js');

const REQUIRED = {
  AWS_ACCOUNT: '123456789012',
  AWS_REGION: 'eu-west-1',
  PHOTO_BUCKET: 'my-photo-bucket',
  COGNITO_USER_POOL_ID: 'eu-west-1_AbCdEfGhI',
  COGNITO_USER_POOL_CLIENT_ID: 'exampleclientid1234567890ab',
  COGNITO_DOMAIN: 'my-prefix.auth.eu-west-1.amazoncognito.com',
};
const CERT = 'arn:aws:acm:us-east-1:123456789012:certificate/00000000-0000-0000-0000-000000000000';

// `file` points nowhere, so a developer's own lawt.env never leaks into a test.
const load = (extra) => loadConfig({ env: { ...REQUIRED, ...extra }, file: '/nonexistent/lawt.env' });

test('no custom domain by default', () => {
  const cfg = load({});
  assert.equal(cfg.FRONTEND_DOMAIN, '');
  assert.equal(cfg.FRONTEND_CERT_ARN, '');
});

test('accepts a domain with its certificate', () => {
  const cfg = load({ FRONTEND_DOMAIN: 'photos.example.com', FRONTEND_CERT_ARN: CERT });
  assert.equal(cfg.FRONTEND_DOMAIN, 'photos.example.com');
  assert.equal(cfg.FRONTEND_CERT_ARN, CERT);
});

test('rejects one setting without the other', () => {
  assert.throws(() => load({ FRONTEND_DOMAIN: 'photos.example.com' }), /both/);
  assert.throws(() => load({ FRONTEND_CERT_ARN: CERT }), /both/);
});

test('rejects anything but a lower-case host name', () => {
  const bad = [
    'https://photos.example.com',
    'photos.example.com/',
    'photos.example.com ',
    'Photos.example.com',
    '*.example.com',
    'localhost',
  ];
  for (const domain of bad) {
    assert.throws(() => load({ FRONTEND_DOMAIN: domain, FRONTEND_CERT_ARN: CERT }), /host name/, domain);
  }
});
