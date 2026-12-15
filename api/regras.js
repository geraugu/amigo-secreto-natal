// Função serverless da Vercel: gera as regras com o DeepSeek sem expor a chave.
// Configure DEEPSEEK_API_KEY nas variáveis de ambiente do projeto na Vercel.
// Sem a chave, o site usa regras padrão e continua funcionando.

const MODELO = process.env.DEEPSEEK_MODEL || 'deepseek-flash';

// Limite simples por IP para evitar abuso (vale por instância da função).
const acessos = new Map();
const LIMITE_POR_HORA = 10;

const limitar = (ip) => {
  const agora = Date.now();
  const recentes = (acessos.get(ip) || []).filter((t) => agora - t < 3600_000);
  recentes.push(agora);
  acessos.set(ip, recentes);
  return recentes.length > LIMITE_POR_HORA;
};

const cortar = (texto, max) => String(texto || '').slice(0, max);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ erro: 'Método não permitido' });
    return;
  }

  const chave = process.env.DEEPSEEK_API_KEY;
  if (!chave) {
    res.status(503).json({ erro: 'IA não configurada' });
    return;
  }

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'desconhecido';
  if (limitar(ip)) {
    res.status(429).json({ erro: 'Muitas solicitações, tente mais tarde' });
    return;
  }

  const { titulo, valorLimite, informacoesAdicionais } = req.body || {};
  const valor = parseInt(valorLimite, 10);
  const valorTexto = valor > 0 ? `valor limite de presente de R$ ${valor}` : 'sem limite de valor definido';
  const extra = informacoesAdicionais ? `\nConsiderações especiais: ${cortar(informacoesAdicionais, 300)}` : '';

  const prompt = `Gere um texto divertido e engraçado em português para um amigo secreto com o título "${cortar(titulo, 100)}" e ${valorTexto}.${extra}

IMPORTANTE: O texto será enviado pelo WhatsApp, então use APENAS a formatação do WhatsApp:
- Use *texto* para negrito
- Use _texto_ para itálico
- NÃO use ## ou ### para títulos
- NÃO use ** para negrito
- NÃO use markdown

O texto deve incluir algumas regras criativas e bem-humoradas sobre a troca de presentes, incorporando as considerações especiais se fornecidas.
Mantenha o texto conciso, com no máximo 4 parágrafos curtos.`;

  try {
    const resposta = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${chave}` },
      body: JSON.stringify({
        model: MODELO,
        messages: [
          { role: 'system', content: 'Você escreve textos curtos e divertidos para grupos de WhatsApp no Brasil.' },
          { role: 'user', content: prompt }
        ],
        temperature: 1.2,
        max_tokens: 800,
        stream: false
      })
    });
    if (!resposta.ok) throw new Error(`DeepSeek HTTP ${resposta.status}`);
    const dados = await resposta.json();
    const texto = dados?.choices?.[0]?.message?.content?.trim() || '';
    res.status(200).json({ texto });
  } catch (erro) {
    console.error(erro);
    res.status(502).json({ erro: 'Falha ao gerar regras' });
  }
}
