export function createMessageStore(options = {}) {
  const limit = options.limit ?? 200;
  const messages = [];

  function addMessage(message) {
    messages.push(message);
    if (messages.length > limit) {
      messages.shift();
    }
  }

  function getHistory() {
    return [...messages];
  }

  return {
    addMessage,
    getHistory,
  };
}
