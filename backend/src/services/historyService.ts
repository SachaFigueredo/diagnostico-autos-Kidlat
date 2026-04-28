import { promises as fs } from 'fs'
import path from 'path'

const DATA_DIR = path.resolve(__dirname, '../../data')
const HISTORY_FILE = path.join(DATA_DIR, 'history.json')

async function ensureFile() {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true })
    try {
      // If file doesn't exist, create it with an empty array
      await fs.access(HISTORY_FILE)
    } catch {
      await fs.writeFile(HISTORY_FILE, '[]', 'utf8')
    }
  } catch (e) {
    // Silently fail; history is best-effort
    console.warn('Failed ensuring history storage', e)
  }
}

export async function logDiagnosis(record: { problema: string; diagnostico: string; fecha: string; usuario?: string }): Promise<void> {
  try {
    await ensureFile()
    const raw = await fs.readFile(HISTORY_FILE, 'utf8').catch(() => '[]')
    const data = JSON.parse(raw) as any[]
    const entry = {
      id: Date.now().toString(),
      problema: record.problema,
      diagnostico: record.diagnostico,
      fecha: record.fecha,
      usuario: record.usuario
    }
    data.push(entry)
    await fs.writeFile(HISTORY_FILE, JSON.stringify(data, null, 2), 'utf8')
  } catch (e) {
    // Do not break the API flow if history writing fails
    console.warn('Failed logging diagnosis history', e)
  }
}

export async function getHistory(): Promise<any[]> {
  try {
    await ensureFile()
    const raw = await fs.readFile(HISTORY_FILE, 'utf8').catch(() => '[]')
    const data = JSON.parse(raw) as any[]
    // Return in reverse chronological order (latest first)
    return data.sort((a, b) => (b.fecha > a.fecha ? 1 : -1))
  } catch (e) {
    console.warn('Failed reading history', e)
    return []
  }
}
