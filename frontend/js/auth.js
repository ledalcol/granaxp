// Sistema de autenticação
class AuthSystem {
    constructor() {
        this.isLoginMode = true;
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Switch entre login e registro
        const authSwitch = document.getElementById('auth-switch');
        if (authSwitch) {
            authSwitch.addEventListener('click', () => {
                this.toggleAuthMode();
            });
        }

        // Formulário de autenticação
        const authForm = document.getElementById('auth-form');
        if (authForm) {
            authForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleAuthSubmit();
            });
        }

        // Validação em tempo real
        this.setupRealTimeValidation();
    }

    setupRealTimeValidation() {
        const password = document.getElementById('password');
        const confirmPassword = document.getElementById('confirmPassword');
        const email = document.getElementById('email');
        const age = document.getElementById('age');

        // Validação de senha
        if (password) {
            password.addEventListener('input', () => {
                this.validatePassword(password.value);
            });
        }

        // Validação de confirmação de senha
        if (confirmPassword) {
            confirmPassword.addEventListener('input', () => {
                this.validatePasswordConfirmation();
            });
        }

        // Validação de email
        if (email) {
            email.addEventListener('input', () => {
                this.validateEmail(email.value);
            });
        }

        // Validação de idade
        if (age) {
            age.addEventListener('input', () => {
                this.validateAge(age.value);
            });
        }
    }

    toggleAuthMode() {
        this.isLoginMode = !this.isLoginMode;
        this.updateAuthUI();
    }

    updateAuthUI() {
        const title = document.getElementById('auth-title');
        const subtitle = document.getElementById('auth-subtitle');
        const submitBtn = document.getElementById('auth-submit');
        const switchText = document.getElementById('auth-switch-text');
        const switchBtn = document.getElementById('auth-switch');
        const usernameGroup = document.getElementById('username-group');
        const ageGroup = document.getElementById('age-group');
        const confirmPasswordGroup = document.getElementById('confirm-password-group');

        if (this.isLoginMode) {
            // Modo login
            title.textContent = 'Entrar';
            subtitle.textContent = 'Acesse sua conta para continuar aprendendo';
            submitBtn.textContent = 'Entrar';
            switchText.textContent = 'Não tem uma conta?';
            switchBtn.textContent = 'Criar conta';
            
            // Esconder campos específicos do registro
            usernameGroup.style.display = 'none';
            ageGroup.style.display = 'none';
            confirmPasswordGroup.style.display = 'none';
        } else {
            // Modo registro
            title.textContent = 'Criar Conta';
            subtitle.textContent = 'Junte-se a nós e comece sua jornada financeira';
            submitBtn.textContent = 'Criar Conta';
            switchText.textContent = 'Já tem uma conta?';
            switchBtn.textContent = 'Fazer login';
            
            // Mostrar campos específicos do registro
            usernameGroup.style.display = 'block';
            ageGroup.style.display = 'block';
            confirmPasswordGroup.style.display = 'block';
        }

        // Limpar formulário
        document.getElementById('auth-form').reset();
        this.clearValidationMessages();
    }

    async handleAuthSubmit() {
        const formData = new FormData(document.getElementById('auth-form'));
        const data = Object.fromEntries(formData.entries());

        // Validação básica
        if (!this.validateForm(data)) {
            return;
        }

        const submitBtn = document.getElementById('auth-submit');
        const originalText = submitBtn.textContent;
        
        // Mostrar loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processando...';

        try {
            const endpoint = this.isLoginMode ? '/api/auth/login' : '/api/auth/register';
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                const result = await response.json();
                
                // Sucesso
                if (this.isLoginMode) {
                    // Login
                    localStorage.setItem('token', result.token);
                    localStorage.setItem('user', JSON.stringify(result.user));
                    
                    // Atualizar UI da aplicação
                    if (window.app) {
                        window.app.currentUser = result.user;
                        window.app.updateAuthUI(true);
                        window.app.showSection('home');
                        window.app.showSuccess('Login realizado com sucesso!');
                    }
                } else {
                    // Registro
                    localStorage.setItem('token', result.token);
                    localStorage.setItem('user', JSON.stringify(result.user));
                    
                    // Atualizar UI da aplicação
                    if (window.app) {
                        window.app.currentUser = result.user;
                        window.app.updateAuthUI(true);
                        window.app.showSection('home');
                        window.app.showSuccess('Conta criada com sucesso! Bem-vindo!');
                    }
                }
            } else {
                const result = await response.json();
                // Erro
                this.showError(result.error || 'Erro inesperado');
            }
        } catch (error) {
            console.error('Erro na autenticação:', error);
            // Se for erro de conexão, tentar criar usuário localmente para demonstração
            if (!this.isLoginMode) {
                this.createLocalUser(data);
            } else {
                this.showError('Erro de conexão. Tente novamente.');
            }
        } finally {
            // Restaurar botão
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    }

    createLocalUser(data) {
        // Criar usuário local para demonstração
        const user = {
            id: Date.now(),
            username: data.username,
            age: parseInt(data.age),
            email: data.email
        };

        const token = 'demo_token_' + Date.now();

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        // Atualizar UI da aplicação
        if (window.app) {
            window.app.currentUser = user;
            window.app.updateAuthUI(true);
            window.app.showSection('home');
            window.app.showSuccess('Conta criada com sucesso! (Modo demonstração)');
        }
    }

    validateForm(data) {
        let isValid = true;

        // Validar email
        if (!this.validateEmail(data.email)) {
            isValid = false;
        }

        // Validar senha
        if (!this.validatePassword(data.password)) {
            isValid = false;
        }

        // Validações específicas do registro
        if (!this.isLoginMode) {
            // Validar nome de usuário
            if (!data.username || data.username.length < 3) {
                this.showFieldError('username', 'Nome de usuário deve ter pelo menos 3 caracteres');
                isValid = false;
            }

            // Validar idade
            if (!this.validateAge(data.age)) {
                isValid = false;
            }

            // Validar confirmação de senha
            if (!this.validatePasswordConfirmation()) {
                isValid = false;
            }
        }

        return isValid;
    }

    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const isValid = emailRegex.test(email);
        
        if (!isValid && email) {
            this.showFieldError('email', 'Email inválido');
        } else {
            this.clearFieldError('email');
        }
        
        return isValid;
    }

    validatePassword(password) {
        const isValid = password && password.length >= 6;
        
        if (!isValid && password) {
            this.showFieldError('password', 'Senha deve ter pelo menos 6 caracteres');
        } else {
            this.clearFieldError('password');
        }
        
        return isValid;
    }

    validatePasswordConfirmation() {
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const isValid = password === confirmPassword;
        
        if (!isValid && confirmPassword) {
            this.showFieldError('confirmPassword', 'Senhas não coincidem');
        } else {
            this.clearFieldError('confirmPassword');
        }
        
        return isValid;
    }

    validateAge(age) {
        const ageNum = parseInt(age);
        const isValid = ageNum >= 13 && ageNum <= 25;
        
        if (!isValid && age) {
            this.showFieldError('age', 'Idade deve estar entre 13 e 25 anos');
        } else {
            this.clearFieldError('age');
        }
        
        return isValid;
    }

    showFieldError(fieldName, message) {
        const field = document.getElementById(fieldName);
        if (field) {
            field.style.borderColor = 'var(--error-color)';
            
            // Remover mensagem de erro anterior
            const existingError = field.parentElement.querySelector('.field-error');
            if (existingError) {
                existingError.remove();
            }
            
            // Adicionar nova mensagem de erro
            const errorElement = document.createElement('div');
            errorElement.className = 'field-error';
            errorElement.textContent = message;
            errorElement.style.color = 'var(--error-color)';
            errorElement.style.fontSize = 'var(--font-size-xs)';
            errorElement.style.marginTop = 'var(--spacing-1)';
            
            field.parentElement.appendChild(errorElement);
        }
    }

    clearFieldError(fieldName) {
        const field = document.getElementById(fieldName);
        if (field) {
            field.style.borderColor = '';
            
            const existingError = field.parentElement.querySelector('.field-error');
            if (existingError) {
                existingError.remove();
            }
        }
    }

    clearValidationMessages() {
        const errorMessages = document.querySelectorAll('.field-error');
        errorMessages.forEach(error => error.remove());
        
        const fields = document.querySelectorAll('#auth-form input');
        fields.forEach(field => {
            field.style.borderColor = '';
        });
    }

    showError(message) {
        // Remover notificação de erro anterior
        const existingError = document.querySelector('.auth-error');
        if (existingError) {
            existingError.remove();
        }

        // Criar nova notificação de erro
        const errorElement = document.createElement('div');
        errorElement.className = 'auth-error';
        errorElement.innerHTML = `
            <div class="error-content">
                <i class="fas fa-exclamation-triangle"></i>
                <span>${message}</span>
            </div>
        `;

        // Estilos da notificação de erro
        const style = document.createElement('style');
        style.textContent = `
            .auth-error {
                margin-bottom: 20px;
                animation: slideDown 0.3s ease;
            }
            .error-content {
                background: #FEF2F2;
                border: 1px solid #FECACA;
                color: #DC2626;
                padding: 12px 16px;
                border-radius: 8px;
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 14px;
            }
            .error-content i {
                color: #DC2626;
            }
            @keyframes slideDown {
                from {
                    opacity: 0;
                    transform: translateY(-10px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
        `;
        document.head.appendChild(style);

        // Inserir antes do formulário
        const authForm = document.getElementById('auth-form');
        authForm.parentElement.insertBefore(errorElement, authForm);

        // Remover automaticamente após 5 segundos
        setTimeout(() => {
            if (errorElement.parentElement) {
                errorElement.remove();
            }
        }, 5000);
    }

    showSuccess(message) {
        // Remover notificação de sucesso anterior
        const existingSuccess = document.querySelector('.auth-success');
        if (existingSuccess) {
            existingSuccess.remove();
        }

        // Criar nova notificação de sucesso
        const successElement = document.createElement('div');
        successElement.className = 'auth-success';
        successElement.innerHTML = `
            <div class="success-content">
                <i class="fas fa-check-circle"></i>
                <span>${message}</span>
            </div>
        `;

        // Estilos da notificação de sucesso
        const style = document.createElement('style');
        style.textContent = `
            .auth-success {
                margin-bottom: 20px;
                animation: slideDown 0.3s ease;
            }
            .success-content {
                background: #F0FDF4;
                border: 1px solid #BBF7D0;
                color: #16A34A;
                padding: 12px 16px;
                border-radius: 8px;
                display: flex;
                align-items: center;
                gap: 8px;
                font-size: 14px;
            }
            .success-content i {
                color: #16A34A;
            }
        `;
        document.head.appendChild(style);

        // Inserir antes do formulário
        const authForm = document.getElementById('auth-form');
        authForm.parentElement.insertBefore(successElement, authForm);

        // Remover automaticamente após 3 segundos
        setTimeout(() => {
            if (successElement.parentElement) {
                successElement.remove();
            }
        }, 3000);
    }
}

// Inicializar sistema de autenticação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.authSystem = new AuthSystem();
});
