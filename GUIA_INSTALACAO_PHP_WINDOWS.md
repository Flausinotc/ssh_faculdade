# SGHSS - Guia Completo de Instalação com Backend PHP
## Windows + VSCode + HostGator

---

## 📋 Pré-requisitos

### Para Desenvolvimento Local

1. **Node.js** (versão 18+)
   - Download: https://nodejs.org/
   - Instale normalmente

2. **Git**
   - Download: https://git-scm.com/
   - Instale normalmente

3. **VSCode** (já tem)
   - Recomendado instalar extensão "REST Client"

4. **PHP Local** (Opcional - para testar API localmente)
   - Download: https://www.php.net/downloads
   - Ou use XAMPP: https://www.apachefriends.org/

### Para Produção (HostGator)

- Conta HostGator com acesso ao PHPMyAdmin
- Banco de dados MySQL já criado
- Credenciais de acesso

---

## 🎯 Arquitetura do Projeto

```
Frontend (React + Vite)
    ↓ (HTTP Requests)
Backend (PHP API)
    ↓ (SQL Queries)
Banco de Dados (MySQL - HostGator)
```

---

## 🚀 Passo 1: Preparar o Projeto Localmente

### 1.1 Abrir o Terminal no VSCode

```bash
# Pressione Ctrl + ' para abrir o terminal
```

### 1.2 Navegar até a Pasta do Projeto

```bash
cd C:\Users\SeuUsuario\Documentos\sghss_minimal
```

### 1.3 Instalar Dependências do Frontend

```bash
npm install
```

Aguarde alguns minutos enquanto as dependências são baixadas.

---

## 🔐 Passo 2: Configurar Variáveis de Ambiente

### 2.1 Criar Arquivo .env na Raiz do Projeto

Na pasta `C:\Users\SeuUsuario\Documentos\sghss_minimal`, crie um arquivo chamado `.env`:

```env
# Banco de Dados (HostGator)
DATABASE_URL="mysql://thiag948_sghss_hospital:Root%402024@50.6.138.208:3306/thiag948_sghss_hospital"

# JWT Secret para autenticação
JWT_SECRET="sua-chave-secreta-super-segura-aqui-mude-em-producao"

# URL da API PHP (para desenvolvimento local)
VITE_API_URL="http://localhost:8000/api"
```

### 2.2 Explicação das Variáveis

| Variável | Valor | Descrição |
|---|---|---|
| `DATABASE_URL` | Sua string de conexão | Conexão com o banco de dados na HostGator |
| `JWT_SECRET` | Qualquer string aleatória | Chave para criptografar os tokens de sessão |
| `VITE_API_URL` | URL da API | Endpoint da API PHP (mude em produção) |

---

## 🗄️ Passo 3: Criar Tabelas no Banco de Dados

### 3.1 Acessar PHPMyAdmin da HostGator

1. Abra seu navegador
2. Acesse o painel da HostGator
3. Vá em **Banco de Dados → PHPMyAdmin**
4. Faça login com suas credenciais
5. Selecione o banco `thiag948_sghss_hospital`

### 3.2 Executar Script SQL

1. Clique na aba **SQL**
2. Copie e cole o seguinte código:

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

3. Clique em **Executar**
4. Você deve ver a mensagem: "Consultas executadas com sucesso"

---

## ▶️ Passo 4: Executar o Frontend Localmente

### 4.1 Iniciar o Servidor de Desenvolvimento

No terminal do VSCode, execute:

```bash
npm run dev
```

Você deve ver algo como:

```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  press h + enter to show help
```

### 4.2 Acessar o Frontend

1. Abra seu navegador
2. Acesse: **http://localhost:5173**
3. Você verá a página de login

---

## 🔧 Passo 5: Testar a API PHP Localmente (Opcional)

Se quiser testar a API PHP localmente antes de enviar para a HostGator:

### 5.1 Instalar PHP Localmente

**Opção 1: Usar XAMPP**
- Download: https://www.apachefriends.org/
- Instale normalmente
- Inicie o Apache

**Opção 2: Usar PHP Built-in**
```bash
# No terminal, navegue até a pasta api
cd C:\Users\SeuUsuario\Documentos\sghss_minimal\api

# Inicie o servidor PHP
php -S localhost:8000
```

### 5.2 Testar um Endpoint

Abra o Postman ou use cURL:

```bash
# Registrar novo usuário
curl -X POST http://localhost:8000/index.php/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@example.com","password":"senha123","name":"Teste"}'
```

---

## 📤 Passo 6: Deploy na HostGator

### 6.1 Preparar os Arquivos

1. Compile o frontend:
```bash
npm run build
```

Isso vai criar uma pasta `dist/` com os arquivos compilados.

### 6.2 Upload via FTP/SFTP

1. Use um cliente FTP (FileZilla, WinSCP, etc.)
2. Conecte-se à HostGator com suas credenciais
3. Faça upload de:
   - Pasta `dist/` → `public_html/`
   - Pasta `api/` → `public_html/api/`

### 6.3 Configurar o Arquivo .env

1. Acesse o **Gerenciador de Arquivos** da HostGator
2. Na raiz (fora de `public_html`), crie o arquivo `.env`
3. Adicione:

```env
DATABASE_URL="mysql://thiag948_sghss_hospital:Root%402024@50.6.138.208:3306/thiag948_sghss_hospital"
JWT_SECRET="sua-chave-secreta-super-segura-aqui"
VITE_API_URL="https://seu-dominio.com/api"
```

### 6.4 Configurar o Frontend para Produção

No arquivo `client/src/lib/api.ts`, a URL da API será lida de `VITE_API_URL`. Certifique-se de que está configurada corretamente.

---

## 🧪 Passo 7: Testar o Sistema

### 7.1 Criar uma Conta

1. Acesse a aplicação
2. Clique em **"Não tem conta? Registre-se"**
3. Preencha os dados:
   - **Email:** seu@email.com
   - **Senha:** senha123
   - **Nome:** Seu Nome
4. Clique em **"Registrar"**

### 7.2 Fazer Login

1. Preencha:
   - **Email:** seu@email.com
   - **Senha:** senha123
2. Clique em **"Entrar"**

### 7.3 Acessar as Funcionalidades

Após fazer login, você terá acesso a:

- **Dashboard:** Visão geral do sistema
- **Gerenciar Pacientes:** Cadastro e listagem
- **Agendar Consulta:** Agendamento de consultas
- **Visualizar Prontuários:** Histórico clínico

---

## 📁 Estrutura Final do Projeto

```
sghss_minimal/
├── .env                          # Variáveis de ambiente
├── api/                          # Backend PHP
│   ├── index.php
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── middleware/
│   └── utils/
├── client/                       # Frontend React
│   ├── src/
│   ├── public/
│   └── index.html
├── dist/                         # Build do frontend (gerado)
├── GUIA_BACKEND_PHP.md          # Documentação da API
├── GUIA_INSTALACAO_PHP_WINDOWS.md # Este arquivo
└── package.json
```

---

## ❌ Solução de Problemas

### Problema: "Erro ao conectar com o servidor"

**Solução:**
1. Verifique se a API PHP está rodando
2. Confirme que `VITE_API_URL` está correto
3. Verifique se o banco de dados está acessível

### Problema: "Email já cadastrado"

**Solução:**
- Use um email diferente ou delete o usuário no PHPMyAdmin

### Problema: "Erro de autenticação"

**Solução:**
1. Limpe o cache do navegador
2. Verifique se o token JWT está sendo gerado corretamente
3. Confirme que `JWT_SECRET` é o mesmo no frontend e backend

### Problema: "Tabelas não encontradas"

**Solução:**
1. Acesse o PHPMyAdmin
2. Verifique se as tabelas foram criadas
3. Execute novamente o script SQL se necessário

---

## 📞 Próximos Passos

1. **Adicionar Validação de Email:** Enviar email de confirmação ao registrar
2. **Implementar 2FA:** Autenticação em dois fatores
3. **Criar Dashboard de Admin:** Gerenciar usuários e permissões
4. **Adicionar Relatórios:** Gerar relatórios de consultas e pacientes
5. **Implementar Backup:** Automatizar backup do banco de dados

---

## 🎉 Parabéns!

Seu sistema SGHSS está pronto para uso! 

**Resumo:**
- ✅ Frontend React rodando localmente
- ✅ Backend PHP pronto para HostGator
- ✅ Banco de dados configurado
- ✅ Autenticação funcionando
- ✅ CRUD de pacientes, consultas e prontuários

Qualquer dúvida, consulte os guias de documentação ou entre em contato com suporte!

---

**Bom desenvolvimento! 🚀**
