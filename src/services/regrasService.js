// A chave da IA (DeepSeek) fica só no servidor (função /api/regras na Vercel).
// Antes ela ia junto com o site e qualquer pessoa podia copiá-la.

const REGRAS_PADRAO = [
  '🎁 Nada de presente "reciclado" daquele amigo secreto de 2019!',
  '🤐 Quem contar quem tirou antes da hora paga a sobremesa.',
  '🧾 Respeite o valor combinado: nem pão-duro, nem exibido.',
  '🎀 Embrulho caprichado vale pontos extras na fofoca da família.',
  '🕵️ Pode dar dicas falsas para confundir todo mundo, faz parte!',
  '😂 Antes de entregar, faça um discurso dramático sobre o seu amigo.',
  '🍫 Chocolate sozinho não é presente, é aperitivo.',
  '📸 Foto de todo mundo com o presente no final é obrigatória.'
];

export const regrasPadrao = (titulo, valorLimite, informacoesAdicionais = '') => {
  const valor = parseInt(valorLimite, 10);
  const linhas = [...REGRAS_PADRAO].sort(() => Math.random() - 0.5).slice(0, 4);
  let texto = `🎄 *${titulo}* 🎄\n\n`;
  texto += valor > 0 ? `💰 Valor máximo: *R$ ${valor}*\n\n` : '💰 Sem limite de valor, mas com bom senso!\n\n';
  texto += linhas.join('\n');
  if (informacoesAdicionais) texto += `\n\n📌 _${informacoesAdicionais}_`;
  return texto;
};

export const generateRules = async (titulo, valorLimite, informacoesAdicionais = '') => {
  try {
    const resposta = await fetch('/api/regras', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo, valorLimite, informacoesAdicionais })
    });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    const { texto } = await resposta.json();
    if (!texto) throw new Error('Resposta vazia');
    return texto;
  } catch (erro) {
    console.warn('IA indisponível, usando regras padrão:', erro);
    return regrasPadrao(titulo, valorLimite, informacoesAdicionais);
  }
};
