import { Router, Request, Response } from 'express'
import { getHistory } from '../services/historyService'

const router = Router()

router.get('/', async (_req: Request, res: Response) => {
  try {
    const history = await getHistory()
    res.json(history)
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Error leyendo historial' })
  }
})

export default router
