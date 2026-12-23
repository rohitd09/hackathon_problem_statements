// Settings and progress. Falls back to memory when storage is blocked.
export interface RoundResult { seconds: number; done: number; total: number; mistakes: number; score: number; notes: string[] }
interface Saved { sound: boolean; untimed: boolean; keys: boolean; played: Record<string, [RoundResult, RoundResult]> }
const KEY = 'capabl-3d'
export function loadPrefs(store: Pick<Storage, 'getItem'> | null): Saved {
  const base: Saved = { sound: false, untimed: false, keys: true, played: {} }
  try {
    const s = JSON.parse(store?.getItem(KEY) ?? '{}')
    for (const k of ['sound', 'untimed', 'keys'] as const) if (typeof s?.[k] === 'boolean') base[k] = s[k]
    if (s?.played && typeof s.played === 'object') base.played = s.played
  } catch { /* blocked or damaged: use defaults */ }
  return base
}
function storage() { try { return window.localStorage } catch { return null } }
export const prefs = loadPrefs(typeof window === 'undefined' ? null : storage())
export function savePrefs() { try { storage()?.setItem(KEY, JSON.stringify(prefs)) } catch { /* keep going in memory */ } }

const motion = typeof matchMedia === 'undefined' ? null : matchMedia('(prefers-reduced-motion: reduce)')
export const reduced = () => !!motion?.matches
