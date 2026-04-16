import { describe, it, expect, beforeEach } from 'vitest';
import { createMessageStore } from './messageStore.js';

describe('messageStore', () => {
  let store;

  beforeEach(() => {
    store = createMessageStore({ limit: 3 });
  });

  it('should return empty history initially', () => {
    expect(store.getHistory()).toEqual([]);
  });

  it('should add and retrieve messages', () => {
    store.addMessage({ id: '1', content: 'hello' });
    expect(store.getHistory()).toHaveLength(1);
    expect(store.getHistory()[0].content).toBe('hello');
  });

  it('should enforce the limit', () => {
    store.addMessage({ id: '1', content: 'a' });
    store.addMessage({ id: '2', content: 'b' });
    store.addMessage({ id: '3', content: 'c' });
    store.addMessage({ id: '4', content: 'd' });
    const history = store.getHistory();
    expect(history).toHaveLength(3);
    expect(history[0].content).toBe('b');
  });
});
