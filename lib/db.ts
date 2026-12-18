import { neon } from "@neondatabase/serverless";

export type Instrument = {
  id: number;
  person_name: string;
  instrument_name: string;
  part_number: string;
  serial_number: string;
  photo_url: string;
  created_at: string;
};

export function getSql() {
  const connectionString = process.env.POSTGRES_URL ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Falta POSTGRES_URL (o DATABASE_URL) para conectar PostgreSQL.");
  }
  return neon(connectionString);
}

export async function initializeDatabase() {
  const sql = getSql();
  await sql`
    CREATE TABLE IF NOT EXISTS instruments (
      id SERIAL PRIMARY KEY,
      person_name VARCHAR(120) NOT NULL,
      instrument_name VARCHAR(160) NOT NULL,
      part_number VARCHAR(120) NOT NULL,
      serial_number VARCHAR(120) NOT NULL,
      photo_url TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
}
