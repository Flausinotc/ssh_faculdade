# SGHSS - Sistema de Gestão Hospitalar e de Serviços de Saúde (Minimal)

## Requisitos Funcionais

### Autenticação e Usuários
- [x] Sistema de login com OAuth Manus
- [x] Sistema de logout
- [x] Página de autenticação
- [ ] Recuperação de senha

### Gestão de Pacientes
- [ ] Cadastro de pacientes (dados pessoais e clínicos)
- [ ] Listagem de pacientes
- [ ] Edição de dados de pacientes
- [ ] Visualização de detalhes do paciente
- [ ] Exclusão de pacientes

### Gestão de Consultas
- [ ] Agendamento de consultas
- [ ] Listagem de consultas
- [ ] Cancelamento de consultas
- [ ] Visualização de histórico de consultas

### Prontuários
- [ ] Visualização do histórico clínico do paciente
- [ ] Registro de atendimentos

### Telemedicina (Opcional)
- [ ] Marcação de teleconsultas
- [ ] Integração com videochamada (placeholder)

## Requisitos Não Funcionais

### Segurança
- [x] Autenticação obrigatória
- [ ] Criptografia de dados sensíveis (CPF, dados clínicos)
- [ ] Controle de acesso por perfil (paciente, médico, admin)
- [ ] Registro de logs de auditoria
- [ ] Conformidade com LGPD

### Desempenho
- [ ] Tempo de resposta rápido (< 200ms)
- [ ] Suporte para múltiplas consultas simultâneas

### Acessibilidade
- [ ] Interface responsiva (mobile, tablet, desktop)
- [ ] Padrões WCAG básicos

### Disponibilidade
- [ ] Backup de dados
- [ ] Tratamento de erros robusto

## Implementação

### Backend (API RESTful)
- [x] Estrutura base do servidor Express
- [x] Configuracao do banco de dados (MySQL)
- [x] Autenticacao com JWT
- [x] Endpoints para pacientes (CRUD)
- [x] Endpoints para consultas (CRUD)
- [x] Endpoints para prontuarios
- [x] Validacao de dados
- [x] Tratamento de erros
- [x] Logs de auditoria

### Frontend
- [x] Estrutura base com React 19
- [x] Página de login/logout
- [x] Configuracao de Tailwind CSS
- [x] Dashboard principal
- [x] Página de cadastro de pacientes
- [x] Página de listagem de pacientes
- [x] Página de agendamento de consultas
- [x] Pagina de visualizacao de prontuarios
- [x] Componentes reutilizáveis

### Banco de Dados
- [x] Tabela de usuários
- [x] Tabela de pacientes
- [x] Tabela de consultas
- [x] Tabela de prontuários
- [x] Tabela de auditoria (logs)

### Testes
- [x] Teste de autenticação (logout)
- [x] Testes de endpoints de pacientes
- [x] Testes de endpoints de consultas
- [x] Testes de validação de dados
- [ ] Testes de segurança

### Documentacao
- [x] Documentacao de requisitos
- [x] Diagramas UML (casos de uso, classes, DER)
- [x] Documentacao de endpoints
- [x] Plano de testes
- [x] Guia de instalacao e execucao
- [ ] Arquivo PDF final

## Status Geral
- Projeto inicializado: ✅
- Backend em desenvolvimento: 🔄
- Frontend em desenvolvimento: 🔄
- Documentação: ⏳
- PDF final: ⏳
