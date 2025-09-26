// Sistema de Simuladores
class SimulatorSystem {
    constructor() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Simulador de orçamento
        const budgetForm = document.getElementById('budget-form');
        if (budgetForm) {
            budgetForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleBudgetSimulation();
            });
        }

        // Simulador de investimento
        const investmentForm = document.getElementById('investment-form');
        if (investmentForm) {
            investmentForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleInvestmentSimulation();
            });
        }

        // Validação em tempo real
        this.setupRealTimeValidation();
    }

    setupRealTimeValidation() {
        // Validação do simulador de orçamento
        const budgetInputs = ['income', 'fixedExpenses', 'variableExpenses', 'savingsGoal'];
        budgetInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('input', () => {
                    this.validateBudgetInput(input);
                });
            }
        });

        // Validação do simulador de investimento
        const investmentInputs = ['initialAmount', 'monthlyAmount', 'timePeriod', 'interestRate'];
        investmentInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('input', () => {
                    this.validateInvestmentInput(input);
                });
            }
        });
    }

    validateBudgetInput(input) {
        const value = parseFloat(input.value);
        const min = 0;
        
        if (value < min) {
            input.style.borderColor = 'var(--error-color)';
            this.showInputError(input, 'Valor deve ser maior ou igual a zero');
        } else {
            input.style.borderColor = '';
            this.clearInputError(input);
        }
    }

    validateInvestmentInput(input) {
        const value = parseFloat(input.value);
        const min = input.id === 'timePeriod' ? 1 : 0;
        const max = input.id === 'interestRate' ? 20 : null;
        
        if (value < min || (max && value > max)) {
            input.style.borderColor = 'var(--error-color)';
            let message = `Valor deve estar entre ${min} e ${max || 'infinito'}`;
            this.showInputError(input, message);
        } else {
            input.style.borderColor = '';
            this.clearInputError(input);
        }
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
    }

    clearInputError(input) {
        const existingError = input.parentElement.querySelector('.input-error');
        if (existingError) {
            existingError.remove();
        }
    }

    async handleBudgetSimulation() {
        const formData = new FormData(document.getElementById('budget-form'));
        const data = {
            income: parseFloat(formData.get('income')),
            fixedExpenses: parseFloat(formData.get('fixedExpenses')),
            variableExpenses: parseFloat(formData.get('variableExpenses')),
            savingsGoal: parseFloat(formData.get('savingsGoal'))
        };

        // Validação
        if (!this.validateBudgetData(data)) {
            return;
        }

        const submitBtn = document.querySelector('#budget-form button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        // Mostrar loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Simulando...';

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/simulator/budget', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': token ? `Bearer ${token}` : ''
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                const result = await response.json();
                this.showBudgetResult(result);
            } else {
                // Se API falhar, fazer simulação local
                const result = this.calculateBudgetLocally(data);
                this.showBudgetResult(result);
            }
        } catch (error) {
            console.error('Erro na simulação de orçamento:', error);
            // Fazer simulação local em caso de erro
            const result = this.calculateBudgetLocally(data);
            this.showBudgetResult(result);
        } finally {
            // Restaurar botão
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    }

    calculateBudgetLocally(data) {
        const totalExpenses = data.fixedExpenses + data.variableExpenses;
        const finalBalance = data.income - totalExpenses;
        const remainingForSavings = finalBalance - data.savingsGoal;
        const savingsPercentage = (data.savingsGoal / data.income) * 100;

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

        // Dados para gráficos
        const chartData = {
            income: data.income,
            fixedExpenses: data.fixedExpenses,
            variableExpenses: data.variableExpenses,
            savings: Math.min(data.savingsGoal, finalBalance),
            remaining: Math.max(0, remainingForSavings)
        };

        return {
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
        };
    }

    validateBudgetData(data) {
        let isValid = true;

        if (data.income <= 0) {
            this.showError('Renda deve ser maior que zero');
            isValid = false;
        }

        if (data.fixedExpenses < 0) {
            this.showError('Gastos fixos não podem ser negativos');
            isValid = false;
        }

        if (data.variableExpenses < 0) {
            this.showError('Gastos variáveis não podem ser negativos');
            isValid = false;
        }

        if (data.savingsGoal < 0) {
            this.showError('Meta de poupança não pode ser negativa');
            isValid = false;
        }

        return isValid;
    }

    showBudgetResult(result) {
        const resultElement = document.getElementById('simulator-result');
        if (!resultElement) return;

        resultElement.style.display = 'block';

        // Determinar classe de status
        const statusClass = `status-${result.status}`;
        
        resultElement.innerHTML = `
            <div class="result-analysis">
                <h3 class="analysis-title">Resultado da Simulação</h3>
                <p class="analysis-text ${statusClass}">${result.analysis}</p>
            </div>

            <div class="calculations">
                <div class="calculation-item">
                    <div class="calculation-label">Total de Gastos</div>
                    <div class="calculation-value">R$ ${result.calculations.totalExpenses.toFixed(2)}</div>
                </div>
                <div class="calculation-item">
                    <div class="calculation-label">Saldo Final</div>
                    <div class="calculation-value ${statusClass}">R$ ${result.calculations.finalBalance.toFixed(2)}</div>
                </div>
                <div class="calculation-item">
                    <div class="calculation-label">Sobra para Poupança</div>
                    <div class="calculation-value ${statusClass}">R$ ${result.calculations.remainingForSavings.toFixed(2)}</div>
                </div>
                <div class="calculation-item">
                    <div class="calculation-label">% da Renda para Poupança</div>
                    <div class="calculation-value">${result.calculations.savingsPercentage}%</div>
                </div>
            </div>

            <div class="suggestions">
                <h4>💡 Sugestões:</h4>
                <ul>
                    ${result.suggestions.map(suggestion => `<li>${suggestion}</li>`).join('')}
                </ul>
            </div>

            <div class="chart-container">
                <h4>📊 Visualização dos Gastos</h4>
                <div class="budget-chart" id="budget-chart">
                    ${this.createBudgetChart(result.chartData)}
                </div>
            </div>
        `;

        // Scroll para o resultado
        resultElement.scrollIntoView({ behavior: 'smooth' });
    }

    createBudgetChart(data) {
        const total = data.income;
        const fixedPercent = (data.fixedExpenses / total) * 100;
        const variablePercent = (data.variableExpenses / total) * 100;
        const savingsPercent = (data.savings / total) * 100;
        const remainingPercent = (data.remaining / total) * 100;

        return `
            <div class="chart-bars">
                <div class="chart-bar">
                    <div class="bar-label">Gastos Fixos</div>
                    <div class="bar-container">
                        <div class="bar-fill fixed" style="width: ${fixedPercent}%"></div>
                        <span class="bar-value">R$ ${data.fixedExpenses.toFixed(2)}</span>
                    </div>
                </div>
                <div class="chart-bar">
                    <div class="bar-label">Gastos Variáveis</div>
                    <div class="bar-container">
                        <div class="bar-fill variable" style="width: ${variablePercent}%"></div>
                        <span class="bar-value">R$ ${data.variableExpenses.toFixed(2)}</span>
                    </div>
                </div>
                <div class="chart-bar">
                    <div class="bar-label">Poupança</div>
                    <div class="bar-container">
                        <div class="bar-fill savings" style="width: ${savingsPercent}%"></div>
                        <span class="bar-value">R$ ${data.savings.toFixed(2)}</span>
                    </div>
                </div>
                <div class="chart-bar">
                    <div class="bar-label">Sobra</div>
                    <div class="bar-container">
                        <div class="bar-fill remaining" style="width: ${remainingPercent}%"></div>
                        <span class="bar-value">R$ ${data.remaining.toFixed(2)}</span>
                    </div>
                </div>
            </div>
        `;
    }

    async handleInvestmentSimulation() {
        const formData = new FormData(document.getElementById('investment-form'));
        const data = {
            initialAmount: parseFloat(formData.get('initialAmount')),
            monthlyAmount: parseFloat(formData.get('monthlyAmount')),
            timePeriod: parseInt(formData.get('timePeriod')),
            interestRate: parseFloat(formData.get('interestRate'))
        };

        // Validação
        if (!this.validateInvestmentData(data)) {
            return;
        }

        const submitBtn = document.querySelector('#investment-form button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        
        // Mostrar loading
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Simulando...';

        try {
            const response = await fetch('/api/simulator/investment', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                const result = await response.json();
                this.showInvestmentResult(result);
            } else {
                // Se API falhar, fazer simulação local
                const result = this.calculateInvestmentLocally(data);
                this.showInvestmentResult(result);
            }
        } catch (error) {
            console.error('Erro na simulação de investimento:', error);
            // Fazer simulação local em caso de erro
            const result = this.calculateInvestmentLocally(data);
            this.showInvestmentResult(result);
        } finally {
            // Restaurar botão
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
        }
    }

    calculateInvestmentLocally(data) {
        // Cálculo de juros compostos
        const monthlyRate = data.interestRate / 100 / 12;
        const totalMonths = data.timePeriod * 12;

        // Valor futuro com aportes mensais
        let futureValue = data.initialAmount * Math.pow(1 + monthlyRate, totalMonths);
        
        if (data.monthlyAmount > 0) {
            futureValue += data.monthlyAmount * ((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate);
        }

        // Total investido
        const totalInvested = data.initialAmount + (data.monthlyAmount * totalMonths);
        
        // Ganho com juros
        const interestEarned = futureValue - totalInvested;

        // Dados para gráfico
        const chartData = [];
        let currentValue = data.initialAmount;
        
        for (let month = 0; month <= totalMonths; month += 12) {
            if (month > 0) {
                currentValue = data.initialAmount * Math.pow(1 + monthlyRate, month);
                if (data.monthlyAmount > 0) {
                    currentValue += data.monthlyAmount * ((Math.pow(1 + monthlyRate, month) - 1) / monthlyRate);
                }
            }
            
            chartData.push({
                year: Math.floor(month / 12),
                value: Math.round(currentValue * 100) / 100,
                invested: data.initialAmount + (data.monthlyAmount * month)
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
                value: this.calculateFutureValue(data.initialAmount, data.monthlyAmount, totalMonths, 0.5/100),
                difference: this.calculateFutureValue(data.initialAmount, data.monthlyAmount, totalMonths, 0.5/100) - totalInvested
            },
            {
                scenario: 'CDB (1% ao mês)',
                value: this.calculateFutureValue(data.initialAmount, data.monthlyAmount, totalMonths, 1/100),
                difference: this.calculateFutureValue(data.initialAmount, data.monthlyAmount, totalMonths, 1/100) - totalInvested
            }
        ];

        return {
            futureValue: Math.round(futureValue * 100) / 100,
            totalInvested: Math.round(totalInvested * 100) / 100,
            interestEarned: Math.round(interestEarned * 100) / 100,
            returnPercentage: Math.round((interestEarned / totalInvested) * 100 * 100) / 100,
            chartData,
            examples,
            message: `🚀 Em ${data.timePeriod} anos, você teria R$ ${Math.round(futureValue * 100) / 100}!`
        };
    }

    calculateFutureValue(initial, monthly, months, rate) {
        let futureValue = initial * Math.pow(1 + rate, months);
        if (monthly > 0) {
            futureValue += monthly * ((Math.pow(1 + rate, months) - 1) / rate);
        }
        return Math.round(futureValue * 100) / 100;
    }

    validateInvestmentData(data) {
        let isValid = true;

        if (data.initialAmount < 0) {
            this.showError('Valor inicial não pode ser negativo');
            isValid = false;
        }

        if (data.monthlyAmount < 0) {
            this.showError('Valor mensal não pode ser negativo');
            isValid = false;
        }

        if (data.timePeriod < 1 || data.timePeriod > 30) {
            this.showError('Período deve estar entre 1 e 30 anos');
            isValid = false;
        }

        if (data.interestRate < 0 || data.interestRate > 20) {
            this.showError('Taxa de juros deve estar entre 0% e 20%');
            isValid = false;
        }

        return isValid;
    }

    showInvestmentResult(result) {
        const resultElement = document.getElementById('investment-result');
        if (!resultElement) return;

        resultElement.style.display = 'block';

        resultElement.innerHTML = `
            <div class="investment-summary">
                <div class="summary-item">
                    <div class="summary-label">Valor Futuro</div>
                    <div class="summary-value">R$ ${result.futureValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">Total Investido</div>
                    <div class="summary-value">R$ ${result.totalInvested.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">Ganho com Juros</div>
                    <div class="summary-value">R$ ${result.interestEarned.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                </div>
                <div class="summary-item">
                    <div class="summary-label">Rentabilidade</div>
                    <div class="summary-value">${result.returnPercentage}%</div>
                </div>
            </div>

            <div class="investment-message">
                <p class="result-message">${result.message}</p>
            </div>

            <div class="investment-comparison">
                <h4>📈 Comparação com Outras Opções</h4>
                <div class="comparison-grid">
                    ${result.examples.map(example => `
                        <div class="comparison-item">
                            <div class="comparison-scenario">${example.scenario}</div>
                            <div class="comparison-value">R$ ${example.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                            <div class="comparison-difference">
                                ${example.difference > 0 ? '+' : ''}R$ ${example.difference.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <div class="investment-chart">
                <h4>📊 Projeção ao Longo do Tempo</h4>
                <div class="chart-container">
                    ${this.createInvestmentChart(result.chartData)}
                </div>
            </div>
        `;

        // Scroll para o resultado
        resultElement.scrollIntoView({ behavior: 'smooth' });
    }

    createInvestmentChart(chartData) {
        const maxValue = Math.max(...chartData.map(item => item.value));
        
        return `
            <div class="investment-chart-bars">
                ${chartData.map(item => {
                    const height = (item.value / maxValue) * 100;
                    return `
                        <div class="chart-item">
                            <div class="chart-bar-container">
                                <div class="chart-bar-fill" style="height: ${height}%"></div>
                            </div>
                            <div class="chart-label">Ano ${item.year}</div>
                            <div class="chart-value">R$ ${item.value.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;
    }

    showError(message) {
        if (window.app) {
            window.app.showError(message);
        }
    }
}

// Adicionar estilos para os gráficos
const chartStyles = document.createElement('style');
chartStyles.textContent = `
    .chart-container {
        margin-top: 20px;
    }

    .budget-chart {
        background: var(--gray-50);
        padding: 20px;
        border-radius: 8px;
    }

    .chart-bars {
        display: flex;
        flex-direction: column;
        gap: 15px;
    }

    .chart-bar {
        display: flex;
        align-items: center;
        gap: 15px;
    }

    .bar-label {
        min-width: 120px;
        font-weight: 600;
        color: var(--gray-700);
    }

    .bar-container {
        flex: 1;
        position: relative;
        height: 30px;
        background: var(--gray-200);
        border-radius: 15px;
        overflow: hidden;
    }

    .bar-fill {
        height: 100%;
        border-radius: 15px;
        transition: width 0.5s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 600;
        font-size: 12px;
    }

    .bar-fill.fixed {
        background: var(--error-color);
    }

    .bar-fill.variable {
        background: var(--warning-color);
    }

    .bar-fill.savings {
        background: var(--success-color);
    }

    .bar-fill.remaining {
        background: var(--info-color);
    }

    .bar-value {
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        font-weight: 600;
        color: var(--gray-700);
        font-size: 12px;
    }

    .investment-chart-bars {
        display: flex;
        align-items: end;
        gap: 10px;
        height: 200px;
        padding: 20px;
        background: var(--gray-50);
        border-radius: 8px;
    }

    .chart-item {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
    }

    .chart-bar-container {
        width: 100%;
        height: 150px;
        background: var(--gray-200);
        border-radius: 4px 4px 0 0;
        position: relative;
        overflow: hidden;
    }

    .chart-bar-fill {
        position: absolute;
        bottom: 0;
        width: 100%;
        background: var(--primary-color);
        border-radius: 4px 4px 0 0;
        transition: height 0.5s ease;
    }

    .chart-label {
        font-size: 12px;
        color: var(--gray-600);
        font-weight: 600;
    }

    .chart-value {
        font-size: 10px;
        color: var(--gray-500);
        text-align: center;
    }

    .comparison-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 15px;
        margin-top: 15px;
    }

    .comparison-item {
        background: var(--white);
        padding: 15px;
        border-radius: 8px;
        border: 1px solid var(--gray-200);
        text-align: center;
    }

    .comparison-scenario {
        font-weight: 600;
        color: var(--gray-700);
        margin-bottom: 8px;
        font-size: 14px;
    }

    .comparison-value {
        font-size: 18px;
        font-weight: 700;
        color: var(--gray-800);
        margin-bottom: 5px;
    }

    .comparison-difference {
        font-size: 14px;
        font-weight: 600;
        color: var(--success-color);
    }

    .comparison-difference:contains('-') {
        color: var(--error-color);
    }

    @media (max-width: 768px) {
        .chart-bar {
            flex-direction: column;
            align-items: stretch;
            gap: 5px;
        }

        .bar-label {
            min-width: auto;
            text-align: center;
        }

        .investment-chart-bars {
            height: 150px;
        }

        .chart-bar-container {
            height: 100px;
        }

        .comparison-grid {
            grid-template-columns: 1fr;
        }
    }
`;
document.head.appendChild(chartStyles);

// Inicializar sistema de simuladores quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    window.simulatorSystem = new SimulatorSystem();
});
