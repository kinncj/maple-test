import '@testing-library/jest-dom'

// Vitest 4 + Node 26 conflict: Node 26 has a built-in `localStorage` that
// does not work in test environments. Replace it with an in-memory mock that
// behaves like the Web Storage API (getItem/setItem/removeItem/clear/key/length).
class LocalStorageMock {
  private store: Record<string, string> = {}

  get length(): number {
    return Object.keys(this.store).length
  }

  clear(): void {
    this.store = {}
  }

  getItem(key: string): string | null {
    return Object.prototype.hasOwnProperty.call(this.store, key)
      ? this.store[key]
      : null
  }

  setItem(key: string, value: string): void {
    this.store[key] = String(value)
  }

  removeItem(key: string): void {
    delete this.store[key]
  }

  key(index: number): string | null {
    const keys = Object.keys(this.store)
    return keys[index] ?? null
  }
}

const localStorageMock = new LocalStorageMock()

Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  writable: true,
  configurable: true,
  enumerable: true,
})

// Also wire to window if available (for component tests)
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
    writable: true,
    configurable: true,
    enumerable: true,
  })
}
