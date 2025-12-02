/**
 * Sistema de RH - Script Aprimorado
 * Funcionalidades modernas com validações e feedback visual
 */

// ==================== VARIÁVEIS GLOBAIS ====================
let currentUser = null;
let employees = JSON.parse(localStorage.getItem('rh_employees')) || [
    {
        codigo: "1001",
        nome: "João Silva",
        nascimento: "1990-05-10",
        telefone: "(11) 99999-9999",
        endereco: "Rua das Flores, 123 - Centro, São Paulo - SP",
        cargo: "Desenvolvedor Front-end",
        salario: 5200.00,
        dataAdmissao: "2021-03-15",
        departamento: "TI",
        usuario: "func",  // Corrigido: estava "func1002", agora é "func" para funcionar com credenciais demo
        senha: "func123", // Mantido como "func123" para credenciais demo
        email: "joao.silva@empresa.com"
    },
    {
        codigo: "1002",
        nome: "Maria Santos",
        nascimento: "1988-08-22",
        telefone: "(11) 98888-8888",
        endereco: "Av. Paulista, 1000 - Bela Vista, São Paulo - SP",
        cargo: "Analista de RH",
        salario: 4500.00,
        dataAdmissao: "2022-01-10",
        departamento: "RH",
        usuario: "maria.santos",
        senha: "123456",
        email: "maria.santos@empresa.com"
    }
];

let payslips = JSON.parse(localStorage.getItem('rh_payslips')) || [
    {
        id: 1,
        codigo: "1001",
        mes: "2023-03",
        salarioBase: 5200.00,
        horasTrabalhadas: 160,
        horasExtras: 8,
        bonus: 200.00,
        descontos: 350.00,
        salarioLiquido: 4850.00,
        dataGeracao: "2023-03-31",
        status: "pago"
    },
    {
        id: 2,
        codigo: "1001",
        mes: "2023-02",
        salarioBase: 5200.00,
        horasTrabalhadas: 168,
        horasExtras: 12,
        bonus: 150.00,
        descontos: 320.00,
        salarioLiquido: 4920.00,
        dataGeracao: "2023-02-28",
        status: "pago"
    }
];

// ==================== FUNÇÕES UTILITÁRIAS ====================
function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        minimumFractionDigits: 2
    }).format(value);
}

function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function formatDateISO(date) {
    return date.toISOString().split('T')[0];
}

function saveToLocalStorage() {
    localStorage.setItem('rh_employees', JSON.stringify(employees));
    localStorage.setItem('rh_payslips', JSON.stringify(payslips));
}

function showNotification(type, message, duration = 3000) {
    // Criar elemento de notificação
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="notification-close"><i class="fas fa-times"></i></button>
    `;
    
    // Adicionar ao body
    document.body.appendChild(notification);
    
    // Mostrar com animação
    setTimeout(() => notification.classList.add('show'), 10);
    
    // Fechar notificação
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => removeNotification(notification));
    
    // Remover automaticamente após duração
    setTimeout(() => removeNotification(notification), duration);
    
    function removeNotification(notif) {
        notif.classList.remove('show');
        setTimeout(() => {
            if (notif.parentNode) {
                notif.parentNode.removeChild(notif);
            }
        }, 300);
    }
}

function showConfirm(message, confirmCallback, cancelCallback = null) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3><i class="fas fa-exclamation-triangle"></i> Confirmação</h3>
                <button class="modal-close"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body">
                <p>${message}</p>
            </div>
            <div class="modal-footer">
                <button class="btn-secondary btn-cancel">Cancelar</button>
                <button class="btn-primary btn-confirm">Confirmar</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    setTimeout(() => modal.classList.add('show'), 10);
    
    // Fechar modal
    const closeModal = () => {
        modal.classList.remove('show');
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        }, 300);
    };
    
    modal.querySelector('.modal-close').addEventListener('click', closeModal);
    modal.querySelector('.btn-cancel').addEventListener('click', () => {
        closeModal();
        if (cancelCallback) cancelCallback();
    });
    
    modal.querySelector('.btn-confirm').addEventListener('click', () => {
        closeModal();
        confirmCallback();
    });
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/;
    return re.test(phone);
}

function generateEmployeeCode() {
    const maxCode = Math.max(...employees.map(e => parseInt(e.codigo) || 0));
    return String(maxCode + 1).padStart(4, '0');
}

function maskPhone(value) {
    let v = value.replace(/\D/g, '');
    v = v.replace(/^(\d{2})(\d)/g, '($1) $2');
    v = v.replace(/(\d)(\d{4})$/, '$1-$2');
    return v;
}

// Função para resetar credenciais se necessário (útil para desenvolvimento)
function resetCredentialsIfNeeded() {
    const lastReset = localStorage.getItem('last_credentials_reset');
    const today = new Date().toDateString();
    
    // Resetar credenciais uma vez por dia (útil para desenvolvimento)
    if (!lastReset || lastReset !== today) {
        console.log('Resetando credenciais de demonstração...');
        
        // Resetar funcionários para os valores padrão
        const defaultEmployees = [
            {
                codigo: "1001",
                nome: "João Silva",
                nascimento: "1990-05-10",
                telefone: "(11) 99999-9999",
                endereco: "Rua das Flores, 123 - Centro, São Paulo - SP",
                cargo: "Desenvolvedor Front-end",
                salario: 5200.00,
                dataAdmissao: "2021-03-15",
                departamento: "TI",
                usuario: "func",
                senha: "func123",
                email: "joao.silva@empresa.com"
            },
            {
                codigo: "1002",
                nome: "Maria Santos",
                nascimento: "1988-08-22",
                telefone: "(11) 98888-8888",
                endereco: "Av. Paulista, 1000 - Bela Vista, São Paulo - SP",
                cargo: "Analista de RH",
                salario: 4500.00,
                dataAdmissao: "2022-01-10",
                departamento: "RH",
                usuario: "maria.santos",
                senha: "123456",
                email: "maria.santos@empresa.com"
            }
        ];
        
        localStorage.setItem('rh_employees', JSON.stringify(defaultEmployees));
        localStorage.setItem('last_credentials_reset', today);
        
        // Forçar recarregamento dos dados
        employees = defaultEmployees;
    }
}

// Chamar a função no início da execução
resetCredentialsIfNeeded();

// ==================== PÁGINA DE LOGIN ====================
if (document.getElementById('login-form')) {
    document.addEventListener('DOMContentLoaded', function() {
        const gerenteBtn = document.getElementById('gerente-btn');
        const funcionarioBtn = document.getElementById('funcionario-btn');
        const codigoGroup = document.getElementById('codigo-group');
        const loginForm = document.getElementById('login-form');
        const usernameInput = document.getElementById('username');
        const passwordInput = document.getElementById('password');
        const employeeCodeInput = document.getElementById('employee-code');

        // Alternar entre Gerente e Funcionário
        gerenteBtn.addEventListener('click', function() {
            gerenteBtn.classList.add('active');
            funcionarioBtn.classList.remove('active');
            codigoGroup.style.display = 'none';
            employeeCodeInput.required = false;
        });

        funcionarioBtn.addEventListener('click', function() {
            funcionarioBtn.classList.add('active');
            gerenteBtn.classList.remove('active');
            codigoGroup.style.display = 'block';
            employeeCodeInput.required = true;
        });

        // Processar login
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = usernameInput.value.trim();
            const password = passwordInput.value;
            const employeeCode = employeeCodeInput ? employeeCodeInput.value : '';
            const isGerente = gerenteBtn.classList.contains('active');

            // Validação básica
            if (!username || !password) {
                showNotification('error', 'Por favor, preencha todos os campos obrigatórios.');
                return;
            }

            if (!isGerente && !employeeCode) {
                showNotification('error', 'Por favor, informe o código do funcionário.');
                return;
            }

            // Simular loading
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processando...';
            submitBtn.disabled = true;

            setTimeout(() => {
                if (isGerente) {
                    // Login como gerente (credenciais fixas)
                    if (username === 'admin' && password === 'admin123') {
                        showNotification('success', 'Login realizado com sucesso! Redirecionando...');
                        setTimeout(() => {
                            window.location.href = 'gerente.html';
                        }, 1500);
                    } else {
                        showNotification('error', 'Credenciais de gerente inválidas! Use: admin / admin123');
                        submitBtn.innerHTML = originalText;
                        submitBtn.disabled = false;
                    }
                } else {
                    // Login como funcionário (verificar se existe funcionário com essas credenciais)
                    console.log('Tentando login como funcionário:', { username, employeeCode });
                    console.log('Lista de funcionários:', employees);
                    
                    // Primeiro, verificar se o código existe
                    const employeeByCode = employees.find(emp => emp.codigo === employeeCode);
                    console.log('Funcionário encontrado pelo código:', employeeByCode);
                    
                    if (!employeeByCode) {
                        showNotification('error', 'Código de funcionário não encontrado!');
                        submitBtn.innerHTML = originalText;
                        submitBtn.disabled = false;
                        return;
                    }
                    
                    // Verificar se as credenciais correspondem
                    // Para funcionários demo, aceitar também as credenciais fixas
                    const isDemoCredentials = (username === 'func' && password === 'func123');
                    const isEmployeeCredentials = (employeeByCode.usuario === username && employeeByCode.senha === password);
                    
                    console.log('Credenciais demo válidas?', isDemoCredentials);
                    console.log('Credenciais do funcionário válidas?', isEmployeeCredentials);
                    console.log('Usuário esperado:', employeeByCode.usuario, 'Senha esperada:', employeeByCode.senha);
                    
                    if (isDemoCredentials || isEmployeeCredentials) {
                        // Salvar dados do funcionário atual
                        localStorage.setItem('current_employee', JSON.stringify(employeeByCode));
                        localStorage.setItem('last_login', new Date().toISOString());
                        
                        showNotification('success', `Bem-vindo(a), ${employeeByCode.nome}!`);
                        setTimeout(() => {
                            window.location.href = 'funcionario.html';
                        }, 1500);
                    } else {
                        showNotification('error', 'Credenciais inválidas. Verifique usuário e senha.');
                        submitBtn.innerHTML = originalText;
                        submitBtn.disabled = false;
                    }
                }
            }, 1000);
        });

        // Auto-preenchimento para facilitar testes
        if (window.location.href.includes('localhost') || window.location.href.includes('127.0.0.1')) {
            // Se já estiver selecionado como funcionário, preencher com dados demo
            if (funcionarioBtn.classList.contains('active')) {
                usernameInput.value = 'func';
                passwordInput.value = 'func123';
                if (employeeCodeInput) employeeCodeInput.value = '1001';
            } else {
                usernameInput.value = 'admin';
                passwordInput.value = 'admin123';
            }
        }
        
        // Adicionar evento para auto-preenchimento quando mudar para funcionário
        funcionarioBtn.addEventListener('click', function() {
            setTimeout(() => {
                if (window.location.href.includes('localhost') || window.location.href.includes('127.0.0.1')) {
                    usernameInput.value = 'func';
                    passwordInput.value = 'func123';
                    if (employeeCodeInput) employeeCodeInput.value = '1001';
                }
            }, 100);
        });
        
        // Adicionar evento para auto-preenchimento quando mudar para gerente
        gerenteBtn.addEventListener('click', function() {
            setTimeout(() => {
                if (window.location.href.includes('localhost') || window.location.href.includes('127.0.0.1')) {
                    usernameInput.value = 'admin';
                    passwordInput.value = 'admin123';
                }
            }, 100);
        });
    });
}

// ==================== PÁGINA DO GERENTE ====================
if (document.getElementById('employee-form')) {
    document.addEventListener('DOMContentLoaded', function() {
        // Inicializar selects com dados atuais
        updateEmployeeSelects();
        loadEmployeesTable();
        
        // Auto-gerar código se campo estiver vazio
        const codigoInput = document.getElementById('codigo');
        if (codigoInput) {
            codigoInput.addEventListener('focus', function() {
                if (!this.value) {
                    this.value = generateEmployeeCode();
                }
            });
            
            // Formatar telefone
            const telefoneInput = document.getElementById('telefone');
            if (telefoneInput) {
                telefoneInput.addEventListener('input', function(e) {
                    this.value = maskPhone(this.value);
                });
                
                telefoneInput.addEventListener('blur', function() {
                    if (this.value && !validatePhone(this.value)) {
                        showNotification('warning', 'Formato de telefone inválido. Use (XX) XXXXX-XXXX');
                    }
                });
            }
        }

        // Navegação entre seções
        const navBtns = document.querySelectorAll('.nav-btn');
        const sections = document.querySelectorAll('.content-section');
        
        navBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const sectionId = this.getAttribute('data-section');
                
                // Atualizar botões ativos
                navBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                // Mostrar seção correspondente
                sections.forEach(section => {
                    section.classList.remove('active');
                    if (section.id === sectionId) {
                        section.classList.add('active');
                        // Carregar dados específicos da seção
                        switch(sectionId) {
                            case 'funcionarios':
                                loadEmployeesTable();
                                break;
                            case 'holerite':
                                updateEmployeeSelects();
                                break;
                            case 'rescisao':
                                updateEmployeeSelects();
                                break;
                        }
                    }
                });
            });
        });

        // Cadastro de funcionário
        const employeeForm = document.getElementById('employee-form');
        employeeForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Coletar dados do formulário
            const newEmployee = {
                codigo: document.getElementById('codigo').value.trim(),
                nome: document.getElementById('nome').value.trim(),
                nascimento: document.getElementById('nascimento').value,
                telefone: document.getElementById('telefone').value.trim(),
                endereco: document.getElementById('endereco').value.trim(),
                cargo: document.getElementById('cargo').value.trim(),
                salario: parseFloat(document.getElementById('salario').value) || 0,
                dataAdmissao: document.getElementById('data-admissao').value,
                departamento: document.getElementById('departamento').value,
                usuario: `func${document.getElementById('codigo').value.trim()}`,
                senha: '123456', // senha padrão
                email: `${document.getElementById('nome').value.trim().toLowerCase().replace(/\s+/g, '.')}@empresa.com`
            };
            
            // Validações
            if (!newEmployee.codigo || !newEmployee.nome || !newEmployee.cargo || !newEmployee.salario) {
                showNotification('error', 'Por favor, preencha todos os campos obrigatórios.');
                return;
            }
            
            if (newEmployee.salario <= 0) {
                showNotification('error', 'O salário deve ser maior que zero.');
                return;
            }
            
            // Verificar se código já existe
            const existingEmployee = employees.find(emp => emp.codigo === newEmployee.codigo);
            if (existingEmployee) {
                showNotification('error', `Já existe um funcionário com o código ${newEmployee.codigo}!`);
                return;
            }
            
            // Adicionar funcionário
            employees.push(newEmployee);
            saveToLocalStorage();
            
            // Feedback visual
            showNotification('success', `Funcionário ${newEmployee.nome} cadastrado com sucesso!`);
            
            // Resetar formulário e gerar novo código
            employeeForm.reset();
            document.getElementById('codigo').value = generateEmployeeCode();
            
            // Atualizar interface
            updateEmployeeSelects();
            loadEmployeesTable();
            
            // Voltar para lista de funcionários
            document.querySelector('[data-section="funcionarios"]').click();
        });

        // Gerenciar funcionários
        function loadEmployeesTable() {
            const tableBody = document.getElementById('employees-table-body');
            if (!tableBody) return;
            
            tableBody.innerHTML = '';
            
            if (employees.length === 0) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="6" class="no-data">
                            <i class="fas fa-users-slash"></i>
                            <p>Nenhum funcionário cadastrado</p>
                        </td>
                    </tr>
                `;
                return;
            }
            
            // Ordenar por nome
            const sortedEmployees = [...employees].sort((a, b) => a.nome.localeCompare(b.nome));
            
            sortedEmployees.forEach(employee => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td><strong>${employee.codigo}</strong></td>
                    <td>
                        <div class="employee-info">
                            <div class="employee-name">${employee.nome}</div>
                            <div class="employee-department">${employee.departamento}</div>
                        </div>
                    </td>
                    <td>${employee.cargo}</td>
                    <td><span class="department-badge">${employee.departamento}</span></td>
                    <td>${employee.telefone}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-small btn-view view-employee-btn" data-code="${employee.codigo}" title="Ver detalhes">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-small btn-edit edit-employee-btn" data-code="${employee.codigo}" title="Editar">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn-small btn-danger delete-employee-btn" data-code="${employee.codigo}" title="Excluir">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                `;
                tableBody.appendChild(row);
            });
            
            // Adicionar eventos aos botões
            attachEmployeeTableEvents();
        }
        
        function attachEmployeeTableEvents() {
            // Botão ver detalhes
            document.querySelectorAll('.view-employee-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const code = this.getAttribute('data-code');
                    showEmployeeDetails(code);
                });
            });
            
            // Botão editar
            document.querySelectorAll('.edit-employee-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const code = this.getAttribute('data-code');
                    editEmployee(code);
                });
            });
            
            // Botão excluir
            document.querySelectorAll('.delete-employee-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const code = this.getAttribute('data-code');
                    deleteEmployee(code);
                });
            });
        }
        
        function showEmployeeDetails(code) {
            const employee = employees.find(emp => emp.codigo === code);
            if (!employee) return;
            
            const detailsDiv = document.getElementById('employee-details');
            detailsDiv.innerHTML = `
                <div class="details-header">
                    <div class="details-title">
                        <h3><i class="fas fa-user"></i> Detalhes do Funcionário</h3>
                        <button class="btn-small btn-close-details"><i class="fas fa-times"></i></button>
                    </div>
                    <div class="employee-summary">
                        <div class="summary-avatar">
                            <i class="fas fa-user-tie"></i>
                        </div>
                        <div class="summary-info">
                            <h4>${employee.nome}</h4>
                            <p>Código: ${employee.codigo} • Departamento: ${employee.departamento}</p>
                        </div>
                    </div>
                </div>
                <div class="data-grid">
                    <div class="data-item">
                        <i class="fas fa-briefcase"></i>
                        <div>
                            <span class="data-label">Cargo</span>
                            <span class="data-value">${employee.cargo}</span>
                        </div>
                    </div>
                    <div class="data-item">
                        <i class="fas fa-money-bill-wave"></i>
                        <div>
                            <span class="data-label">Salário Base</span>
                            <span class="data-value">${formatCurrency(employee.salario)}</span>
                        </div>
                    </div>
                    <div class="data-item">
                        <i class="fas fa-calendar-plus"></i>
                        <div>
                            <span class="data-label">Data de Admissão</span>
                            <span class="data-value">${formatDate(employee.dataAdmissao)}</span>
                        </div>
                    </div>
                    <div class="data-item">
                        <i class="fas fa-birthday-cake"></i>
                        <div>
                            <span class="data-label">Data de Nascimento</span>
                            <span class="data-value">${formatDate(employee.nascimento)}</span>
                        </div>
                    </div>
                    <div class="data-item">
                        <i class="fas fa-phone"></i>
                        <div>
                            <span class="data-label">Telefone</span>
                            <span class="data-value">${employee.telefone}</span>
                        </div>
                    </div>
                    <div class="data-item">
                        <i class="fas fa-envelope"></i>
                        <div>
                            <span class="data-label">E-mail</span>
                            <span class="data-value">${employee.email || 'Não cadastrado'}</span>
                        </div>
                    </div>
                    <div class="data-item full-width">
                        <i class="fas fa-map-marker-alt"></i>
                        <div>
                            <span class="data-label">Endereço</span>
                            <span class="data-value">${employee.endereco}</span>
                        </div>
                    </div>
                </div>
                <div class="details-footer">
                    <p><i class="fas fa-info-circle"></i> Usuário: <strong>${employee.usuario}</strong> | Senha inicial: <strong>123456</strong></p>
                </div>
            `;
            detailsDiv.style.display = 'block';
            
            // Botão fechar detalhes
            detailsDiv.querySelector('.btn-close-details').addEventListener('click', () => {
                detailsDiv.style.display = 'none';
            });
        }
        
        function editEmployee(code) {
            const employee = employees.find(emp => emp.codigo === code);
            if (!employee) return;
            
            // Preencher formulário de cadastro com dados do funcionário
            document.getElementById('codigo').value = employee.codigo;
            document.getElementById('nome').value = employee.nome;
            document.getElementById('nascimento').value = employee.nascimento;
            document.getElementById('telefone').value = employee.telefone;
            document.getElementById('endereco').value = employee.endereco;
            document.getElementById('cargo').value = employee.cargo;
            document.getElementById('salario').value = employee.salario;
            document.getElementById('data-admissao').value = employee.dataAdmissao;
            document.getElementById('departamento').value = employee.departamento;
            
            // Alterar texto do botão
            const submitBtn = employeeForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-save"></i> Atualizar Funcionário';
            
            // Alterar comportamento do formulário
            const originalSubmit = employeeForm.onsubmit;
            employeeForm.onsubmit = function(e) {
                e.preventDefault();
                
                // Atualizar dados do funcionário
                const index = employees.findIndex(emp => emp.codigo === code);
                if (index !== -1) {
                    employees[index] = {
                        ...employees[index],
                        nome: document.getElementById('nome').value.trim(),
                        nascimento: document.getElementById('nascimento').value,
                        telefone: document.getElementById('telefone').value.trim(),
                        endereco: document.getElementById('endereco').value.trim(),
                        cargo: document.getElementById('cargo').value.trim(),
                        salario: parseFloat(document.getElementById('salario').value) || 0,
                        dataAdmissao: document.getElementById('data-admissao').value,
                        departamento: document.getElementById('departamento').value
                    };
                    
                    saveToLocalStorage();
                    showNotification('success', `Funcionário ${employees[index].nome} atualizado com sucesso!`);
                    
                    // Resetar formulário
                    employeeForm.reset();
                    submitBtn.innerHTML = originalText;
                    employeeForm.onsubmit = originalSubmit;
                    
                    // Atualizar interface
                    updateEmployeeSelects();
                    loadEmployeesTable();
                    
                    // Voltar para lista
                    document.querySelector('[data-section="funcionarios"]').click();
                }
            };
            
            // Navegar para seção de cadastro
            document.querySelector('[data-section="cadastro"]').click();
            
            // Adicionar botão cancelar edição
            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.className = 'btn-secondary';
            cancelBtn.innerHTML = '<i class="fas fa-times"></i> Cancelar Edição';
            cancelBtn.style.marginLeft = '10px';
            
            cancelBtn.addEventListener('click', () => {
                employeeForm.reset();
                submitBtn.innerHTML = originalText;
                employeeForm.onsubmit = originalSubmit;
                cancelBtn.remove();
            });
            
            submitBtn.parentNode.appendChild(cancelBtn);
        }
        
        function deleteEmployee(code) {
            const employee = employees.find(emp => emp.codigo === code);
            if (!employee) return;
            
            showConfirm(
                `Tem certeza que deseja excluir o funcionário ${employee.nome} (${employee.codigo})?`,
                () => {
                    const index = employees.findIndex(emp => emp.codigo === code);
                    if (index !== -1) {
                        const deletedEmployee = employees.splice(index, 1)[0];
                        saveToLocalStorage();
                        loadEmployeesTable();
                        updateEmployeeSelects();
                        document.getElementById('employee-details').style.display = 'none';
                        
                        showNotification('success', `Funcionário ${deletedEmployee.nome} excluído com sucesso!`);
                    }
                }
            );
        }
        
        // Buscar funcionários
        const searchInput = document.getElementById('search-employee');
        if (searchInput) {
            searchInput.addEventListener('input', debounce(function() {
                const searchTerm = this.value.toLowerCase().trim();
                const rows = document.querySelectorAll('#employees-table-body tr');
                let found = false;
                
                rows.forEach(row => {
                    const text = row.textContent.toLowerCase();
                    const isVisible = text.includes(searchTerm);
                    row.style.display = isVisible ? '' : 'none';
                    if (isVisible) found = true;
                });
                
                // Mostrar mensagem se não encontrou
                const noResults = document.getElementById('no-results-message');
                if (!found && searchTerm) {
                    if (!noResults) {
                        const message = document.createElement('div');
                        message.id = 'no-results-message';
                        message.className = 'no-results';
                        message.innerHTML = `
                            <i class="fas fa-search"></i>
                            <p>Nenhum funcionário encontrado para "${searchTerm}"</p>
                        `;
                        document.querySelector('.table-container').appendChild(message);
                    }
                } else if (noResults) {
                    noResults.remove();
                }
            }, 300));
        }

        // Gerar holerite
        function updateEmployeeSelects() {
            const employeeSelect = document.getElementById('employee-select');
            const employeeRescisao = document.getElementById('employee-rescisao');
            
            if (employeeSelect) {
                employeeSelect.innerHTML = '<option value="">Selecione um funcionário...</option>';
                employees.forEach(employee => {
                    const option = document.createElement('option');
                    option.value = employee.codigo;
                    option.textContent = `${employee.codigo} - ${employee.nome} (${employee.cargo})`;
                    employeeSelect.appendChild(option);
                });
            }
            
            if (employeeRescisao) {
                employeeRescisao.innerHTML = '<option value="">Selecione um funcionário...</option>';
                employees.forEach(employee => {
                    const option = document.createElement('option');
                    option.value = employee.codigo;
                    option.textContent = `${employee.codigo} - ${employee.nome}`;
                    employeeRescisao.appendChild(option);
                });
            }
        }
        
        const generatePayslipBtn = document.getElementById('generate-payslip-btn');
        if (generatePayslipBtn) {
            generatePayslipBtn.addEventListener('click', function() {
                const employeeCode = document.getElementById('employee-select').value;
                const monthInput = document.getElementById('month-select');
                const month = monthInput ? monthInput.value : '';
                const hoursWorked = parseFloat(document.getElementById('hours-worked').value) || 0;
                const overtime = parseFloat(document.getElementById('overtime').value) || 0;
                const bonus = parseFloat(document.getElementById('bonus').value) || 0;
                const discounts = parseFloat(document.getElementById('discounts').value) || 0;
                
                // Validações
                if (!employeeCode || !month) {
                    showNotification('error', 'Por favor, selecione um funcionário e um mês/ano!');
                    return;
                }
                
                const employee = employees.find(emp => emp.codigo === employeeCode);
                if (!employee) {
                    showNotification('error', 'Funcionário não encontrado!');
                    return;
                }
                
                if (hoursWorked <= 0) {
                    showNotification('error', 'Informe a quantidade de horas trabalhadas!');
                    return;
                }
                
                // Verificar se já existe holerite para este mês
                const existingPayslip = payslips.find(p => 
                    p.codigo === employeeCode && p.mes === month
                );
                
                if (existingPayslip) {
                    showConfirm(
                        `Já existe um holerite para ${employee.nome} no mês ${month}. Deseja substituí-lo?`,
                        () => generatePayslip(employee, month, hoursWorked, overtime, bonus, discounts)
                    );
                } else {
                    generatePayslip(employee, month, hoursWorked, overtime, bonus, discounts);
                }
            });
        }
        
        function generatePayslip(employee, month, hoursWorked, overtime, bonus, discounts) {
            // Cálculos detalhados do holerite
            const salarioBase = employee.salario;
            const valorHora = salarioBase / 220; // 220 horas mensais
            const valorHoraExtra = valorHora * 1.5;
            const valorExtraTotal = overtime * valorHoraExtra;
            const salarioBruto = salarioBase + valorExtraTotal + bonus;
            
            // Cálculo INSS (faixas 2023)
            let inss = 0;
            if (salarioBruto <= 1320.00) {
                inss = salarioBruto * 0.075;
            } else if (salarioBruto <= 2571.29) {
                inss = (1320.00 * 0.075) + ((salarioBruto - 1320.00) * 0.09);
            } else if (salarioBruto <= 3856.94) {
                inss = (1320.00 * 0.075) + ((2571.29 - 1320.00) * 0.09) + ((salarioBruto - 2571.29) * 0.12);
            } else if (salarioBruto <= 7507.49) {
                inss = (1320.00 * 0.075) + ((2571.29 - 1320.00) * 0.09) + ((3856.94 - 2571.29) * 0.12) + ((salarioBruto - 3856.94) * 0.14);
            } else {
                inss = 876.95; // Teto
            }
            
            // Cálculo IRRF (simplificado)
            const baseIRRF = salarioBruto - inss;
            let irrf = 0;
            if (baseIRRF <= 1903.98) {
                irrf = 0;
            } else if (baseIRRF <= 2826.65) {
                irrf = (baseIRRF * 0.075) - 142.80;
            } else if (baseIRRF <= 3751.05) {
                irrf = (baseIRRF * 0.15) - 354.80;
            } else if (baseIRRF <= 4664.68) {
                irrf = (baseIRRF * 0.225) - 636.13;
            } else {
                irrf = (baseIRRF * 0.275) - 869.36;
            }
            
            const totalDescontos = inss + irrf + discounts;
            const salarioLiquido = salarioBruto - totalDescontos;
            
            // Criar holerite
            const payslip = {
                id: payslips.length + 1,
                codigo: employee.codigo,
                mes: month,
                salarioBase: salarioBase,
                horasTrabalhadas: hoursWorked,
                horasExtras: overtime,
                valorHora: valorHora,
                valorHoraExtra: valorHoraExtra,
                valorExtraTotal: valorExtraTotal,
                bonus: bonus,
                salarioBruto: salarioBruto,
                inss: inss,
                irrf: irrf,
                outrosDescontos: discounts,
                totalDescontos: totalDescontos,
                salarioLiquido: salarioLiquido,
                dataGeracao: formatDateISO(new Date()),
                status: 'gerado'
            };
            
            // Adicionar à lista de holerites
            payslips.push(payslip);
            saveToLocalStorage();
            
            // Mostrar resultado
            const resultDiv = document.getElementById('payslip-result');
            const [year, monthNum] = month.split('-');
            const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
            const monthName = monthNames[parseInt(monthNum) - 1];
            
            resultDiv.innerHTML = `
                <div class="payslip-header">
                    <h3><i class="fas fa-file-invoice-dollar"></i> Holerite Gerado - ${monthName}/${year}</h3>
                    <button class="btn-small btn-print" onclick="window.print()"><i class="fas fa-print"></i> Imprimir</button>
                </div>
                
                <div class="payslip-employee-info">
                    <div class="employee-info-item">
                        <strong>Funcionário:</strong> ${employee.nome}
                    </div>
                    <div class="employee-info-item">
                        <strong>Cargo:</strong> ${employee.cargo}
                    </div>
                    <div class="employee-info-item">
                        <strong>Departamento:</strong> ${employee.departamento}
                    </div>
                    <div class="employee-info-item">
                        <strong>Mês/Ano:</strong> ${monthName}/${year}
                    </div>
                </div>
                
                <div class="payslip-grid">
                    <div class="payslip-section">
                        <h4><i class="fas fa-plus-circle"></i> Proventos</h4>
                        <div class="payslip-item">
                            <span>Salário Base</span>
                            <span>${formatCurrency(salarioBase)}</span>
                        </div>
                        ${overtime > 0 ? `
                        <div class="payslip-item">
                            <span>Horas Extras (${overtime}h)</span>
                            <span>${formatCurrency(valorExtraTotal)}</span>
                        </div>
                        ` : ''}
                        ${bonus > 0 ? `
                        <div class="payslip-item">
                            <span>Bônus/Adicionais</span>
                            <span>${formatCurrency(bonus)}</span>
                        </div>
                        ` : ''}
                        <div class="payslip-total">
                            <strong>Total de Proventos</strong>
                            <strong>${formatCurrency(salarioBruto)}</strong>
                        </div>
                    </div>
                    
                    <div class="payslip-section">
                        <h4><i class="fas fa-minus-circle"></i> Descontos</h4>
                        <div class="payslip-item">
                            <span>INSS</span>
                            <span>${formatCurrency(inss)}</span>
                        </div>
                        ${irrf > 0 ? `
                        <div class="payslip-item">
                            <span>IRRF</span>
                            <span>${formatCurrency(irrf)}</span>
                        </div>
                        ` : ''}
                        ${discounts > 0 ? `
                        <div class="payslip-item">
                            <span>Outros Descontos</span>
                            <span>${formatCurrency(discounts)}</span>
                        </div>
                        ` : ''}
                        <div class="payslip-total">
                            <strong>Total de Descontos</strong>
                            <strong>${formatCurrency(totalDescontos)}</strong>
                        </div>
                    </div>
                    
                    <div class="payslip-summary">
                        <div class="summary-item">
                            <span>Horas Trabalhadas:</span>
                            <span><strong>${hoursWorked}h</strong></span>
                        </div>
                        ${overtime > 0 ? `
                        <div class="summary-item">
                            <span>Horas Extras:</span>
                            <span><strong>${overtime}h</strong></span>
                        </div>
                        ` : ''}
                        <div class="summary-item">
                            <span>Valor da Hora:</span>
                            <span><strong>${formatCurrency(valorHora)}</strong></span>
                        </div>
                    </div>
                    
                    <div class="payslip-total-liquid">
                        <h3><i class="fas fa-money-check-alt"></i> Salário Líquido</h3>
                        <div class="total-amount">${formatCurrency(salarioLiquido)}</div>
                        <p class="payslip-footer">Gerado em ${formatDate(payslip.dataGeracao)}</p>
                    </div>
                </div>
            `;
            resultDiv.style.display = 'block';
            
            showNotification('success', `Holerite de ${monthName}/${year} gerado para ${employee.nome}!`);
            
            // Rolar até o resultado
            resultDiv.scrollIntoView({ behavior: 'smooth' });
        }

        // Cálculo de rescisão
        const calculateRescisaoBtn = document.getElementById('calculate-rescisao-btn');
        if (calculateRescisaoBtn) {
            calculateRescisaoBtn.addEventListener('click', calculateRescisao);
        }
        
        function calculateRescisao() {
            const employeeCode = document.getElementById('employee-rescisao').value;
            const rescisaoDate = document.getElementById('rescisao-date').value;
            const rescisaoType = document.getElementById('rescisao-type').value;
            const feriasVencidas = document.getElementById('ferias_vencidas').value === '1';
            
            if (!employeeCode || !rescisaoDate) {
                showNotification('error', 'Por favor, selecione um funcionário e a data da rescisão!');
                return;
            }
            
            const employee = employees.find(emp => emp.codigo === employeeCode);
            if (!employee) {
                showNotification('error', 'Funcionário não encontrado!');
                return;
            }
            
            // Validação: data de rescisão não pode ser anterior à admissão
            const dataAdmissao = new Date(employee.dataAdmissao);
            const dataRescisao = new Date(rescisaoDate);
            
            if (dataRescisao < dataAdmissao) {
                showNotification('error', 'A data da rescisão não pode ser anterior à data de admissão!');
                return;
            }
            
            // Cálculos detalhados da rescisão
            const salarioBase = employee.salario;
            
            // Calcular tempo de trabalho em dias
            const diffTime = Math.abs(dataRescisao - dataAdmissao);
            const diffDias = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            const diffMeses = Math.floor(diffDias / 30.44);
            const diffAnos = Math.floor(diffMeses / 12);
            const mesesRestantes = diffMeses % 12;
            
            // Cálculos baseados no tipo de rescisão
            let avisoPrevio = 0;
            let decimoTerceiro = 0;
            let ferias = 0;
            let multaFGTS = 0;
            let saldoFGTS = 0;
            
            // Saldo de salário (dias trabalhados no mês)
            const diasNoMes = 30;
            const diasTrabalhados = dataRescisao.getDate(); // dias do mês até a rescisão
            const saldoSalario = (salarioBase / diasNoMes) * diasTrabalhados;
            
            // Aviso prévio
            if (rescisaoType === 'demissao_sem_justa_causa') {
                // 30 dias para menos de 1 ano, +3 dias por ano completo
                avisoPrevio = salarioBase;
                if (diffAnos > 0) {
                    avisoPrevio += (salarioBase / 30) * (diffAnos * 3);
                }
            } else if (rescisaoType === 'pedido_demissao') {
                // Redução de 50% se cumprir aviso prévio
                avisoPrevio = salarioBase * 0.5;
            }
            
            // Décimo terceiro proporcional
            const mesesTrabalhadosAno = dataRescisao.getMonth() + 1; // Janeiro = 1
            decimoTerceiro = (salarioBase / 12) * mesesTrabalhadosAno;
            
            // Férias proporcionais + 1/3
            const mesesParaFerias = diffMeses;
            ferias = (salarioBase / 12) * mesesParaFerias;
            ferias += ferias * 0.3333; // + 1/3
            
            // Férias vencidas
            if (feriasVencidas) {
                ferias += salarioBase * 1.3333;
            }
            
            // FGTS (8% ao mês)
            saldoFGTS = salarioBase * diffMeses * 0.08;
            
            // Multa do FGTS (40% sobre saldo do FGTS)
            if (rescisaoType === 'demissao_sem_justa_causa') {
                multaFGTS = saldoFGTS * 0.4;
            }
            
            // Total da rescisão
            let totalRescisao = saldoSalario + avisoPrevio + decimoTerceiro + ferias + multaFGTS;
            
            // Mostrar resultado
            const resultDiv = document.getElementById('rescisao-result');
            resultDiv.innerHTML = `
                <div class="rescisao-header">
                    <h3><i class="fas fa-file-contract"></i> Cálculo de Rescisão</h3>
                    <div class="rescisao-summary">
                        <span class="employee-name">${employee.nome}</span>
                        <span class="rescisao-date">${formatDate(rescisaoDate)}</span>
                    </div>
                </div>
                
                <div class="rescisao-info">
                    <div class="info-item">
                        <i class="fas fa-user-tie"></i>
                        <div>
                            <span class="info-label">Funcionário</span>
                            <span class="info-value">${employee.nome}</span>
                        </div>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-calendar-alt"></i>
                        <div>
                            <span class="info-label">Tempo de Trabalho</span>
                            <span class="info-value">${diffAnos} ano(s) e ${mesesRestantes} mes(es)</span>
                        </div>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-balance-scale"></i>
                        <div>
                            <span class="info-label">Tipo de Rescisão</span>
                            <span class="info-value">${getRescisaoTypeName(rescisaoType)}</span>
                        </div>
                    </div>
                </div>
                
                <div class="rescisao-details">
                    <h4><i class="fas fa-calculator"></i> Detalhamento dos Valores</h4>
                    
                    <div class="details-section">
                        <h5>Valores a Receber</h5>
                        <div class="value-item">
                            <span>Saldo de Salário (${diasTrabalhados} dias)</span>
                            <span>${formatCurrency(saldoSalario)}</span>
                        </div>
                        ${avisoPrevio > 0 ? `
                        <div class="value-item">
                            <span>Aviso Prévio</span>
                            <span>${formatCurrency(avisoPrevio)}</span>
                        </div>
                        ` : ''}
                        <div class="value-item">
                            <span>13º Salário Proporcional</span>
                            <span>${formatCurrency(decimoTerceiro)}</span>
                        </div>
                        <div class="value-item">
                            <span>Férias Proporcionais</span>
                            <span>${formatCurrency(ferias)}</span>
                        </div>
                        ${multaFGTS > 0 ? `
                        <div class="value-item">
                            <span>Multa FGTS (40%)</span>
                            <span>${formatCurrency(multaFGTS)}</span>
                        </div>
                        ` : ''}
                    </div>
                    
                    <div class="details-section">
                        <h5>FGTS</h5>
                        <div class="value-item">
                            <span>Saldo FGTS Acumulado</span>
                            <span>${formatCurrency(saldoFGTS)}</span>
                        </div>
                        <div class="value-item">
                            <span>Multa Rescisória</span>
                            <span>${multaFGTS > 0 ? formatCurrency(multaFGTS) : 'Não há'}</span>
                        </div>
                        <div class="value-item total-fgts">
                            <strong>Total FGTS Disponível</strong>
                            <strong>${formatCurrency(saldoFGTS + multaFGTS)}</strong>
                        </div>
                    </div>
                </div>
                
                <div class="rescisao-total">
                    <div class="total-header">
                        <h3><i class="fas fa-hand-holding-usd"></i> Total da Rescisão</h3>
                        <div class="total-amount">${formatCurrency(totalRescisao)}</div>
                    </div>
                    <div class="total-breakdown">
                        <p><strong>Valor Líquido a Receber:</strong> ${formatCurrency(totalRescisao)}</p>
                        <p class="total-note">Cálculo realizado em ${formatDateISO(new Date())}. Consulte um especialista para valores exatos.</p>
                    </div>
                </div>
            `;
            resultDiv.style.display = 'block';
            
            showNotification('success', `Rescisão calculada para ${employee.nome}! Total: ${formatCurrency(totalRescisao)}`);
            
            // Rolar até o resultado
            resultDiv.scrollIntoView({ behavior: 'smooth' });
        }
        
        function getRescisaoTypeName(type) {
            const types = {
                'demissao_sem_justa_causa': 'Demissão sem justa causa',
                'demissao_com_justa_causa': 'Demissão por justa causa',
                'pedido_demissao': 'Pedido de demissão',
                'termino_contrato': 'Término de contrato'
            };
            return types[type] || type;
        }

        // Logout
        document.getElementById('logout-btn').addEventListener('click', function() {
            showConfirm(
                'Deseja realmente sair do sistema?',
                () => {
                    showNotification('info', 'Saindo do sistema...');
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 1000);
                }
            );
        });

        // Debounce helper
        function debounce(func, wait) {
            let timeout;
            return function executedFunction(...args) {
                const later = () => {
                    clearTimeout(timeout);
                    func(...args);
                };
                clearTimeout(timeout);
                timeout = setTimeout(later, wait);
            };
        }

        // Configurar data atual como padrão para alguns campos
        const today = formatDateISO(new Date());
        const monthInput = document.getElementById('month-select');
        if (monthInput) {
            monthInput.value = today.substring(0, 7); // YYYY-MM
        }
        
        const rescisaoDateInput = document.getElementById('rescisao-date');
        if (rescisaoDateInput) {
            rescisaoDateInput.value = today;
        }
    });
}

// ==================== PÁGINA DO FUNCIONÁRIO ====================
if (document.getElementById('update-employee-form')) {
    document.addEventListener('DOMContentLoaded', function() {
        // Carregar dados do funcionário atual
        let currentEmployee = JSON.parse(localStorage.getItem('current_employee'));
        
        // Se não houver funcionário no localStorage, usar o primeiro da lista
        if (!currentEmployee && employees.length > 0) {
            currentEmployee = employees[0];
            localStorage.setItem('current_employee', JSON.stringify(currentEmployee));
        }
        
        if (!currentEmployee) {
            showNotification('error', 'Nenhum funcionário encontrado. Redirecionando para login...');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            return;
        }
        
        // Atualizar dados na interface
        updateEmployeeDisplay(currentEmployee);
        
        // Navegação entre seções
        const navBtns = document.querySelectorAll('.nav-btn');
        const sections = document.querySelectorAll('.content-section');
        
        navBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const sectionId = this.getAttribute('data-section');
                
                // Atualizar botões ativos
                navBtns.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                
                // Mostrar seção correspondente
                sections.forEach(section => {
                    section.classList.remove('active');
                    if (section.id === sectionId) {
                        section.classList.add('active');
                        
                        // Carregar dados específicos da seção
                        if (sectionId === 'meus-holerites') {
                            loadEmployeePayslips(currentEmployee.codigo);
                        }
                    }
                });
            });
        });

        // Atualizar dados do funcionário
        const updateForm = document.getElementById('update-employee-form');
        updateForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const newPhone = document.getElementById('update-telefone').value.trim();
            const newAddress = document.getElementById('update-endereco').value.trim();
            const newEmail = document.getElementById('update-email').value.trim();
            const newPassword = document.getElementById('update-password').value;
            const confirmPassword = document.getElementById('confirm-password').value;
            
            // Validações
            if (!newPhone || !newAddress || !newEmail) {
                showNotification('error', 'Por favor, preencha todos os campos obrigatórios.');
                return;
            }
            
            if (!validatePhone(newPhone)) {
                showNotification('error', 'Formato de telefone inválido. Use (XX) XXXXX-XXXX');
                return;
            }
            
            if (!validateEmail(newEmail)) {
                showNotification('error', 'Formato de e-mail inválido.');
                return;
            }
            
            // Verificar se senhas coincidem
            if (newPassword && newPassword !== confirmPassword) {
                showNotification('error', 'As senhas não coincidem!');
                return;
            }
            
            // Atualizar dados no array de funcionários
            const employeeIndex = employees.findIndex(emp => emp.codigo === currentEmployee.codigo);
            if (employeeIndex !== -1) {
                employees[employeeIndex].telefone = newPhone;
                employees[employeeIndex].endereco = newAddress;
                employees[employeeIndex].email = newEmail;
                
                if (newPassword) {
                    employees[employeeIndex].senha = newPassword;
                }
                
                saveToLocalStorage();
                
                // Atualizar dados no localStorage e exibição
                currentEmployee = employees[employeeIndex];
                localStorage.setItem('current_employee', JSON.stringify(currentEmployee));
                updateEmployeeDisplay(currentEmployee);
                
                showNotification('success', 'Dados atualizados com sucesso!');
                updateForm.reset();
            } else {
                showNotification('error', 'Funcionário não encontrado no sistema.');
            }
        });

        // Carregar holerites do funcionário
        function loadEmployeePayslips(employeeCode) {
            const payslipList = document.querySelector('.payslip-list');
            if (!payslipList) return;
            
            const employeePayslips = payslips.filter(p => p.codigo === employeeCode);
            
            if (employeePayslips.length === 0) {
                payslipList.innerHTML = `
                    <div class="no-payslips">
                        <i class="fas fa-file-invoice"></i>
                        <p>Nenhum holerite encontrado</p>
                        <small>Seus holerites aparecerão aqui assim que forem gerados pelo RH.</small>
                    </div>
                `;
                return;
            }
            
            // Ordenar por data (mais recente primeiro)
            employeePayslips.sort((a, b) => new Date(b.mes) - new Date(a.mes));
            
            payslipList.innerHTML = '';
            employeePayslips.forEach(payslip => {
                const [year, month] = payslip.mes.split('-');
                const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
                const monthName = monthNames[parseInt(month) - 1];
                
                const payslipItem = document.createElement('div');
                payslipItem.className = 'payslip-item';
                payslipItem.innerHTML = `
                    <div class="payslip-header">
                        <h4>Holerite - ${monthName} ${year}</h4>
                        <span class="payslip-status ${payslip.status}">${payslip.status === 'pago' ? 'Recebido' : 'Gerado'}</span>
                    </div>
                    <div class="payslip-details">
                        <div class="payslip-info">
                            <div class="info-item">
                                <span>Salário líquido:</span>
                                <strong>${formatCurrency(payslip.salarioLiquido)}</strong>
                            </div>
                            <div class="info-item">
                                <span>Horas trabalhadas:</span>
                                <strong>${payslip.horasTrabalhadas}h</strong>
                            </div>
                            ${payslip.horasExtras > 0 ? `
                            <div class="info-item">
                                <span>Horas extras:</span>
                                <strong>${payslip.horasExtras}h</strong>
                            </div>
                            ` : ''}
                        </div>
                        <div class="payslip-actions">
                            <button class="btn-small view-payslip-btn" data-id="${payslip.id}">
                                <i class="fas fa-eye"></i> Visualizar
                            </button>
                            <button class="btn-small btn-download" onclick="downloadPayslip(${payslip.id})">
                                <i class="fas fa-download"></i> Baixar
                            </button>
                        </div>
                    </div>
                `;
                payslipList.appendChild(payslipItem);
            });
            
            // Adicionar eventos aos botões de visualização
            document.querySelectorAll('.view-payslip-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const payslipId = parseInt(this.getAttribute('data-id'));
                    showPayslipDetails(payslipId);
                });
            });
        }
        
        function showPayslipDetails(payslipId) {
            const payslip = payslips.find(p => p.id === payslipId);
            if (!payslip) return;
            
            const detailCard = document.getElementById('payslip-detail-card');
            const [year, month] = payslip.mes.split('-');
            const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
            const monthName = monthNames[parseInt(month) - 1];
            const employee = employees.find(e => e.codigo === payslip.codigo);
            
            detailCard.innerHTML = `
                <div class="payslip-detail-header">
                    <h3><i class="fas fa-file-invoice-dollar"></i> Holerite Detalhado - ${monthName}/${year}</h3>
                    <button class="btn-small btn-close-detail"><i class="fas fa-times"></i></button>
                </div>
                
                <div class="payslip-detail-info">
                    <div class="detail-section">
                        <h4>Informações do Funcionário</h4>
                        <div class="detail-grid">
                            <div class="detail-item">
                                <span>Nome:</span>
                                <span>${employee ? employee.nome : 'N/A'}</span>
                            </div>
                            <div class="detail-item">
                                <span>Cargo:</span>
                                <span>${employee ? employee.cargo : 'N/A'}</span>
                            </div>
                            <div class="detail-item">
                                <span>Departamento:</span>
                                <span>${employee ? employee.departamento : 'N/A'}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Resumo do Pagamento</h4>
                        <div class="summary-grid">
                            <div class="summary-item">
                                <i class="fas fa-money-bill-wave"></i>
                                <div>
                                    <span class="summary-label">Salário Base</span>
                                    <span class="summary-value">${formatCurrency(payslip.salarioBase)}</span>
                                </div>
                            </div>
                            ${payslip.bonus > 0 ? `
                            <div class="summary-item">
                                <i class="fas fa-gift"></i>
                                <div>
                                    <span class="summary-label">Bônus</span>
                                    <span class="summary-value">${formatCurrency(payslip.bonus)}</span>
                                </div>
                            </div>
                            ` : ''}
                            <div class="summary-item">
                                <i class="fas fa-clock"></i>
                                <div>
                                    <span class="summary-label">Horas Extras</span>
                                    <span class="summary-value">${payslip.horasExtras}h (${formatCurrency(payslip.valorExtraTotal)})</span>
                                </div>
                            </div>
                            <div class="summary-item">
                                <i class="fas fa-minus-circle"></i>
                                <div>
                                    <span class="summary-label">Total Descontos</span>
                                    <span class="summary-value">${formatCurrency(payslip.totalDescontos)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="detail-section">
                        <h4>Detalhamento de Descontos</h4>
                        <div class="discounts-grid">
                            <div class="discount-item">
                                <span>INSS</span>
                                <span>${formatCurrency(payslip.inss)}</span>
                            </div>
                            ${payslip.irrf > 0 ? `
                            <div class="discount-item">
                                <span>IRRF</span>
                                <span>${formatCurrency(payslip.irrf)}</span>
                            </div>
                            ` : ''}
                            ${payslip.outrosDescontos > 0 ? `
                            <div class="discount-item">
                                <span>Outros Descontos</span>
                                <span>${formatCurrency(payslip.outrosDescontos)}</span>
                            </div>
                            ` : ''}
                        </div>
                    </div>
                    
                    <div class="detail-total">
                        <h3><i class="fas fa-money-check-alt"></i> Salário Líquido</h3>
                        <div class="total-amount">${formatCurrency(payslip.salarioLiquido)}</div>
                        <p class="detail-footer">
                            <i class="fas fa-calendar"></i> Gerado em: ${formatDate(payslip.dataGeracao)}<br>
                            <i class="fas fa-info-circle"></i> Status: ${payslip.status === 'pago' ? 'Pago' : 'Processando'}
                        </p>
                    </div>
                </div>
                
                <div class="payslip-detail-actions">
                    <button class="btn-primary" onclick="window.print()">
                        <i class="fas fa-print"></i> Imprimir
                    </button>
                    <button class="btn-secondary btn-close-detail">
                        <i class="fas fa-times"></i> Fechar
                    </button>
                </div>
            `;
            detailCard.style.display = 'block';
            
            // Botões fechar
            detailCard.querySelectorAll('.btn-close-detail').forEach(btn => {
                btn.addEventListener('click', () => {
                    detailCard.style.display = 'none';
                });
            });
            
            // Rolar até o detalhe
            detailCard.scrollIntoView({ behavior: 'smooth' });
        }

        // Buscar holerites por mês
        document.getElementById('search-payslip-btn').addEventListener('click', function() {
            const searchMonth = document.getElementById('search-payslip').value;
            if (!searchMonth) {
                showNotification('error', 'Por favor, selecione um mês/ano para buscar!');
                return;
            }
            
            const [year, month] = searchMonth.split('-');
            const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
            const monthName = monthNames[parseInt(month) - 1];
            
            const foundPayslip = payslips.find(p => 
                p.codigo === currentEmployee.codigo && 
                p.mes === searchMonth
            );
            
            const detailCard = document.getElementById('payslip-detail-card');
            
            if (foundPayslip) {
                showPayslipDetails(foundPayslip.id);
            } else {
                detailCard.innerHTML = `
                    <div class="payslip-not-found">
                        <i class="fas fa-search"></i>
                        <h3>Busca de Holerite - ${monthName}/${year}</h3>
                        <p>Nenhum holerite encontrado para ${monthName}/${year}</p>
                        <p class="not-found-info">Seu holerite para este período ainda não foi gerado ou processado.</p>
                        <button class="btn-secondary btn-close-not-found">
                            <i class="fas fa-times"></i> Fechar
                        </button>
                    </div>
                `;
                detailCard.style.display = 'block';
                
                detailCard.querySelector('.btn-close-not-found').addEventListener('click', () => {
                    detailCard.style.display = 'none';
                });
            }
        });

        // Logout
        document.getElementById('logout-btn').addEventListener('click', function() {
            showConfirm(
                'Deseja realmente sair do sistema?',
                () => {
                    localStorage.removeItem('current_employee');
                    showNotification('info', 'Saindo do sistema...');
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 1000);
                }
            );
        });

        // Preencher formulário de atualização com dados atuais
        function updateEmployeeDisplay(employee) {
            // Header
            document.getElementById('current-employee').textContent = `Funcionário: ${employee.nome}`;
            document.getElementById('employee-fullname').textContent = employee.nome;
            document.getElementById('employee-code-display').textContent = `Código: ${employee.codigo}`;
            
            // Seção Meus Dados
            document.getElementById('data-cargo').textContent = employee.cargo;
            document.getElementById('data-departamento').textContent = employee.departamento;
            document.getElementById('data-salario').textContent = formatCurrency(employee.salario);
            document.getElementById('data-admissao').textContent = formatDate(employee.dataAdmissao);
            document.getElementById('data-nascimento').textContent = formatDate(employee.nascimento);
            document.getElementById('data-telefone').textContent = employee.telefone;
            document.getElementById('data-endereco').textContent = employee.endereco;
            
            // Formulário de atualização
            document.getElementById('update-telefone').value = employee.telefone;
            document.getElementById('update-endereco').value = employee.endereco;
            document.getElementById('update-email').value = employee.email || '';
            
            // Configurar máscara de telefone
            const phoneInput = document.getElementById('update-telefone');
            if (phoneInput) {
                phoneInput.addEventListener('input', function(e) {
                    this.value = maskPhone(this.value);
                });
            }
        }
        
        // Função para download (simulada)
        window.downloadPayslip = function(payslipId) {
            const payslip = payslips.find(p => p.id === payslipId);
            if (payslip) {
                showNotification('info', 'Iniciando download do holerite...');
                // Em um sistema real, aqui faríamos o download do arquivo PDF
                setTimeout(() => {
                    showNotification('success', 'Download concluído!');
                }, 1500);
            }
        };
    });
}

// ==================== ESTILOS DINÂMICOS ====================
// Adicionar estilos para componentes dinâmicos
const dynamicStyles = `
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        border-radius: 8px;
        padding: 16px 20px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-width: 300px;
        max-width: 400px;
        transform: translateX(120%);
        transition: transform 0.3s ease;
        z-index: 9999;
        border-left: 4px solid;
    }
    
    .notification.show {
        transform: translateX(0);
    }
    
    .notification-success {
        border-left-color: #10b981;
    }
    
    .notification-error {
        border-left-color: #ef4444;
    }
    
    .notification-warning {
        border-left-color: #f59e0b;
    }
    
    .notification-info {
        border-left-color: #3b82f6;
    }
    
    .notification-content {
        display: flex;
        align-items: center;
        gap: 12px;
        flex: 1;
    }
    
    .notification-content i {
        font-size: 20px;
    }
    
    .notification-success .notification-content i {
        color: #10b981;
    }
    
    .notification-error .notification-content i {
        color: #ef4444;
    }
    
    .notification-warning .notification-content i {
        color: #f59e0b;
    }
    
    .notification-info .notification-content i {
        color: #3b82f6;
    }
    
    .notification-close {
        background: none;
        border: none;
        color: #64748b;
        cursor: pointer;
        padding: 4px;
        margin-left: 10px;
        font-size: 14px;
    }
    
    .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
    }
    
    .modal-overlay.show {
        opacity: 1;
        visibility: visible;
    }
    
    .modal-content {
        background: white;
        border-radius: 12px;
        padding: 24px;
        max-width: 400px;
        width: 90%;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
        transform: scale(0.9);
        transition: transform 0.3s ease;
    }
    
    .modal-overlay.show .modal-content {
        transform: scale(1);
    }
    
    .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 20px;
        padding-bottom: 16px;
        border-bottom: 1px solid #e2e8f0;
    }
    
    .modal-header h3 {
        margin: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        color: #334155;
    }
    
    .modal-close {
        background: none;
        border: none;
        color: #64748b;
        cursor: pointer;
        font-size: 18px;
        padding: 4px;
    }
    
    .modal-body {
        margin-bottom: 24px;
    }
    
    .modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
    }
    
    .department-badge {
        display: inline-block;
        padding: 4px 12px;
        background: #e2e8f0;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 600;
        color: #475569;
    }
    
    .action-buttons {
        display: flex;
        gap: 8px;
    }
    
    .no-data {
        text-align: center;
        padding: 40px;
        color: #64748b;
    }
    
    .no-data i {
        font-size: 48px;
        margin-bottom: 16px;
        opacity: 0.5;
    }
    
    .no-results {
        text-align: center;
        padding: 40px;
        color: #64748b;
        background: #f8fafc;
        border-radius: 8px;
        margin-top: 20px;
    }
    
    .no-results i {
        font-size: 48px;
        margin-bottom: 16px;
        opacity: 0.5;
    }
    
    .payslip-grid {
        display: grid;
        gap: 24px;
        margin-top: 20px;
    }
    
    .payslip-section {
        background: #f8fafc;
        padding: 20px;
        border-radius: 8px;
        border: 1px solid #e2e8f0;
    }
    
    .payslip-section h4 {
        margin-bottom: 16px;
        color: #334155;
        display: flex;
        align-items: center;
        gap: 8px;
    }
    
    .payslip-item {
        display: flex;
        justify-content: space-between;
        padding: 8px 0;
        border-bottom: 1px solid #e2e8f0;
    }
    
    .payslip-item:last-child {
        border-bottom: none;
    }
    
    .payslip-total {
        display: flex;
        justify-content: space-between;
        padding: 12px 0;
        margin-top: 12px;
        border-top: 2px solid #e2e8f0;
    }
    
    .payslip-total-liquid {
        grid-column: 1 / -1;
        background: linear-gradient(135deg, #3b82f6, #2563eb);
        color: white;
        padding: 30px;
        border-radius: 12px;
        text-align: center;
    }
    
    .payslip-total-liquid h3 {
        color: white;
        margin-bottom: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 10px;
    }
    
    .total-amount {
        font-size: 36px;
        font-weight: 700;
        margin: 20px 0;
    }
    
    .employee-info {
        display: flex;
        flex-direction: column;
    }
    
    .employee-name {
        font-weight: 600;
        color: #334155;
    }
    
    .employee-department {
        font-size: 12px;
        color: #64748b;
        margin-top: 4px;
    }
    
    .no-payslips {
        text-align: center;
        padding: 60px 20px;
        color: #64748b;
        background: #f8fafc;
        border-radius: 12px;
    }
    
    .no-payslips i {
        font-size: 48px;
        margin-bottom: 16px;
        opacity: 0.5;
    }
    
    .payslip-actions {
        display: flex;
        gap: 8px;
    }
    
    @media (max-width: 768px) {
        .notification {
            min-width: auto;
            width: calc(100% - 40px);
            max-width: none;
        }
        
        .modal-content {
            width: 95%;
            padding: 20px;
        }
        
        .payslip-grid {
            grid-template-columns: 1fr;
        }
        
        .action-buttons {
            flex-direction: column;
        }
    }
`;

// Adicionar estilos dinâmicos ao documento
if (!document.getElementById('dynamic-styles')) {
    const styleSheet = document.createElement('style');
    styleSheet.id = 'dynamic-styles';
    styleSheet.textContent = dynamicStyles;
    document.head.appendChild(styleSheet);
}