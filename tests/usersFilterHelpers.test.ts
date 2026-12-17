import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isAssignedToInactiveUser,
  resolveAssigneeOption,
} from '../src/core/services/usersFilterHelpers.ts';

test('isAssignedToInactiveUser excludes unassigned records', () => {
  const activeIds = new Set(['u1']);
  assert.equal(isAssignedToInactiveUser(null, null, activeIds), false);
  assert.equal(isAssignedToInactiveUser(undefined, undefined, activeIds), false);
  assert.equal(isAssignedToInactiveUser('', { isActive: false }, activeIds), false);
});

test('isAssignedToInactiveUser trusts explicit owner.isActive before activeUserIds fallback', () => {
  const activeIds = new Set(['u1']);
  assert.equal(isAssignedToInactiveUser('u1', { isActive: false }, activeIds), true);
  assert.equal(isAssignedToInactiveUser('super-1', { isActive: true }, activeIds), false);
});

test('isAssignedToInactiveUser falls back to activeUserIds when owner omits isActive', () => {
  const activeIds = new Set(['u1']);
  assert.equal(isAssignedToInactiveUser('u1', { id: 'u1' }, activeIds), false);
  assert.equal(isAssignedToInactiveUser('u2', { id: 'u2' }, activeIds), true);
  assert.equal(isAssignedToInactiveUser('u2', undefined, activeIds), true);
});

test('resolveAssigneeOption keeps active options intact and renders inactive fallback without polluting menu', () => {
  const activeOptions = [{ value: 'u1', label: 'Ana' }];

  assert.equal(resolveAssigneeOption(null, activeOptions), null);
  assert.deepEqual(resolveAssigneeOption('u1', activeOptions), { value: 'u1', label: 'Ana' });
  assert.deepEqual(
    resolveAssigneeOption('u2', activeOptions, { id: 'u2', username: 'Carlos', role: 'executive' }, true),
    { value: 'u2', label: 'Carlos (executive) (Inactivo)' },
  );
  assert.deepEqual(
    resolveAssigneeOption('u2', activeOptions, { id: 'other', username: 'Wrong' }),
    { value: 'u2', label: 'Usuario asignado (Inactivo)' },
  );
});
