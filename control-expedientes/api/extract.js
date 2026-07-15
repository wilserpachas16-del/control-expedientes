// Vercel Serverless Function
// Recibe un PDF en base64 desde el navegador, lo envía a la API de Anthropic
// usando la clave secreta guardada en las variables de entorno del servidor,
// y devuelve los datos ya extraídos en JSON. La clave NUNCA llega al navegador.

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '15mb', // los PDF con fotos/escaneos pueden pesar varios MB
    },
  },
};

const EXTRACTION_PROMPT = `Analiza este documento de Orden de Compra u Orden de Servicio del Estado peruano (Sistema Integrado de Gestión Administrativa - SIAF/SIGA). Extrae los datos exactos y responde ÚNICAMENTE con un objeto JSON válido, sin texto adicional, sin markdown, sin backticks. Usa este esquema exacto (usa null si un dato no aparece):

{
  "tipo": "OC" o "OS" (Orden de Compra u Orden de Servicio, según el título del documento),
  "numero": "número de la orden, ej 0000063",
  "expSiaf": "número de expediente SIAF",
  "unidadEjecutora": "nombre de la unidad ejecutora",
  "proveedor": "razón social del proveedor",
  "ruc": "RUC del proveedor",
  "direccionProveedor": "dirección del proveedor",
  "fechaEmision": "fecha en formato dd/mm/yyyy",
  "concepto": "concepto o descripción general de la adquisición",
  "meta": "código de meta si aparece",
  "cadenaFuncional": "cadena funcional presupuestal si aparece",
  "tipoProceso": "tipo de proceso (ej CM, AS, etc)",
  "items": [ {"codigo":"", "cantidad":0, "unidadMedida":"", "descripcion":"", "precioUnitario":0, "total":0} ],
  "montoTotal": 0,
  "plazoEntregaDias": numero de días de plazo de entrega si se menciona (solo el número entero, ej 5),
  "lugarEntrega": "lugar de entrega si se menciona",
  "formaPago": "forma de pago si se menciona"
}

Responde solo el JSON.`;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const { base64Pdf } = req.body || {};
  if (!base64Pdf) {
    return res.status(400).json({ error: 'Falta el archivo PDF (base64Pdf)' });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'El servidor no tiene configurada ANTHROPIC_API_KEY' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 1500,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: base64Pdf } },
              { type: 'text', text: EXTRACTION_PROMPT },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(502).json({ error: 'Error de la API de IA', details: errText });
    }

    const data = await response.json();
    const textBlock = (data.content || []).find((b) => b.type === 'text');
    if (!textBlock) {
      return res.status(502).json({ error: 'La IA no devolvió texto' });
    }

    let clean = textBlock.text.trim()
      .replace(/^```json/, '')
      .replace(/^```/, '')
      .replace(/```$/, '')
      .trim();

    let parsed;
    try {
      parsed = JSON.parse(clean);
    } catch (e) {
      return res.status(502).json({ error: 'No se pudo interpretar la respuesta de la IA', raw: clean });
    }

    return res.status(200).json(parsed);
  } catch (e) {
    return res.status(500).json({ error: e.message || 'Error desconocido' });
  }
}
