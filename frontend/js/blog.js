// Sistema de Blog
class BlogSystem {
    constructor() {
        this.articles = [];
        this.currentFilter = 'all';
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Filtros do blog
        const filterButtons = document.querySelectorAll('.filter-btn');
        filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const category = e.target.getAttribute('data-category');
                this.filterArticles(category);
            });
        });

        // Busca de artigos (se implementada)
        this.setupSearch();
    }

    setupSearch() {
        // Implementar busca se necessário
        const searchInput = document.getElementById('blog-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchArticles(e.target.value);
            });
        }
    }

    filterArticles(category) {
        this.currentFilter = category;
        
        // Atualizar botões ativos
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeButton = document.querySelector(`[data-category="${category}"]`);
        if (activeButton) {
            activeButton.classList.add('active');
        }

        // Filtrar artigos
        const articles = document.querySelectorAll('.blog-card');
        articles.forEach(article => {
            const articleCategory = article.getAttribute('data-category');
            
            if (category === 'all' || articleCategory === category) {
                article.style.display = 'block';
                article.style.animation = 'fadeIn 0.3s ease';
            } else {
                article.style.display = 'none';
            }
        });

        // Mostrar mensagem se não houver artigos
        this.showNoArticlesMessage();
    }

    searchArticles(query) {
        if (!query.trim()) {
            // Se busca vazia, mostrar todos os artigos do filtro atual
            this.filterArticles(this.currentFilter);
            return;
        }

        const articles = document.querySelectorAll('.blog-card');
        let visibleCount = 0;

        articles.forEach(article => {
            const title = article.querySelector('.blog-title').textContent.toLowerCase();
            const excerpt = article.querySelector('.blog-excerpt').textContent.toLowerCase();
            const searchQuery = query.toLowerCase();

            if (title.includes(searchQuery) || excerpt.includes(searchQuery)) {
                article.style.display = 'block';
                article.style.animation = 'fadeIn 0.3s ease';
                visibleCount++;
            } else {
                article.style.display = 'none';
            }
        });

        this.showNoArticlesMessage(visibleCount === 0);
    }

    showNoArticlesMessage(show = false) {
        // Remover mensagem anterior se existir
        const existingMessage = document.getElementById('no-articles-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        if (show) {
            const message = document.createElement('div');
            message.id = 'no-articles-message';
            message.className = 'no-articles-message';
            message.innerHTML = `
                <div class="message-content">
                    <i class="fas fa-search"></i>
                    <h3>Nenhum artigo encontrado</h3>
                    <p>Tente ajustar os filtros ou termo de busca.</p>
                </div>
            `;

            // Estilos da mensagem
            const style = document.createElement('style');
            style.textContent = `
                .no-articles-message {
                    grid-column: 1 / -1;
                    text-align: center;
                    padding: 40px 20px;
                    background: var(--gray-50);
                    border-radius: 12px;
                    margin: 20px 0;
                }
                .message-content i {
                    font-size: 3rem;
                    color: var(--gray-400);
                    margin-bottom: 15px;
                }
                .message-content h3 {
                    color: var(--gray-600);
                    margin-bottom: 10px;
                }
                .message-content p {
                    color: var(--gray-500);
                }
            `;
            document.head.appendChild(style);

            const blogGrid = document.getElementById('blog-grid');
            if (blogGrid) {
                blogGrid.appendChild(message);
            }
        }
    }

    async loadArticle(articleId) {
        try {
            const response = await fetch(`/api/blog/articles/${articleId}`);
            if (!response.ok) {
                throw new Error('Artigo não encontrado');
            }
            
            const article = await response.json();
            this.showArticleModal(article);
        } catch (error) {
            console.error('Erro ao carregar artigo:', error);
            if (window.app) {
                window.app.showError('Erro ao carregar artigo');
            }
        }
    }

    showArticleModal(article) {
        // Remover modal anterior se existir
        const existingModal = document.querySelector('.article-modal');
        if (existingModal) {
            existingModal.remove();
        }

        const modal = document.createElement('div');
        modal.className = 'article-modal';
        modal.innerHTML = `
            <div class="modal-overlay" onclick="this.parentElement.remove()">
                <div class="modal-content" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <div class="modal-title-section">
                            <span class="article-category">${article.category}</span>
                            <h2 class="modal-title">${article.title}</h2>
                        </div>
                        <button class="modal-close" onclick="this.closest('.article-modal').remove()" aria-label="Fechar">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <div class="article-meta">
                            <div class="meta-item">
                                <i class="fas fa-user"></i>
                                <span>${article.author}</span>
                            </div>
                            <div class="meta-item">
                                <i class="fas fa-calendar"></i>
                                <span>${article.created_at}</span>
                            </div>
                        </div>
                        <div class="article-content">
                            ${article.content}
                        </div>
                        <div class="article-actions">
                            <button class="btn btn-secondary" onclick="this.closest('.article-modal').remove()">
                                <i class="fas fa-times"></i> Fechar
                            </button>
                            <button class="btn btn-primary" onclick="blogSystem.shareArticle('${article.title}', '${window.location.href}')">
                                <i class="fas fa-share"></i> Compartilhar
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Estilos do modal
        const style = document.createElement('style');
        style.textContent = `
            .article-modal {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                z-index: 2000;
                animation: fadeIn 0.3s ease;
            }
            .modal-overlay {
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
                backdrop-filter: blur(4px);
            }
            .modal-content {
                background: white;
                border-radius: 16px;
                max-width: 900px;
                max-height: 90vh;
                overflow-y: auto;
                box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
                animation: slideUp 0.3s ease;
            }
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: flex-start;
                padding: 24px;
                border-bottom: 1px solid var(--gray-200);
                background: var(--gray-50);
                border-radius: 16px 16px 0 0;
            }
            .modal-title-section {
                flex: 1;
            }
            .article-category {
                display: inline-block;
                background: var(--primary-color);
                color: white;
                padding: 4px 12px;
                border-radius: 20px;
                font-size: 12px;
                font-weight: 600;
                margin-bottom: 8px;
            }
            .modal-title {
                margin: 0;
                color: var(--gray-800);
                font-size: 24px;
                line-height: 1.3;
            }
            .modal-close {
                background: none;
                border: none;
                font-size: 24px;
                cursor: pointer;
                color: var(--gray-500);
                padding: 8px;
                border-radius: 50%;
                transition: all 0.2s ease;
                margin-left: 16px;
            }
            .modal-close:hover {
                color: var(--gray-800);
                background: var(--gray-100);
            }
            .modal-body {
                padding: 24px;
            }
            .article-meta {
                display: flex;
                gap: 20px;
                margin-bottom: 24px;
                padding-bottom: 16px;
                border-bottom: 1px solid var(--gray-200);
            }
            .meta-item {
                display: flex;
                align-items: center;
                gap: 8px;
                color: var(--gray-600);
                font-size: 14px;
            }
            .meta-item i {
                color: var(--primary-color);
            }
            .article-content {
                line-height: 1.7;
                color: var(--gray-700);
                margin-bottom: 24px;
            }
            .article-content h2,
            .article-content h3,
            .article-content h4 {
                color: var(--gray-800);
                margin: 24px 0 12px 0;
                font-weight: 600;
            }
            .article-content h2 {
                font-size: 20px;
            }
            .article-content h3 {
                font-size: 18px;
            }
            .article-content h4 {
                font-size: 16px;
            }
            .article-content p {
                margin-bottom: 16px;
            }
            .article-content ul,
            .article-content ol {
                margin: 16px 0;
                padding-left: 24px;
            }
            .article-content li {
                margin-bottom: 8px;
            }
            .article-content strong {
                color: var(--gray-800);
                font-weight: 600;
            }
            .article-content em {
                color: var(--gray-600);
                font-style: italic;
            }
            .article-actions {
                display: flex;
                gap: 12px;
                justify-content: flex-end;
                padding-top: 16px;
                border-top: 1px solid var(--gray-200);
            }
            @keyframes slideUp {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            @media (max-width: 768px) {
                .modal-content {
                    margin: 10px;
                    max-height: 95vh;
                }
                .modal-header {
                    padding: 16px;
                }
                .modal-title {
                    font-size: 20px;
                }
                .modal-body {
                    padding: 16px;
                }
                .article-meta {
                    flex-direction: column;
                    gap: 8px;
                }
                .article-actions {
                    flex-direction: column;
                }
            }
        `;
        document.head.appendChild(style);
        document.body.appendChild(modal);

        // Fechar modal com ESC
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                modal.remove();
                document.removeEventListener('keydown', handleKeyDown);
            }
        };
        document.addEventListener('keydown', handleKeyDown);
    }

    shareArticle(title, url) {
        if (navigator.share) {
            // Usar Web Share API se disponível
            navigator.share({
                title: title,
                text: `Confira este artigo: ${title}`,
                url: url
            }).catch(err => {
                console.log('Erro ao compartilhar:', err);
                this.fallbackShare(title, url);
            });
        } else {
            // Fallback para copiar URL
            this.fallbackShare(title, url);
        }
    }

    fallbackShare(title, url) {
        // Copiar URL para clipboard
        navigator.clipboard.writeText(url).then(() => {
            if (window.app) {
                window.app.showSuccess('Link copiado para a área de transferência!');
            }
        }).catch(() => {
            // Fallback manual
            const textArea = document.createElement('textarea');
            textArea.value = url;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            
            if (window.app) {
                window.app.showSuccess('Link copiado para a área de transferência!');
            }
        });
    }

    // Método para carregar categorias dinamicamente
    async loadCategories() {
        try {
            const response = await fetch('/api/blog/categories');
            if (response.ok) {
                const categories = await response.json();
                this.updateCategoryFilters(categories);
            }
        } catch (error) {
            console.error('Erro ao carregar categorias:', error);
        }
    }

    updateCategoryFilters(categories) {
        const filtersContainer = document.querySelector('.blog-filters');
        if (!filtersContainer) return;

        // Manter o botão "Todos"
        const allButton = filtersContainer.querySelector('[data-category="all"]');
        
        // Limpar outros botões
        const otherButtons = filtersContainer.querySelectorAll('.filter-btn:not([data-category="all"])');
        otherButtons.forEach(btn => btn.remove());

        // Adicionar botões das categorias
        categories.forEach(category => {
            const button = document.createElement('button');
            button.className = 'filter-btn';
            button.setAttribute('data-category', category.category);
            button.textContent = `${category.category} (${category.count})`;
            
            button.addEventListener('click', (e) => {
                this.filterArticles(category.category);
            });

            filtersContainer.appendChild(button);
        });
    }

    // Método para destacar artigos em destaque
    highlightFeaturedArticles() {
        const featuredArticles = document.querySelectorAll('.blog-card[data-featured="true"]');
        featuredArticles.forEach(article => {
            article.classList.add('featured-article');
            
            // Adicionar badge de destaque
            const header = article.querySelector('.blog-header');
            if (header) {
                const badge = document.createElement('div');
                badge.className = 'featured-badge';
                badge.innerHTML = '<i class="fas fa-star"></i> Destaque';
                header.appendChild(badge);
            }
        });

        // Estilos para artigos em destaque
        const style = document.createElement('style');
        style.textContent = `
            .featured-article {
                border: 2px solid var(--accent-color);
                position: relative;
            }
            .featured-badge {
                position: absolute;
                top: 12px;
                right: 12px;
                background: var(--accent-color);
                color: white;
                padding: 4px 8px;
                border-radius: 12px;
                font-size: 10px;
                font-weight: 600;
                display: flex;
                align-items: center;
                gap: 4px;
            }
        `;
        document.head.appendChild(style);
    }
}

// Função global para ler artigo (usada nos links)
function readBlogArticle(articleId) {
    if (window.blogSystem) {
        window.blogSystem.loadArticle(articleId);
    }
}

// Inicializar sistema de blog quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.blogSystem = new BlogSystem();
});
