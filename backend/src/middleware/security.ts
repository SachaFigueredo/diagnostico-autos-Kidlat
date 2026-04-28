import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { Request, Response, NextFunction } from 'express'

export function applySecurity(app: any) {
  // Basic security headers
  app.use(helmet())

  // Simple rate limiter to prevent abuse
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.',
    headers: true,
  })
  app.use('/diagnostico', limiter)
  app.use('/historial', limiter)
  // Basic CORS origin from env (default to localhost:5173 for dev)
  // Note: Actual CORS config is handled in index.ts for clarity here
}

export function requireHistorialApiKey(req: Request, res: Response, next: NextFunction) {
  const configuredKey = process.env.HISTORIAL_API_KEY
  if (!configuredKey) return next()
  const provided = req.header('X-API-KEY')
  if (provided && provided === configuredKey) return next()
  res.status(401).json({ error: 'Unauthorized' })
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  // Try Authorization header first, then cookies
  let token: string | undefined
  const header = req.headers['authorization'] as string | undefined
  if (header && header.startsWith('Bearer ')) {
    token = header.slice(7)
  } else if ((req as any).cookies?.token) {
    token = (req as any).cookies.token
  }
  if (!token) return res.status(401).json({ error: 'Unauthorized' })
  try {
    const secret = process.env.JWT_SECRET || 'dev-secret'
    const payload = (require('jsonwebtoken') as any).verify(token, secret) as any
    ;(req as any).user = payload
    return next()
  } catch {
    return res.status(401).json({ error: 'Invalid token' })
  }
}
