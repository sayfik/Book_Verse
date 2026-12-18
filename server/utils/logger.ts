type LogLevel = 'info' | 'warn' | 'error';

function sanitizeMeta(meta?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!meta) return undefined;
  const blocked = /token|secret|password|private_key|authorization|apikey/i;
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(meta)) {
    if (blocked.test(key)) {
      clean[key] = '[REDACTED]';
    } else if (value instanceof Error) {
      clean[key] = { name: value.name, message: scrubSecrets(value.message) };
    } else if (typeof value === 'string') {
      clean[key] = scrubSecrets(value);
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

function scrubSecrets(input: string): string {
  // Mask Telegram bot tokens if ever present in an error URL (e.g. /bot123456:ABC...)
  return input.replace(/\/bot[0-9]+:[A-Za-z0-9_-]+/g, '/bot[REDACTED]');
}

function emit(level: LogLevel, scope: string, message: string, meta?: Record<string, unknown>) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    scope,
    message: scrubSecrets(message),
    ...(meta ? { meta: sanitizeMeta(meta) } : {}),
  };
  const line = JSON.stringify(entry);
  if (level === 'error') {
    console.error(line);
  } else if (level === 'warn') {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  info: (scope: string, message: string, meta?: Record<string, unknown>) =>
    emit('info', scope, message, meta),
  warn: (scope: string, message: string, meta?: Record<string, unknown>) =>
    emit('warn', scope, message, meta),
  error: (scope: string, message: string, meta?: Record<string, unknown>) =>
    emit('error', scope, message, meta),
};
