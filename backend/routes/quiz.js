const express = require('express');
const { db } = require('../database/init');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/quiz/questions:
 *   get:
 *     summary: Obter perguntas do quiz
 *     tags: [Quiz]
 *     responses:
 *       200:
 *         description: Lista de perguntas do quiz
 */
router.get('/questions', (req, res) => {
  const questions = [
    {
      id: 1,
      question: 'O que é um orçamento pessoal?',
      options: [
        'Um documento que lista todos os seus gastos',
        'Um plano para controlar sua renda e gastos',
        'Uma conta bancária especial',
        'Um tipo de investimento'
      ],
      correctAnswer: 1,
      explanation: 'Um orçamento pessoal é um plano que ajuda você a controlar sua renda e gastos, organizando seu dinheiro de forma eficiente.'
    },
    {
      id: 2,
      question: 'Qual é a regra 50-30-20?',
      options: [
        '50% para poupança, 30% para gastos, 20% para investimentos',
        '50% para necessidades, 30% para desejos, 20% para poupança',
        '50% para investimentos, 30% para poupança, 20% para gastos',
        '50% para gastos, 30% para necessidades, 20% para desejos'
      ],
      correctAnswer: 1,
      explanation: 'A regra 50-30-20 sugere destinar 50% da renda para necessidades, 30% para desejos e 20% para poupança e investimentos.'
    },
    {
      id: 3,
      question: 'O que são juros compostos?',
      options: [
        'Juros calculados apenas sobre o valor inicial',
        'Juros calculados sobre o valor inicial + juros acumulados',
        'Juros que não mudam ao longo do tempo',
        'Juros pagos apenas uma vez'
      ],
      correctAnswer: 1,
      explanation: 'Juros compostos são calculados sobre o valor inicial mais os juros que já foram acumulados, fazendo o dinheiro crescer exponencialmente.'
    },
    {
      id: 4,
      question: 'Qual é a melhor estratégia para evitar dívidas?',
      options: [
        'Usar sempre cartão de crédito',
        'Pegar empréstimos para tudo',
        'Pensar antes de comprar e comparar preços',
        'Comprar sempre à vista, mesmo sem dinheiro'
      ],
      correctAnswer: 2,
      explanation: 'A melhor estratégia é pensar antes de comprar, comparar preços e ter certeza de que você pode pagar antes de fazer a compra.'
    },
    {
      id: 5,
      question: 'Por que é importante começar a poupar cedo?',
      options: [
        'Porque os bancos pagam mais juros para jovens',
        'Porque o tempo é o maior aliado dos juros compostos',
        'Porque é mais fácil quando se é jovem',
        'Porque os pais ajudam mais'
      ],
      correctAnswer: 1,
      explanation: 'Começar cedo permite que os juros compostos trabalhem por mais tempo, multiplicando significativamente o valor poupado.'
    },
    {
      id: 6,
      question: 'O que é uma reserva de emergência?',
      options: [
        'Dinheiro guardado para comprar algo que você quer',
        'Dinheiro guardado para investir em ações',
        'Dinheiro guardado para imprevistos e emergências',
        'Dinheiro guardado para pagar dívidas'
      ],
      correctAnswer: 2,
      explanation: 'Uma reserva de emergência é dinheiro guardado especificamente para cobrir gastos inesperados, como despesas médicas ou perda de renda.'
    },
    {
      id: 7,
      question: 'Qual é a diferença entre necessidade e desejo?',
      options: [
        'Não há diferença, são a mesma coisa',
        'Necessidade é algo que você quer, desejo é algo que você precisa',
        'Necessidade é algo essencial para viver, desejo é algo que você quer ter',
        'Necessidade custa mais caro que desejo'
      ],
      correctAnswer: 2,
      explanation: 'Necessidades são itens essenciais para viver (comida, moradia, transporte), enquanto desejos são coisas que você quer ter mas não são essenciais.'
    }
  ];

  res.json(questions);
});

/**
 * @swagger
 * /api/quiz/submit:
 *   post:
 *     summary: Submeter respostas do quiz
 *     tags: [Quiz]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               answers:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     questionId:
 *                       type: integer
 *                     answer:
 *                       type: integer
 *     responses:
 *       200:
 *         description: Resultado do quiz
 *       401:
 *         description: Não autorizado
 */
router.post('/submit', authMiddleware, (req, res) => {
  const userId = req.user.userId;
  const { answers } = req.body;

  if (!answers || !Array.isArray(answers)) {
    return res.status(400).json({ error: 'Respostas são obrigatórias' });
  }

  // Calcular pontuação
  let score = 0;
  const totalQuestions = answers.length;
  
  answers.forEach(answer => {
    // Simular verificação das respostas corretas
    // Em produção, isso viria do banco de dados
    const correctAnswers = {
      1: 1, 2: 1, 3: 1, 4: 2, 5: 1, 6: 2, 7: 2
    };
    
    if (correctAnswers[answer.questionId] === answer.answer) {
      score++;
    }
  });

  const percentage = Math.round((score / totalQuestions) * 100);

  // Salvar resultado no banco de dados
  db.run(`
    INSERT INTO quiz_results (user_id, score, total_questions, answers)
    VALUES (?, ?, ?, ?)
  `, [userId, score, totalQuestions, JSON.stringify(answers)], function(err) {
    if (err) {
      console.error('Erro ao salvar resultado do quiz:', err);
    }
  });

  // Gerar feedback personalizado
  let feedback = '';
  let emoji = '';
  
  if (percentage >= 90) {
    feedback = 'Excelente! Você tem um conhecimento sólido sobre educação financeira!';
    emoji = '🎉';
  } else if (percentage >= 70) {
    feedback = 'Muito bom! Você está no caminho certo, continue estudando!';
    emoji = '👏';
  } else if (percentage >= 50) {
    feedback = 'Bom começo! Que tal revisar alguns conceitos e tentar novamente?';
    emoji = '📚';
  } else {
    feedback = 'Não desista! A educação financeira é uma jornada. Continue aprendendo!';
    emoji = '💪';
  }

  // Sugestões de melhoria
  const suggestions = [
    'Leia mais sobre orçamento pessoal',
    'Pratique com o simulador de orçamento',
    'Explore os conteúdos educativos',
    'Converse com seus pais sobre finanças'
  ];

  res.json({
    score,
    totalQuestions,
    percentage,
    feedback,
    emoji,
    suggestions,
    message: `${emoji} Você acertou ${score} de ${totalQuestions} perguntas!`
  });
});

/**
 * @swagger
 * /api/quiz/results:
 *   get:
 *     summary: Obter histórico de resultados do quiz
 *     tags: [Quiz]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Histórico de resultados
 *       401:
 *         description: Não autorizado
 */
router.get('/results', authMiddleware, (req, res) => {
  const userId = req.user.userId;

  db.all(`
    SELECT score, total_questions, completed_at
    FROM quiz_results
    WHERE user_id = ?
    ORDER BY completed_at DESC
    LIMIT 10
  `, [userId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar resultados' });
    }

    const formattedResults = results.map(result => ({
      ...result,
      percentage: Math.round((result.score / result.total_questions) * 100),
      completed_at: new Date(result.completed_at).toLocaleDateString('pt-BR')
    }));

    res.json(formattedResults);
  });
});

module.exports = router;
