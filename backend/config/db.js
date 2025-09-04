const dotenv = require('dotenv');
const memoryDb = require('./memoryDb');

// Load environment variables
dotenv.config();

// Use in-memory database for MVP
const connectDB = async () => {
  try {
    // For MVP, we're using the in-memory database
    // This can be switched to MongoDB in production
    console.log('Using in-memory database for MVP development');
    return { connection: { host: 'in-memory' } };
  } catch (err) {
    console.error(`Error initializing database: ${err.message}`);
    process.exit(1);
  }
};

// Export the memory database instance for direct access
module.exports.db = memoryDb;

module.exports = connectDB;