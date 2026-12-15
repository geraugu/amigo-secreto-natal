import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { decodificarResultado } from '../services/sorteioService';
import {
  Container,
  Title,
  Section,
  InfoBox
} from '../styles/Components';
import styled from 'styled-components';

const SecretBox = styled.div`
  background: linear-gradient(135deg, #b21f1f, #e74c3c);
  color: white;
  padding: 30px;
  border-radius: 16px;
  margin: 25px 0;
  text-align: center;
  box-shadow: 0 10px 30px rgba(178, 31, 31, 0.3);
  animation: revealAnimation 0.6s ease-out;

  @keyframes revealAnimation {
    from {
      opacity: 0;
      transform: scale(0.9);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  h2 {
    font-size: 1.3rem;
    margin-bottom: 20px;
    font-weight: 600;
  }

  .secret-name {
    font-size: 2.5rem;
    font-weight: 700;
    margin: 20px 0;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
    animation: pulse 2s ease-in-out infinite;
  }

  @keyframes pulse {
    0%, 100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.05);
    }
  }

  @media (max-width: 768px) {
    padding: 25px 20px;

    .secret-name {
      font-size: 2rem;
    }
  }
`;

const RulesSection = styled(Section)`
  background: #fff3cd;
  border: 2px solid #ffc107;

  h3 {
    color: #856404;
    margin-bottom: 15px;
    display: flex;
    align-items: center;
    gap: 8px;
    justify-content: center;
  }

  p {
    color: #856404;
    line-height: 1.6;
    margin: 10px 0;
    text-align: left;
  }

  .value-info {
    background: white;
    padding: 12px;
    border-radius: 8px;
    margin: 15px 0;
    font-weight: 600;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
`;

const RevealButton = styled.button`
  background: white;
  color: #b21f1f;
  border: none;
  border-radius: 12px;
  padding: 16px 28px;
  font-size: 1.2rem;
  font-weight: 700;
  cursor: pointer;
  margin: 15px 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
`;

const ErrorBox = styled.div`
  background: #f8d7da;
  border: 2px solid #f5c6cb;
  color: #721c24;
  padding: 30px;
  border-radius: 16px;
  text-align: center;

  h2 {
    font-size: 3rem;
    margin-bottom: 15px;
  }

  p {
    font-size: 1.1rem;
    line-height: 1.6;
  }
`;

const formatarData = (data) => {
  if (!data) return '';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
};

function ResultadoAmigo() {
  const { codigo } = useParams();
  const [revelado, setRevelado] = useState(false);
  const resultado = decodificarResultado(codigo);
  const erro = resultado?.a ? null : 'Link inválido ou incompleto';
  const amigoSecreto = resultado?.a;
  const dadosSorteio = resultado && { titulo: resultado.t, valorLimite: resultado.l, dataEvento: resultado.d, nome: resultado.n };

  if (erro || !amigoSecreto) {
    return (
      <Container>
        <ErrorBox>
          <h2>😕</h2>
          <p><strong>Ops!</strong></p>
          <p>{erro || 'Link inválido ou sorteio não encontrado'}</p>
          <p style={{ marginTop: '20px', fontSize: '0.95rem' }}>
            Verifique se o link está correto ou entre em contato com quem organizou o sorteio.
          </p>
        </ErrorBox>
      </Container>
    );
  }

  return (
    <Container>
      <Title>🎄 {dadosSorteio?.titulo || 'Amigo Secreto'} 🎅</Title>

      <SecretBox>
        <h2>🎁 {dadosSorteio.nome ? `${dadosSorteio.nome}, seu` : 'Seu'} amigo secreto é:</h2>
        {revelado ? (
          <div className="secret-name">{amigoSecreto}</div>
        ) : (
          <RevealButton onClick={() => setRevelado(true)}>👀 Toque para revelar</RevealButton>
        )}
        <p style={{ fontSize: '0.95rem', marginTop: '15px', opacity: 0.9 }}>
          Guarde esse segredo! 🤫
        </p>
      </SecretBox>

      <RulesSection>
        <h3>📜 Combinado</h3>
        <div className="value-info">
          💰 {!(parseInt(dadosSorteio.valorLimite, 10) > 0)
            ? 'Sem limite de valor para o presente'
            : `Valor máximo: R$ ${dadosSorteio.valorLimite}`}
        </div>
        {dadosSorteio.dataEvento && (
          <div className="value-info">📅 Troca de presentes: {formatarData(dadosSorteio.dataEvento)}</div>
        )}
      </RulesSection>

      <InfoBox>
        💡 <strong>Dica:</strong> Salve este link para consultar depois!
      </InfoBox>
    </Container>
  );
}

export default ResultadoAmigo;
