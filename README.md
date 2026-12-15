# 🎄 Amigo Secreto de Natal

Uma aplicação web moderna para organizar sorteios de Amigo Secreto de forma fácil e divertida!

## 🎯 Funcionalidades

- **Personalização do Evento**
  - Defina um título personalizado para seu amigo secreto
  - Configure o valor máximo do presente (ou deixe sem limite)
  - Gere regras divertidas automaticamente usando IA
  - Interface moderna e intuitiva

- **Cadastro de Participantes**
  - Adicione participantes apenas com o nome
  - Interface simples e intuitiva
  - Mínimo de 2 participantes para realizar o sorteio

- **Sorteio Automático**
  - Sorteio aleatório e justo
  - Garante que ninguém tire a si mesmo
  - Gera links únicos para cada participante

- **Grupos / casais**
  - Pessoas do mesmo grupo não tiram umas às outras

- **Compartilhamento**
  - Botão para enviar direto pelo WhatsApp ou copiar a mensagem
  - O resultado vai dentro do próprio link (ofuscado), sem banco de dados
  - O participante toca para revelar o nome
  - Os links ficam salvos no navegador de quem organizou, mesmo recarregando a página

## 🚀 Como Usar

1. **Acesse a Aplicação**
   - Hospedada na Vercel (veja o link do projeto na Vercel)

2. **Configure seu Amigo Secreto**
   - Defina um título especial para o evento
   - Estabeleça um valor máximo para os presentes (opcional)
   - Gere regras divertidas com um clique

3. **Cadastre os Participantes**
   - Digite o nome de cada participante
   - Clique em "Adicionar Participante"
   - Repita para todos os participantes

4. **Realize o Sorteio**
   - Com todos cadastrados, clique em "Realizar Sorteio"
   - Aguarde o processamento
   - Os links serão gerados automaticamente

5. **Compartilhe os Links**
   - Use o botão "Copiar Informações" para cada participante
   - Envie o link individualmente para cada pessoa
   - Cada participante só verá seu próprio amigo secreto

## 🛠️ Configuração Local

1. Clone o repositório
   ```bash
   git clone https://github.com/geraugu/amigo-secreto-natal.git
   cd amigo-secreto-natal
   ```

2. Instale as dependências
   ```bash
   npm install
   ```

3. (Opcional) Para a geração de regras com IA, defina `DEEPSEEK_API_KEY` nas variáveis de
   ambiente do projeto na Vercel. A chave fica só no servidor (`api/regras.js`).
   Sem ela, o site usa regras padrão.

4. Execute o projeto
   ```bash
   npm start          # só o site
   npx vercel dev     # site + função de IA
   ```

5. Deploy: cada push na `master` é publicado automaticamente pela Vercel.

## 🛠️ Tecnologias Utilizadas

- **React.js** - Framework JavaScript
- **Vercel** - Hospedagem e função serverless da IA
- **React Router** - Navegação entre páginas
- **Styled Components** - Estilização CSS-in-JS
- **DeepSeek** (deepseek-flash) - Geração de regras com IA, chamada pelo servidor

## 🔒 Privacidade e Segurança

- Nenhum dado é guardado em servidor: o resultado vai no link de cada pessoa
- A chave da IA nunca é enviada ao navegador
- Sem necessidade de login

## 🆕 Atualizações Recentes

### v2.0.0 (Dez 2026)
- 🚚 Saída do Firebase para a Vercel
- 🤖 Regras com IA agora usam o DeepSeek, chamado só pelo servidor
- 🔐 Chave da IA fora do site público. Antes ela ia junto com o site e foi usada por terceiros, o que levou o Google a suspender o projeto
- 🗄️ Sem banco de dados: antes, abrir qualquer link baixava os sorteios de todo mundo
- 👫 Grupos para casais não se tirarem
- 💬 Envio direto pelo WhatsApp, data da troca, revelar ao tocar, rascunho salvo

### v1.1.0 (Nov 2025)
- ✨ **Migração para novo SDK da Google**: Atualizado de `@google/generative-ai` para `@google/genai` (v1.30.0)
- 🤖 **Modelo de IA atualizado**: Usando `gemini-2.5-flash` para melhor performance
- 💬 **Formatação para WhatsApp**: Texto gerado otimizado para compartilhamento no WhatsApp
- 🔧 **Correções**:
  - Corrigido problema de deploy no Firebase Hosting
  - Atualizadas regras de segurança do Firestore
  - Melhorada limpeza de formatação markdown no texto copiado

## 🤝 Como Contribuir

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📝 Licença

Este projeto está sob a licença MIT. 

## 👥 Autor

- [Geraldo Augusto de Morais Figueiredo](https://github.com/geraugu)

---

Feito com ❤️ para tornar os sorteios de Amigo Secreto mais divertidos!
