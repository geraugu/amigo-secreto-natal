import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { sortear, codificarResultado, gerarLink } from '../services/sorteioService';
import {
  Container,
  Title,
  SubTitle,
  Section,
  Button,
  SmallButton,
  ListContainer,
  ListItem,
  SuccessBox
} from '../styles/Components';
import styled from 'styled-components';

const LinkText = styled.code`
  background-color: #f0f0f0;
  padding: 8px 12px;
  border-radius: 8px;
  word-break: break-all;
  display: block;
  margin: 12px 0;
  font-size: 0.85rem;
  color: #333;
  border: 1px solid #e0e0e0;
`;

const ParticipantBox = styled.div`
  background: #f8f9fa;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 25px;

  h3 {
    color: #b21f1f;
    margin-bottom: 15px;
    font-size: 1.2rem;
    text-align: center;
  }
`;

const ParticipantGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
  margin-top: 15px;

  @media (max-width: 768px) {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  }
`;

const ParticipantChip = styled.div`
  background: white;
  padding: 12px;
  border-radius: 8px;
  text-align: center;
  font-weight: 600;
  color: #333;
  border: 2px solid #e9ecef;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  &:before {
    content: "🎁";
    font-size: 1.2rem;
  }
`;

const RulesDisplay = styled.div`
  background: #fff3cd;
  border: 2px solid #ffc107;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 25px;

  h3 {
    color: #856404;
    margin-bottom: 15px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  p {
    color: #856404;
    line-height: 1.6;
    margin: 10px 0;
  }

  .value-info {
    background: white;
    padding: 12px;
    border-radius: 8px;
    margin: 15px 0;
    font-weight: 600;
  }
`;

const formatarData = (data) => {
  if (!data) return '';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
};

const limparFormatacao = (texto) => {
  if (!texto) return '';
  return texto
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '*$1*')
    .replace(/__(.*?)__/g, '*$1*')
    .replace(/`(.*?)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

function Sorteio() {
  const [participantes, setParticipantes] = useState([]);
  const [resultadoSorteio, setResultadoSorteio] = useState([]);
  const [sorteioRealizado, setSorteioRealizado] = useState(false);
  const [copiado, setCopiado] = useState({});
  const [enviado, setEnviado] = useState({});
  const [dadosSorteio, setDadosSorteio] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const ultimo = JSON.parse(localStorage.getItem('ultimoSorteio') || 'null');
    const dadosArmazenados = JSON.parse(localStorage.getItem('dadosSorteio') || '{}');
    if (ultimo && JSON.stringify(ultimo.participantes) === JSON.stringify(dadosArmazenados.participantes)) {
      // Mostra de novo o último sorteio, para não perder os links se a página recarregar.
      setDadosSorteio(ultimo.dados);
      setParticipantes(ultimo.participantes);
      setResultadoSorteio(ultimo.resultado);
      setSorteioRealizado(true);
    } else if (dadosArmazenados.participantes?.length >= 2) {
      setParticipantes(dadosArmazenados.participantes);
      setDadosSorteio(dadosArmazenados);
    } else {
      navigate('/');
    }
  }, [navigate]);

  const realizarSorteioSecreto = () => {
    const sorteio = sortear(participantes);
    if (!sorteio) {
      alert('Não foi possível sortear com esses grupos: há gente demais no mesmo grupo. Ajuste os grupos e tente de novo.');
      return;
    }

    const resultado = sorteio.map((p) => ({
      nome: p.nome,
      codigo: codificarResultado({
        v: 1,
        t: dadosSorteio.titulo,
        n: p.nome,
        a: p.amigoSecreto.nome,
        l: dadosSorteio.valorLimite,
        d: dadosSorteio.dataEvento || ''
      })
    }));

    localStorage.setItem('ultimoSorteio', JSON.stringify({ dados: dadosSorteio, participantes, resultado }));
    setResultadoSorteio(resultado);
    setSorteioRealizado(true);
  };

  const refazerSorteio = () => {
    if (window.confirm('Fazer um novo sorteio? Os links já enviados deixam de valer, mande os novos para todo mundo.')) {
      localStorage.removeItem('ultimoSorteio');
      setSorteioRealizado(false);
      setResultadoSorteio([]);
      setCopiado({});
      setEnviado({});
    }
  };

  const montarMensagem = (participante) => {
    const link = gerarLink(participante.codigo);
    let texto = `🎄 *${dadosSorteio.titulo}* 🎅\n\nOi, *${participante.nome}*! Abra o link para descobrir quem você tirou no amigo secreto:\n${link}\n\n`;
    if (dadosSorteio.dataEvento) {
      texto += `📅 Troca de presentes: *${formatarData(dadosSorteio.dataEvento)}*\n`;
    }
    const valor = parseInt(dadosSorteio.valorLimite, 10);
    texto += `💰 ${valor > 0 ? `Valor máximo: R$ ${valor}` : 'Sem limite de valor para o presente'}\n\n`;
    if (dadosSorteio.regras) {
      texto += `📜 *Regras do Amigo Secreto:*\n${limparFormatacao(dadosSorteio.regras)}`;
    }
    return texto.trim();
  };

  const copiarInformacoes = async (participante, index) => {
    try {
      await navigator.clipboard.writeText(montarMensagem(participante));
      setCopiado(prev => ({ ...prev, [index]: true }));
      setTimeout(() => setCopiado(prev => ({ ...prev, [index]: false })), 2000);
    } catch (err) {
      alert('Erro ao copiar. Tente selecionar e copiar manualmente.');
    }
  };

  const enviarWhatsApp = (participante, index) => {
    window.open(`https://wa.me/?text=${encodeURIComponent(montarMensagem(participante))}`, '_blank');
    setEnviado(prev => ({ ...prev, [index]: true }));
  };

  if (sorteioRealizado) {

    return (
      <Container>
        <Title>🎄 {dadosSorteio.titulo} 🎅</Title>
        <SuccessBox>
          ✅ Sorteio Realizado com Sucesso!
        </SuccessBox>

        {dadosSorteio.regras && (
          <RulesDisplay>
            <h3>📜 Regras do Amigo Secreto</h3>
            <div className="value-info">
              💰 {!(parseInt(dadosSorteio.valorLimite, 10) > 0)
                ? 'Sem limite de valor para o presente'
                : `Valor máximo: R$ ${dadosSorteio.valorLimite}`}
            </div>
            <p style={{ whiteSpace: 'pre-line' }}>{dadosSorteio.regras}</p>
          </RulesDisplay>
        )}

        <Section>
          <SubTitle>📧 Links para Compartilhar</SubTitle>
          <p style={{ textAlign: 'center', color: '#666', marginBottom: '20px' }}>
            Envie o link individual para cada participante. Cada pessoa verá apenas seu próprio amigo secreto!
            Não abra os links dos outros para não estragar a surpresa 😉
          </p>

          <ListContainer>
            {resultadoSorteio.map((participante, index) => (
              <ListItem key={index}>
                <div style={{ flex: 1 }}>
                  <div className="participant-name">
                    <span className="icon">🎁</span>
                    <strong>{participante.nome}</strong>
                    {enviado[index] && <span style={{ marginLeft: 8, color: '#2e7d32' }}>✓ enviado</span>}
                  </div>
                  <LinkText>{gerarLink(participante.codigo)}</LinkText>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <SmallButton onClick={() => enviarWhatsApp(participante, index)} success>
                    💬 WhatsApp
                  </SmallButton>
                  <SmallButton
                    onClick={() => copiarInformacoes(participante, index)}
                    disabled={copiado[index]}
                  >
                    {copiado[index] ? '✓ Copiado!' : '📋 Copiar'}
                  </SmallButton>
                </div>
              </ListItem>
            ))}
          </ListContainer>
        </Section>

        <Button onClick={refazerSorteio} secondary>
          🔁 Refazer Sorteio
        </Button>

        <Button onClick={() => navigate('/')}>
          🏠 Voltar para o Início
        </Button>
      </Container>
    );
  }

  return (
    <Container>
      <Title>🎲 Preparando o Sorteio</Title>
      <SubTitle>Confirme os participantes antes de realizar o sorteio</SubTitle>

      <ParticipantBox>
        <h3>✅ Participantes Confirmados ({participantes.length})</h3>
        <ParticipantGrid>
          {participantes.map((p, index) => (
            <ParticipantChip key={index}>
              {p.nome}{p.grupo ? ` (${p.grupo})` : ''}
            </ParticipantChip>
          ))}
        </ParticipantGrid>
      </ParticipantBox>

      <Button onClick={realizarSorteioSecreto} success>
        🎁 Realizar Sorteio Secreto!
      </Button>

      <Button onClick={() => navigate('/')} secondary>
        ← Voltar
      </Button>
    </Container>
  );
}

export default Sorteio;
