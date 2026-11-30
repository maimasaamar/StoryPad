import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { SECRET_KEY } from '../middleware/auth.js';
import { Story } from '../models/Story.js';
import { canEditStory, getStoryAccessRole } from '../utils/storyPermissions.js';

// Real-time collaboration tracking
const activeUsers = new Map(); // Track users per story
const cursorPositions = new Map(); // Track cursor positions

export const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: [
        "http://localhost:3000",
        "http://localhost:5173",
        "https://story-pad-two.vercel.app",
        "https://story-pad-git-prod-alons-projects-8fad2814.vercel.app",
        "https://*.vercel.app"
      ],
      methods: ["GET", "POST", "PUT", "DELETE"],
      credentials: true
    }
  });

  // Authenticate and identify the socket before it can join a story room
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      socket.user = jwt.verify(token, SECRET_KEY);
      next();
    } catch (error) {
      next(new Error('Invalid or expired token'));
    }
  });

  // Socket.IO connection handling
  io.on('connection', (socket) => {
    console.log('📡 User connected:', socket.id);

    // Join a story room for collaboration
    socket.on('join-story', async (data) => {
      const { storyId, username } = data;

      if (!storyId || storyId === 'new') {
        socket.emit('join-error', { message: 'Invalid story' });
        return;
      }

      try {
        const story = await Story.findById(storyId);
        if (!story) {
          socket.emit('join-error', { message: 'Story not found' });
          return;
        }

        const userId = socket.user.id;
        const role = getStoryAccessRole(story, userId);

        if (!role) {
          socket.emit('join-error', { message: 'Access denied' });
          return;
        }

        socket.join(storyId);

        // Store authenticated user info; ignore userId supplied by the client
        activeUsers.set(socket.id, { storyId, username, userId, role });

        console.log(`👤 ${username} joined story ${storyId} as ${role}`);

        // Notify others that user joined
        socket.to(storyId).emit('user-joined', {
          userId,
          username,
          role,
          socketId: socket.id
        });

        // Send current active users to the new user
        const roomUsers = Array.from(activeUsers.values())
          .filter(user => user.storyId === storyId && user.userId !== userId)
          .map(user => ({ userId: user.userId, username: user.username, role: user.role }));

        socket.emit('active-users', roomUsers);
        socket.emit('joined-story', { storyId, role });
      } catch (error) {
        console.error('Socket join story error:', error);
        socket.emit('join-error', { message: 'Unable to join story' });
      }
    });

    // Handle text changes
    socket.on('text-change', (data) => {
      const user = activeUsers.get(socket.id);
      if (user && user.role !== 'viewer') {
        console.log(`📝 Text change from ${user.username} in story ${user.storyId}`);
        // Broadcast the change to all other users in the same story
        socket.to(user.storyId).emit('text-change', {
          ...data,
          userId: user.userId,
          username: user.username
        });
      }
    });

    // Handle cursor position changes
    socket.on('cursor-change', (data) => {
      const user = activeUsers.get(socket.id);
      if (user) {
        cursorPositions.set(socket.id, data);
        // Broadcast cursor position to others
        socket.to(user.storyId).emit('cursor-change', {
          ...data,
          userId: user.userId,
          username: user.username,
          socketId: socket.id
        });
      }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      const user = activeUsers.get(socket.id);
      if (user) {
        console.log(`👋 ${user.username} left story ${user.storyId}`);
        // Notify others that user left
        socket.to(user.storyId).emit('user-left', {
          userId: user.userId,
          username: user.username,
          socketId: socket.id
        });

        activeUsers.delete(socket.id);
        cursorPositions.delete(socket.id);
      }
    });
  });

  return io;
};