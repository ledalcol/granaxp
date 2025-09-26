const express = require('express');
const { db } = require('../database/init');

const router = express.Router();

/**
 * @swagger
 * /api/blog/articles:
 *   get:
 *     summary: Obter artigos do blog
 *     tags: [Blog]
 *     parameters:
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filtrar por categoria
 *       - in: query
 *         name: featured
 *         schema:
 *           type: boolean
 *         description: Filtrar apenas artigos em destaque
 *     responses:
 *       200:
 *         description: Lista de artigos
 */
router.get('/articles', (req, res) => {
  const { category, featured } = req.query;
  
  let query = 'SELECT * FROM blog_articles';
  let params = [];
  let conditions = [];

  if (category) {
    conditions.push('category = ?');
    params.push(category);
  }

  if (featured === 'true') {
    conditions.push('featured = 1');
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  query += ' ORDER BY created_at DESC';

  db.all(query, params, (err, articles) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar artigos' });
    }

    const formattedArticles = articles.map(article => ({
      ...article,
      created_at: new Date(article.created_at).toLocaleDateString('pt-BR'),
      excerpt: article.content.substring(0, 150) + '...'
    }));

    res.json(formattedArticles);
  });
});

/**
 * @swagger
 * /api/blog/articles/{id}:
 *   get:
 *     summary: Obter artigo específico
 *     tags: [Blog]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Artigo específico
 *       404:
 *         description: Artigo não encontrado
 */
router.get('/articles/:id', (req, res) => {
  const articleId = parseInt(req.params.id);

  db.get('SELECT * FROM blog_articles WHERE id = ?', [articleId], (err, article) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar artigo' });
    }

    if (!article) {
      return res.status(404).json({ error: 'Artigo não encontrado' });
    }

    const formattedArticle = {
      ...article,
      created_at: new Date(article.created_at).toLocaleDateString('pt-BR')
    };

    res.json(formattedArticle);
  });
});

/**
 * @swagger
 * /api/blog/categories:
 *   get:
 *     summary: Obter categorias disponíveis
 *     tags: [Blog]
 *     responses:
 *       200:
 *         description: Lista de categorias
 */
router.get('/categories', (req, res) => {
  db.all(`
    SELECT category, COUNT(*) as count
    FROM blog_articles
    GROUP BY category
    ORDER BY count DESC
  `, (err, categories) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar categorias' });
    }

    res.json(categories);
  });
});

// Artigos pré-definidos para demonstração
const predefinedArticles = [
  {
    id: 1,
    title: 'Como economizar no lanche da escola',
    content: `
      <h2>Dicas práticas para reduzir gastos com alimentação</h2>
      
      <p>O lanche da escola pode ser um dos maiores gastos do seu orçamento mensal. Aqui estão algumas estratégias para economizar sem passar fome:</p>
      
      <h3>1. Prepare seu lanche em casa</h3>
      <p>✅ Sanduíches naturais<br>
      ✅ Frutas da estação<br>
      ✅ Sucos naturais<br>
      ✅ Bolos caseiros</p>
      
      <h3>2. Compre em quantidade</h3>
      <p>Quando for comprar lanches prontos, prefira pacotes maiores que saem mais baratos por unidade.</p>
      
      <h3>3. Compare preços</h3>
      <p>Diferentes cantinas podem ter preços diferentes. Faça uma pesquisa rápida!</p>
      
      <h3>4. Monte um grupo de compras</h3>
      <p>Combine com amigos para comprar lanches em maior quantidade e dividir o custo.</p>
      
      <h3>5. Aproveite promoções</h3>
      <p>Fique atento a promoções e ofertas especiais nas cantinas.</p>
      
      <p><strong>Economia estimada:</strong> R$ 50-100 por mês!</p>
    `,
    category: 'Economia',
    featured: true
  },
  {
    id: 2,
    title: 'Bancos digitais para menores de idade',
    content: `
      <h2>Conheça as opções de contas digitais para jovens</h2>
      
      <p>Muitos bancos digitais oferecem contas especiais para menores de idade, com supervisão dos pais. Aqui estão as principais opções:</p>
      
      <h3>1. Conta Jovem (Bradesco)</h3>
      <p>✅ A partir de 12 anos<br>
      ✅ Cartão de débito<br>
      ✅ App com controle parental<br>
      ✅ Sem taxas de manutenção</p>
      
      <h3>2. Next (Bradesco)</h3>
      <p>✅ A partir de 16 anos<br>
      ✅ Conta 100% digital<br>
      ✅ Cartão internacional<br>
      ✅ Cashback em compras</p>
      
      <h3>3. Inter Jovem</h3>
      <p>✅ A partir de 14 anos<br>
      ✅ Conta gratuita<br>
      ✅ Investimentos simples<br>
      ✅ Educação financeira</p>
      
      <h3>4. Nubank</h3>
      <p>✅ A partir de 16 anos<br>
      ✅ Conta roxa famosa<br>
      ✅ Sem taxas<br>
      ✅ Interface amigável</p>
      
      <h3>Dicas importantes:</h3>
      <p>• Sempre converse com seus pais antes de abrir uma conta<br>
      • Leia todos os termos e condições<br>
      • Compare as taxas e benefícios<br>
      • Use com responsabilidade!</p>
    `,
    category: 'Bancos',
    featured: true
  },
  {
    id: 3,
    title: 'Criptomoedas para adolescentes: o que saber',
    content: `
      <h2>Entenda os riscos e oportunidades das moedas digitais</h2>
      
      <p>As criptomoedas estão na moda, mas é importante entender os riscos antes de investir, especialmente sendo menor de idade.</p>
      
      <h3>O que são criptomoedas?</h3>
      <p>Moedas digitais que existem apenas no computador, sem controle de bancos ou governos.</p>
      
      <h3>Principais tipos:</h3>
      <p>🪙 <strong>Bitcoin:</strong> A mais famosa e valiosa<br>
      💎 <strong>Ethereum:</strong> Usada para contratos inteligentes<br>
      🚀 <strong>Altcoins:</strong> Outras moedas alternativas</p>
      
      <h3>⚠️ Riscos importantes:</h3>
      <p>• <strong>Volatilidade extrema:</strong> Preços podem subir ou descer muito rapidamente<br>
      • <strong>Falta de regulamentação:</strong> Menos proteção que investimentos tradicionais<br>
      • <strong>Complexidade técnica:</strong> Pode ser difícil entender como funciona<br>
      • <strong>Golpes e fraudes:</strong> Muitos sites e ofertas falsas</p>
      
      <h3>✅ Se decidir investir:</h3>
      <p>• Comece com valores muito pequenos<br>
      • Estude muito antes de investir<br>
      • Converse com seus pais<br>
      • Use apenas exchanges confiáveis<br>
      • Nunca invista dinheiro que não pode perder</p>
      
      <h3>Alternativas mais seguras:</h3>
      <p>• Tesouro Direto<br>
      • CDB<br>
      • Fundos de investimento<br>
      • Poupança tradicional</p>
      
      <p><strong>Lembre-se:</strong> Investir em criptomoedas é arriscado para qualquer pessoa, especialmente para iniciantes!</p>
    `,
    category: 'Investimentos',
    featured: false
  },
  {
    id: 4,
    title: 'Como ganhar dinheiro sendo adolescente',
    content: `
      <h2>Ideias práticas para começar a ter sua própria renda</h2>
      
      <p>Ter sua própria fonte de renda é uma excelente forma de aprender sobre dinheiro e ter mais independência financeira.</p>
      
      <h3>1. Trabalhos online</h3>
      <p>💻 <strong>Freelancer:</strong> Design, redação, tradução<br>
      📱 <strong>Apps de delivery:</strong> iFood, Uber Eats (se permitido na sua idade)<br>
      🎮 <strong>Streaming:</strong> Twitch, YouTube (com supervisão dos pais)</p>
      
      <h3>2. Serviços locais</h3>
      <p>🐕 <strong>Passear com cachorros</strong><br>
      🌱 <strong>Cuidar de plantas</strong><br>
      📚 <strong>Aulas particulares</strong><br>
      🧹 <strong>Limpeza e organização</strong></p>
      
      <h3>3. Vendas e revendas</h3>
      <p>🛍️ <strong>Vender roupas usadas</strong><br>
      📱 <strong>Revender produtos online</strong><br>
      🎨 <strong>Vender artesanato</strong><br>
      📖 <strong>Vender livros e materiais escolares</strong></p>
      
      <h3>4. Habilidades criativas</h3>
      <p>🎨 <strong>Design gráfico</strong><br>
      📸 <strong>Fotografia</strong><br>
      🎵 <strong>Música e produção</strong><br>
      ✍️ <strong>Redação e copywriting</strong></p>
      
      <h3>Dicas importantes:</h3>
      <p>• Sempre converse com seus pais antes de começar<br>
      • Não comprometa seus estudos<br>
      • Comece pequeno e vá crescendo<br>
      • Seja profissional e pontual<br>
      • Guarde parte do dinheiro que ganhar</p>
      
      <p><strong>Lembre-se:</strong> O objetivo é aprender e ter experiência, não apenas ganhar dinheiro!</p>
    `,
    category: 'Renda',
    featured: false
  }
];

// Inserir artigos pré-definidos se não existirem
db.all('SELECT COUNT(*) as count FROM blog_articles', (err, result) => {
  if (err) {
    console.error('Erro ao verificar artigos:', err);
    return;
  }

  if (result[0].count === 0) {
    predefinedArticles.forEach(article => {
      db.run(`
        INSERT INTO blog_articles (title, content, category, featured)
        VALUES (?, ?, ?, ?)
      `, [article.title, article.content, article.category, article.featured]);
    });
  }
});

module.exports = router;
