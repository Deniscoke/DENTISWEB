/**
 * Admin authentication using Web Crypto API (works in Edge + Node.js runtimes).
 */

const COOKIE_NAME = "admin_session";
const MAX_AGE = 60 * 60 * 8; // 8 hours

function getSecret(): string {
  const s = process.env.ADMIN_SECRET;
  if (!s) throw new Error("ADMIN_SECRET is not set");
  return s;
}

/** Convert string to Uint8Array. */
function encode(str: string): Uint8Array {
  return new TextEncoder().encode(str);
}

/** Convert ArrayBuffer to hex string. */
function bufToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Get HMAC CryptoKey from secret. */
async function getKey(): Promise<CryptoKey> {
  const keyData = encode(getSecret());
  return crypto.subtle.importKey(
    "raw",
    keyData.buffer as ArrayBuffer,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

/** Create an HMAC-signed token for the admin session. */
export async function signToken(payload: string): Promise<string> {
  const key = await getKey();
  const data = encode(payload);
  const sig = await crypto.subtle.sign("HMAC", key, data.buffer as ArrayBuffer);
  return `${payload}.${bufToHex(sig)}`;
}

/** Verify HMAC-signed token. Returns payload or null. */
export async function verifyToken(token: string): Promise<string | null> {
  const dotIdx = token.lastIndexOf(".");
  if (dotIdx === -1) return null;

  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);

  // Convert hex signature to ArrayBuffer
  const sigArr = new Uint8Array(
    sig.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) || []
  );

  try {
    const key = await getKey();
    const data = encode(payload);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigArr.buffer as ArrayBuffer,
      data.buffer as ArrayBuffer
    );
    return valid ? payload : null;
  } catch {
    return null;
  }
}

/** Set the admin session cookie (call from API route). */
export async function setSessionCookie(): Promise<string> {
  const payload = `admin:${Date.now()}`;
  const token = await signToken(payload);
  return `${COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${MAX_AGE}`;
}

/** Clear the admin session cookie. */
export function clearSessionCookie(): string {
  return `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
}

/** Check if the current request has a valid admin session (for Server Components). */
export async function isAuthenticated(): Promise<boolean> {
  // Dynamic import to avoid Edge Runtime issues with next/headers
  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  return (await verifyToken(token)) !== null;
}

export { COOKIE_NAME };
