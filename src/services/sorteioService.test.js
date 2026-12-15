import { sortear, codificarResultado, decodificarResultado } from './sorteioService';

const nomes = (lista) => lista.map((nome, i) => ({ nome, grupo: '' }));

test('ninguém tira a si mesmo e todos são tirados uma vez', () => {
  for (let rodada = 0; rodada < 200; rodada++) {
    const participantes = nomes(['Ana', 'Bia', 'Caio', 'Duda', 'Edu']);
    const resultado = sortear(participantes);
    const tirados = resultado.map((r) => r.amigoSecreto.nome);
    expect(new Set(tirados).size).toBe(participantes.length);
    resultado.forEach((r) => expect(r.amigoSecreto.nome).not.toBe(r.nome));
  }
});

test('pessoas do mesmo grupo não se tiram', () => {
  const participantes = [
    { nome: 'Ana', grupo: 'Casal 1' },
    { nome: 'Beto', grupo: 'casal 1 ' },
    { nome: 'Carla', grupo: 'Casal 2' },
    { nome: 'Davi', grupo: 'Casal 2' },
    { nome: 'Eva', grupo: '' }
  ];
  for (let rodada = 0; rodada < 200; rodada++) {
    sortear(participantes).forEach((r) => {
      if (r.grupo.trim()) {
        expect(r.amigoSecreto.grupo.trim().toLowerCase()).not.toBe(r.grupo.trim().toLowerCase());
      }
    });
  }
});

test('retorna null quando os grupos tornam o sorteio impossível', () => {
  const participantes = [
    { nome: 'A', grupo: 'x' },
    { nome: 'B', grupo: 'x' },
    { nome: 'C', grupo: 'x' },
    { nome: 'D', grupo: '' }
  ];
  expect(sortear(participantes)).toBeNull();
});

test('link codifica e decodifica com acentos e emoji', () => {
  const dados = { v: 1, t: 'Natal da Família 🎄', n: 'João', a: 'Conceição', l: '50', d: '2026-12-24' };
  const codigo = codificarResultado(dados);
  expect(codigo).not.toMatch(/Concei/);
  expect(codigo).toMatch(/^[A-Za-z0-9_-]+$/);
  expect(decodificarResultado(codigo)).toEqual(dados);
  expect(decodificarResultado('lixo!!')).toBeNull();
});
