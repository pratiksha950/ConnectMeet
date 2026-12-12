import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import { Badge, Button, IconButton, TextField } from "@mui/material";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import CallEndIcon from "@mui/icons-material/CallEnd";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import ScreenShareIcon from "@mui/icons-material/ScreenShare";
import StopScreenShareIcon from "@mui/icons-material/StopScreenShare";
import ChatIcon from "@mui/icons-material/Chat";
import styles from "../styles/videoComponent.module.css";
import server from "../environment";

const peerConfigConnections = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

const createId = () =>
  globalThis.crypto?.randomUUID?.() ??
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function VideoMeetComponent() {
  const [roomId] = useState(() => {
    const url = new URL(window.location.href);
    let id = url.searchParams.get("room")?.trim();
    if (!id) {
      id = createId();
      url.searchParams.set("room", id);
      window.history.replaceState(null, "", url);
    }
    return id;
  });
  const [username, setUsername] = useState("");
  const [askForUsername, setAskForUsername] = useState(true);
  const [connected, setConnected] = useState(false);
  const [mediaError, setMediaError] = useState("");
  const [video, setVideo] = useState(true);
  const [audio, setAudio] = useState(true);
  const [screen, setScreen] = useState(false);
  const [screenAvailable] = useState(() =>
    Boolean(navigator.mediaDevices?.getDisplayMedia),
  );
  const [showChat, setShowChat] = useState(true);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [newMessages, setNewMessages] = useState(0);
  const [videos, setVideos] = useState([]);

  const socketRef = useRef(null);
  const socketIdRef = useRef(null);
  const [socketId, setSocketId] = useState(null);
  const localVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const peerConnectionsRef = useRef(new Map());
  const pendingCandidatesRef = useRef(new Map());
  const seenMessagesRef = useRef(new Set());
  const chatDisplayRef = useRef(null);
  const usernameRef = useRef("");

  useEffect(() => {
    if (localVideoRef.current && localStreamRef.current) {
      localVideoRef.current.srcObject =
        screenStreamRef.current ?? localStreamRef.current;
    }
  }, [askForUsername, connected]);

  useEffect(() => {
    if (chatDisplayRef.current) {
      chatDisplayRef.current.scrollTop = chatDisplayRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (!connected) return undefined;

    const socket = io(server, { autoConnect: false });
    socketRef.current = socket;
    const peerConnections = peerConnectionsRef.current;
    const pendingCandidates = pendingCandidatesRef.current;

    const removePeer = (peerId) => {
      const peerConnection = peerConnections.get(peerId);
      if (peerConnection) {
        peerConnection.ontrack = null;
        peerConnection.onicecandidate = null;
        peerConnection.close();
        peerConnections.delete(peerId);
      }
      pendingCandidates.delete(peerId);
      setVideos((current) => current.filter((entry) => entry.socketId !== peerId));
    };

    const sendSignal = (peerId, signal) => {
      if (socket.connected) socket.emit("signal", peerId, signal);
    };

    const createPeerConnection = async (peerId, createOffer = false) => {
      const existingConnection = peerConnections.get(peerId);
      if (existingConnection) return existingConnection;

      const peerConnection = new RTCPeerConnection(peerConfigConnections);
      peerConnections.set(peerId, peerConnection);

      localStreamRef.current?.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStreamRef.current);
      });

      const screenTrack = screenStreamRef.current?.getVideoTracks()[0];
      if (screenTrack) {
        const videoSender = peerConnection
          .getSenders()
          .find((sender) => sender.track?.kind === "video");
        if (videoSender) await videoSender.replaceTrack(screenTrack);
      }

      peerConnection.ontrack = (event) => {
        const remoteStream =
          event.streams[0] ?? new MediaStream([event.track]);
        setVideos((current) => {
          const existing = current.find((entry) => entry.socketId === peerId);
          if (existing) {
            return current.map((entry) =>
              entry.socketId === peerId
                ? { ...entry, stream: remoteStream }
                : entry,
            );
          }
          return [...current, { socketId: peerId, stream: remoteStream }];
        });
      };

      peerConnection.onicecandidate = (event) => {
        if (event.candidate) sendSignal(peerId, { ice: event.candidate });
      };

      peerConnection.onconnectionstatechange = () => {
        if (peerConnection.connectionState === "failed") {
          console.error(`WebRTC connection failed for participant ${peerId}`);
          removePeer(peerId);
        }
      };

      if (createOffer) {
        try {
          const offer = await peerConnection.createOffer();
          await peerConnection.setLocalDescription(offer);
          sendSignal(peerId, { sdp: peerConnection.localDescription });
        } catch (error) {
          console.error(`Could not create offer for participant ${peerId}`, error);
          removePeer(peerId);
        }
      }

      return peerConnection;
    };

    const handleSignal = async (fromId, signal) => {
      try {
        const peerConnection = await createPeerConnection(fromId);
        if (signal?.sdp) {
          await peerConnection.setRemoteDescription(
            new RTCSessionDescription(signal.sdp),
          );
          const queuedCandidates = pendingCandidates.get(fromId) ?? [];
          pendingCandidates.delete(fromId);
          for (const candidate of queuedCandidates) {
            await peerConnection.addIceCandidate(
              new RTCIceCandidate(candidate),
            );
          }

          if (signal.sdp.type === "offer") {
            const answer = await peerConnection.createAnswer();
            await peerConnection.setLocalDescription(answer);
            sendSignal(fromId, { sdp: peerConnection.localDescription });
          }
        } else if (signal?.ice) {
          if (peerConnection.remoteDescription) {
            await peerConnection.addIceCandidate(
              new RTCIceCandidate(signal.ice),
            );
          } else {
            const queuedCandidates = pendingCandidates.get(fromId) ?? [];
            queuedCandidates.push(signal.ice);
            pendingCandidates.set(fromId, queuedCandidates);
          }
        }
      } catch (error) {
        console.error(`Could not process signal from participant ${fromId}`, error);
      }
    };

    const handleChatMessage = (chatMessage) => {
      if (!chatMessage?.id || seenMessagesRef.current.has(chatMessage.id)) return;
      seenMessagesRef.current.add(chatMessage.id);
      setMessages((current) => [...current, chatMessage]);
      if (chatMessage.senderId !== socketIdRef.current) {
        setNewMessages((count) => count + 1);
      }
    };

    const handleConnect = () => {
      socketIdRef.current = socket.id;
      setSocketId(socket.id);
      socket.emit("join-call", roomId);
    };

    socket.on("connect", handleConnect);
    socket.on("signal", handleSignal);
    socket.on("existing-peers", (peerIds) => {
      peerIds.forEach((peerId) => {
        void createPeerConnection(peerId, true);
      });
    });
    socket.on("user-joined", (peerId) => {
      void createPeerConnection(peerId);
    });
    socket.on("user-left", removePeer);
    socket.on("chat-message", handleChatMessage);
    socket.on("meeting-error", ({ message: errorMessage }) => {
      setMediaError(errorMessage || "Unable to join this meeting.");
    });
    socket.on("connect_error", (error) => {
      console.error("Could not connect to the meeting server", error);
      setMediaError("Could not connect to the meeting server. Please try again.");
    });
    socket.on("disconnect", (reason) => {
      console.warn("Meeting socket disconnected", reason);
      peerConnections.forEach((peerConnection) =>
        peerConnection.close(),
      );
      peerConnections.clear();
      pendingCandidates.clear();
      setVideos([]);
    });

    socket.connect();

    return () => {
      socket.emit("leave-call");
      socket.disconnect();
      peerConnections.forEach((peerConnection) =>
        peerConnection.close(),
      );
      peerConnections.clear();
      pendingCandidates.clear();
      socketRef.current = null;
      socketIdRef.current = null;
    };
  }, [connected, roomId]);

  useEffect(
    () => () => {
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      screenStreamRef.current?.getTracks().forEach((track) => track.stop());
    },
    [],
  );

  const connect = async () => {
    const name = username.trim();
    if (!name) {
      setMediaError("Enter your name to join the meeting.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setMediaError("Camera and microphone access is not available in this browser.");
      return;
    }

    setMediaError("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      localStreamRef.current = stream;
      usernameRef.current = name;
      setUsername(name);
      setVideo(stream.getVideoTracks().length > 0);
      setAudio(stream.getAudioTracks().length > 0);
      setAskForUsername(false);
      setConnected(true);
    } catch (error) {
      console.error("Could not access camera or microphone", error);
      setMediaError(
        error.name === "NotAllowedError"
          ? "Allow camera and microphone access in your browser to join."
          : "Could not start your camera and microphone. Check that they are available and try again.",
      );
    }
  };

  const handleVideo = () => {
    const nextEnabled = !video;
    localStreamRef.current
      ?.getVideoTracks()
      .forEach((track) => (track.enabled = nextEnabled));
    setVideo(nextEnabled);
  };

  const handleAudio = () => {
    const nextEnabled = !audio;
    localStreamRef.current
      ?.getAudioTracks()
      .forEach((track) => (track.enabled = nextEnabled));
    setAudio(nextEnabled);
  };

  const stopScreenSharing = async () => {
    const screenStream = screenStreamRef.current;
    if (!screenStream) return;

    screenStreamRef.current = null;
    screenStream.getTracks().forEach((track) => {
      track.onended = null;
      track.stop();
    });
    const cameraTrack = localStreamRef.current?.getVideoTracks()[0] ?? null;
    for (const peerConnection of peerConnectionsRef.current.values()) {
      const videoSender = peerConnection
        .getSenders()
        .find((sender) => sender.track?.kind === "video");
      if (videoSender) await videoSender.replaceTrack(cameraTrack);
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
    }
    setScreen(false);
  };

  const handleScreen = async () => {
    if (screen) {
      await stopScreenSharing();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
      });
      screenStreamRef.current = stream;
      const screenTrack = stream.getVideoTracks()[0];
      if (!screenTrack) {
        await stopScreenSharing();
        return;
      }
      screenTrack.onended = () => {
        void stopScreenSharing();
      };
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      for (const peerConnection of peerConnectionsRef.current.values()) {
        const videoSender = peerConnection
          .getSenders()
          .find((sender) => sender.track?.kind === "video");
        if (videoSender) await videoSender.replaceTrack(screenTrack);
      }
      setScreen(true);
    } catch (error) {
      console.error("Could not share the screen", error);
      setMediaError("Screen sharing was not started.");
    }
  };

  const sendMessage = (event) => {
    event.preventDefault();
    const text = message.trim();
    if (!text || !socketRef.current?.connected) return;
    socketRef.current.emit("chat-message", {
      id: createId(),
      data: text,
      sender: usernameRef.current,
    });
    setMessage("");
  };

  const handleEndCall = () => {
    socketRef.current?.emit("leave-call");
    setConnected(false);
    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    screenStreamRef.current?.getTracks().forEach((track) => track.stop());
    window.location.href = "/";
  };

  const toggleChat = () => {
    setShowChat((visible) => !visible);
    setNewMessages(0);
  };

  return (
    <div>
      {askForUsername ? (
        <div>
          <div className={styles.centerBox}>
            <h2 className={styles.heading}>Welcome</h2>
            <p className={styles.subHeading}>Enter your name to join the meeting</p>
            <p className={styles.subHeading}>Meeting code: {roomId}</p>
          </div>
          <div className={styles.formContainer}>
            <TextField
              label="Username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") void connect();
              }}
            />
            <Button variant="contained" onClick={() => void connect()}>
              Connect
            </Button>
            {mediaError && <p role="alert">{mediaError}</p>}
          </div>
          <div className={styles.videoContainer}>
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className={styles.video}
            />
          </div>
        </div>
      ) : (
        <div className={styles.meetVideoContainer}>
          {showChat && (
            <div className={styles.chatRoom}>
              <div className={styles.chatContainer}>
                <h1>Chat</h1>
                <div className={styles.chattingDisplay} ref={chatDisplayRef}>
                  {messages.length > 0 ? (
                    messages.map((item) => (
                      <div
                        key={item.id}
                        className={
                          item.senderId === socketId
                            ? styles.sentMessage
                            : styles.receivedMessage
                        }
                      >
                        <p className={styles.messageSender}>{item.sender}</p>
                        <p>{item.data}</p>
                      </div>
                    ))
                  ) : (
                    <p>No Messages Yet</p>
                  )}
                </div>
                <form className={styles.chattingArea} onSubmit={sendMessage}>
                  <TextField
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    label="Enter Your chat"
                    size="small"
                    fullWidth
                  />
                  <Button type="submit" variant="contained" disabled={!message.trim()}>
                    Send
                  </Button>
                </form>
              </div>
            </div>
          )}

          <div className={styles.buttonContainers}>
            <IconButton onClick={handleVideo} style={{ color: "black" }}>
              {video ? <VideocamIcon /> : <VideocamOffIcon />}
            </IconButton>
            <IconButton onClick={handleEndCall} style={{ color: "red" }}>
              <CallEndIcon />
            </IconButton>
            <IconButton onClick={handleAudio} style={{ color: "black" }}>
              {audio ? <MicIcon /> : <MicOffIcon />}
            </IconButton>
            {screenAvailable && (
              <IconButton onClick={() => void handleScreen()} style={{ color: "black" }}>
                {screen ? <StopScreenShareIcon /> : <ScreenShareIcon />}
              </IconButton>
            )}
            <Badge badgeContent={newMessages} max={999} color="secondary">
              <IconButton onClick={toggleChat} style={{ color: "black" }}>
                <ChatIcon />
              </IconButton>
            </Badge>
          </div>

          <video
            className={styles.meetUserVideo}
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
          />

          <div className={styles.conferenceView}>
            {videos.length === 0 ? (
              <p>Waiting for another participant...</p>
            ) : (
              videos.map((participant) => (
                <div key={participant.socketId}>
                  <video
                    data-socket={participant.socketId}
                    ref={(element) => {
                      if (element && participant.stream) {
                        element.srcObject = participant.stream;
                      }
                    }}
                    autoPlay
                    playsInline
                  />
                </div>
              ))
            )}
          </div>
          {mediaError && <p role="alert">{mediaError}</p>}
        </div>
      )}
    </div>
  );
}
