import { io } from "socket.io-client";

export const initSocket = async () => {
  const options = {
    'force new connection': true,
    reconnectionAttempts: Infinity, // 'reconnectionAttempt' typo fix
    timeout: 10000,
    transports: ['websocket']
  };

  // import.meta.env.VITE_BASE_URL ka use
  return io(import.meta.env.VITE_BASE_URL, options);
};
