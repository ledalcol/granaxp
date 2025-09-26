// Aplicação principal - Finanças Sem Crise
class FinancasApp {
    constructor() {
        this.currentUser = null;
        this.currentSection = 'home';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuthStatus();
        this.loadContent();
    }

    setupEventListeners() {
        // Navegação
        document.addEventListener('click', (e) => {
            if (e.target.matches('.nav-link')) {
                e.preventDefault();
                const section = e.target.getAttribute('href').substring(1);
                this.showSection(section);
            }
        });

        // Mobile menu toggle
        const navToggle = document.getElementById('nav-toggle');
        const navMenu = document.getElementById('nav-menu');
        
        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                navMenu.classList.toggle('active');
                navToggle.classList.toggle('active');
            });
        }

        // Fechar menu mobile ao clicar em um link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            });
        });

        // Smooth scroll para links internos
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Acessibilidade - navegação por teclado
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                // Fechar modais ou menus abertos
                navMenu.classList.remove('active');
                navToggle.classList.remove('active');
            }
        });

        // Detectar mudanças de tamanho de fonte do sistema
        this.setupAccessibility();
    }

    setupAccessibility() {
        // Aumentar fonte se necessário
        const fontSize = localStorage.getItem('fontSize') || 'normal';
        this.setFontSize(fontSize);

        // Contraste alto se necessário
        const highContrast = localStorage.getItem('highContrast') === 'true';
        this.setHighContrast(highContrast);

        // Adicionar controles de acessibilidade
        this.addAccessibilityControls();
    }

    addAccessibilityControls() {
        const controls = document.createElement('div');
        controls.className = 'accessibility-controls';
        controls.innerHTML = `
            <button id="font-increase" title="Aumentar fonte" aria-label="Aumentar tamanho da fonte">
                <i class="fas fa-plus"></i>
            </button>
            <button id="font-decrease" title="Diminuir fonte" aria-label="Diminuir tamanho da fonte">
                <i class="fas fa-minus"></i>
            </button>
            <button id="high-contrast" title="Alto contraste" aria-label="Alternar alto contraste">
                <i class="fas fa-adjust"></i>
            </button>
        `;

        // Estilos para os controles
        const style = document.createElement('style');
        style.textContent = `
            .accessibility-controls {
                position: fixed;
                top: 50%;
                right: 20px;
                transform: translateY(-50%);
                display: flex;
                flex-direction: column;
                gap: 10px;
                z-index: 1000;
                background: white;
                padding: 10px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            }
            .accessibility-controls button {
                width: 40px;
                height: 40px;
                border: none;
                border-radius: 50%;
                background: var(--primary-color);
                color: white;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                transition: all 0.3s ease;
            }
            .accessibility-controls button:hover {
                background: var(--primary-dark);
                transform: scale(1.1);
            }
            @media (max-width: 768px) {
                .accessibility-controls {
                    right: 10px;
                    top: auto;
                    bottom: 20px;
                    transform: none;
                    flex-direction: row;
                }
            }
        `;
        document.head.appendChild(style);
        document.body.appendChild(controls);

        // Event listeners para os controles
        document.getElementById('font-increase').addEventListener('click', () => {
            this.increaseFontSize();
        });

        document.getElementById('font-decrease').addEventListener('click', () => {
            this.decreaseFontSize();
        });

        document.getElementById('high-contrast').addEventListener('click', () => {
            this.toggleHighContrast();
        });
    }

    setFontSize(size) {
        const sizes = {
            'small': '14px',
            'normal': '16px',
            'large': '18px',
            'xlarge': '20px'
        };
        
        document.documentElement.style.fontSize = sizes[size] || sizes.normal;
        localStorage.setItem('fontSize', size);
    }

    increaseFontSize() {
        const current = localStorage.getItem('fontSize') || 'normal';
        const sizes = ['small', 'normal', 'large', 'xlarge'];
        const currentIndex = sizes.indexOf(current);
        if (currentIndex < sizes.length - 1) {
            this.setFontSize(sizes[currentIndex + 1]);
        }
    }

    decreaseFontSize() {
        const current = localStorage.getItem('fontSize') || 'normal';
        const sizes = ['small', 'normal', 'large', 'xlarge'];
        const currentIndex = sizes.indexOf(current);
        if (currentIndex > 0) {
            this.setFontSize(sizes[currentIndex - 1]);
        }
    }

    setHighContrast(enabled) {
        if (enabled) {
            document.body.classList.add('high-contrast');
        } else {
            document.body.classList.remove('high-contrast');
        }
        localStorage.setItem('highContrast', enabled);
    }

    toggleHighContrast() {
        const current = localStorage.getItem('highContrast') === 'true';
        this.setHighContrast(!current);
    }

    checkAuthStatus() {
        const token = localStorage.getItem('token');
        if (token) {
            this.currentUser = JSON.parse(localStorage.getItem('user') || '{}');
            this.updateAuthUI(true);
        } else {
            this.updateAuthUI(false);
        }
    }

    updateAuthUI(isLoggedIn) {
        const loginLink = document.getElementById('login-link');
        const logoutLink = document.getElementById('logout-link');
        const profileLink = document.getElementById('profile-link');

        if (isLoggedIn) {
            if (loginLink) loginLink.style.display = 'none';
            if (logoutLink) logoutLink.style.display = 'block';
            if (profileLink) profileLink.style.display = 'block';
        } else {
            if (loginLink) loginLink.style.display = 'block';
            if (logoutLink) logoutLink.style.display = 'none';
            if (profileLink) profileLink.style.display = 'none';
        }
    }

    showSection(sectionId) {
        // Esconder todas as seções
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Mostrar seção selecionada
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = sectionId;

            // Atualizar navegação ativa
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.remove('active');
            });

            const activeLink = document.querySelector(`[href="#${sectionId}"]`);
            if (activeLink) {
                activeLink.classList.add('active');
            }

            // Carregar conteúdo específico da seção
            this.loadSectionContent(sectionId);
        }
    }

    loadSectionContent(sectionId) {
        switch (sectionId) {
            case 'education':
                this.loadEducationContent();
                break;
            case 'blog':
                this.loadBlogContent();
                break;
            case 'profile':
                if (this.currentUser) {
                    this.loadProfileContent();
                } else {
                    this.showSection('auth');
                }
                break;
        }
    }

    async loadEducationContent() {
        try {
            const response = await fetch('/api/content/education');
            if (!response.ok) {
                throw new Error('Erro ao carregar conteúdo');
            }
            const contents = await response.json();
            
            const container = document.getElementById('education-content');
            if (container) {
                container.innerHTML = contents.map(content => `
                    <div class="education-card">
                        <div class="education-header">
                            <h3>${content.title}</h3>
                            <p>${content.description}</p>
                        </div>
                        <div class="education-content">
                            ${content.content}
                        </div>
                    </div>
                `).join('');
            }
        } catch (error) {
            console.error('Erro ao carregar conteúdo educacional:', error);
            // Fallback: mostrar conteúdo estático se a API falhar
            this.showStaticEducationContent();
        }
    }

    showStaticEducationContent() {
        const container = document.getElementById('education-content');
        if (container) {
            container.innerHTML = `
                <div class="education-card">
                    <div class="education-header">
                        <h3>Orçamento Pessoal</h3>
                        <p>Aprenda a organizar suas finanças e controlar seus gastos</p>
                    </div>
                    <div class="education-content">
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
                    </div>
                </div>
                
                <div class="education-card">
                    <div class="education-header">
                        <h3>Dívidas e Juros</h3>
                        <p>Entenda como funcionam os juros e evite dívidas desnecessárias</p>
                    </div>
                    <div class="education-content">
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
                    </div>
                </div>
                
                <div class="education-card">
                    <div class="education-header">
                        <h3>Poupança</h3>
                        <p>Aprenda a importância de guardar dinheiro para o futuro</p>
                    </div>
                    <div class="education-content">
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
                    </div>
                </div>
                
                <div class="education-card">
                    <div class="education-header">
                        <h3>Juros Compostos</h3>
                        <p>A força mais poderosa do universo financeiro</p>
                    </div>
                    <div class="education-content">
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
                        
                        <h3>Dica de Einstein:</h3>
                        <p>💡 "Juros compostos são a oitava maravilha do mundo. Quem entende, ganha; quem não entende, paga."</p>
                    </div>
                </div>
            `;
        }
    }

    async loadBlogContent() {
        try {
            const response = await fetch('/api/blog/articles');
            if (!response.ok) {
                throw new Error('Erro ao carregar artigos');
            }
            const articles = await response.json();
            
            const container = document.getElementById('blog-grid');
            if (container) {
                container.innerHTML = articles.map(article => `
                    <div class="blog-card" data-category="${article.category}">
                        <div class="blog-header">
                            <span class="blog-category">${article.category}</span>
                            <h3 class="blog-title">${article.title}</h3>
                            <p class="blog-excerpt">${article.excerpt}</p>
                        </div>
                        <div class="blog-content">
                            <div class="blog-meta">
                                <span>Por ${article.author}</span>
                                <span>${article.created_at}</span>
                            </div>
                            <a href="#" class="blog-read-more" onclick="app.readBlogArticle(${article.id})">
                                Ler mais <i class="fas fa-arrow-right"></i>
                            </a>
                        </div>
                    </div>
                `).join('');
            }

            // Configurar filtros
            this.setupBlogFilters();
        } catch (error) {
            console.error('Erro ao carregar blog:', error);
            // Fallback: mostrar conteúdo estático se a API falhar
            this.showStaticBlogContent();
        }
    }

    showStaticBlogContent() {
        const container = document.getElementById('blog-grid');
        if (container) {
            container.innerHTML = `
                <div class="blog-card" data-category="Economia">
                    <div class="blog-header">
                        <span class="blog-category">Economia</span>
                        <h3 class="blog-title">Como economizar no lanche da escola</h3>
                        <p class="blog-excerpt">Dicas práticas para reduzir gastos com alimentação durante os estudos...</p>
                    </div>
                    <div class="blog-content">
                        <div class="blog-meta">
                            <span>Por Equipe Finanças Sem Crise</span>
                            <span>${new Date().toLocaleDateString('pt-BR')}</span>
                        </div>
                        <a href="#" class="blog-read-more" onclick="app.readBlogArticle(1)">
                            Ler mais <i class="fas fa-arrow-right"></i>
                        </a>
                    </div>
                </div>
                
                <div class="blog-card" data-category="Bancos">
                    <div class="blog-header">
                        <span class="blog-category">Bancos</span>
                        <h3 class="blog-title">Bancos digitais para menores de idade</h3>
                        <p class="blog-excerpt">Conheça as opções de contas digitais disponíveis para jovens...</p>
                    </div>
                    <div class="blog-content">
                        <div class="blog-meta">
                            <span>Por Equipe Finanças Sem Crise</span>
                            <span>${new Date().toLocaleDateString('pt-BR')}</span>
                        </div>
                        <a href="#" class="blog-read-more" onclick="app.readBlogArticle(2)">
                            Ler mais <i class="fas fa-arrow-right"></i>
                        </a>
                    </div>
                </div>
                
                <div class="blog-card" data-category="Investimentos">
                    <div class="blog-header">
                        <span class="blog-category">Investimentos</span>
                        <h3 class="blog-title">Criptomoedas para adolescentes: o que saber</h3>
                        <p class="blog-excerpt">Entenda os riscos e oportunidades das moedas digitais...</p>
                    </div>
                    <div class="blog-content">
                        <div class="blog-meta">
                            <span>Por Equipe Finanças Sem Crise</span>
                            <span>${new Date().toLocaleDateString('pt-BR')}</span>
                        </div>
                        <a href="#" class="blog-read-more" onclick="app.readBlogArticle(3)">
                            Ler mais <i class="fas fa-arrow-right"></i>
                        </a>
                    </div>
                </div>
                
                <div class="blog-card" data-category="Renda">
                    <div class="blog-header">
                        <span class="blog-category">Renda</span>
                        <h3 class="blog-title">Como ganhar dinheiro sendo adolescente</h3>
                        <p class="blog-excerpt">Ideias práticas para começar a ter sua própria renda...</p>
                    </div>
                    <div class="blog-content">
                        <div class="blog-meta">
                            <span>Por Equipe Finanças Sem Crise</span>
                            <span>${new Date().toLocaleDateString('pt-BR')}</span>
                        </div>
                        <a href="#" class="blog-read-more" onclick="app.readBlogArticle(4)">
                            Ler mais <i class="fas fa-arrow-right"></i>
                        </a>
                    </div>
                </div>
            `;
        }

        // Configurar filtros
        this.setupBlogFilters();
    }

    setupBlogFilters() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        const blogCards = document.querySelectorAll('.blog-card');

        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                const category = button.getAttribute('data-category');
                
                // Atualizar botões ativos
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');

                // Filtrar cards
                blogCards.forEach(card => {
                    if (category === 'all' || card.getAttribute('data-category') === category) {
                        card.style.display = 'block';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });
    }

    async readBlogArticle(articleId) {
        try {
            const response = await fetch(`/api/blog/articles/${articleId}`);
            if (response.ok) {
                const article = await response.json();
                this.showArticleModal(article);
            } else {
                // Se API falhar, mostrar artigo estático
                this.showStaticArticle(articleId);
            }
        } catch (error) {
            console.error('Erro ao carregar artigo:', error);
            // Mostrar artigo estático em caso de erro
            this.showStaticArticle(articleId);
        }
    }

    showStaticArticle(articleId) {
        const articles = {
            1: {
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
                author: 'Equipe Finanças Sem Crise',
                created_at: new Date().toLocaleDateString('pt-BR')
            },
            2: {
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
                author: 'Equipe Finanças Sem Crise',
                created_at: new Date().toLocaleDateString('pt-BR')
            },
            3: {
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
                author: 'Equipe Finanças Sem Crise',
                created_at: new Date().toLocaleDateString('pt-BR')
            },
            4: {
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
                author: 'Equipe Finanças Sem Crise',
                created_at: new Date().toLocaleDateString('pt-BR')
            }
        };

        const article = articles[articleId];
        if (article) {
            this.showArticleModal(article);
        }
    }

    showArticleModal(article) {
        const modal = document.createElement('div');
        modal.className = 'article-modal';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="this.parentElement.remove()">
                <div class="modal-content" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <h2>${article.title}</h2>
                        <button class="modal-close" onclick="this.closest('.article-modal').remove()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div class="article-meta">
                            <span class="article-category">${article.category}</span>
                            <span class="article-date">${article.created_at}</span>
                        </div>
                        <div class="article-content">
                            ${article.content}
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Adicionar estilos do modal
        const style = document.createElement('style');
        style.textContent = `
            .article-modal {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                z-index: 2000;
            }
            .modal-overlay {
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
            }
            .modal-content {
                background: white;
                border-radius: 12px;
                max-width: 800px;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
            }
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 20px;
                border-bottom: 1px solid var(--gray-200);
            }
            .modal-header h2 {
                margin: 0;
                color: var(--gray-800);
            }
            .modal-close {
                background: none;
                border: none;
                font-size: 24px;
                cursor: pointer;
                color: var(--gray-500);
                padding: 5px;
            }
            .modal-close:hover {
                color: var(--gray-800);
            }
            .modal-body {
                padding: 20px;
            }
            .article-meta {
                display: flex;
                gap: 15px;
                margin-bottom: 20px;
                color: var(--gray-600);
                font-size: 14px;
            }
            .article-category {
                background: var(--primary-color);
                color: white;
                padding: 4px 8px;
                border-radius: 4px;
                font-size: 12px;
            }
            .article-content {
                line-height: 1.6;
                color: var(--gray-700);
            }
            .article-content h2,
            .article-content h3,
            .article-content h4 {
                color: var(--gray-800);
                margin: 20px 0 10px 0;
            }
            .article-content p {
                margin-bottom: 15px;
            }
            .article-content ul,
            .article-content ol {
                margin: 15px 0;
                padding-left: 20px;
            }
            .article-content li {
                margin-bottom: 5px;
            }
        `;
        document.head.appendChild(style);
        document.body.appendChild(modal);
    }

    async loadProfileContent() {
        if (!this.currentUser) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/users/profile', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.updateProfileUI(data);
            }
        } catch (error) {
            console.error('Erro ao carregar perfil:', error);
            this.showError('Erro ao carregar dados do perfil');
        }
    }

    updateProfileUI(data) {
        const { user, statistics } = data;

        // Atualizar sidebar
        document.getElementById('profile-username').textContent = user.username;
        document.getElementById('profile-email').textContent = user.email;
        document.getElementById('profile-age').textContent = `Idade: ${user.age} anos`;

        // Atualizar formulário
        document.getElementById('profile-username-input').value = user.username;
        document.getElementById('profile-age-input').value = user.age;
        document.getElementById('profile-email-input').value = user.email;

        // Atualizar estatísticas
        document.getElementById('stats-quizzes').textContent = statistics.quizzes.total_quizzes || 0;
        document.getElementById('stats-best-score').textContent = `${statistics.quizzes.best_quiz_score || 0}%`;
        document.getElementById('stats-simulations').textContent = statistics.simulations.total_simulations || 0;
        document.getElementById('stats-avg-score').textContent = `${Math.round(statistics.quizzes.avg_quiz_score || 0)}%`;
    }

    loadContent() {
        // Carregar conteúdo inicial se necessário
        if (this.currentSection === 'education') {
            this.loadEducationContent();
        } else if (this.currentSection === 'blog') {
            this.loadBlogContent();
        }
    }

    showError(message) {
        // Criar notificação de erro
        const notification = document.createElement('div');
        notification.className = 'error-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-exclamation-triangle"></i>
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Estilos da notificação
        const style = document.createElement('style');
        style.textContent = `
            .error-notification {
                position: fixed;
                top: 100px;
                right: 20px;
                z-index: 1500;
                animation: slideInRight 0.3s ease;
            }
            .notification-content {
                background: var(--error-color);
                color: white;
                padding: 15px 20px;
                border-radius: 8px;
                display: flex;
                align-items: center;
                gap: 10px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                min-width: 300px;
            }
            .notification-content button {
                background: none;
                border: none;
                color: white;
                cursor: pointer;
                margin-left: auto;
            }
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);
        document.body.appendChild(notification);

        // Remover automaticamente após 5 segundos
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 5000);
    }

    showSuccess(message) {
        // Criar notificação de sucesso
        const notification = document.createElement('div');
        notification.className = 'success-notification';
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-check-circle"></i>
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Estilos da notificação
        const style = document.createElement('style');
        style.textContent = `
            .success-notification {
                position: fixed;
                top: 100px;
                right: 20px;
                z-index: 1500;
                animation: slideInRight 0.3s ease;
            }
            .notification-content {
                background: var(--success-color);
                color: white;
                padding: 15px 20px;
                border-radius: 8px;
                display: flex;
                align-items: center;
                gap: 10px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                min-width: 300px;
            }
            .notification-content button {
                background: none;
                border: none;
                color: white;
                cursor: pointer;
                margin-left: auto;
            }
        `;
        document.head.appendChild(style);
        document.body.appendChild(notification);

        // Remover automaticamente após 3 segundos
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 3000);
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        this.currentUser = null;
        this.updateAuthUI(false);
        this.showSection('home');
        this.showSuccess('Logout realizado com sucesso!');
    }
}

// Função global para mostrar seções (usada nos botões)
function showSection(sectionId) {
    if (window.app) {
        window.app.showSection(sectionId);
    }
}

// Inicializar aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.app = new FinancasApp();
    
    // Adicionar event listener para logout
    const logoutLink = document.getElementById('logout-link');
    if (logoutLink) {
        logoutLink.addEventListener('click', (e) => {
            e.preventDefault();
            window.app.logout();
        });
    }

    // Adicionar event listener para login
    const loginLink = document.getElementById('login-link');
    if (loginLink) {
        loginLink.addEventListener('click', (e) => {
            e.preventDefault();
            window.app.showSection('auth');
        });
    }
});
