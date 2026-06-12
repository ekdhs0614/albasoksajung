import io from 'socket.io-client';

let socket = null;
const socketListeners = new Map();

export const initializeSocket = () => {
  if (socket) return socket;

  const socketUrl = import.meta.env.VITE_SOCKET_URL || 'https://snap--jkkx-oaqat.ap-northeast-2.arkain.site';
  
  console.log('🔌 Socket.io 초기화 시작:', socketUrl);

  socket = io(socketUrl, {
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5,
    transports: ['websocket', 'polling']
  });

  socket.on('connect', () => {
    console.log('✅ Socket.io 연결됨:', socket.id);
  });

  socket.on('disconnect', () => {
    console.log('❌ Socket.io 연결 해제');
  });

  socket.on('connect_error', (error) => {
    console.error('🚨 Socket.io 연결 에러:', error);
  });

  // 전역 이벤트 등록
  socket.on('new-verification', (data) => {
    console.log('📢 전역 new-verification 이벤트:', data);
    // 모든 리스너에게 알림
    socketListeners.forEach((callback, key) => {
      if (key.startsWith('new-verification-')) {
        callback(data);
      }
    });
  });

  socket.on('verification-updated', (data) => {
    console.log('📢 전역 verification-updated 이벤트:', data);
    socketListeners.forEach((callback, key) => {
      if (key.startsWith('verification-updated-')) {
        callback(data);
      }
    });
  });

  return socket;
};

export const getSocket = () => {
  if (!socket) {
    return initializeSocket();
  }
  return socket;
};

export const joinOwnerNotifications = (ownerId) => {
  const socket = getSocket();
  console.log('👔 사장님 알림 채널 참여:', ownerId);
  socket.emit('join-owner-notifications', ownerId);
};

export const joinUserNotifications = (userId) => {
  const socket = getSocket();
  console.log('👤 사용자 알림 채널 참여:', userId);
  socket.emit('join-user-notifications', userId);
};

export const onNewVerification = (callback, id = 'default') => {
  const socket = getSocket();
  const key = `new-verification-${id}`;
  socketListeners.set(key, callback);
  console.log('🎧 new-verification 리스너 등록:', key);
  
  // 직접 리스너도 등록
  socket.on('new-verification', callback);
  
  return () => {
    socketListeners.delete(key);
  };
};

export const onVerificationUpdated = (callback, id = 'default') => {
  const socket = getSocket();
  const key = `verification-updated-${id}`;
  socketListeners.set(key, callback);
  console.log('🎧 verification-updated 리스너 등록:', key);
  
  // 직접 리스너도 등록
  socket.on('verification-updated', callback);
  
  return () => {
    socketListeners.delete(key);
  };
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    socketListeners.clear();
  }
};
