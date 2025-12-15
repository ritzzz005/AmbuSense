import React, { useEffect, useState } from 'react';
import io from 'socket.io-client';
import axios from 'axios';

const socket = io("http://localhost:4000");

export default function App() {
  const [status, setStatus] = useState({});
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    socket.on("status", setStatus);
    socket.on("log", log => setLogs(l => [log, ...l]));
    axios.get("http://localhost:4000/api/logs").then(r => setLogs(r.data));
  }, []);

  return (
    <div>
      <h1>AmbuClear Dashboard</h1>
      <h2>Status: {status.action}</h2>
      <img src="http://localhost:4000/video/mjpeg" width="400"/>
      <ul>
        {logs.map((l, i) => <li key={i}>{l.type}</li>)}
      </ul>
    </div>
  );
}
