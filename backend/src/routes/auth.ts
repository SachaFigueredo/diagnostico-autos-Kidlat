import { Router } from 'express'
import { login, register, initDefaultUsers } from '../auth'

const router = Router()

router.post('/login', async (req, res) => {
  const { username, password } = req.body
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' })
  const token = await login({ username, password })
  if (!token) return res.status(401).json({ error: 'Invalid credentials' })
  // Set HttpOnly cookie with token
  res.cookie('token', token, { httpOnly: true, sameSite: 'lax', path: '/', domain: 'localhost' })
  res.json({ ok: true })
})

router.post('/register', async (req, res) => {
  const { username, password } = req.body
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' })
  const ok = await register({ username, password })
  if (!ok) return res.status(400).json({ error: 'User already exists' })
  res.status(201).json({ ok: true })
})

// Bootstrap default admin user if configured
initDefaultUsers().catch(console.error)

export default router
