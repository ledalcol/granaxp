// Sistema de Quiz
class QuizSystem {
    constructor() {
        this.questions = [];
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.score = 0;
        this.isQuizActive = false;
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Event listeners serão adicionados quando o quiz for iniciado
    }

    async startQuiz() {
        try {
            // Carregar perguntas (sem necessidade de login)
            await this.loadQuestions();
            
            // Inicializar quiz
            this.currentQuestionIndex = 0;
            this.userAnswers = [];
            this.score = 0;
            this.isQuizActive = true;

            // Mostrar primeira pergunta
            this.showQuestion();
            
            // Atualizar UI
            this.updateQuizUI();
            
        } catch (error) {
            console.error('Erro ao iniciar quiz:', error);
            if (window.app) {
                window.app.showError('Erro ao carregar quiz. Tente novamente.');
            }
        }
    }

    async loadQuestions() {
        const response = await fetch('/api/quiz/questions');
        if (!response.ok) {
            throw new Error('Erro ao carregar perguntas');
        }
        this.questions = await response.json();
    }

    showQuestion() {
        const question = this.questions[this.currentQuestionIndex];
        if (!question) return;

        // Atualizar progresso
        this.updateProgress();

        // Mostrar pergunta
        const questionElement = document.getElementById('quiz-question');
        if (questionElement) {
            questionElement.innerHTML = `
                <h3>${question.question}</h3>
            `;
        }

        // Mostrar opções
        const optionsElement = document.getElementById('quiz-options');
        if (optionsElement) {
            optionsElement.innerHTML = question.options.map((option, index) => `
                <button class="quiz-option" data-answer="${index}" onclick="quizSystem.selectAnswer(${index})">
                    ${option}
                </button>
            `).join('');
        }

        // Desabilitar botão próximo
        const nextBtn = document.getElementById('quiz-next');
        if (nextBtn) {
            nextBtn.disabled = true;
        }
    }

    selectAnswer(answerIndex) {
        if (!this.isQuizActive) return;

        // Remover seleção anterior
        document.querySelectorAll('.quiz-option').forEach(option => {
            option.classList.remove('selected');
        });

        // Selecionar nova opção
        const selectedOption = document.querySelector(`[data-answer="${answerIndex}"]`);
        if (selectedOption) {
            selectedOption.classList.add('selected');
        }

        // Salvar resposta
        this.userAnswers[this.currentQuestionIndex] = answerIndex;

        // Habilitar botão próximo
        const nextBtn = document.getElementById('quiz-next');
        if (nextBtn) {
            nextBtn.disabled = false;
        }
    }

    nextQuestion() {
        if (!this.isQuizActive) return;

        // Verificar se há resposta selecionada
        if (this.userAnswers[this.currentQuestionIndex] === undefined) {
            if (window.app) {
                window.app.showError('Por favor, selecione uma resposta antes de continuar.');
            }
            return;
        }

        // Ir para próxima pergunta ou finalizar quiz
        this.currentQuestionIndex++;
        
        if (this.currentQuestionIndex < this.questions.length) {
            this.showQuestion();
        } else {
            this.finishQuiz();
        }
    }

    async finishQuiz() {
        this.isQuizActive = false;

        // Calcular pontuação
        this.calculateScore();

        // Salvar resultado no servidor
        await this.saveQuizResult();

        // Mostrar resultado
        this.showResult();
    }

    calculateScore() {
        this.score = 0;
        this.questions.forEach((question, index) => {
            if (this.userAnswers[index] === question.correctAnswer) {
                this.score++;
            }
        });
    }

    async saveQuizResult() {
        try {
            const token = localStorage.getItem('token');
            
            // Se usuário estiver logado, salvar resultado
            if (token) {
                const response = await fetch('/api/quiz/submit', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        answers: this.questions.map((question, index) => ({
                            questionId: question.id,
                            answer: this.userAnswers[index]
                        }))
                    })
                });

                if (response.ok) {
                    const result = await response.json();
                    this.quizResult = result;
                }
            } else {
                // Se não estiver logado, criar resultado local
                this.quizResult = {
                    score: this.score,
                    totalQuestions: this.questions.length,
                    percentage: Math.round((this.score / this.questions.length) * 100),
                    feedback: this.generateFeedback(this.score, this.questions.length),
                    emoji: this.getEmoji(this.score, this.questions.length),
                    suggestions: this.generateSuggestions(this.score, this.questions.length),
                    message: `Você acertou ${this.score} de ${this.questions.length} perguntas!`
                };
            }
        } catch (error) {
            console.error('Erro ao salvar resultado do quiz:', error);
            // Criar resultado local em caso de erro
            this.quizResult = {
                score: this.score,
                totalQuestions: this.questions.length,
                percentage: Math.round((this.score / this.questions.length) * 100),
                feedback: this.generateFeedback(this.score, this.questions.length),
                emoji: this.getEmoji(this.score, this.questions.length),
                suggestions: this.generateSuggestions(this.score, this.questions.length),
                message: `Você acertou ${this.score} de ${this.questions.length} perguntas!`
            };
        }
    }

    generateFeedback(score, total) {
        const percentage = Math.round((score / total) * 100);
        if (percentage >= 90) return 'Excelente! Você tem um conhecimento sólido sobre educação financeira!';
        if (percentage >= 70) return 'Muito bom! Você está no caminho certo, continue estudando!';
        if (percentage >= 50) return 'Bom começo! Que tal revisar alguns conceitos e tentar novamente?';
        return 'Não desista! A educação financeira é uma jornada. Continue aprendendo!';
    }

    getEmoji(score, total) {
        const percentage = Math.round((score / total) * 100);
        if (percentage >= 90) return '🎉';
        if (percentage >= 70) return '👏';
        if (percentage >= 50) return '📚';
        return '💪';
    }

    generateSuggestions(score, total) {
        const percentage = Math.round((score / total) * 100);
        if (percentage >= 90) {
            return [
                'Continue estudando para manter seu conhecimento atualizado',
                'Compartilhe suas dicas com amigos e familiares',
                'Explore investimentos mais avançados',
                'Considere ajudar outros jovens com educação financeira'
            ];
        } else if (percentage >= 70) {
            return [
                'Revise os conteúdos educacionais',
                'Pratique com o simulador de orçamento',
                'Leia mais artigos do blog',
                'Tente o quiz novamente em alguns dias'
            ];
        } else if (percentage >= 50) {
            return [
                'Leia os conteúdos de educação financeira',
                'Pratique com o simulador',
                'Explore os artigos do blog',
                'Converse com seus pais sobre finanças'
            ];
        } else {
            return [
                'Comece pelos conteúdos básicos',
                'Use o simulador para praticar',
                'Leia os artigos do blog',
                'Peça ajuda aos seus pais ou professores'
            ];
        }
    }

    showResult() {
        // Esconder conteúdo do quiz
        document.getElementById('quiz-content').style.display = 'none';
        
        // Mostrar resultado
        const resultElement = document.getElementById('quiz-result');
        if (resultElement) {
            resultElement.style.display = 'block';
            
            // Usar resultado do quiz (se disponível) ou criar localmente
            const result = this.quizResult || {
                score: this.score,
                totalQuestions: this.questions.length,
                percentage: Math.round((this.score / this.questions.length) * 100),
                feedback: this.generateFeedback(this.score, this.questions.length),
                emoji: this.getEmoji(this.score, this.questions.length),
                suggestions: this.generateSuggestions(this.score, this.questions.length),
                message: `Você acertou ${this.score} de ${this.questions.length} perguntas!`
            };

            resultElement.innerHTML = `
                <div class="result-emoji">${result.emoji}</div>
                <h2 class="result-title">Quiz Concluído!</h2>
                <div class="result-score">${result.score}/${result.totalQuestions} (${result.percentage}%)</div>
                <p class="result-feedback">${result.feedback}</p>
                
                <div class="result-suggestions">
                    <h4>Próximos passos:</h4>
                    <ul>
                        ${result.suggestions.map(suggestion => `<li>${suggestion}</li>`).join('')}
                    </ul>
                </div>
                
                <div class="result-actions">
                    <button class="btn btn-primary" onclick="quizSystem.restartQuiz()">
                        <i class="fas fa-redo"></i> Tentar Novamente
                    </button>
                    <button class="btn btn-secondary" onclick="window.app.showSection('education')">
                        <i class="fas fa-book"></i> Estudar Mais
                    </button>
                </div>
            `;
        }
    }

    restartQuiz() {
        // Resetar quiz
        this.currentQuestionIndex = 0;
        this.userAnswers = [];
        this.score = 0;
        this.isQuizActive = false;

        // Mostrar tela inicial do quiz
        document.getElementById('quiz-start').style.display = 'block';
        document.getElementById('quiz-content').style.display = 'none';
        document.getElementById('quiz-result').style.display = 'none';
    }

    updateProgress() {
        const progress = ((this.currentQuestionIndex + 1) / this.questions.length) * 100;
        const progressFill = document.getElementById('quiz-progress');
        const progressText = document.getElementById('quiz-progress-text');

        if (progressFill) {
            progressFill.style.width = `${progress}%`;
        }

        if (progressText) {
            progressText.textContent = `Pergunta ${this.currentQuestionIndex + 1} de ${this.questions.length}`;
        }
    }

    updateQuizUI() {
        // Esconder tela inicial
        document.getElementById('quiz-start').style.display = 'none';
        
        // Mostrar conteúdo do quiz
        document.getElementById('quiz-content').style.display = 'block';
        
        // Esconder resultado
        document.getElementById('quiz-result').style.display = 'none';
    }

    // Método para mostrar explicações das respostas (opcional)
    showAnswerExplanations() {
        const explanations = this.questions.map((question, index) => {
            const userAnswer = this.userAnswers[index];
            const isCorrect = userAnswer === question.correctAnswer;
            
            return `
                <div class="explanation-item ${isCorrect ? 'correct' : 'incorrect'}">
                    <h4>Pergunta ${index + 1}: ${question.question}</h4>
                    <p><strong>Sua resposta:</strong> ${question.options[userAnswer] || 'Não respondida'}</p>
                    <p><strong>Resposta correta:</strong> ${question.options[question.correctAnswer]}</p>
                    <p><strong>Explicação:</strong> ${question.explanation}</p>
                </div>
            `;
        }).join('');

        return explanations;
    }
}

// Função global para iniciar quiz (usada nos botões)
function startQuiz() {
    if (window.quizSystem) {
        window.quizSystem.startQuiz();
    }
}

// Função global para próxima pergunta (usada nos botões)
function nextQuestion() {
    if (window.quizSystem) {
        window.quizSystem.nextQuestion();
    }
}

// Inicializar sistema de quiz quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.quizSystem = new QuizSystem();
});
