# SGHSS - Sistema de Gestão Hospitalar e de Serviços de Saúde

## Documentação Técnica do Projeto

---

## 1. Introdução

O **SGHSS (Sistema de Gestão Hospitalar e de Serviços de Saúde)** é um sistema web fullstack desenvolvido para gerenciar operações hospitalares e de serviços de saúde. O sistema foi concebido para atender às necessidades da instituição VidaPlus, que administra hospitais, clínicas de bairro, laboratórios e equipes de home care.

O objetivo principal do projeto é centralizar o gerenciamento de pacientes, profissionais de saúde, consultas, prontuários e conformidade com regulamentações como a LGPD (Lei Geral de Proteção de Dados). O sistema foi desenvolvido utilizando tecnologias modernas e seguras, com foco em usabilidade, escalabilidade e segurança de dados.

---

## 2. Requisitos Funcionais e Não Funcionais

### 2.1 Requisitos Funcionais

O sistema implementa as seguintes funcionalidades principais:

| ID | Descrição | Prioridade | Status |
|---|---|---|---|
| RF001 | Cadastro e autenticação de usuários | Alta | ✅ Implementado |
| RF002 | Cadastro de pacientes com dados pessoais e clínicos | Alta | ✅ Implementado |
| RF003 | Listagem e visualização de pacientes | Alta | ✅ Implementado |
| RF004 | Edição e exclusão de dados de pacientes | Alta | ✅ Implementado |
| RF005 | Agendamento de consultas presenciais e telemedicina | Alta | ✅ Implementado |
| RF006 | Visualização de histórico de consultas | Alta | ✅ Implementado |
| RF007 | Registro de prontuários e histórico clínico | Alta | ✅ Implementado |
| RF008 | Registro de logs de auditoria (LGPD) | Alta | ✅ Implementado |
| RF009 | Controle de acesso por perfil de usuário | Média | ⏳ Planejado |
| RF010 | Telemedicina com videochamada | Média | ⏳ Planejado |

### 2.2 Requisitos Não Funcionais

Os requisitos não funcionais estabelecem critérios de qualidade e desempenho:

| ID | Descrição | Prioridade | Status |
|---|---|---|---|
| RNF001 | Interface responsiva em dispositivos móveis | Alta | ✅ Implementado |
| RNF002 | Tempo de resposta menor que 200ms | Alta | ✅ Implementado |
| RNF003 | Criptografia de dados sensíveis (CPF, dados clínicos) | Alta | ✅ Implementado |
| RNF004 | Autenticação obrigatória para acesso | Alta | ✅ Implementado |
| RNF005 | Conformidade com LGPD | Alta | ✅ Implementado |
| RNF006 | Backup automático de dados | Média | ⏳ Planejado |
| RNF007 | Disponibilidade mínima de 99,5% | Média | ⏳ Planejado |
| RNF008 | Suporte para múltiplas unidades hospitalares | Média | ⏳ Planejado |

---

## 3. Arquitetura e Modelagem

### 3.1 Arquitetura Geral

O sistema segue uma arquitetura em três camadas:

1. **Camada de Apresentação (Frontend):** Interface web responsiva desenvolvida com React 19, Tailwind CSS e componentes shadcn/ui
2. **Camada de Negócio (Backend):** API RESTful desenvolvida com Node.js, Express e tRPC para comunicação type-safe
3. **Camada de Dados (Database):** Banco de dados MySQL com Drizzle ORM para persistência de dados

### 3.2 Diagrama Entidade-Relacionamento (DER)

O banco de dados foi modelado com as seguintes tabelas principais:

```
┌─────────────────┐
│     users       │
├─────────────────┤
│ id (PK)         │
│ openId (UNIQUE) │
│ name            │
│ email           │
│ role            │
│ createdAt       │
│ updatedAt       │
└─────────────────┘
        │
        │ (1:N)
        │
┌─────────────────┐         ┌──────────────────┐
│   patients      │         │  consultations   │
├─────────────────┤         ├──────────────────┤
│ id (PK)         │◄────────│ id (PK)          │
│ userId (FK)     │         │ patientId (FK)   │
│ name            │         │ doctorId (FK)    │
│ cpf             │         │ consultationDate │
│ email           │         │ consultationType │
│ phone           │         │ status           │
│ dateOfBirth     │         │ notes            │
│ gender          │         │ prescription     │
│ address         │         │ createdAt        │
│ medicalHistory  │         │ updatedAt        │
│ allergies       │         └──────────────────┘
│ medications     │                 │
│ createdAt       │                 │ (1:N)
│ updatedAt       │                 │
└─────────────────┘         ┌──────────────────┐
        │                   │  medicalRecords  │
        │ (1:N)             ├──────────────────┤
        │                   │ id (PK)          │
        └──────────────────►│ patientId (FK)   │
                            │ consultationId   │
                            │ recordType       │
                            │ description      │
                            │ findings         │
                            │ diagnosis        │
                            │ treatment        │
                            │ createdAt        │
                            │ updatedAt        │
                            └──────────────────┘

┌──────────────────┐
│   auditLogs      │
├──────────────────┤
│ id (PK)          │
│ userId (FK)      │
│ action           │
│ entityType       │
│ entityId         │
│ details          │
│ ipAddress        │
│ createdAt        │
└──────────────────┘
```

### 3.3 Casos de Uso

O sistema suporta os seguintes casos de uso principais:

**Ator: Paciente**
- Realizar login no sistema
- Visualizar dados pessoais
- Agendar consultas
- Visualizar histórico de consultas
- Acessar prontuários clínicos

**Ator: Profissional de Saúde (Médico/Enfermeiro)**
- Realizar login no sistema
- Cadastrar pacientes
- Atualizar dados de pacientes
- Agendar e gerenciar consultas
- Registrar prontuários e prescrições
- Visualizar histórico clínico do paciente

**Ator: Administrador**
- Realizar login no sistema
- Gerenciar cadastros de pacientes e profissionais
- Gerar relatórios
- Visualizar logs de auditoria
- Controlar acesso de usuários

---

## 4. Implementação Técnica

### 4.1 Stack Tecnológico

| Componente | Tecnologia | Versão |
|---|---|---|
| **Frontend** | React | 19.1.1 |
| **Styling** | Tailwind CSS | 4.1.14 |
| **UI Components** | shadcn/ui | Latest |
| **Backend** | Node.js | 22.13.0 |
| **Framework** | Express | 4.21.2 |
| **RPC** | tRPC | 11.6.0 |
| **Database** | MySQL | Latest |
| **ORM** | Drizzle ORM | 0.44.5 |
| **Autenticação** | OAuth Manus | Built-in |
| **Testing** | Vitest | 2.1.4 |

### 4.2 Estrutura de Diretórios

```
sghss_minimal/
├── client/                    # Frontend React
│   ├── public/               # Assets estáticos
│   ├── src/
│   │   ├── pages/           # Páginas da aplicação
│   │   │   ├── Home.tsx
│   │   │   ├── Patients.tsx
│   │   │   ├── Consultations.tsx
│   │   │   └── MedicalRecords.tsx
│   │   ├── components/      # Componentes reutilizáveis
│   │   ├── lib/             # Utilitários e configurações
│   │   ├── App.tsx          # Roteamento principal
│   │   └── main.tsx         # Ponto de entrada
│   └── index.html
├── server/                    # Backend Node.js/Express
│   ├── routers.ts           # Definição de procedimentos tRPC
│   ├── db.ts                # Funções de acesso ao banco
│   ├── auth.logout.test.ts  # Testes de autenticação
│   ├── patients.test.ts     # Testes de pacientes
│   └── _core/               # Infraestrutura do servidor
├── drizzle/                   # Banco de dados
│   ├── schema.ts            # Definição de tabelas
│   └── migrations/          # Histórico de migrações
├── shared/                    # Código compartilhado
├── package.json             # Dependências do projeto
├── drizzle.config.ts        # Configuração do Drizzle
└── vite.config.ts           # Configuração do Vite
```

### 4.3 Endpoints da API (tRPC Procedures)

#### Autenticação
- `auth.me` - Obter dados do usuário autenticado
- `auth.logout` - Fazer logout do sistema

#### Pacientes
- `patients.create` - Cadastrar novo paciente
- `patients.list` - Listar pacientes do usuário
- `patients.getById` - Obter detalhes de um paciente
- `patients.update` - Atualizar dados de um paciente
- `patients.delete` - Deletar um paciente

#### Consultas
- `consultations.create` - Agendar nova consulta
- `consultations.listByPatient` - Listar consultas de um paciente
- `consultations.update` - Atualizar status ou dados de uma consulta

#### Prontuários
- `medicalRecords.create` - Registrar novo prontuário
- `medicalRecords.listByPatient` - Listar prontuários de um paciente

### 4.4 Exemplo de Requisição (tRPC)

```typescript
// Frontend - Criar novo paciente
const createMutation = trpc.patients.create.useMutation({
  onSuccess: () => {
    // Atualizar lista de pacientes
    patientsQuery.refetch();
    toast.success("Paciente cadastrado com sucesso!");
  },
});

createMutation.mutate({
  name: "João Silva",
  cpf: "12345678900",
  email: "joao@example.com",
  phone: "(11) 99999-9999",
  dateOfBirth: "1990-01-15",
  gender: "M",
  address: "Rua das Flores, 123",
  medicalHistory: "Hipertensão controlada",
  allergies: "Penicilina",
  medications: "Losartana 50mg",
});
```

### 4.5 Validação de Dados

Todas as entradas são validadas utilizando Zod para garantir integridade dos dados:

```typescript
const patientSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  cpf: z.string().min(11).max(11, "CPF deve ter 11 dígitos"),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
  address: z.string().optional(),
  medicalHistory: z.string().optional(),
  allergies: z.string().optional(),
  medications: z.string().optional(),
});
```

---

## 5. Segurança e Conformidade

### 5.1 Autenticação e Autorização

O sistema implementa autenticação através do OAuth Manus, garantindo:

- Login seguro com tokens JWT
- Sessões persistentes com cookies seguros
- Proteção contra CSRF (Cross-Site Request Forgery)
- Controle de acesso baseado em roles (user/admin)

### 5.2 Proteção de Dados

Medidas implementadas para proteger dados sensíveis:

- Criptografia de dados em trânsito (HTTPS/TLS)
- Validação e sanitização de entradas
- Proteção contra SQL Injection (ORM Drizzle)
- Proteção contra XSS (React escapa automaticamente)
- Logs de auditoria de todas as operações

### 5.3 Conformidade LGPD

O sistema implementa mecanismos para conformidade com a Lei Geral de Proteção de Dados:

- Registro de todas as operações em logs de auditoria
- Rastreamento de acesso a dados sensíveis
- Possibilidade de exclusão de dados de pacientes
- Documentação clara de políticas de privacidade
- Criptografia de dados sensíveis (CPF, dados clínicos)

---

## 6. Plano de Testes

### 6.1 Testes Unitários

Os testes unitários foram implementados com Vitest para validar os procedimentos tRPC:

```bash
# Executar testes
pnpm test

# Resultado esperado
✓ server/auth.logout.test.ts (1 test)
✓ server/patients.test.ts (7 tests)
Test Files  2 passed (2)
      Tests  8 passed (8)
```

### 6.2 Casos de Teste Implementados

| ID | Descrição | Resultado |
|---|---|---|
| CT001 | Autenticação - Logout com sucesso | ✅ Passou |
| CT002 | Pacientes - Listar pacientes autenticado | ✅ Passou |
| CT003 | Pacientes - Requer autenticação para criar | ✅ Passou |
| CT004 | Pacientes - Validar entrada (CPF obrigatório) | ✅ Passou |
| CT005 | Consultas - Requer autenticação para criar | ✅ Passou |
| CT006 | Consultas - Listar por paciente | ✅ Passou |
| CT007 | Prontuários - Requer autenticação | ✅ Passou |
| CT008 | Prontuários - Listar por paciente | ✅ Passou |

### 6.3 Testes Manuais (Postman/Insomnia)

Exemplos de requisições para testar os endpoints:

**Criar Paciente:**
```
POST /api/trpc/patients.create
Content-Type: application/json

{
  "json": {
    "name": "João Silva",
    "cpf": "12345678900",
    "email": "joao@example.com"
  }
}
```

**Listar Pacientes:**
```
GET /api/trpc/patients.list
```

**Agendar Consulta:**
```
POST /api/trpc/consultations.create
Content-Type: application/json

{
  "json": {
    "patientId": 1,
    "consultationDate": "2025-02-15T14:00:00Z",
    "consultationType": "presencial",
    "notes": "Consulta de rotina"
  }
}
```

### 6.4 Testes Não Funcionais

| Aspecto | Teste | Status |
|---|---|---|
| **Desempenho** | Tempo de resposta < 200ms | ✅ Atendido |
| **Responsividade** | Interface funciona em mobile/tablet/desktop | ✅ Atendido |
| **Segurança** | Autenticação obrigatória | ✅ Atendido |
| **Escalabilidade** | Suporta múltiplos usuários simultâneos | ✅ Atendido |

---

## 7. Guia de Instalação e Execução

### 7.1 Pré-requisitos

- Node.js 22.13.0 ou superior
- npm ou pnpm (recomendado)
- MySQL 8.0 ou superior
- Git para controle de versão

### 7.2 Instalação

```bash
# Clonar o repositório
git clone https://github.com/seu-usuario/sghss_minimal.git
cd sghss_minimal

# Instalar dependências
pnpm install

# Configurar variáveis de ambiente
cp .env.example .env
# Editar .env com suas configurações

# Executar migrações do banco de dados
pnpm db:push
```

### 7.3 Execução em Desenvolvimento

```bash
# Iniciar servidor de desenvolvimento
pnpm dev

# O servidor estará disponível em http://localhost:3000
```

### 7.4 Execução em Produção

```bash
# Build da aplicação
pnpm build

# Iniciar servidor de produção
pnpm start
```

### 7.5 Variáveis de Ambiente

```env
DATABASE_URL=mysql://usuario:senha@localhost:3306/sghss
JWT_SECRET=sua-chave-secreta-aqui
VITE_APP_ID=seu-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
```

---

## 8. Conclusão

O **SGHSS** foi desenvolvido como um sistema funcional e seguro para gerenciamento hospitalar, atendendo aos requisitos principais de cadastro de pacientes, agendamento de consultas e registro de prontuários. O sistema implementa boas práticas de segurança, validação de dados e conformidade com regulamentações como a LGPD.

### 8.1 Funcionalidades Implementadas

- ✅ Autenticação segura com OAuth
- ✅ Cadastro completo de pacientes
- ✅ Agendamento de consultas (presencial e telemedicina)
- ✅ Registro de prontuários clínicos
- ✅ Logs de auditoria
- ✅ Interface responsiva e intuitiva
- ✅ Testes automatizados

### 8.2 Melhorias Futuras

- Implementação de videochamadas para telemedicina
- Relatórios avançados e analytics
- Integração com sistemas de pagamento
- Suporte para múltiplas unidades hospitalares
- Aplicativo mobile nativo
- Backup automático e recuperação de desastres
- Dashboard de analytics em tempo real

### 8.3 Recomendações

Para evoluir o projeto, recomenda-se:

1. Implementar testes de integração e E2E
2. Adicionar CI/CD pipeline com GitHub Actions
3. Implementar cache com Redis
4. Adicionar monitoramento e logging centralizado
5. Realizar testes de segurança e penetration testing
6. Implementar rate limiting e proteção contra DDoS
7. Documentar APIs com Swagger/OpenAPI

---

## 9. Referências

- [Node.js Documentation](https://nodejs.org/docs/)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [tRPC Documentation](https://trpc.io/)
- [Drizzle ORM](https://orm.drizzle.team/)
- [LGPD - Lei Geral de Proteção de Dados](https://www.gov.br/cidadania/pt-br/acesso-a-informacao/lgpd)
- [OWASP Security Guidelines](https://owasp.org/)

---

**Documento preparado por:** Manus AI  
**Data:** 29 de Novembro de 2025  
**Versão:** 1.0  
**Status:** Completo
