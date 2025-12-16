
// import React, { useState } from 'react';
// import { io } from 'socket.io-client';

// export default function App() {
//   const [token, setToken] = useState('');
//   const [msg, setMsg] = useState('');
//   const [messages, setMessages] = useState([]);

//   const socket = io('http://localhost:5000', {
//     auth: { token }
//   });

//   socket.on('receive_message', m => {
//     setMessages(prev => [...prev, m]);
//   });

//   return (
//     <div className="app">
//       <h1>Secure Chat</h1>
//       <input placeholder="Access Token" onChange={e => setToken(e.target.value)} />
//       <input placeholder="Message" onChange={e => setMsg(e.target.value)} />
//       <button onClick={() => socket.emit('send_message', msg)}>Send</button>
//       <div className="chat">
//         {messages.map((m, i) => <p key={i}>{m}</p>)}
//       </div>
//     </div>
//   );
// }
import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

export default function App() {
  const [token, setToken] = useState("");
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState([]);
  const socketRef = useRef(null);

  // 🔹 Connect socket ONLY when token is set
  const connectSocket = () => {
    if (!token) {
      alert("Please enter access token");
      return;
    }

    socketRef.current = io("http://localhost:5000", {
      auth: {
        token: `Bearer ${token}` // ✅ IMPORTANT
      }
    });

    socketRef.current.on("connect", () => {
      console.log("Socket connected");
    });

    socketRef.current.on("receive_message", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socketRef.current.on("connect_error", (err) => {
      console.error("Socket error:", err.message);
      alert("Invalid or expired token");
    });
  };

  // 🔹 Cleanup on unmount
  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const sendMessage = () => {
    if (!msg) return;
    socketRef.current.emit("send_message", msg);
    setMsg("");
  };

  return (
    <div style={styles.container}>
      <h1>Secure Chat</h1>

      <input
        style={styles.input}
        placeholder="Access Token"
        value={token}
        onChange={(e) => setToken(e.target.value)}
      />

      <button style={styles.button} onClick={connectSocket}>
        Connect
      </button>

      <input
        style={styles.input}
        placeholder="Message"
        value={msg}
        onChange={(e) => setMsg(e.target.value)}
      />

      <button style={styles.button} onClick={sendMessage}>
        Send
      </button>

      <div style={styles.chat}>
        {messages.map((m, i) => (
          <p key={i}>{m}</p>
        ))}
      </div>
    </div>
  );
}

/* Simple UI */
const styles = {
  container: {
    width: "400px",
    margin: "50px auto",
    padding: "20px",
    borderRadius: "12px",
    background: "#5c5aa7",
    color: "#fff",
    textAlign: "center"
  },
  input: {
    width: "100%",
    padding: "10px",
    margin: "10px 0",
    borderRadius: "8px",
    border: "none"
  },
  button: {
    width: "100%",
    padding: "10px",
    marginBottom: "10px",
    borderRadius: "8px",
    border: "none",
    cursor: "pointer"
  },
  chat: {
    marginTop: "15px",
    background: "#fff",
    color: "#000",
    padding: "10px",
    borderRadius: "8px",
    maxHeight: "200px",
    overflowY: "auto"
  }
};
