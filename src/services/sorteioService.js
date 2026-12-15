// Sorteio sem banco de dados: o resultado de cada participante vai codificado
// dentro do próprio link. Nada fica guardado em servidor, então não há o que
// vazar nem conta de nuvem para ser bloqueada.

const CHAVE = 'amigo-secreto-natal';

const xor = (bytes) => bytes.map((b, i) => b ^ CHAVE.charCodeAt(i % CHAVE.length));

const paraBase64Url = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

const deBase64Url = (texto) => {
  const base64 = texto.replace(/-/g, '+').replace(/_/g, '/');
  const binario = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return Array.from(binario, (c) => c.charCodeAt(0));
};

// Ofusca o conteúdo para que o nome do amigo não fique legível no link.
// Não é criptografia forte: quem tem o link consegue ver o próprio amigo.
export const codificarResultado = (dados) => {
  const bytes = Array.from(new TextEncoder().encode(JSON.stringify(dados)));
  return paraBase64Url(xor(bytes));
};

export const decodificarResultado = (codigo) => {
  try {
    const bytes = new Uint8Array(xor(deBase64Url(codigo)));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
};

const embaralhar = (lista) => {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
};

const normalizar = (texto) => (texto || '').trim().toLowerCase();

// Pessoas do mesmo grupo (ex.: um casal) não podem se tirar.
const podeTirar = (quem, amigo) =>
  quem !== amigo && (!normalizar(quem.grupo) || normalizar(quem.grupo) !== normalizar(amigo.grupo));

// Tenta primeiro um ciclo único (A→B→C→…→A), que é o formato mais divertido,
// e se as restrições de grupo não permitirem, busca qualquer combinação válida.
export const sortear = (participantes) => {
  for (let tentativa = 0; tentativa < 2000; tentativa++) {
    const ordem = embaralhar(participantes);
    const ok = ordem.every((p, i) => podeTirar(p, ordem[(i + 1) % ordem.length]));
    if (ok) {
      return ordem.map((p, i) => ({ ...p, amigoSecreto: ordem[(i + 1) % ordem.length] }));
    }
  }

  const ordem = embaralhar(participantes);
  const usados = new Set();
  const escolhas = [];
  const buscar = (i) => {
    if (i === ordem.length) return true;
    for (const amigo of embaralhar(participantes)) {
      if (!usados.has(amigo) && podeTirar(ordem[i], amigo)) {
        usados.add(amigo);
        escolhas[i] = amigo;
        if (buscar(i + 1)) return true;
        usados.delete(amigo);
      }
    }
    return false;
  };

  if (!buscar(0)) return null;
  return ordem.map((p, i) => ({ ...p, amigoSecreto: escolhas[i] }));
};

export const gerarLink = (codigo) =>
  `${window.location.origin}${window.location.pathname}#/r/${codigo}`;
