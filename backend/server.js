const express   = require('express');
const http      = require('http');
const { Server } = require('socket.io');
const cors      = require('cors');
const dotenv    = require('dotenv');
const path      = require('path');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const app    = express();
const server = http.createServer(app);
const corsOptions = {
  origin(origin, callback) {
    callback(null, true);
  },
  credentials: true
};
const io     = new Server(server, { cors: corsOptions });

app.set('io', io);

app.use(cors(corsOptions));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.get('/api/health', (req, res) => res.json({ ok: true }));

// existing routes
app.use('/api/auth',          require('./routes/authRoutes'));
app.use('/api/profiles',      require('./routes/profileRoutes'));
app.use('/api/reviews',       require('./routes/reviewRoutes'));

// agency routes
app.use('/api/agency', require('./routes/agencyRoutes'));

// networking routes
app.use('/api/messages',      require('./routes/messageRoutes'));
app.use('/api/follow',        require('./routes/followRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

// content routes
const { castingRouter, eventRouter, blogRouter } = require('./routes/contentRoutes');
app.use('/api/casting', castingRouter);
app.use('/api/events',  eventRouter);
app.use('/api/blog',    blogRouter);

// Socket.io
io.on('connection', (socket) => {
  socket.on('join', (userId) => { if (userId) socket.join(userId); });
  socket.on('disconnect', () => {});
});

app.use((err, req, res, next) => {
  res.status(500).json({ message: err.message || 'Server Error' });
});

const PORT = process.env.PORT || 5001;
const HOST = process.env.HOST || '0.0.0.0';
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Actor Portal backend is already running on port ${PORT}. Stop the existing process first, or change PORT in backend/.env.`);
    process.exit(1);
  }

  console.error(error);
  process.exit(1);
});

server.listen(PORT, HOST, () => console.log(`Server running on ${HOST}:${PORT}`));
