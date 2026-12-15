export const input = { keys: new Set<string>(), x: 0, z: 0, yaw: 0 }
export function clear() {
  input.keys.clear()
  input.x = input.z = input.yaw = 0
}
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (e) => input.keys.add(e.key.toLowerCase()))
  window.addEventListener('keyup', (e) =>
    input.keys.delete(e.key.toLowerCase()),
  )
}
