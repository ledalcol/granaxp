const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'financas_sem_crise.db');
const db = new sqlite3.Database(dbPath);

function initDatabase() {
  // Tabela de usuários
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      age INTEGER NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      preferences TEXT DEFAULT '{}'
    )
  `);

  // Tabela de resultados de quiz
  db.run(`
    CREATE TABLE IF NOT EXISTS quiz_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      score INTEGER NOT NULL,
      total_questions INTEGER NOT NULL,
      answers TEXT NOT NULL,
      completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  // Tabela de simulações de orçamento
  db.run(`
    CREATE TABLE IF NOT EXISTS budget_simulations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      income REAL NOT NULL,
      fixed_expenses REAL NOT NULL,
      variable_expenses REAL NOT NULL,
      savings_goal REAL NOT NULL,
      final_balance REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

  // Tabela de artigos do blog
  db.run(`
    CREATE TABLE IF NOT EXISTS blog_articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      author TEXT DEFAULT 'Equipe Finanças Sem Crise',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      featured BOOLEAN DEFAULT 0
    )
  `);

  // Inserir dados iniciais
  insertInitialData();
}

function insertInitialData() {
  // Inserir usuário admin padrão
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  
  db.run(`
    INSERT OR IGNORE INTO users (username, age, email, password) 
    VALUES (?, ?, ?, ?)
  `, ['admin', 18, 'admin@financassemcrise.com', hashedPassword]);

  // Inserir artigos iniciais do blog
  const articles = [
    {
      title: 'Como economizar no lanche da escola',
      content: 'Dicas práticas para reduzir gastos com alimentação durante os estudos...',
      category: 'Economia',
      featured: 1
    },
    {
      title: 'Bancos digitais para menores de idade',
      content: 'Conheça as opções de contas digitais disponíveis para jovens...',
      category: 'Bancos',
      featured: 1
    },
    {
      title: 'Criptomoedas para adolescentes: o que saber',
      content: 'Entenda os riscos e oportunidades das moedas digitais...',
      category: 'Investimentos',
      featured: 0
    }
  ];

  articles.forEach(article => {
    db.run(`
      INSERT OR IGNORE INTO blog_articles (title, content, category, featured) 
      VALUES (?, ?, ?, ?)
    `, [article.title, article.content, article.category, article.featured]);
  });

  console.log('✅ Banco de dados inicializado com sucesso!');
}

module.exports = { initDatabase, db };
