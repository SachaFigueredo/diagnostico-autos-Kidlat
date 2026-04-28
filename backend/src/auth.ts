import fs from 'fs/promises'
import path from 'path'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

type User = { id: string; username: string; passwordHash: string; role: string }
const DATA_DIR = path.resolve(__dirname, '../../data')
const USERS_FILE = path.join(DATA_DIR, 'users.json')

async function loadUsers(): Promise<User[]> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true })
    const exists = await fs.stat(USERS_FILE).catch(() => null)
    if (!exists) return []
    const raw = await fs.readFile(USERS_FILE, 'utf8')
    return JSON.parse(raw) as User[]
  } catch {
    return []
  }
}

async function saveUsers(users: User[]) {
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2), 'utf8')
}

export async function initDefaultUsers() {
  const users = await loadUsers()
  if (users.length > 0) return
  const adminUser = process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD
  if (!adminUser) return
  const salt = await bcrypt.genSalt(10)
  const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD!, salt)
  const u: User = { id: 'admin', username: process.env.ADMIN_USERNAME!, passwordHash: hash, role: 'admin' }
  await saveUsers([u])
  console.log('Default admin user created')
}

export async function login({ username, password }: { username: string; password: string }): Promise<string | null> {
  const users = await loadUsers()
  const user = users.find((u) => u.username === username)
  if (!user) return null
  const ok = await bcrypt.compare(password, user.passwordHash)
  if (!ok) return null
  const secret = process.env.JWT_SECRET || 'dev-secret'
  const token = jwt.sign({ sub: user.id, username: user.username, role: user.role }, secret, { expiresIn: '1h' })
  return token
}

export async function register({ username, password }: { username: string; password: string }): Promise<boolean> {
  const users = await loadUsers()
  if (users.find((u) => u.username === username)) return false
  const hash = await bcrypt.hash(password, 10)
  const user: User = { id: Date.now().toString(), username, passwordHash: hash, role: 'user' }
  users.push(user)
  await saveUsers(users)
  // If no admin exists, leave to bootstrap later
  return true
}
