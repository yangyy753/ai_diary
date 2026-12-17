/**
 * Key-value port for the diary blob.
 * Browser: localStorage. write() must persist locally before it resolves,
 * so a page hide still keeps the latest text.
 * A mini program can implement the same port with wx storage.
 * A later sync layer can wrap this port; the document shape stays in domain/.
 */
export interface TextStore {
  read(key: string): Promise<string | null>
  write(key: string, value: string): Promise<void>
  remove(key: string): Promise<void>
}

export const STORAGE_KEY = 'suye.diary.v1'
export const BACKUP_KEY = 'suye.diary.backup.v1'

export function createTextStore(): { store: TextStore; persistent: boolean } {
  try {
    const probe = '__suye_probe__'
    window.localStorage.setItem(probe, '1')
    window.localStorage.removeItem(probe)
    return { store: browserStore(), persistent: true }
  } catch {
    return { store: memoryStore(), persistent: false }
  }
}

function browserStore(): TextStore {
  return {
    async read(key) {
      try {
        return window.localStorage.getItem(key)
      } catch {
        return null
      }
    },
    async write(key, value) {
      window.localStorage.setItem(key, value)
    },
    async remove(key) {
      window.localStorage.removeItem(key)
    },
  }
}

export function memoryStore(): TextStore {
  const data = new Map<string, string>()
  return {
    async read(key) {
      return data.get(key) ?? null
    },
    async write(key, value) {
      data.set(key, value)
    },
    async remove(key) {
      data.delete(key)
    },
  }
}

export function downloadTextFile(filename: string, text: string): void {
  const blob = new Blob([text], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
