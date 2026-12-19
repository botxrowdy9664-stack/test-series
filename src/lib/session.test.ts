import assert from 'node:assert/strict';
import test from 'node:test';
import {
  generateSessionId,
  getOrCreateSessionId,
  isValidUuid,
  SESSION_STORAGE_KEY,
} from './session';

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

test('generateSessionId returns a valid UUID', () => {
  const id = generateSessionId();
  assert.equal(isValidUuid(id), true);
});

test('getOrCreateSessionId creates once and reuses stored UUID', () => {
  const storage = createMemoryStorage();
  const first = getOrCreateSessionId(storage);
  const second = getOrCreateSessionId(storage);
  assert.equal(isValidUuid(first), true);
  assert.equal(first, second);
  assert.equal(storage.getItem(SESSION_STORAGE_KEY), first);
});

test('getOrCreateSessionId replaces corrupted value with valid UUID', () => {
  const storage = createMemoryStorage();
  storage.setItem(SESSION_STORAGE_KEY, 'not-a-uuid');
  const next = getOrCreateSessionId(storage);
  assert.equal(isValidUuid(next), true);
  assert.notEqual(next, 'not-a-uuid');
  assert.equal(storage.getItem(SESSION_STORAGE_KEY), next);
});
