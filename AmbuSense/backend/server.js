require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const Log = require('./models/Log');
const { SerialPort } = require('serialport');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(bodyParser.json({ limit: '5mb' }));

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error(err));

// ---------- Arduino ----------
let arduino = null;
if (process.env.SERIAL_PATH) {
  arduino = new SerialPort({
    path: process.env.SERIAL_PATH,
    baudRate: Number(process.env.SERIAL_BAUD)
  });
}

function sendToArduino(cmd) {
  if (arduino) arduino.write(cmd + "\n");
}

// ---------- Status ----------
let currentStatus = { action: "RED", reason: "init" };
function emitStatus(action, reason) {
  currentStatus = { action, reason };
  io.emit("status", currentStatus);
}

// ---------- MJPEG ----------
const upload = multer();
let latestFrame = null;

app.post('/api/vision/frame', upload.single('frame'), (req, res) => {
  latestFrame = req.file.buffer;
  res.json({ ok: true });
});

app.get('/video/mjpeg', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'multipart/x-mixed-replace; boundary=frame'
  });

  const interval = setInterval(() => {
    if (!latestFrame) return;
    res.write(`--frame\r\nContent-Type: image/jpeg\r\n\r\n`);
    res.write(latestFrame);
    res.write('\r\n');
  }, 100);

  req.on('close', () => clearInterval(interval));
});

// ---------- Vision Events ----------
app.post('/api/vision/event', async (req, res) => {
  const { type, confidence } = req.body;
  const log = await Log.create({ type, confidence });

  io.emit("log", log);

  if (type === "ambulance_detected") {
    emitStatus("GREEN", "ambulance_detected");
    sendToArduino("GREEN");
  }

  if (type === "ambulance_passed") {
    emitStatus("RED", "ambulance_passed");
    sendToArduino("RED");
  }

  res.json({ ok: true });
});

// ---------- Logs ----------
app.get('/api/logs', async (_, res) => {
  const logs = await Log.find().sort({ timestamp: -1 }).limit(100);
  res.json(logs);
});

app.get('/api/status', (_, res) => {
  res.json(currentStatus);
});

io.on("connection", () => console.log("Dashboard connected"));

server.listen(process.env.PORT, () =>
  console.log("Backend running on", process.env.PORT)
);
