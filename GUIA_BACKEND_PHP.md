# SGHSS - Guia do Backend PHP
## Documentação Técnica da API REST

---

## 📋 Visão Geral

O backend foi refatorado de Node.js/TypeScript para **PHP puro**, tornando a instalação e deploy na HostGator muito mais simples.

### Estrutura de Diretórios

```
api/
├── index.php                 # Arquivo principal (roteador)
├── config/
│   └── Database.php         # Configuração de conexão com BD
├── controllers/
│   ├── AuthController.php   # Autenticação (login/registro)
│   ├── PatientController.php # Gerenciamento de pacientes
│   ├── ConsultationController.php # Agendamento de consultas
│   └── MedicalRecordController.php # Prontuários
├── models/
│   ├── User.php             # Modelo de usuário
│   ├── Patient.php          # Modelo de paciente
│   ├── Consultation.php     # Modelo de consulta
│   └── MedicalRecord.php    # Modelo de prontuário
├── middleware/
│   └── Auth.php             # Autenticação e JWT
└── utils/
    ├── JWT.php              # Geração e verificação de tokens
    └── Response.php         # Formatação de respostas
```

---

## 🚀 Instalação na HostGator

### Passo 1: Upload dos Arquivos

1. Acesse o **Gerenciador de Arquivos** da HostGator
2. Navegue até a pasta `public_html`
3. Crie uma pasta chamada `api`
4. Faça upload de todos os arquivos da pasta `api/` para `public_html/api/`

**Estrutura final:**
```
public_html/
├── api/
│   ├── index.php
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── middleware/
│   └── utils/
└── ... (outros arquivos do projeto)
```

### Passo 2: Configurar o Arquivo .env

1. Na raiz do projeto (fora de `public_html`), crie um arquivo `.env`
2. Adicione as variáveis:

```env
DATABASE_URL="mysql://thiag948_sghss_hospital:Root%402024@50.6.138.208:3306/thiag948_sghss_hospital"
JWT_SECRET="sua-chave-secreta-super-segura-aqui"
```

**Importante:** O arquivo `.env` deve estar **fora** da pasta `public_html` por segurança.

### Passo 3: Criar as Tabelas no Banco de Dados

1. Acesse o **PHPMyAdmin** da HostGator
2. Selecione o banco `thiag948_sghss_hospital`
3. Execute o seguinte SQL para criar as tabelas:

```sql
-- Tabela de usuários
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(320) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  name TEXT,
  role ENUM('user', 'admin') DEFAULT 'user' NOT NULL,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  lastSignedIn TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de pacientes
CREATE TABLE IF NOT EXISTS patients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  cpf VARCHAR(11) UNIQUE NOT NULL,
  email VARCHAR(320),
  phone VARCHAR(20),
  dateOfBirth DATE,
  gender VARCHAR(20),
  address TEXT,
  medicalHistory TEXT,
  allergies TEXT,
  medications TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabela de consultas
CREATE TABLE IF NOT EXISTS consultations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patientId INT NOT NULL,
  doctorId INT NOT NULL,
  consultationDate DATETIME NOT NULL,
  consultationType ENUM('presencial', 'telemedicina') NOT NULL,
  status ENUM('agendada', 'realizada', 'cancelada') DEFAULT 'agendada',
  notes TEXT,
  prescription TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (patientId) REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (doctorId) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabela de prontuários
CREATE TABLE IF NOT EXISTS medicalRecords (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patientId INT NOT NULL,
  recordType ENUM('consulta', 'exame', 'internacao') NOT NULL,
  description TEXT NOT NULL,
  findings TEXT,
  diagnosis TEXT,
  treatment TEXT,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (patientId) REFERENCES patients(id) ON DELETE CASCADE
);

-- Tabela de logs de auditoria
CREATE TABLE IF NOT EXISTS auditLogs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT,
  action VARCHAR(255) NOT NULL,
  tableName VARCHAR(100),
  recordId INT,
  oldValue JSON,
  newValue JSON,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE SET NULL
);
```

---

## 📡 Endpoints da API

### Autenticação

#### Registrar Novo Usuário
```
POST /api/auth/register
Content-Type: application/json

{
  "email": "usuario@example.com",
  "password": "senha123",
  "name": "João Silva"
}

Response: 201
{
  "success": true,
  "message": "Registro realizado com sucesso",
  "data": {
    "user": { "id": 1, "email": "usuario@example.com", "name": "João Silva", "role": "user" },
    "token": "eyJhbGc..."
  }
}
```

#### Fazer Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "usuario@example.com",
  "password": "senha123"
}

Response: 200
{
  "success": true,
  "message": "Login realizado com sucesso",
  "data": {
    "user": { "id": 1, "email": "usuario@example.com", "name": "João Silva", "role": "user" },
    "token": "eyJhbGc..."
  }
}
```

#### Obter Usuário Autenticado
```
GET /api/auth/me
Authorization: Bearer eyJhbGc...

Response: 200
{
  "success": true,
  "message": "Usuário autenticado",
  "data": { "id": 1, "email": "usuario@example.com", "name": "João Silva", "role": "user" }
}
```

#### Fazer Logout
```
POST /api/auth/logout
Authorization: Bearer eyJhbGc...

Response: 200
{
  "success": true,
  "message": "Logout realizado com sucesso"
}
```

### Pacientes

#### Criar Paciente
```
POST /api/patients
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "name": "Maria Silva",
  "cpf": "12345678901",
  "email": "maria@example.com",
  "phone": "11999999999",
  "dateOfBirth": "1990-01-15",
  "gender": "F",
  "address": "Rua A, 123",
  "medicalHistory": "Hipertensão",
  "allergies": "Penicilina",
  "medications": "Losartana"
}

Response: 201
{
  "success": true,
  "message": "Paciente criado com sucesso",
  "data": { "id": 1 }
}
```

#### Listar Pacientes do Usuário
```
GET /api/patients
Authorization: Bearer eyJhbGc...

Response: 200
{
  "success": true,
  "message": "Pacientes listados com sucesso",
  "data": [
    {
      "id": 1,
      "userId": 1,
      "name": "Maria Silva",
      "cpf": "12345678901",
      "email": "maria@example.com",
      ...
    }
  ]
}
```

#### Obter Paciente por ID
```
GET /api/patients/1
Authorization: Bearer eyJhbGc...

Response: 200
{
  "success": true,
  "message": "Paciente obtido com sucesso",
  "data": { "id": 1, "name": "Maria Silva", ... }
}
```

#### Atualizar Paciente
```
PUT /api/patients/1
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "name": "Maria Silva Santos",
  "phone": "11988888888",
  "medicalHistory": "Hipertensão, Diabetes"
}

Response: 200
{
  "success": true,
  "message": "Paciente atualizado com sucesso"
}
```

#### Deletar Paciente
```
DELETE /api/patients/1
Authorization: Bearer eyJhbGc...

Response: 200
{
  "success": true,
  "message": "Paciente deletado com sucesso"
}
```

### Consultas

#### Agendar Consulta
```
POST /api/consultations
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "patientId": 1,
  "consultationDate": "2025-12-15T14:30:00",
  "consultationType": "presencial",
  "notes": "Consulta de rotina",
  "prescription": "Repouso por 3 dias"
}

Response: 201
{
  "success": true,
  "message": "Consulta criada com sucesso",
  "data": { "id": 1 }
}
```

#### Listar Consultas de um Paciente
```
GET /api/consultations/patient/1
Authorization: Bearer eyJhbGc...

Response: 200
{
  "success": true,
  "message": "Consultas listadas com sucesso",
  "data": [
    {
      "id": 1,
      "patientId": 1,
      "doctorId": 1,
      "consultationDate": "2025-12-15T14:30:00",
      "consultationType": "presencial",
      "status": "agendada",
      ...
    }
  ]
}
```

#### Atualizar Consulta
```
PUT /api/consultations/1
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "status": "realizada",
  "notes": "Paciente apresenta melhora",
  "prescription": "Continuar medicação"
}

Response: 200
{
  "success": true,
  "message": "Consulta atualizada com sucesso"
}
```

### Prontuários

#### Criar Prontuário
```
POST /api/medical-records
Authorization: Bearer eyJhbGc...
Content-Type: application/json

{
  "patientId": 1,
  "recordType": "consulta",
  "description": "Consulta de rotina",
  "findings": "Paciente apresenta bom estado geral",
  "diagnosis": "Hipertensão controlada",
  "treatment": "Continuar medicação"
}

Response: 201
{
  "success": true,
  "message": "Prontuário criado com sucesso",
  "data": { "id": 1 }
}
```

#### Listar Prontuários de um Paciente
```
GET /api/medical-records/patient/1
Authorization: Bearer eyJhbGc...

Response: 200
{
  "success": true,
  "message": "Prontuários listados com sucesso",
  "data": [
    {
      "id": 1,
      "patientId": 1,
      "recordType": "consulta",
      "description": "Consulta de rotina",
      ...
    }
  ]
}
```

---

## 🔐 Autenticação

### Como Funciona

1. **Registro:** Usuário envia email e senha → Senha é criptografada com **bcrypt** → Usuário é salvo no BD
2. **Login:** Usuário envia email e senha → Senha é verificada com **bcrypt** → Token **JWT** é gerado
3. **Requisições Autenticadas:** Token é enviado no header `Authorization: Bearer <token>`
4. **Verificação:** Token é decodificado e validado → Usuário é extraído do token

### Token JWT

- **Algoritmo:** HS256
- **Expiração:** 7 dias
- **Payload:** `{ userId, email, iat, exp }`

---

## 🛡️ Segurança

### Implementado

- ✅ Criptografia de senhas com **bcrypt** (10 rounds)
- ✅ Tokens JWT com expiração
- ✅ Validação de entrada com filtros
- ✅ Proteção contra SQL Injection (prepared statements)
- ✅ CORS habilitado para requisições do frontend

### Recomendações Adicionais

1. **HTTPS Obrigatório:** Sempre usar HTTPS em produção
2. **Rate Limiting:** Implementar limite de requisições por IP
3. **Validação de Email:** Enviar email de confirmação ao registrar
4. **Recuperação de Senha:** Implementar fluxo de reset de senha
5. **Logs de Auditoria:** Registrar todas as ações importantes

---

## 🧪 Testando a API

### Com cURL

```bash
# Registrar
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@example.com","password":"senha123","name":"Teste"}'

# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@example.com","password":"senha123"}'

# Obter usuário autenticado
curl -X GET http://localhost:8000/api/auth/me \
  -H "Authorization: Bearer <seu-token-aqui>"
```

### Com Postman

1. Importe a coleção (se disponível)
2. Configure a variável `token` com o token recebido no login
3. Teste os endpoints

---

## 📞 Suporte

Se tiver dúvidas sobre a API PHP:

1. Verifique se o arquivo `.env` está configurado corretamente
2. Confirme que as tabelas foram criadas no PHPMyAdmin
3. Verifique os logs do servidor (se disponível)
4. Consulte a documentação completa

---

**Backend PHP pronto para produção! 🚀**
