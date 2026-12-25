import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12; // Standard 96-bit nonce for AES-GCM
const AUTH_TAG_BYTES = 16; // 128-bit authentication tag
const HEX_KEY_PATTERN = /^[0-9a-fA-F]{64}$/;

/** Reads and validates the 32-byte (64 hex chars) server-only encryption key. */
function getSecretKey(): Buffer {
  const hex = process.env.ENCRYPTION_SECRET_KEY?.trim();
  if (!hex || !HEX_KEY_PATTERN.test(hex)) {
    throw new Error(
      "Missing or invalid ENCRYPTION_SECRET_KEY. Add a 64-char hex key to .env.local " +
      '(generate with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))").'
    );
  }
  return Buffer.from(hex, "hex"); // get raw bytes
}

/** Encrypts plaintext using AES-256-GCM into a cookie-safe base64url token. */
export function encryptSecret(plaintext: string): string {
  const key = getSecretKey();
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, iv);

  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"), // encrypted plaintext such as dbUri
    cipher.final(),                   // the last buffer 
  ]);
  const authTag = cipher.getAuthTag();

  return [
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

/** Decrypts a token created by encryptSecret. Returns null if invalid or tampered. */
export function decryptSecret(token: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const key = getSecretKey();
    const iv = Buffer.from(parts[0], "base64url");
    const authTag = Buffer.from(parts[1], "base64url");
    const ciphertext = Buffer.from(parts[2], "base64url");

    if (iv.length !== IV_BYTES || authTag.length !== AUTH_TAG_BYTES) {
      return null;
    }

    const decipher = createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);
    return decrypted.toString("utf8");
  } catch {
    return null;
  }
}

/** Scrubs credentials in any DB URI string (e.g., error messages or server logs). */
export function maskDatabaseUri(text: string): string {
  return text.replace(/([a-zA-Z][a-zA-Z0-9+.-]*:\/\/)([^@\s/]+)@/g, "$1***:***@");
}
