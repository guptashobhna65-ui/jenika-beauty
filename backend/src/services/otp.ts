const otpMemoryStore = new Map<string, { code: string; expiresAt: number }>();

export function createOtp(phone: string, ttlMinutes: number) {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  otpMemoryStore.set(phone, {
    code,
    expiresAt: Date.now() + ttlMinutes * 60 * 1000
  });

  return code;
}

export function verifyOtp(phone: string, code: string) {
  const saved = otpMemoryStore.get(phone);
  if (!saved || saved.expiresAt < Date.now()) {
    otpMemoryStore.delete(phone);
    return false;
  }

  const matches = saved.code === code;
  if (matches) {
    otpMemoryStore.delete(phone);
  }

  return matches;
}
