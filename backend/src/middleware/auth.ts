import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'] as string | undefined
  if (!authHeader) return res.status(401).json({ error: 'Unauthorized' })
  const parts = authHeader.split(' ')
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  const token = parts[1]
  try {
    const secret = process.env.JWT_SECRET || 'dev-secret'
    const payload = jwt.verify(token, secret) as any
    ;(req as any).user = payload
    return next()
  } catch {
    return res.status(401).json({ error: 'Invalid token' })
  }
}
