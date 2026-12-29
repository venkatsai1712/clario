import { expect, test } from 'vitest';
import express from 'express';
import request from 'supertest';

test('HTTP test dependencies load', () => {
  expect(express).toBeTypeOf('function');
  expect(request).toBeTypeOf('function');
});
