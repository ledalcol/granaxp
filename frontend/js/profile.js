// Sistema de Perfil
class ProfileSystem {
    constructor() {
        this.currentUser = null;
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Tabs do perfil
        const tabButtons = document.querySelectorAll('.tab-btn');
        tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const tabId = e.target.getAttribute('data-tab');
                this.switchTab(tabId);
            });
        });

        // Formulário de edição de perfil
        const profileForm = document.getElementById('profile-form');
        if (profileForm) {
            profileForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleProfileUpdate();
            });
        }

        // Validação em tempo real
        this.setupRealTimeValidation();
    }

    setupRealTimeValidation() {
        const inputs = ['profile-username-input', 'profile-age-input', 'profile-email-input', 'new-password'];
        
        inputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('input', () => {
                    this.validateInput(input);
                });
            }
        });

        // Validação especial para confirmação de senha
        const newPassword = document.getElementById('new-password');
        const currentPassword = document.getElementById('current-password');
        
        if (newPassword && currentPassword) {
            newPassword.addEventListener('input', () => {
                this.validatePasswordChange();
            });
            
            currentPassword.addEventListener('input', () => {
                this.validatePasswordChange();
            });
        }
    }

    validateInput(input) {
        const value = input.value.trim();
        const inputId = input.id;
        
        this.clearInputError(input);

        switch (inputId) {
            case 'profile-username-input':
                if (value.length < 3) {
                    this.showInputError(input, 'Nome de usuário deve ter pelo menos 3 caracteres');
                    return false;
                }
                break;
                
            case 'profile-age-input':
                const age = parseInt(value);
                if (age < 13 || age > 25) {
                    this.showInputError(input, 'Idade deve estar entre 13 e 25 anos');
                    return false;
                }
                break;
                
            case 'profile-email-input':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value)) {
                    this.showInputError(input, 'Email inválido');
                    return false;
                }
                break;
                
            case 'new-password':
                if (value && value.length < 6) {
                    this.showInputError(input, 'Nova senha deve ter pelo menos 6 caracteres');
                    return false;
                }
                break;
        }
        
        return true;
    }

    validatePasswordChange() {
        const newPassword = document.getElementById('new-password');
        const currentPassword = document.getElementById('current-password');
        
        if (newPassword.value && !currentPassword.value) {
            this.showInputError(currentPassword, 'Senha atual é obrigatória para alterar a senha');
            return false;
        }
        
        if (newPassword.value && newPassword.value.length < 6) {
            this.showInputError(newPassword, 'Nova senha deve ter pelo menos 6 caracteres');
            return false;
        }
        
        this.clearInputError(currentPassword);
        this.clearInputError(newPassword);
        return true;
    }

    showInputError(input, message) {
        this.clearInputError(input);
        
        const errorElement = document.createElement('div');
        errorElement.className = 'input-error';
        errorElement.textContent = message;
        errorElement.style.color = 'var(--error-color)';
        errorElement.style.fontSize = 'var(--font-size-xs)';
        errorElement.style.marginTop = 'var(--spacing-1)';
        
        input.parentElement.appendChild(errorElement);
        input.style.borderColor = 'var(--error-color)';
    }

    clearInputError(input) {
        const existingError = input.parentElement.querySelector('.input-error');
        if (existingError) {
            existingError.remove();
        }
        input.style.borderColor = '';
    }

    switchTab(tabId) {
        // Remover classe active de todas as tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });

        // Ativar tab selecionada
        const activeButton = document.querySelector(`[data-tab="${tabId}"]`);
        const activeContent = document.getElementById(`${tabId}-tab`);
        
        if (activeButton) {
            activeButton.classList.add('active');
        }
        
        if (activeContent) {
            activeContent.classList.add('active');
        }

        // Carregar conteúdo específico da tab
        this.loadTabContent(tabId);
    }

    async loadTabContent(tabId) {
        switch (tabId) {
            case 'stats':
                await this.loadStatistics();
                break;
            case 'history':
                await this.loadHistory();
                break;
        }
    }

    async loadStatistics() {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const response = await fetch('/api/users/profile', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.updateStatistics(data.statistics);
            }
        } catch (error) {
            console.error('Erro ao carregar estatísticas:', error);
        }
    }

    updateStatistics(statistics) {
        // Atualizar estatísticas de quiz
        document.getElementById('stats-quizzes').textContent = statistics.quizzes.total_quizzes || 0;
        document.getElementById('stats-best-score').textContent = `${statistics.quizzes.best_quiz_score || 0}%`;
        document.getElementById('stats-avg-score').textContent = `${Math.round(statistics.quizzes.avg_quiz_score || 0)}%`;
        
        // Atualizar estatísticas de simulações
        document.getElementById('stats-simulations').textContent = statistics.simulations.total_simulations || 0;
    }

    async loadHistory() {
        await Promise.all([
            this.loadQuizHistory(),
            this.loadSimulationHistory()
        ]);
    }

    async loadQuizHistory() {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const response = await fetch('/api/quiz/results', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const results = await response.json();
                this.displayQuizHistory(results);
            }
        } catch (error) {
            console.error('Erro ao carregar histórico de quiz:', error);
        }
    }

    displayQuizHistory(results) {
        const container = document.getElementById('quiz-history');
        if (!container) return;

        if (results.length === 0) {
            container.innerHTML = `
                <div class="no-history">
                    <i class="fas fa-brain"></i>
                    <p>Nenhum quiz realizado ainda.</p>
                    <button class="btn btn-primary" onclick="window.app.showSection('quiz')">
                        Fazer Primeiro Quiz
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = results.map(result => `
            <div class="history-item">
                <div class="history-date">${result.completed_at}</div>
                <div class="history-details">
                    <strong>Pontuação:</strong> ${result.score}/${result.total_questions} (${result.percentage}%)
                    <span class="score-badge ${this.getScoreClass(result.percentage)}">
                        ${this.getScoreLabel(result.percentage)}
                    </span>
                </div>
            </div>
        `).join('');
    }

    async loadSimulationHistory() {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const response = await fetch('/api/simulator/history', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const simulations = await response.json();
                this.displaySimulationHistory(simulations);
            }
        } catch (error) {
            console.error('Erro ao carregar histórico de simulações:', error);
        }
    }

    displaySimulationHistory(simulations) {
        const container = document.getElementById('simulation-history');
        if (!container) return;

        if (simulations.length === 0) {
            container.innerHTML = `
                <div class="no-history">
                    <i class="fas fa-calculator"></i>
                    <p>Nenhuma simulação realizada ainda.</p>
                    <button class="btn btn-primary" onclick="window.app.showSection('simulator')">
                        Fazer Primeira Simulação
                    </button>
                </div>
            `;
            return;
        }

        container.innerHTML = simulations.map(sim => `
            <div class="history-item">
                <div class="history-date">${sim.created_at}</div>
                <div class="history-details">
                    <strong>Renda:</strong> R$ ${sim.income.toFixed(2)} | 
                    <strong>Gastos:</strong> R$ ${sim.totalExpenses.toFixed(2)} | 
                    <strong>Saldo:</strong> 
                    <span class="balance ${sim.final_balance >= 0 ? 'positive' : 'negative'}">
                        R$ ${sim.final_balance.toFixed(2)}
                    </span>
                </div>
            </div>
        `).join('');
    }

    getScoreClass(percentage) {
        if (percentage >= 90) return 'excellent';
        if (percentage >= 70) return 'good';
        if (percentage >= 50) return 'fair';
        return 'poor';
    }

    getScoreLabel(percentage) {
        if (percentage >= 90) return 'Excelente';
        if (percentage >= 70) return 'Bom';
        if (percentage >= 50) return 'Regular';
        return 'Precisa melhorar';
    }

    async handleProfileUpdate() {
        const formData = new FormData(document.getElementById('profile-form'));
        const data = {
            username: formData.get('username'),
            age: parseInt(formData.get('age')),
            email: formData.get('email'),
            currentPassword: formData.get('currentPassword'),
            newPassword: formData.get('newPassword')
        };

        // Validação
        if (!this.validateProfileData(data)) {
            return;
        }

        const submitBtn = document.querySelector('#profile-form button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        // Mostrar loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Salvando...';

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/users/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();

            if (response.ok) {
                // Atualizar dados do usuário
                this.currentUser = result.user;
                localStorage.setItem('user', JSON.stringify(result.user));
                
                // Atualizar UI
                this.updateProfileUI(result.user);
                
                if (window.app) {
                    window.app.showSuccess('Perfil atualizado com sucesso!');
                }
            } else {
                this.showError(result.error || 'Erro ao atualizar perfil');
            }
        } catch (error) {
            console.error('Erro ao atualizar perfil:', error);
            this.showError('Erro de conexão. Tente novamente.');
        } finally {
            // Restaurar botão
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    }

    validateProfileData(data) {
        let isValid = true;

        // Validar nome de usuário
        if (!data.username || data.username.length < 3) {
            this.showError('Nome de usuário deve ter pelo menos 3 caracteres');
            isValid = false;
        }

        // Validar idade
        if (data.age < 13 || data.age > 25) {
            this.showError('Idade deve estar entre 13 e 25 anos');
            isValid = false;
        }

        // Validar email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.email)) {
            this.showError('Email inválido');
            isValid = false;
        }

        // Validar mudança de senha
        if (data.newPassword && !data.currentPassword) {
            this.showError('Senha atual é obrigatória para alterar a senha');
            isValid = false;
        }

        if (data.newPassword && data.newPassword.length < 6) {
            this.showError('Nova senha deve ter pelo menos 6 caracteres');
            isValid = false;
        }

        return isValid;
    }

    updateProfileUI(user) {
        // Atualizar sidebar
        document.getElementById('profile-username').textContent = user.username;
        document.getElementById('profile-email').textContent = user.email;
        document.getElementById('profile-age').textContent = `Idade: ${user.age} anos`;

        // Atualizar formulário
        document.getElementById('profile-username-input').value = user.username;
        document.getElementById('profile-age-input').value = user.age;
        document.getElementById('profile-email-input').value = user.email;

        // Limpar campos de senha
        document.getElementById('current-password').value = '';
        document.getElementById('new-password').value = '';
    }

    showError(message) {
        if (window.app) {
            window.app.showError(message);
        }
    }

    // Método para exportar dados do usuário
    async exportUserData() {
        try {
            const token = localStorage.getItem('token');
            if (!token) return;

            const [profileResponse, quizResponse, simResponse] = await Promise.all([
                fetch('/api/users/profile', {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch('/api/quiz/results', {
                    headers: { 'Authorization': `Bearer ${token}` }
                }),
                fetch('/api/simulator/history', {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
            ]);

            const profileData = await profileResponse.json();
            const quizData = await quizResponse.json();
            const simData = await simResponse.json();

            const exportData = {
                profile: profileData.user,
                statistics: profileData.statistics,
                quizHistory: quizData,
                simulationHistory: simData,
                exportDate: new Date().toISOString()
            };

            // Criar e baixar arquivo JSON
            const dataStr = JSON.stringify(exportData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = `financas-sem-crise-dados-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            URL.revokeObjectURL(url);

            if (window.app) {
                window.app.showSuccess('Dados exportados com sucesso!');
            }
        } catch (error) {
            console.error('Erro ao exportar dados:', error);
            this.showError('Erro ao exportar dados');
        }
    }
}

// Adicionar estilos para o perfil
const profileStyles = document.createElement('style');
profileStyles.textContent = `
    .no-history {
        text-align: center;
        padding: 40px 20px;
        background: var(--gray-50);
        border-radius: 12px;
        margin: 20px 0;
    }
    .no-history i {
        font-size: 3rem;
        color: var(--gray-400);
        margin-bottom: 15px;
    }
    .no-history p {
        color: var(--gray-600);
        margin-bottom: 20px;
    }
    .score-badge {
        display: inline-block;
        padding: 2px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 600;
        margin-left: 8px;
    }
    .score-badge.excellent {
        background: var(--success-color);
        color: white;
    }
    .score-badge.good {
        background: var(--info-color);
        color: white;
    }
    .score-badge.fair {
        background: var(--warning-color);
        color: white;
    }
    .score-badge.poor {
        background: var(--error-color);
        color: white;
    }
    .balance.positive {
        color: var(--success-color);
        font-weight: 600;
    }
    .balance.negative {
        color: var(--error-color);
        font-weight: 600;
    }
    .history-item {
        background: var(--white);
        border: 1px solid var(--gray-200);
        border-radius: 8px;
        padding: 16px;
        margin-bottom: 12px;
        transition: all 0.2s ease;
    }
    .history-item:hover {
        border-color: var(--primary-color);
        box-shadow: var(--shadow-sm);
    }
    .history-date {
        color: var(--gray-500);
        font-size: 14px;
        margin-bottom: 8px;
    }
    .history-details {
        color: var(--gray-700);
        line-height: 1.5;
    }
    .profile-actions {
        display: flex;
        gap: 12px;
        margin-top: 20px;
        padding-top: 20px;
        border-top: 1px solid var(--gray-200);
    }
    @media (max-width: 768px) {
        .profile-actions {
            flex-direction: column;
        }
    }
`;
document.head.appendChild(profileStyles);

// Inicializar sistema de perfil quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.profileSystem = new ProfileSystem();
});
