import { Router, Request, Response } from 'express';
import { generateDiagnostico } from '../services/diagnosticoService';
import { logDiagnosis } from '../services/historyService';
import { requireAuth } from '../middleware/auth';

const router = Router();

type DiagnosticoRequest = {
  problema: string;
};

const MAX_PROBLEMA_LENGTH = 2000
router.post('/', requireAuth, async (req: Request, res: Response) => {
  const body = req.body as DiagnosticoRequest;
  if (!body || typeof body.problema !== 'string' || body.problema.trim() === '') {
    return res.status(400).json({ error: 'El campo problema es obligatorio' });
  }
  // Longitud de entrada para evitar abuso de memoria/IA
  if (body.problema.trim().length > MAX_PROBLEMA_LENGTH) {
    return res.status(400).json({ error: `El problema es demasiado largo (máximo ${MAX_PROBLEMA_LENGTH} caracteres)` });
  }

  try {
    const diagnostico = await generateDiagnostico(body.problema);
    res.json({ diagnostico });
    // Guardar en historial
    try {
      const usuario = (req as any).user?.id
      await logDiagnosis({ problema: body.problema, diagnostico, fecha: new Date().toISOString(), usuario })
    } catch (e) {
      // No bloquear el flujo si falla el guardado de historial
      console.warn('Historial no guardado', e)
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error al generar el diagnóstico' });
  }
});

export default router;
