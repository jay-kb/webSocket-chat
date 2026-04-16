export function createUserManager() {
  const socketToNickname = new Map();
  const nicknames = new Set();

  function addUser(socketId, nickname) {
    const trimmed = nickname.trim();
    if (!trimmed || nicknames.has(trimmed)) {
      return false;
    }
    socketToNickname.set(socketId, trimmed);
    nicknames.add(trimmed);
    return true;
  }

  function removeUser(socketId) {
    const nickname = socketToNickname.get(socketId);
    if (nickname) {
      socketToNickname.delete(socketId);
      nicknames.delete(nickname);
    }
    return nickname || null;
  }

  function getNickname(socketId) {
    return socketToNickname.get(socketId) || null;
  }

  function getUserList() {
    return Array.from(nicknames);
  }

  function hasNickname(nickname) {
    return nicknames.has(nickname.trim());
  }

  return {
    addUser,
    removeUser,
    getNickname,
    getUserList,
    hasNickname,
  };
}
