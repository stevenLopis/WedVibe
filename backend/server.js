const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { initSocketIO } = require('./sockets');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    const server = http.createServer(app);
    initSocketIO(server);

    server.listen(PORT, () => {
      console.log(`WedVibe backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start WedVibe backend:', err.message);
    process.exit(1);
  }
};

startServer();
