import { Server } from "socket.io";

const meetingMessages = new Map();

export const connectToSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      allowedHeaders: ["*"],
      credentials: true,
    },
  });

  const leaveMeeting = (socket) => {
    const room = socket.data.meetingRoom;
    if (!room) return;

    socket.to(room).emit("user-left", socket.id);
    socket.leave(room);
    socket.data.meetingRoom = null;
  };

  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on("join-call", async (requestedRoomId) => {
      if (typeof requestedRoomId !== "string" || !requestedRoomId.trim()) {
        socket.emit("meeting-error", { message: "A meeting code is required." });
        return;
      }

      const room = `meeting:${requestedRoomId.trim()}`;
      if (socket.data.meetingRoom === room) return;
      leaveMeeting(socket);

      socket.data.meetingRoom = room;
      await socket.join(room);
      const participants = await io.in(room).fetchSockets();
      const existingPeerIds = participants
        .filter((participant) => participant.id !== socket.id)
        .map((participant) => participant.id);

      socket.emit("existing-peers", existingPeerIds);
      socket.to(room).emit("user-joined", socket.id);

      for (const chatMessage of meetingMessages.get(room) ?? []) {
        socket.emit("chat-message", chatMessage);
      }
      console.log(
        `Socket ${socket.id} joined ${room} (${existingPeerIds.length} existing participants)`,
      );
    });

    socket.on("signal", (toId, signal) => {
      const room = socket.data.meetingRoom;
      const recipient = io.sockets.sockets.get(toId);
      if (
        !room ||
        !recipient ||
        !recipient.rooms.has(room) ||
        !signal ||
        typeof signal !== "object"
      ) {
        console.warn(`Rejected signaling message from ${socket.id} to ${toId}`);
        return;
      }

      recipient.emit("signal", socket.id, signal);
    });

    socket.on("chat-message", (payload) => {
      const room = socket.data.meetingRoom;
      if (
        !room ||
        !payload ||
        typeof payload.id !== "string" ||
        typeof payload.data !== "string" ||
        typeof payload.sender !== "string"
      ) {
        console.warn(`Rejected invalid chat message from ${socket.id}`);
        return;
      }

      const data = payload.data.trim();
      if (!data) return;
      const roomMessages = meetingMessages.get(room) ?? [];
      if (roomMessages.some((chatMessage) => chatMessage.id === payload.id)) return;

      const chatMessage = {
        id: payload.id,
        data,
        sender: payload.sender.trim() || "Participant",
        senderId: socket.id,
        createdAt: Date.now(),
      };
      roomMessages.push(chatMessage);
      meetingMessages.set(room, roomMessages);
      io.to(room).emit("chat-message", chatMessage);
      console.log(`Chat message in ${room} from ${chatMessage.sender}`);
    });

    socket.on("leave-call", () => leaveMeeting(socket));
    socket.on("disconnect", (reason) => {
      leaveMeeting(socket);
      console.log(`Socket disconnected: ${socket.id} (${reason})`);
    });
  });

  return io;
};
