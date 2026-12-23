function bytesToHex(bytes: ArrayBuffer | Uint8Array): string {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)
  return [...view].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2)
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16)
  }
  return bytes
}

function sameHex(left: string, right: string): boolean {
  if (left.length !== right.length) return false
  let diff = 0
  for (let index = 0; index < left.length; index += 1) {
    diff |= left.charCodeAt(index) ^ right.charCodeAt(index)
  }
  return diff === 0
}

export async function hashPassword(
  password: string,
  saltHex?: string,
): Promise<{ salt: string; hash: string }> {
  const salt = saltHex ? hexToBytes(saltHex) : crypto.getRandomValues(new Uint8Array(16))
  const text = new TextEncoder().encode(password)
  const payload = new Uint8Array(salt.length + text.length)
  payload.set(salt)
  payload.set(text, salt.length)
  const digest = await crypto.subtle.digest('SHA-256', payload)
  return { salt: bytesToHex(salt), hash: bytesToHex(digest) }
}

export async function verifyPassword(password: string, salt: string, hash: string): Promise<boolean> {
  if (!salt || !hash || !password) return false
  const next = await hashPassword(password, salt)
  return sameHex(next.hash, hash)
}
