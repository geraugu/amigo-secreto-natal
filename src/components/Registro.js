import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateRules } from '../services/regrasService';
import {
  Container,
  Title,
  SubTitle,
  Section,
  InputGroup,
  Input,
  TextArea,
  Button,
  ListContainer,
  ListItem,
  InfoBox,
  LoadingSpinner
} from '../styles/Components';
import styled from 'styled-components';

const HelpText = styled.span`
  font-size: 0.85rem;
  color: #999;
  margin-top: 4px;
  display: block;
`;

const GroupTag = styled.span`
  background: #e8f5e9;
  color: #2e7d32;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 10px;
  margin-left: 8px;
`;

const RemoveButton = styled.button`
  background: #e74c3c;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 600;

  &:hover {
    background: #c0392b;
    transform: scale(1.05);
  }
`;

const lerRascunho = () => {
  try {
    return JSON.parse(localStorage.getItem('dadosSorteio') || '{}');
  } catch {
    return {};
  }
};

function Registro() {
  const [rascunho] = useState(lerRascunho);
  const [nome, setNome] = useState('');
  const [grupo, setGrupo] = useState('');
  const [participantes, setParticipantes] = useState(rascunho.participantes || []);
  const [titulo, setTitulo] = useState(rascunho.titulo || 'Amigo Secreto de Natal');
  const [valorLimite, setValorLimite] = useState(rascunho.valorLimite ?? '');
  const [dataEvento, setDataEvento] = useState(rascunho.dataEvento || '');
  const [regrasPersonalizadas, setRegrasPersonalizadas] = useState(rascunho.regras || '');
  const [carregandoRegras, setCarregandoRegras] = useState(false);
  const [informacoesAdicionais, setInformacoesAdicionais] = useState(rascunho.informacoesAdicionais || '');
  const navigate = useNavigate();

  // Guarda o rascunho para não perder nada se a página for recarregada.
  useEffect(() => {
    localStorage.setItem('dadosSorteio', JSON.stringify({
      titulo,
      valorLimite,
      dataEvento,
      regras: regrasPersonalizadas,
      informacoesAdicionais,
      participantes
    }));
  }, [titulo, valorLimite, dataEvento, regrasPersonalizadas, informacoesAdicionais, participantes]);

  const adicionarParticipante = (e) => {
    e.preventDefault();
    const nomeLimpo = nome.trim();
    if (!nomeLimpo) return;
    if (participantes.some((p) => p.nome.toLowerCase() === nomeLimpo.toLowerCase())) {
      alert(`${nomeLimpo} já está na lista. Use um sobrenome ou apelido para diferenciar.`);
      return;
    }
    setParticipantes([...participantes, { nome: nomeLimpo, grupo: grupo.trim() }]);
    setNome('');
    setGrupo('');
  };

  const limparTudo = () => {
    if (window.confirm('Apagar todos os participantes e começar de novo?')) {
      setParticipantes([]);
      setRegrasPersonalizadas('');
    }
  };

  const removerParticipante = (index) => {
    setParticipantes(participantes.filter((_, i) => i !== index));
  };

  const gerarRegrasPersonalizadas = async () => {
    if (!titulo || valorLimite === '') {
      alert('Por favor, preencha o título e o valor limite antes de gerar as regras.');
      return;
    }
    setCarregandoRegras(true);
    try {
      const regras = await generateRules(titulo, valorLimite, informacoesAdicionais);
      setRegrasPersonalizadas(regras);
    } catch (error) {
      console.error('Erro ao gerar regras:', error);
      alert('Erro ao gerar regras. Tente novamente.');
    } finally {
      setCarregandoRegras(false);
    }
  };

  const realizarSorteio = () => {
    if (participantes.length < 2) {
      alert('Adicione pelo menos 2 participantes para realizar o sorteio.');
      return;
    }

    navigate('/sorteio');
  };

  return (
    <Container>
      <Title>🎄 {titulo} 🎅</Title>
      <SubTitle>Configure seu amigo secreto de forma fácil e divertida!</SubTitle>

      <Section>
        <SubTitle>⚙️ Configurações do Evento</SubTitle>

        <InputGroup>
          <label htmlFor="titulo">Título do Evento</label>
          <Input
            id="titulo"
            type="text"
            placeholder="Ex: Amigo Secreto da Família"
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
          />
        </InputGroup>

        <InputGroup>
          <label htmlFor="valor">Valor Máximo do Presente (R$)</label>
          <Input
            id="valor"
            type="number"
            placeholder="Digite 0 para sem limite"
            value={valorLimite}
            onChange={(e) => setValorLimite(e.target.value)}
            min="0"
          />
          <HelpText>Digite 0 se não quiser estabelecer um limite de valor</HelpText>
        </InputGroup>

        <InputGroup>
          <label htmlFor="data">Data da Troca de Presentes (opcional)</label>
          <Input
            id="data"
            type="date"
            value={dataEvento}
            onChange={(e) => setDataEvento(e.target.value)}
          />
        </InputGroup>

        <InputGroup>
          <label htmlFor="info">Informações Adicionais (opcional)</label>
          <Input
            id="info"
            type="text"
            placeholder="Ex: Somente para adultos, Evitar bebidas alcoólicas..."
            value={informacoesAdicionais}
            onChange={(e) => setInformacoesAdicionais(e.target.value)}
          />
          <HelpText>Adicione orientações especiais para o sorteio</HelpText>
        </InputGroup>

        <Button
          type="button"
          onClick={gerarRegrasPersonalizadas}
          disabled={carregandoRegras}
          secondary
        >
          {carregandoRegras ? '⏳ Gerando...' : regrasPersonalizadas ? '🔄 Gerar Outras Regras' : '✨ Gerar Regras com IA'}
        </Button>

        {carregandoRegras && <LoadingSpinner />}

        {regrasPersonalizadas && (
          <InputGroup>
            <label htmlFor="regras">Regras Geradas (você pode editar)</label>
            <TextArea
              id="regras"
              value={regrasPersonalizadas}
              onChange={(e) => setRegrasPersonalizadas(e.target.value)}
              placeholder="As regras geradas aparecerão aqui..."
            />
          </InputGroup>
        )}
      </Section>

      <Section>
        <SubTitle>👥 Participantes</SubTitle>

        {participantes.length === 0 && (
          <InfoBox>
            Adicione pelo menos 2 participantes para realizar o sorteio
          </InfoBox>
        )}

        <form onSubmit={adicionarParticipante}>
          <InputGroup>
            <label htmlFor="nome">Nome do Participante</label>
            <Input
              id="nome"
              type="text"
              placeholder="Ex: João Silva"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              required
            />
          </InputGroup>
          <InputGroup>
            <label htmlFor="grupo">Grupo (opcional)</label>
            <Input
              id="grupo"
              type="text"
              placeholder="Ex: Casal Silva, Família Souza"
              value={grupo}
              onChange={(e) => setGrupo(e.target.value)}
              list="grupos-existentes"
            />
            <datalist id="grupos-existentes">
              {[...new Set(participantes.map((p) => p.grupo).filter(Boolean))].map((g) => (
                <option key={g} value={g} />
              ))}
            </datalist>
            <HelpText>Pessoas do mesmo grupo não tiram umas às outras (bom para casais)</HelpText>
          </InputGroup>
          <Button type="submit">🎁 Adicionar Participante</Button>
        </form>

        {participantes.length > 0 && (
          <>
            <SubTitle style={{ marginTop: '30px', fontSize: '1rem' }}>
              {participantes.length} Participante{participantes.length !== 1 ? 's' : ''} Cadastrado{participantes.length !== 1 ? 's' : ''}
            </SubTitle>
            <ListContainer>
              {participantes.map((p, index) => (
                <ListItem key={index}>
                  <div className="participant-name">
                    <span className="icon">🎁</span>
                    {p.nome}
                    {p.grupo && <GroupTag>{p.grupo}</GroupTag>}
                  </div>
                  <RemoveButton onClick={() => removerParticipante(index)}>
                    🗑️ Remover
                  </RemoveButton>
                </ListItem>
              ))}
            </ListContainer>
            <Button type="button" onClick={limparTudo} secondary>
              🧹 Limpar Lista
            </Button>
          </>
        )}
      </Section>

      {participantes.length >= 2 && (
        <Button onClick={realizarSorteio} success>
          🎲 Realizar Sorteio Agora!
        </Button>
      )}
    </Container>
  );
}

export default Registro;
