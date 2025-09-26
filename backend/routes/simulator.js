const express = require('express');
const { db } = require('../database/init');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/simulator/budget:
 *   post:
 *     summary: Simular orçamento pessoal
 *     tags: [Simulador]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - income
 *               - fixedExpenses
 *               - variableExpenses
 *               - savingsGoal
 *             properties:
 *               income:
 *                 type: number
 *               fixedExpenses:
 *                 type: number
 *               variableExpenses:
 *                 type: number
 *               savingsGoal:
 *                 type: number
 *     responses:
 *       200:
 *         description: Resultado da simulação
 *       401:
 *         description: Não autorizado
 */
router.post('/budget', authMiddleware, (req, res) => {
  const userId = req.user.userId;
  const { income, fixedExpenses, variableExpenses, savingsGoal } = req.body;

  // Validações
  if (!income || income <= 0) {
    return res.status(400).json({ error: 'Renda deve ser maior que zero' });
  }

  if (fixedExpenses < 0 || variableExpenses < 0) {
    return res.status(400).json({ error: 'Gastos não podem ser negativos' });
  }

  if (savingsGoal < 0) {
    return res.status(400).json({ error: 'Meta de poupança não pode ser negativa' });
  }

  // Cálculos
  const totalExpenses = fixedExpenses + variableExpenses;
  const finalBalance = income - totalExpenses;
  const remainingForSavings = finalBalance - savingsGoal;
  const savingsPercentage = (savingsGoal / income) * 100;

  // Análise e sugestões
  let analysis = '';
  let suggestions = [];
  let status = '';

  if (finalBalance < 0) {
    status = 'deficit';
    analysis = 'Você está gastando mais do que ganha!';
    suggestions = [
      'Reduza gastos variáveis (lanches, diversão)',
      'Procure formas de aumentar sua renda',
      'Revise seus gastos fixos',
      'Priorize necessidades sobre desejos'
    ];
  } else if (remainingForSavings < 0) {
    status = 'tight';
    analysis = 'Você consegue pagar suas contas, mas não sobra para a meta de poupança.';
    suggestions = [
      'Reduza um pouco os gastos variáveis',
      'Ajuste sua meta de poupança para um valor menor',
      'Procure economias nos gastos fixos',
      'Considere aumentar sua renda'
    ];
  } else if (savingsPercentage >= 20) {
    status = 'excellent';
    analysis = 'Excelente! Você está seguindo a regra 50-30-20 perfeitamente!';
    suggestions = [
      'Continue assim!',
      'Considere investir o dinheiro poupado',
      'Aumente gradualmente sua meta de poupança',
      'Compartilhe suas dicas com amigos'
    ];
  } else if (remainingForSavings > 0) {
    status = 'good';
    analysis = 'Bom trabalho! Você está no caminho certo para suas metas financeiras.';
    suggestions = [
      'Tente aumentar gradualmente sua poupança',
      'Mantenha o controle dos gastos',
      'Considere investir o dinheiro extra',
      'Continue monitorando seu orçamento'
    ];
  }

  // Salvar simulação no banco de dados
  db.run(`
    INSERT INTO budget_simulations 
    (user_id, income, fixed_expenses, variable_expenses, savings_goal, final_balance)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [userId, income, fixedExpenses, variableExpenses, savingsGoal, finalBalance], function(err) {
    if (err) {
      console.error('Erro ao salvar simulação:', err);
    }
  });

  // Dados para gráficos
  const chartData = {
    income: income,
    fixedExpenses: fixedExpenses,
    variableExpenses: variableExpenses,
    savings: Math.min(savingsGoal, finalBalance),
    remaining: Math.max(0, remainingForSavings)
  };

  res.json({
    analysis,
    suggestions,
    status,
    calculations: {
      totalExpenses,
      finalBalance,
      remainingForSavings,
      savingsPercentage: Math.round(savingsPercentage)
    },
    chartData,
    message: `💰 Seu saldo final seria R$ ${finalBalance.toFixed(2)}`
  });
});

/**
 * @swagger
 * /api/simulator/investment:
 *   post:
 *     summary: Simular investimento
 *     tags: [Simulador]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - initialAmount
 *               - monthlyAmount
 *               - timePeriod
 *               - interestRate
 *             properties:
 *               initialAmount:
 *                 type: number
 *               monthlyAmount:
 *                 type: number
 *               timePeriod:
 *                 type: integer
 *               interestRate:
 *                 type: number
 *     responses:
 *       200:
 *         description: Resultado da simulação de investimento
 */
router.post('/investment', (req, res) => {
  const { initialAmount, monthlyAmount, timePeriod, interestRate } = req.body;

  // Validações
  if (!initialAmount || initialAmount < 0) {
    return res.status(400).json({ error: 'Valor inicial deve ser maior ou igual a zero' });
  }

  if (!monthlyAmount || monthlyAmount < 0) {
    return res.status(400).json({ error: 'Valor mensal deve ser maior ou igual a zero' });
  }

  if (!timePeriod || timePeriod <= 0) {
    return res.status(400).json({ error: 'Período deve ser maior que zero' });
  }

  if (!interestRate || interestRate < 0) {
    return res.status(400).json({ error: 'Taxa de juros deve ser maior ou igual a zero' });
  }

  // Cálculo de juros compostos
  const monthlyRate = interestRate / 100 / 12;
  const totalMonths = timePeriod * 12;

  // Valor futuro com aportes mensais
  let futureValue = initialAmount * Math.pow(1 + monthlyRate, totalMonths);
  
  if (monthlyAmount > 0) {
    futureValue += monthlyAmount * ((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate);
  }

  // Total investido
  const totalInvested = initialAmount + (monthlyAmount * totalMonths);
  
  // Ganho com juros
  const interestEarned = futureValue - totalInvested;

  // Dados para gráfico
  const chartData = [];
  let currentValue = initialAmount;
  
  for (let month = 0; month <= totalMonths; month += 12) {
    if (month > 0) {
      currentValue = initialAmount * Math.pow(1 + monthlyRate, month);
      if (monthlyAmount > 0) {
        currentValue += monthlyAmount * ((Math.pow(1 + monthlyRate, month) - 1) / monthlyRate);
      }
    }
    
    chartData.push({
      year: Math.floor(month / 12),
      value: Math.round(currentValue * 100) / 100,
      invested: initialAmount + (monthlyAmount * month)
    });
  }

  // Exemplos de comparação
  const examples = [
    {
      scenario: 'Sem investir (guardando em casa)',
      value: totalInvested,
      difference: 0
    },
    {
      scenario: 'Poupança (0,5% ao mês)',
      value: calculateFutureValue(initialAmount, monthlyAmount, totalMonths, 0.5/100),
      difference: calculateFutureValue(initialAmount, monthlyAmount, totalMonths, 0.5/100) - totalInvested
    },
    {
      scenario: 'CDB (1% ao mês)',
      value: calculateFutureValue(initialAmount, monthlyAmount, totalMonths, 1/100),
      difference: calculateFutureValue(initialAmount, monthlyAmount, totalMonths, 1/100) - totalInvested
    }
  ];

  res.json({
    futureValue: Math.round(futureValue * 100) / 100,
    totalInvested: Math.round(totalInvested * 100) / 100,
    interestEarned: Math.round(interestEarned * 100) / 100,
    returnPercentage: Math.round((interestEarned / totalInvested) * 100 * 100) / 100,
    chartData,
    examples,
    message: `🚀 Em ${timePeriod} anos, você teria R$ ${Math.round(futureValue * 100) / 100}!`
  });
});

function calculateFutureValue(initial, monthly, months, rate) {
  let futureValue = initial * Math.pow(1 + rate, months);
  if (monthly > 0) {
    futureValue += monthly * ((Math.pow(1 + rate, months) - 1) / rate);
  }
  return Math.round(futureValue * 100) / 100;
}

/**
 * @swagger
 * /api/simulator/history:
 *   get:
 *     summary: Obter histórico de simulações
 *     tags: [Simulador]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Histórico de simulações
 *       401:
 *         description: Não autorizado
 */
router.get('/history', authMiddleware, (req, res) => {
  const userId = req.user.userId;

  db.all(`
    SELECT income, fixed_expenses, variable_expenses, savings_goal, final_balance, created_at
    FROM budget_simulations
    WHERE user_id = ?
    ORDER BY created_at DESC
    LIMIT 10
  `, [userId], (err, simulations) => {
    if (err) {
      return res.status(500).json({ error: 'Erro ao buscar histórico' });
    }

    const formattedSimulations = simulations.map(sim => ({
      ...sim,
      totalExpenses: sim.fixed_expenses + sim.variable_expenses,
      created_at: new Date(sim.created_at).toLocaleDateString('pt-BR')
    }));

    res.json(formattedSimulations);
  });
});

module.exports = router;
