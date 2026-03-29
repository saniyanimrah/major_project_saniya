import { db } from "../db/sqlite.js";

const selectStatement = db.prepare(`
  SELECT value_json, expires_at
  FROM cache_entries
  WHERE cache_key = ?
`);

const upsertStatement = db.prepare(`
  INSERT INTO cache_entries (cache_key, value_json, source, expires_at)
  VALUES (@cache_key, @value_json, @source, @expires_at)
  ON CONFLICT(cache_key) DO UPDATE SET
    value_json = excluded.value_json,
    source = excluded.source,
    expires_at = excluded.expires_at
`);

export const getCachedValue = (cacheKey) => {
  const row = selectStatement.get(cacheKey);

  if (!row) {
    return null;
  }

  if (row.expires_at < Date.now()) {
    return null;
  }

  return JSON.parse(row.value_json);
};

export const setCachedValue = (cacheKey, value, source, ttlMs) => {
  upsertStatement.run({
    cache_key: cacheKey,
    value_json: JSON.stringify(value),
    source,
    expires_at: Date.now() + ttlMs,
  });
};

