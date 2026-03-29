import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

// Connection configuration with intelligent SSL handling
const isProduction = process.env.NODE_ENV === "production" || (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost"));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: isProduction ? { rejectUnauthorized: false } : false,
  connectionTimeoutMillis: 5000, // 5 second timeout for fail-fast
});

export const initDb = async () => {
  const client = await pool.connect();
  try {
    console.log("Initializing database tables...");
    
    // 1. Users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2. Mood entries table
    await client.query(`
      CREATE TABLE IF NOT EXISTS mood_entries (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        mood TEXT NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 3. AI responses table
    await client.query(`
      CREATE TABLE IF NOT EXISTS ai_response (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        prompt TEXT NOT NULL,
        response TEXT NOT NULL,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log("Database tables ready.");
  } catch (err) {
    console.error("Error initializing database:", err);
  } finally {
    client.release();
  }
};

export default pool;
