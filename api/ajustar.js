// api/ajustar.js (Vercel Serverless Function)
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { resumoSemana, focoProximo } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ erro: 'GEMINI_API_KEY não configurada na Vercel.' });
  }

  const systemPrompt = `
Você é um treinador pragmático de endurance e força.
Regras obrigatórias:
- Divisão de força: Push / Pull / Legs (academia Ufit, 50-60 min).
- Home training: apenas corda / double-unders (20-45 min).
- Endurance: corrida (alvo 10 km, 16 km, meia maratona 21 km e Hyrox) e natação (Sprint Triathlon).
- PROIBIDO: nunca cite RPE, percepção de esforço ou exercícios de CrossFit.
- Responda APENAS em JSON válido seguindo exatamente esta estrutura:
{
  "semana": "texto curto ex: Próxima Semana",
  "alerta_recuperacao": "dica direta em 1 frase",
  "dias": [
    {
      "dia": "Segunda",
      "modalidade": "Força | Corrida | Natação | Corda | Descanso",
      "foco": "Ex: Legs (Ufit)",
      "treino": "Descrição objetiva",
      "duracao_min": 55,
      "motivo": "Por que esse ajuste foi feito"
    }
  ]
}
`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [
            {
              role: 'user',
              parts: [{ text: `Resumo da semana: ${resumoSemana}\nObjetivo/Observação: ${focoProximo || 'Manter evolução'}` }]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json'
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        erro: data?.error?.message || 'Erro retornado pela API do Gemini',
        detalhes: data
      });
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return res.status(500).json({
        erro: 'A API não retornou texto.',
        detalhes: data
      });
    }

    return res.status(200).json(JSON.parse(text));
  } catch (err) {
    return res.status(500).json({ erro: err.message });
  }
}