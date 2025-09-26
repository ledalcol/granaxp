# 💰 GranaXP

Uma aplicação web educativa de educação financeira desenvolvida especialmente para jovens, com foco em ensinar conceitos básicos de forma simples, divertida e interativa.

## 🎯 Objetivo

Construir uma aplicação web completa que ensine educação financeira para jovens através de conteúdos educativos, quizzes interativos, simuladores práticos e artigos informativos, tudo com uma interface moderna e acessível.

## ✨ Funcionalidades

### 🔐 Sistema de Autenticação (RF01)
- **Cadastro de usuários** com validação de idade (13-25 anos)
- **Login seguro** com JWT
- **Perfil personalizado** para cada usuário

### 🏠 Página Inicial (RF03)
- **Banner principal** com chamada para ação
- **Destaques** dos principais recursos
- **Depoimentos** de jovens
- **Navegação intuitiva** para todas as seções

### 📚 Educação Financeira (RF04)
- **Conteúdos estruturados** sobre:
  - Orçamento pessoal
  - Dívidas e juros
  - Poupança
  - Juros compostos
- **Linguagem acessível** e exemplos práticos
- **Ilustrações** e explicações visuais

### 🧠 Quiz Interativo (RF05)
- **7 perguntas** sobre educação financeira
- **Feedback personalizado** baseado na pontuação
- **Dicas de melhoria** após cada quiz
- **Histórico de resultados** salvo no perfil

### 📊 Simulador de Orçamento (RF06)
- **Planejamento financeiro** personalizado
- **Cálculo automático** de saldo e poupança
- **Sugestões inteligentes** de ajustes
- **Gráficos visuais** dos gastos

### 💎 Área de Investimentos (RF07)
- **Conceitos básicos** de investimento
- **Simulador de investimentos** com juros compostos
- **Comparação** entre diferentes opções
- **Linguagem gamificada** e acessível

### 📰 Blog de Dicas (RF08)
- **Artigos informativos** sobre finanças
- **Filtros por categoria**
- **Sistema de busca**
- **Modal para leitura completa**

### 👨‍👩‍👧‍👦 Área para Pais/Educadores (RF09)
- **Guias educativos** para responsáveis
- **Recursos para educadores**
- **Dicas de como ensinar** finanças para jovens
- **Materiais para download**

### 👤 Perfil do Usuário (RF02)
- **Edição de dados** pessoais
- **Estatísticas** de progresso
- **Histórico** de quizzes e simulações
- **Exportação de dados**

## 🛠️ Tecnologias Utilizadas

### Backend
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **SQLite3** - Banco de dados
- **JWT** - Autenticação
- **bcryptjs** - Criptografia de senhas
- **Swagger** - Documentação da API

### Frontend
- **HTML5** - Estrutura semântica
- **CSS3** - Estilização moderna com variáveis CSS
- **JavaScript ES6+** - Funcionalidades interativas
- **Font Awesome** - Ícones
- **Google Fonts** - Tipografia (Poppins)

### Recursos de Acessibilidade
- **ARIA labels** e HTML semântico
- **Navegação por teclado** completa
- **Contraste alto** configurável
- **Fonte ajustável** (14px mínimo)
- **Compatibilidade** com leitores de tela

## 🚀 Como Executar

### Pré-requisitos
- Node.js (versão 14 ou superior)
- npm ou yarn

### Instalação

1. **Clone o repositório**
```bash
git clone <url-do-repositorio>
cd financas-sem-crise
```

2. **Instale as dependências**
```bash
npm install
```

3. **Execute a aplicação**
```bash
npm start
```

4. **Acesse no navegador**
```
http://localhost:3000
```

### Desenvolvimento

Para executar em modo de desenvolvimento com auto-reload:

```bash
npm run dev
```

### 🔧 Solução de Problemas

Se a aplicação não estiver funcionando, tente estas soluções:

#### 1. **Teste com servidor simples**
```bash
npm run test
```
Este comando executa um servidor básico para testar se o Node.js está funcionando.

#### 2. **Execute os scripts de instalação**
- **Windows**: Execute `start.bat`
- **Linux/Mac**: Execute `chmod +x start.sh && ./start.sh`

#### 3. **Verifique as dependências**
```bash
npm install --force
```

#### 4. **Limpe o cache do npm**
```bash
npm cache clean --force
```

#### 5. **Verifique a versão do Node.js**
```bash
node --version
npm --version
```

#### 6. **Problemas comuns**
- **Porta 3000 ocupada**: Mude a porta no arquivo `backend/server.js`
- **Dependências não instaladas**: Execute `npm install` novamente
- **Permissões**: No Linux/Mac, use `sudo` se necessário

## 📁 Estrutura do Projeto

```
financas-sem-crise/
├── backend/
│   ├── routes/           # Rotas da API
│   │   ├── auth.js       # Autenticação
│   │   ├── users.js      # Usuários
│   │   ├── content.js    # Conteúdo educativo
│   │   ├── quiz.js       # Quiz
│   │   ├── simulator.js  # Simuladores
│   │   └── blog.js       # Blog
│   ├── database/
│   │   └── init.js       # Inicialização do banco
│   ├── middleware/
│   │   └── auth.js       # Middleware de autenticação
│   └── server.js         # Servidor principal
├── frontend/
│   ├── css/
│   │   ├── styles.css    # Estilos principais
│   │   └── responsive.css # Design responsivo
│   ├── js/
│   │   ├── app.js        # Aplicação principal
│   │   ├── auth.js       # Sistema de autenticação
│   │   ├── quiz.js       # Sistema de quiz
│   │   ├── simulator.js  # Simuladores
│   │   ├── blog.js       # Sistema de blog
│   │   └── profile.js    # Sistema de perfil
│   └── index.html        # Página principal
├── package.json          # Dependências e scripts
└── README.md            # Documentação
```

## 🔧 API Endpoints

### Autenticação
- `POST /api/auth/register` - Registrar usuário
- `POST /api/auth/login` - Fazer login

### Usuários
- `GET /api/users/profile` - Obter perfil
- `PUT /api/users/profile` - Atualizar perfil

### Conteúdo
- `GET /api/content/education` - Listar conteúdos educativos
- `GET /api/content/education/:id` - Obter conteúdo específico

### Quiz
- `GET /api/quiz/questions` - Obter perguntas
- `POST /api/quiz/submit` - Submeter respostas
- `GET /api/quiz/results` - Histórico de resultados

### Simuladores
- `POST /api/simulator/budget` - Simular orçamento
- `POST /api/simulator/investment` - Simular investimento
- `GET /api/simulator/history` - Histórico de simulações

### Blog
- `GET /api/blog/articles` - Listar artigos
- `GET /api/blog/articles/:id` - Obter artigo específico
- `GET /api/blog/categories` - Listar categorias

## 📖 Documentação da API

A documentação completa da API está disponível através do Swagger UI:

```
http://localhost:3000/api-docs
```

## 🎨 Design e UX

### Identidade Visual
- **Paleta de cores vibrante**: Azul, verde, amarelo
- **Tipografia moderna**: Poppins (Google Fonts)
- **Ícones**: Font Awesome
- **Ilustrações**: Estilo flat/cartoon

### Responsividade
- **Mobile First**: Design otimizado para dispositivos móveis
- **Breakpoints**: 480px, 768px, 1200px, 1600px
- **Grid flexível**: Adaptação automática ao tamanho da tela
- **Touch-friendly**: Botões e elementos otimizados para toque

### Acessibilidade
- **WCAG 2.1 AA**: Conformidade com diretrizes de acessibilidade
- **Contraste**: Mínimo 4.5:1 para texto normal
- **Fonte**: Mínimo 14px com opção de aumento
- **Navegação**: Suporte completo ao teclado
- **Screen readers**: Compatível com leitores de tela

## 🧪 Funcionalidades de Gamificação

### Sistema de Pontuação
- **Quiz**: Pontuação baseada em acertos
- **Feedback positivo**: Mensagens motivacionais
- **Progresso visual**: Barras de progresso e gráficos
- **Conquistas**: Badges e reconhecimentos

### Engajamento
- **Animações suaves**: Transições e efeitos visuais
- **Feedback imediato**: Respostas instantâneas
- **Personalização**: Perfil único para cada usuário
- **Histórico**: Acompanhamento de progresso

## 🔒 Segurança

### Autenticação
- **JWT**: Tokens seguros com expiração
- **Criptografia**: Senhas hasheadas com bcrypt
- **Validação**: Dados validados no frontend e backend
- **Sanitização**: Prevenção de ataques XSS

### Dados
- **SQLite**: Banco de dados local
- **Prepared statements**: Prevenção de SQL injection
- **CORS**: Configuração adequada de origens
- **Rate limiting**: Proteção contra abuso

## 📱 Compatibilidade

### Navegadores
- **Chrome**: 80+
- **Firefox**: 75+
- **Safari**: 13+
- **Edge**: 80+

### Dispositivos
- **Desktop**: 1024px+
- **Tablet**: 768px - 1023px
- **Mobile**: 320px - 767px

## 🚀 Deploy

### Variáveis de Ambiente
```bash
PORT=3000
JWT_SECRET=sua_chave_secreta_aqui
NODE_ENV=production
```

### Build para Produção
```bash
npm install --production
npm start
```

### Docker (Opcional)
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 👥 Equipe

- **Desenvolvimento**: Equipe Finanças Sem Crise
- **Design**: Foco em UX/UI acessível
- **Educação**: Conteúdo validado por especialistas

## 📞 Suporte

Para dúvidas, sugestões ou problemas:

- **Email**: contato@financassemcrise.com
- **Issues**: Use o sistema de issues do GitHub
- **Documentação**: Consulte este README e a documentação da API

## 🎯 Roadmap

### Próximas Funcionalidades
- [ ] Sistema de conquistas e badges
- [ ] Chat com especialistas financeiros
- [ ] Integração com bancos digitais
- [ ] App mobile (React Native)
- [ ] Sistema de notificações
- [ ] Relatórios de progresso para pais
- [ ] Gamificação avançada
- [ ] Suporte a múltiplos idiomas

### Melhorias Planejadas
- [ ] PWA (Progressive Web App)
- [ ] Modo offline
- [ ] Sincronização em nuvem
- [ ] Analytics avançados
- [ ] Testes automatizados
- [ ] CI/CD pipeline

---

**Finanças Sem Crise** - Transformando a educação financeira dos jovens! 💰✨
