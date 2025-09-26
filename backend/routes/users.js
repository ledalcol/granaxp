const express = require('express');
const bcrypt = require('bcryptjs');
const { db } = require('../database/init');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Obter perfil do usuário
 *     tags: [Usuários]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil do usuário
 *       401:
 *         description: Não autorizado
 */
router.get('/profile', authMiddleware, (req, res) => {
  const userId = req.user.userId;

  // Buscar dados do usuário
  db.get('SELECT id, username, age, email, created_at FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }

    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    // Buscar estatísticas do usuário
    db.get(`
      SELECT 
        COUNT(*) as total_quizzes,
        AVG(score) as avg_quiz_score,
        MAX(score) as best_quiz_score
      FROM quiz_results 
      WHERE user_id = ?
    `, [userId], (err, quizStats) => {
      if (err) {
        return res.status(500).json({ error: 'Erro ao buscar estatísticas' });
      }

      db.get(`
        SELECT 
          COUNT(*) as total_simulations,
          AVG(final_balance) as avg_balance
        FROM budget_simulations 
        WHERE user_id = ?
      `, [userId], (err, simStats) => {
        if (err) {
          return res.status(500).json({ error: 'Erro ao buscar estatísticas' });
        }

        res.json({
          user,
          statistics: {
            quizzes: quizStats || { total_quizzes: 0, avg_quiz_score: 0, best_quiz_score: 0 },
            simulations: simStats || { total_simulations: 0, avg_balance: 0 }
          }
        });
      });
    });
  });
});

/**
 * @swagger
 * /api/users/profile:
 *   put:
 *     summary: Atualizar perfil do usuário
 *     tags: [Usuários]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               age:
 *                 type: integer
 *               email:
 *                 type: string
 *               currentPassword:
 *                 type: string
 *               newPassword:
 *                 type: string
 *     responses:
 *       200:
 *         description: Perfil atualizado com sucesso
 *       400:
 *         description: Dados inválidos
 *       401:
 *         description: Não autorizado
 */
router.put('/profile', authMiddleware, (req, res) => {
  const userId = req.user.userId;
  const { username, age, email, currentPassword, newPassword } = req.body;

  // Buscar usuário atual
  db.get('SELECT * FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }

    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    // Verificar senha atual se fornecida
    if (newPassword && !currentPassword) {
      return res.status(400).json({ error: 'Senha atual é obrigatória para alterar a senha' });
    }

    if (currentPassword && !bcrypt.compareSync(currentPassword, user.password)) {
      return res.status(400).json({ error: 'Senha atual incorreta' });
    }

    // Preparar dados para atualização
    const updateData = {
      username: username || user.username,
      age: age || user.age,
      email: email || user.email,
      password: newPassword ? bcrypt.hashSync(newPassword, 10) : user.password
    };

    // Verificar se email/username já existe em outro usuário
    db.get('SELECT id FROM users WHERE (email = ? OR username = ?) AND id != ?', 
      [updateData.email, updateData.username, userId], (err, existingUser) => {
      if (err) {
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }

      if (existingUser) {
        return res.status(409).json({ error: 'Email ou nome de usuário já está em uso' });
      }

      // Atualizar usuário
      db.run(`
        UPDATE users 
        SET username = ?, age = ?, email = ?, password = ?
        WHERE id = ?
      `, [updateData.username, updateData.age, updateData.email, updateData.password, userId], (err) => {
        if (err) {
          return res.status(500).json({ error: 'Erro ao atualizar perfil' });
        }

        res.json({
          message: 'Perfil atualizado com sucesso!',
          user: {
            id: userId,
            username: updateData.username,
            age: updateData.age,
            email: updateData.email
          }
        });
      });
    });
  });
});

module.exports = router;
