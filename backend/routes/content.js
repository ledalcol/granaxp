const express = require('express');
const router = express.Router();

/**
 * @swagger
 * /api/content/education:
 *   get:
 *     summary: Obter conteúdos de educação financeira
 *     tags: [Conteúdo]
 *     responses:
 *       200:
 *         description: Lista de conteúdos educativos
 */
router.get('/education', (req, res) => {
  const contents = [
    {
      id: 1,
      title: 'Orçamento Pessoal',
      description: 'Aprenda a organizar suas finanças e controlar seus gastos',
      content: `
        <h3>O que é um orçamento pessoal?</h3>
        <p>Um orçamento pessoal é um plano que ajuda você a controlar seu dinheiro. É como um mapa que mostra de onde vem seu dinheiro e para onde ele vai.</p>
        
        <h3>Como fazer um orçamento?</h3>
        <ol>
          <li><strong>Anote sua renda:</strong> Mesada, dinheiro de trabalhos, presentes</li>
          <li><strong>Liste seus gastos:</strong> Lanches, transporte, diversão, poupança</li>
          <li><strong>Compare:</strong> Renda vs Gastos</li>
          <li><strong>Ajuste:</strong> Se gastar mais do que ganha, reduza gastos</li>
        </ol>
        
        <h3>Dica de ouro:</h3>
        <p>💡 A regra 50-30-20: 50% para necessidades, 30% para desejos, 20% para poupança!</p>
      `,
      image: 'budget-icon.png',
      category: 'Básico'
    },
    {
      id: 2,
      title: 'Dívidas e Juros',
      description: 'Entenda como funcionam os juros e evite dívidas desnecessárias',
      content: `
        <h3>O que são juros?</h3>
        <p>Juros são como um "aluguel" que você paga por usar o dinheiro de outra pessoa. Quanto mais tempo você demora para pagar, mais juros você paga!</p>
        
        <h3>Tipos de juros:</h3>
        <ul>
          <li><strong>Juros simples:</strong> Calculados apenas sobre o valor inicial</li>
          <li><strong>Juros compostos:</strong> Calculados sobre o valor inicial + juros acumulados</li>
        </ul>
        
        <h3>Exemplo prático:</h3>
        <p>Se você pegar R$ 100 emprestados com 10% de juros ao mês:</p>
        <ul>
          <li>1º mês: R$ 110</li>
          <li>2º mês: R$ 121 (juros compostos!)</li>
          <li>3º mês: R$ 133,10</li>
        </ul>
        
        <h3>Como evitar dívidas:</h3>
        <p>✅ Pense antes de comprar<br>
        ✅ Use dinheiro à vista quando possível<br>
        ✅ Compare preços e condições<br>
        ✅ Tenha uma reserva de emergência</p>
      `,
      image: 'debt-icon.png',
      category: 'Intermediário'
    },
    {
      id: 3,
      title: 'Poupança',
      description: 'Aprenda a importância de guardar dinheiro para o futuro',
      content: `
        <h3>Por que poupar?</h3>
        <p>Poupar é como plantar uma semente hoje para colher frutos amanhã. É seu dinheiro trabalhando para você!</p>
        
        <h3>Benefícios da poupança:</h3>
        <ul>
          <li>💰 Emergências: Imprevistos acontecem!</li>
          <li>🎯 Metas: Comprar algo que você quer</li>
          <li>🚀 Investimentos: Fazer seu dinheiro crescer</li>
          <li>😌 Tranquilidade: Menos estresse financeiro</li>
        </ul>
        
        <h3>Como começar a poupar:</h3>
        <ol>
          <li><strong>Defina uma meta:</strong> Quanto você quer guardar?</li>
          <li><strong>Comece pequeno:</strong> R$ 5 por semana já é um começo!</li>
          <li><strong>Seja consistente:</strong> Poupe sempre no mesmo dia</li>
          <li><strong>Automatize:</strong> Use transferências automáticas</li>
        </ol>
        
        <h3>Dica motivacional:</h3>
        <p>🌟 "Não é o quanto você ganha, mas o quanto você guarda que faz a diferença!"</p>
      `,
      image: 'savings-icon.png',
      category: 'Básico'
    },
    {
      id: 4,
      title: 'Juros Compostos',
      description: 'A força mais poderosa do universo financeiro',
      content: `
        <h3>O que são juros compostos?</h3>
        <p>Juros compostos são "juros sobre juros". É quando você ganha juros não apenas sobre o dinheiro inicial, mas também sobre os juros que já foram ganhos!</p>
        
        <h3>Exemplo prático:</h3>
        <p>Imagine que você investe R$ 100 com 10% ao ano:</p>
        <ul>
          <li>Ano 1: R$ 100 + R$ 10 = R$ 110</li>
          <li>Ano 2: R$ 110 + R$ 11 = R$ 121</li>
          <li>Ano 3: R$ 121 + R$ 12,10 = R$ 133,10</li>
        </ul>
        
        <h3>A regra dos 72:</h3>
        <p>Para saber em quanto tempo seu dinheiro dobra, divida 72 pela taxa de juros:</p>
        <p>Exemplo: 72 ÷ 10% = 7,2 anos</p>
        
        <h3>O poder do tempo:</h3>
        <p>🎯 Começar cedo é a chave! Mesmo pequenas quantias podem se tornar grandes fortunas com o tempo.</p>
        
        <h3>Dica de Einstein:</h3>
        <p>💡 "Juros compostos são a oitava maravilha do mundo. Quem entende, ganha; quem não entende, paga."</p>
      `,
      image: 'compound-interest-icon.png',
      category: 'Avançado'
    }
  ];

  res.json(contents);
});

/**
 * @swagger
 * /api/content/education/{id}:
 *   get:
 *     summary: Obter conteúdo específico de educação financeira
 *     tags: [Conteúdo]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Conteúdo específico
 *       404:
 *         description: Conteúdo não encontrado
 */
router.get('/education/:id', (req, res) => {
  const contentId = parseInt(req.params.id);
  
  // Simular busca por ID (em produção, viria do banco de dados)
  const contents = [
    {
      id: 1,
      title: 'Orçamento Pessoal',
      description: 'Aprenda a organizar suas finanças e controlar seus gastos',
      content: 'Conteúdo detalhado sobre orçamento pessoal...',
      image: 'budget-icon.png',
      category: 'Básico'
    }
    // ... outros conteúdos
  ];

  const content = contents.find(c => c.id === contentId);
  
  if (!content) {
    return res.status(404).json({ error: 'Conteúdo não encontrado' });
  }

  res.json(content);
});

module.exports = router;
