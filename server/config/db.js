import mongoose from 'mongoose';

const PLACEHOLDER_TOKENS = [
  '<username>',
  '<password>',
  '<cluster-url>',
  '<real_db_username>',
  '<url_encoded_password>',
  '<real_cluster_host>',
  'YOUR_USERNAME',
  'YOUR_PASSWORD',
  'YOUR_CLUSTER',
  'your_mongodb_connection_string',
];

let listenersRegistered = false;

const registerConnectionListeners = () => {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('error', (error) => {
    console.error(`[CareerTrack DB Error] Runtime connection error: ${error.message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[CareerTrack DB] Disconnected from MongoDB.');
  });

  mongoose.connection.on('reconnected', () => {
    console.log('[CareerTrack DB] Reconnected to MongoDB.');
  });
};

const formatConnectionTroubleshootingHint = (error) => {
  const msg = error?.message || '';

  if (error?.name === 'MongoParseError') {
    return 'Check the MONGO_URI syntax in server/.env (and URL-encode special characters in your password).';
  }
  if (/auth|authentication failed|bad auth/i.test(msg)) {
    return 'Verify the MongoDB Atlas database username and password in server/.env.';
  }
  if (/ENOTFOUND|querySrv/i.test(msg)) {
    return 'Verify your MongoDB hostname and internet/DNS connectivity.';
  }
  if (error?.name === 'MongoServerSelectionError' || /timed out/i.test(msg)) {
    return 'Check MongoDB network access and ensure your database is reachable.';
  }
  return 'Check your MONGO_URI configuration in server/.env and MongoDB status.';
};

/**
 * Validates MONGO_URI (or legacy MONGODB_URI), connects Mongoose to MongoDB,
 * verifies database responsiveness via ping, and registers runtime listeners.
 */
const connectDB = async () => {
  const uri = (process.env.MONGO_URI || process.env.MONGODB_URI)?.trim();

  if (!uri) {
    throw new Error(
      'Missing MONGO_URI environment variable. Copy server/.env.example to server/.env and configure your MongoDB connection string.'
    );
  }

  if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
    throw new Error(
      'Invalid MONGO_URI format. Expected a connection string starting with mongodb:// or mongodb+srv://.'
    );
  }

  if (PLACEHOLDER_TOKENS.some((token) => uri.includes(token))) {
    throw new Error(
      'MONGO_URI in server/.env still contains placeholder values. Replace it with your MongoDB connection string.'
    );
  }

  mongoose.set('strictQuery', true);
  mongoose.set('bufferCommands', false);
  registerConnectionListeners();

  try {
    const connection = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    if (connection.connection.readyState !== 1) {
      throw new Error('Mongoose connected call completed, but readyState is not active.');
    }

    if (connection.connection.db) {
      await connection.connection.db.admin().ping();
    }

    console.log(
      `[CareerTrack DB] Connected and ping verified (${connection.connection.host}/${connection.connection.name})`
    );

    return connection;
  } catch (error) {
    const hint = formatConnectionTroubleshootingHint(error);
    throw new Error(`MongoDB connection failed: ${error.message}. ${hint}`);
  }
};

export default connectDB;
