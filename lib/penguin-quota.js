import { neon } from '@neondatabase/serverless';

const DAILY_LIMIT = 100;
const SABAH_OFFSET = 8 * 60 * 60 * 1000;

export function quotaWindow(now = new Date()) {
  const day = new Date(now.getTime() + SABAH_OFFSET).toISOString().slice(0, 10);
  const midnight = Date.parse(day + 'T00:00:00+08:00');
  return {day, retryAt:new Date(midnight + 24 * 60 * 60 * 1000).toISOString()};
}

export async function reserveQuestion() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('Quota database unavailable');
  const sql = neon(url);
  const {day, retryAt} = quotaWindow();
  const increment = () => sql`
    INSERT INTO public.kj_penguin_daily_quota (quota_day, questions)
    VALUES (${day}::date, 1)
    ON CONFLICT (quota_day) DO UPDATE
    SET questions = kj_penguin_daily_quota.questions + 1
    WHERE kj_penguin_daily_quota.questions < ${DAILY_LIMIT}
    RETURNING questions`;
  let rows;
  try {
    rows = await increment();
  } catch (error) {
    if (error.code !== '42P01') throw error;
    // Serialize first-time provisioning across server instances.
    await sql.transaction([
      sql`SELECT pg_advisory_xact_lock(76199044)`,
      sql`CREATE TABLE IF NOT EXISTS public.kj_penguin_daily_quota (
        quota_day date PRIMARY KEY,
        questions smallint NOT NULL CHECK (questions BETWEEN 1 AND 100)
      )`
    ]);
    rows = await increment();
  }
  return {accepted:rows.length > 0, retryAt};
}
