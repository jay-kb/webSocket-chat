import { describe, it, expect, beforeEach } from 'vitest';
import { createUserManager } from './userManager.js';

describe('userManager', () => {
  let users;

  beforeEach(() => {
    users = createUserManager();
  });

  it('should have no users initially', () => {
    expect(users.getUserList()).toEqual([]);
    expect(users.hasNickname('alice')).toBe(false);
  });

  it('should add a user and retrieve nickname', () => {
    users.addUser('socket-1', 'alice');
    expect(users.getNickname('socket-1')).toBe('alice');
    expect(users.getUserList()).toContain('alice');
  });

  it('should reject duplicate nickname', () => {
    users.addUser('socket-1', 'alice');
    expect(users.addUser('socket-2', 'alice')).toBe(false);
  });

  it('should remove a user', () => {
    users.addUser('socket-1', 'alice');
    const removed = users.removeUser('socket-1');
    expect(removed).toBe('alice');
    expect(users.getUserList()).toEqual([]);
  });
});
