// Use global fetch if available (Node 18+). No extra dependency required.

export async function generateDiagnostico(problema: string): Promise<string> {
  // If an OpenAI API key is provided, attempt to call OpenAI for a richer response.
  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey && apiKey.trim()) {
    try {
      const prompt = `Eres un experto en diagnóstico automotriz. Tu objetivo es emitir un diagnóstico de fallas preciso y escalonado, basado en el problema reportado por el usuario. Proporciona un análisis técnico paso a paso, con énfasis en: diagnóstico de fallas, sensores CKP (crankshaft position) y CMP (camshaft position), funcionamiento de la ECU, uso de osciloscopio para verificar señales, y pasos detallados para verificación y pruebas. Evita diagnósticos genéricos y ofrece verificación concreta, valores esperados y acciones correctivas cuando apliquen. El problema reportado es: ${problema}`;
      const res = await (globalThis as any).fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 300,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        // @ts-ignore
        const text = data.choices?.[0]?.message?.content ?? '';
        if (text && text.trim()) return text.trim();
      }
    } catch (e) {
      // Fall back to heuristic below if OpenAI call fails
      console.warn('OpenAI request failed, falling back to heuristic', e);
    }
  }

  // Fallback heuristic-based diagnóstico (fallback simple rules)
  const p = problema.toLowerCase();
  const suggestions: string[] = [];

  if (p.includes('no enciende') || p.includes('no arranca') || p.includes('ardilla')) {
    suggestions.push('Posible fallo de batería, borne suelto o cableado; verifique la batería y el fusible de encendido. Si la batería está descargada, recargue o reemplace.');
  }
  if (p.includes('luz check') || p.includes('check engine') || p.includes('led')) {
    suggestions.push('El indicador de motor sugiere revisión del sistema de combustible o de sensores. Revisar códigos de diagnóstico (OBD-II) si están disponibles.');
  }
  if (p.includes('tira humo') || p.includes('humo')) {
    suggestions.push('Humo puede indicar sobrecalentamiento o fuga de aceite; revisar el refrigerante y nivel de aceite, posibles fugas o mal funcionamiento del sistema de turbo o sensores.');
  }
  if (p.includes('frena') || p.includes('frenos')) {
    suggestions.push('Problema en frenos o ABS; revisar nivel de líquido de frenos, pastillas y sensores.');
  }
  if (p.includes('ruga') || p.includes('ruido') || p.includes('sonido')) {
    suggestions.push('Ruido inusual puede indicar desgaste en correa, rodamiento o tren de transmisión; inspeccione componentes relacionados según el tipo de ruido.');
  }

  if (suggestions.length === 0) {
    return 'No se pudo generar un diagnóstico específico con la información proporcionada. Describa con más detalle: cuándo ocurre el problema, condiciones de manejo, y si hay luces de advertencia.';
  }

  return `Diagnóstico provisional: ${suggestions.join(' ')}\nNotas: Esto es una guía inicial. Si el problema persiste, consulte a un mecánico.`;
}
