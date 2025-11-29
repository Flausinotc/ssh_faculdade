# SGHSS - Guia de Instalação no Windows (VSCode)
## Com Banco de Dados na HostGator

---

## 📋 Pré-requisitos

Antes de começar, certifique-se de que você tem instalado:

1. **Node.js** (versão 18 ou superior)
   - Download: https://nodejs.org/
   - Escolha a versão LTS
   - Instale normalmente (clique em "Next" até o final)

2. **Git** (para clonar o repositório)
   - Download: https://git-scm.com/
   - Instale normalmente

3. **VSCode** (já tem instalado)
   - Recomendado instalar a extensão "REST Client" para testar APIs

---

## 🚀 Passo 1: Preparar o Projeto

### 1.1 Abrir o Terminal no VSCode

1. Abra o VSCode
2. Pressione `Ctrl + '` (aspas simples) para abrir o terminal integrado
3. Ou vá em **Terminal → New Terminal**

### 1.2 Clonar ou Copiar o Projeto

Se você tem o projeto em um arquivo ZIP:

```bash
# Extraia o arquivo ZIP para uma pasta
# Exemplo: C:\Users\SeuUsuario\Documentos\sghss_minimal

# Depois navegue até a pasta no terminal
cd C:\Users\SeuUsuario\Documentos\sghss_minimal
```

Ou se tiver um repositório Git:

```bash
git clone <url-do-repositorio>
cd sghss_minimal
```

### 1.3 Instalar Dependências

```bash
npm install
```

Aguarde alguns minutos enquanto todas as dependências são baixadas.

---

## 🔐 Passo 2: Configurar Variáveis de Ambiente

### 2.1 Criar o Arquivo .env

1. Na pasta raiz do projeto, crie um arquivo chamado `.env`
2. Copie e cole o seguinte conteúdo:

```env
DATABASE_URL="mysql://thiag948_sghss_hospital:Root%402024@50.6.138.208:3306/thiag948_sghss_hospital"
JWT_SECRET="sua-chave-secreta-super-segura-aqui-mude-em-producao"
```

### 2.2 Explicação das Variáveis

| Variável | Valor | Descrição |
|---|---|---|
| `DATABASE_URL` | Sua string de conexão | Conexão com o banco de dados na HostGator |
| `JWT_SECRET` | Qualquer string aleatória | Chave para criptografar os tokens de sessão |

**Importante:** O `JWT_SECRET` pode ser qualquer string. Quanto mais complexa, melhor. Exemplo:
```
JWT_SECRET="minha-chave-super-secreta-12345-xyz-abc"
```

---

## 🗄️ Passo 3: Criar e Migrar o Banco de Dados

### 3.1 Testar Conexão com o Banco

No terminal, execute:

```bash
npm run db:push
```

**O que vai acontecer:**
- O sistema vai se conectar ao banco de dados na HostGator
- Vai criar todas as tabelas necessárias automaticamente
- Você verá uma mensagem de sucesso

**Se der erro de conexão:**
- Verifique se a string `DATABASE_URL` está correta
- Confirme que a HostGator liberou acesso remoto ao banco
- Tente novamente

### 3.2 Verificar as Tabelas no PHPMyAdmin

1. Acesse o PHPMyAdmin da HostGator
2. Faça login com suas credenciais
3. Selecione o banco `thiag948_sghss_hospital`
4. Você deve ver as tabelas criadas:
   - `users` (usuários)
   - `patients` (pacientes)
   - `consultations` (consultas)
   - `medicalRecords` (prontuários)
   - `auditLogs` (logs de auditoria)

---

## ▶️ Passo 4: Executar o Projeto Localmente

### 4.1 Iniciar o Servidor de Desenvolvimento

No terminal, execute:

```bash
npm run dev
```

**Você deve ver algo como:**
```
[08:38:07] Server running on http://localhost:3000/
```

### 4.2 Acessar o Projeto

1. Abra seu navegador
2. Acesse: **http://localhost:3000**
3. Você verá a página de login

---

## 📝 Passo 5: Testar o Sistema

### 5.1 Criar uma Conta

1. Na página de login, clique em **"Não tem conta? Registre-se"**
2. Preencha os dados:
   - **Email:** seu@email.com
   - **Senha:** senha123 (mínimo 6 caracteres)
   - **Nome:** Seu Nome
3. Clique em **"Registrar"**

### 5.2 Fazer Login

1. Volte para a página de login
2. Preencha:
   - **Email:** seu@email.com
   - **Senha:** senha123
3. Clique em **"Entrar"**

### 5.3 Acessar as Funcionalidades

Após fazer login, você terá acesso a:

- **Dashboard:** Visão geral do sistema
- **Gerenciar Pacientes:** Cadastro e listagem de pacientes
- **Agendar Consulta:** Agendamento de consultas
- **Visualizar Prontuários:** Histórico clínico dos pacientes

---

## 🛑 Passo 6: Parar o Servidor

Para parar o servidor de desenvolvimento:

1. No terminal do VSCode, pressione **Ctrl + C**
2. Confirme digitando **S** e pressionando **Enter**

---

## 🔧 Comandos Úteis

| Comando | O que faz |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Compila o projeto para produção |
| `npm run db:push` | Cria/atualiza as tabelas do banco de dados |
| `npm test` | Executa os testes automatizados |
| `npm run format` | Formata o código |

---

## ❌ Solução de Problemas

### Problema: "npm: comando não encontrado"

**Solução:**
- Node.js não está instalado ou não foi adicionado ao PATH
- Reinstale o Node.js do site oficial
- Reinicie o VSCode após a instalação

### Problema: "Erro de conexão com o banco de dados"

**Solução:**
1. Verifique se a string `DATABASE_URL` está correta
2. Confirme que a HostGator liberou acesso remoto:
   - Acesse o painel da HostGator
   - Vá em **Banco de Dados → MySQL**
   - Verifique se seu IP está liberado
3. Teste a conexão com um cliente MySQL (como MySQL Workbench)

### Problema: "Porta 3000 já está em uso"

**Solução:**
- Outro programa está usando a porta 3000
- Feche o programa ou mude a porta
- Ou execute: `npm run dev -- --port 3001`

### Problema: "Erro ao instalar dependências"

**Solução:**
1. Delete a pasta `node_modules` e o arquivo `package-lock.json`
2. Execute: `npm install` novamente
3. Se persistir, tente: `npm install --legacy-peer-deps`

---

## 📱 Acessar de Outro Computador na Rede

Se quiser acessar o projeto de outro computador na mesma rede:

1. Descubra seu IP local:
   - Abra o terminal e execute: `ipconfig`
   - Procure por "IPv4 Address" (algo como 192.168.x.x)

2. No outro computador, acesse:
   ```
   http://seu-ip-local:3000
   ```

---

## 🚀 Próximo Passo: Deploy na HostGator

Quando estiver pronto para colocar em produção:

1. Compile o projeto: `npm run build`
2. Faça upload dos arquivos via FTP/SFTP
3. Configure o Node.js na HostGator
4. Inicie o servidor: `npm start`

---

## 📞 Suporte

Se tiver dúvidas:

1. Verifique se seguiu todos os passos corretamente
2. Procure a seção "Solução de Problemas"
3. Consulte a documentação completa: `DOCUMENTACAO_ATUALIZADA.pdf`

---

**Bom desenvolvimento! 🎉**

Qualquer dúvida, é só chamar!
