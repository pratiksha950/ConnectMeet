import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";
import {
  ArrowForwardRounded,
  CallEndRounded,
  ChatBubbleRounded,
  CloseRounded,
  ContentCopyRounded,
  GroupsRounded,
  MicOffRounded,
  MicRounded,
  PresentToAllRounded,
  VideocamOffRounded,
  VideocamRounded,
} from "@mui/icons-material";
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
  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [copied, setCopied] = useState(false);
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
  const copyTimerRef = useRef(null);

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
      socketIdRef.current = null;
      setSocketId(null);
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
      window.clearTimeout(copyTimerRef.current);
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

  const copyMeetingId = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard access is unavailable in this browser.");
      }
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      console.error("Could not copy the meeting ID", error);
      setMediaError("Could not copy the meeting ID. You can select and copy it manually.");
    }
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
    setShowParticipants(false);
    setNewMessages(0);
  };

  const toggleParticipants = () => {
    setShowParticipants((visible) => !visible);
    setShowChat(false);
  };

  const participantCount = videos.length + 1;
  const videoGridLayout =
    participantCount === 1
      ? styles.videoGridOne
      : participantCount <= 4
        ? styles.videoGridTwoToFour
        : participantCount <= 9
          ? styles.videoGridFiveToNine
          : styles.videoGridMany;

  return (
    <main className={styles.meetingPage}>
      {askForUsername ? (
        <section className={styles.prejoin}>
          <div className={styles.prejoinCard}>
            <div className={styles.prejoinCopy}>
              <span className={styles.brandLabel}><VideocamRounded /> ConnectMeet</span>
              <span className={styles.eyebrow}>Your room is ready</span>
              <h1>Make yourself<br />at home.</h1>
              <p>Choose how you’ll appear, then join the conversation.</p>
              <form className={styles.prejoinForm} onSubmit={(event) => { event.preventDefault(); void connect(); }}>
                <label htmlFor="meeting-display-name">Your name</label>
                <input
                  id="meeting-display-name"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Enter your name"
                  autoComplete="name"
                  required
                />
                <div className={styles.prejoinRoom}>
                  <span>Meeting ID</span>
                  <strong>{roomId}</strong>
                </div>
                {mediaError && <p className={styles.meetingError} role="alert">{mediaError}</p>}
                <button className={styles.joinButton} type="submit">
                  Join meeting <VideocamRounded />
                </button>
                <p className={styles.permissionNote}>Your browser will ask for camera and microphone access.</p>
              </form>
            </div>
            <div className={styles.prejoinPreview}>
              <div className={styles.previewStatus}><span /> Camera preview</div>
              <div className={styles.localPreview}>
                <video ref={localVideoRef} autoPlay muted playsInline />
                <div className={styles.cameraPlaceholder}><VideocamOffRounded /><span>Your preview appears here</span></div>
                <span className={styles.previewName}>{username.trim() || "You"}</span>
              </div>
              <div className={styles.previewPrivacy}><span><MicRounded /></span><span><VideocamRounded /></span><p>Your video is only shared after you join.</p></div>
            </div>
          </div>
        </section>
      ) : (
        <section className={styles.meetingRoom}>
          <header className={styles.meetingHeader}>
            <a className={styles.meetingBrand} href="/" aria-label="ConnectMeet home">
              <span><VideocamRounded /></span> ConnectMeet
            </a>
            <div className={styles.meetingRoomInfo}>
              <span className={styles.roomLabel}>Meeting room</span>
              <strong>{roomId}</strong>
              <button type="button" className={styles.copyButton} onClick={() => void copyMeetingId()} aria-label="Copy meeting ID">
                {copied ? "Copied" : <ContentCopyRounded />}
              </button>
            </div>
            <div className={styles.connectionStatus}>
              <span className={socketId ? styles.statusConnected : styles.statusConnecting} />
              {socketId ? "Connected" : "Connecting"}
            </div>
          </header>

          <div className={styles.meetingBody}>
            <div className={styles.meetingStage}>
              <div className={styles.stageHeading}>
                <div><h1>Your conversation</h1><p>{videos.length + 1} {videos.length === 0 ? "participant" : "participants"}</p></div>
                <span className={`${styles.stageLive} ${socketId ? "" : styles.stageConnecting}`}><i /> {socketId ? "Live" : "Connecting"}</span>
              </div>
              {videos.length === 0 && (
                <div className={styles.waitingCard}>
                  <span className={styles.waitingIcon}><GroupsRounded /></span>
                  <div><h2>Waiting for others to join</h2><p>Share the meeting ID to bring everyone together.</p></div>
                  <button type="button" onClick={() => void copyMeetingId()}>{copied ? "Copied to clipboard" : "Copy meeting ID"} <ContentCopyRounded /></button>
                </div>
              )}
              <div className={`${styles.videoGrid} ${videoGridLayout}`}>
                {videos.map((participant) => (
                  <article className={styles.participantTile} key={participant.socketId}>
                    <video
                      data-socket={participant.socketId}
                      ref={(element) => {
                        if (element && participant.stream) element.srcObject = participant.stream;
                      }}
                      autoPlay
                      playsInline
                    />
                    <span className={styles.participantName}><i /> Guest participant</span>
                  </article>
                ))}
                <article className={`${styles.participantTile} ${styles.localTile}`}>
                  <video ref={localVideoRef} autoPlay muted playsInline />
                  {!video && <div className={styles.cameraOffOverlay}><VideocamOffRounded /><span>Camera is off</span></div>}
                  <span className={styles.participantName}><i /> {username || "You"} (you) {audio ? <MicRounded /> : <MicOffRounded />}</span>
                </article>
              </div>
              {mediaError && <p className={styles.meetingError} role="alert">{mediaError}</p>}
              <div className={styles.controlDock}>
                <button type="button" className={audio ? styles.controlButton : `${styles.controlButton} ${styles.controlDisabled}`} onClick={handleAudio} aria-label={audio ? "Mute microphone" : "Unmute microphone"}>
                  {audio ? <MicRounded /> : <MicOffRounded />}<span>{audio ? "Mute" : "Unmute"}</span>
                </button>
                <button type="button" className={video ? styles.controlButton : `${styles.controlButton} ${styles.controlDisabled}`} onClick={handleVideo} aria-label={video ? "Turn camera off" : "Turn camera on"}>
                  {video ? <VideocamRounded /> : <VideocamOffRounded />}<span>{video ? "Camera" : "Camera off"}</span>
                </button>
                {screenAvailable && (
                  <button type="button" className={screen ? `${styles.controlButton} ${styles.controlActive}` : styles.controlButton} onClick={() => void handleScreen()} aria-label={screen ? "Stop sharing screen" : "Share screen"}>
                    <PresentToAllRounded /><span>{screen ? "Stop share" : "Share"}</span>
                  </button>
                )}
                <button type="button" className={showParticipants ? `${styles.controlButton} ${styles.controlActive}` : styles.controlButton} onClick={toggleParticipants} aria-label="Toggle participants">
                  <GroupsRounded /><span>People</span><b>{videos.length + 1}</b>
                </button>
                <button type="button" className={showChat ? `${styles.controlButton} ${styles.controlActive}` : styles.controlButton} onClick={toggleChat} aria-label="Toggle chat">
                  <ChatBubbleRounded /><span>Chat</span>{newMessages > 0 && <b>{newMessages}</b>}
                </button>
                <button type="button" className={`${styles.controlButton} ${styles.leaveButton}`} onClick={handleEndCall} aria-label="Leave meeting">
                  <CallEndRounded /><span>Leave</span>
                </button>
              </div>
            </div>

            {(showChat || showParticipants) && (
              <aside className={styles.sidePanel}>
                <div className={styles.panelHeader}>
                  <div><h2>{showChat ? "In-call messages" : "People"}</h2><p>{showChat ? "Keep the conversation going" : `${videos.length + 1} in this room`}</p></div>
                  <button type="button" onClick={() => { setShowChat(false); setShowParticipants(false); }} aria-label="Close panel"><CloseRounded /></button>
                </div>
                {showChat ? (
                  <>
                    <div className={styles.chatMessages} ref={chatDisplayRef} aria-live="polite">
                      {messages.length > 0 ? messages.map((item) => (
                        <article key={item.id} className={item.senderId === socketId ? styles.messageOwn : styles.messageOther}>
                          <span>{item.senderId === socketId ? "You" : item.sender}</span><p>{item.data}</p>
                        </article>
                      )) : <div className={styles.emptyChat}><ChatBubbleRounded /><p>No messages yet</p><span>Say hello to everyone in the room.</span></div>}
                    </div>
                    <form className={styles.chatForm} onSubmit={sendMessage}>
                      <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Write a message…" aria-label="Write a chat message" />
                      <button type="submit" disabled={!message.trim() || !socketId} aria-label="Send message"><ArrowForwardRounded /></button>
                    </form>
                  </>
                ) : (
                  <div className={styles.peopleList}>
                    <div className={styles.peopleGroupLabel}>IN THIS MEETING</div>
                    <div className={styles.personRow}><span className={styles.personAvatar}>{username.charAt(0).toUpperCase() || "Y"}</span><span>{username || "You"} (you)</span><i>Host</i></div>
                    {videos.map((participant) => (
                      <div className={styles.personRow} key={participant.socketId}><span className={styles.personAvatar}>{participant.socketId.charAt(0).toUpperCase()}</span><span>Guest participant</span><i>Here</i></div>
                    ))}
                  </div>
                )}
              </aside>
            )}
          </div>
          <footer className={styles.meetingFooter}><span>ConnectMeet</span><span>Your conversations stay yours.</span></footer>
        </section>
      )}
    </main>
  );
}
