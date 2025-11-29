# SGHSS - Sistema de Gestão Hospitalar e de Serviços de Saúde
## Documentação Técnica Atualizada - Autenticação Simples

---

## 1. Alterações Realizadas

O sistema foi refatorado para utilizar um **sistema de autenticação simples com email/senha** em vez do OAuth Manus. As seguintes mudanças foram implementadas:

### 1.1 Remoção do OAuth Manus

- Removidos arquivos `sdk.ts` e `oauth.ts` que gerenciavam autenticação OAuth
- Removidas dependências do OAuth Manus do servidor
- Simplificação da configuração de ambiente (sem necessidade de OAUTH_SERVER_URL, VITE_OAUTH_PORTAL_URL, etc.)

### 1.2 Implementação de Autenticação com Email/Senha

- Instalação do **bcrypt** para criptografia segura de senhas
- Atualização do schema de usuários para armazenar `email` e `password` criptografada
- Implementação de procedimentos tRPC para `login` e `register`
- Criação de sistema de sessão com **JWT (JSON Web Tokens)**
- Desenvolvimento de página de login/registro unificada

---

## 2. Arquitetura de Autenticação

### 2.1 Fluxo de Login

```
1. Usuario acessa /login
2. Insere email e senha
3. Frontend chama trpc.auth.login
4. Backend valida credenciais com bcrypt
5. Se valido, cria JWT token
6. Token é armazenado em cookie seguro (httpOnly)
7. Usuario é redirecionado para dashboard
```

### 2.2 Fluxo de Registro

```
1. Usuario acessa /login e clica em "Registre-se"
2. Insere email, senha e nome
3. Frontend chama trpc.auth.register
4. Backend verifica se email ja existe
5. Se novo, criptografa senha com bcrypt
6. Cria novo usuario no banco de dados
7. Cria JWT token e armazena em cookie
8. Usuario é redirecionado para dashboard
```

### 2.3 Fluxo de Logout

```
1. Usuario clica em "Sair"
2. Frontend chama trpc.auth.logout
3. Backend remove cookie de sessao
4. Usuario é redirecionado para /login
```

---

## 3. Implementação Técnica

### 3.1 Schema de Usuários Atualizado

```typescript
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(), // Criptografada com bcrypt
  name: text("name"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});
```

### 3.2 Procedimentos tRPC de Autenticação

**Login:**
```typescript
auth.login: publicProcedure
  .input(z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }))
  .mutation(async ({ input, ctx }) => {
    const user = await db.loginUser(input.email, input.password);
    await setSessionCookie(ctx.res, ctx.req, user.id, user.email);
    return { success: true, user };
  })
```

**Registro:**
```typescript
auth.register: publicProcedure
  .input(z.object({
    email: z.string().email(),
    password: z.string().min(6),
    name: z.string().optional(),
  }))
  .mutation(async ({ input, ctx }) => {
    const user = await db.registerUser(input.email, input.password, input.name);
    await setSessionCookie(ctx.res, ctx.req, user.id, user.email);
    return { success: true, user };
  })
```

### 3.3 Gerenciamento de Sessão com JWT

**Criação de Token:**
```typescript
export async function createSessionToken(userId: number, email: string): Promise<string> {
  const token = await new SignJWT({ userId, email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d") // Token válido por 7 dias
    .sign(JWT_SECRET);
  return token;
}
```

**Verificação de Token:**
```typescript
export async function verifySessionToken(token: string): Promise<SessionPayload> {
  const verified = await jwtVerify(token, JWT_SECRET);
  return verified.payload as SessionPayload;
}
```

### 3.4 Criptografia de Senhas com Bcrypt

**Registro (Criptografia):**
```typescript
const hashedPassword = await bcrypt.hash(password, 10); // 10 rounds
```

**Login (Verificação):**
```typescript
const isPasswordValid = await bcrypt.compare(password, user.password);
```

---

## 4. Página de Login

A página de login foi criada em `client/src/pages/Login.tsx` com as seguintes características:

- **Interface unificada:** Login e registro na mesma página
- **Validação de entrada:** Email válido, senha mínima de 6 caracteres
- **Feedback ao usuário:** Mensagens de sucesso/erro com toast
- **Design responsivo:** Funciona em mobile, tablet e desktop
- **Proteção de rotas:** Usuários não autenticados são redirecionados para login

---

## 5. Proteção de Rotas

O arquivo `App.tsx` foi atualizado para proteger as rotas:

```typescript
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    window.location.href = "/login";
    return null;
  }

  return <Component />;
}
```

---

## 6. Variáveis de Ambiente Simplificadas

O projeto agora requer apenas:

```env
DATABASE_URL=mysql://usuario:senha@localhost:3306/sghss
JWT_SECRET=sua-chave-secreta-super-segura-aqui
```

Não são mais necessárias:
- `VITE_APP_ID`
- `OAUTH_SERVER_URL`
- `VITE_OAUTH_PORTAL_URL`
- `OWNER_OPEN_ID`
- `OWNER_NAME`

---

## 7. Testes de Autenticação

Os testes foram atualizados para validar o novo sistema:

```bash
✓ server/auth.test.ts (5 tests)
  ✓ should get current user
  ✓ should logout successfully
  ✓ should return null for unauthenticated user
  ✓ should validate email format on login
  ✓ should validate password length on register

✓ server/auth.logout.test.ts (1 test)
✓ server/patients.test.ts (7 tests)

Total: 13 testes passando
```

---

## 8. Segurança

### 8.1 Boas Práticas Implementadas

- **Criptografia de Senhas:** Bcrypt com 10 rounds (padrão seguro)
- **Tokens JWT:** Expiração em 7 dias
- **Cookies Seguros:** 
  - `httpOnly: true` (não acessível via JavaScript)
  - `secure: true` (apenas em HTTPS)
  - `sameSite: "none"` (proteção contra CSRF)
- **Validação de Entrada:** Zod para validação de email e senha
- **Proteção de Rotas:** Verificação de autenticação antes de acessar páginas protegidas

### 8.2 Recomendações Adicionais

Para aumentar a segurança em produção:

1. **Rate Limiting:** Implementar limite de tentativas de login
2. **HTTPS Obrigatório:** Usar certificados SSL/TLS
3. **Senha Forte:** Implementar requisitos de complexidade
4. **Recuperação de Senha:** Adicionar fluxo de "esqueci minha senha"
5. **Autenticação em Dois Fatores (2FA):** Adicionar suporte a TOTP
6. **Auditoria:** Registrar tentativas de login falhadas

---

## 9. Exemplos de Uso

### 9.1 Login via Frontend

```typescript
const loginMutation = trpc.auth.login.useMutation({
  onSuccess: () => {
    navigate("/"); // Redireciona para dashboard
  },
  onError: (error) => {
    toast.error(error.message); // Mostra erro
  },
});

loginMutation.mutate({
  email: "usuario@example.com",
  password: "senha123",
});
```

### 9.2 Registro via Frontend

```typescript
const registerMutation = trpc.auth.register.useMutation({
  onSuccess: () => {
    navigate("/"); // Redireciona para dashboard
  },
});

registerMutation.mutate({
  email: "novo@example.com",
  password: "senha123",
  name: "João Silva",
});
```

### 9.3 Logout via Frontend

```typescript
const logoutMutation = trpc.auth.logout.useMutation({
  onSuccess: () => {
    navigate("/login"); // Redireciona para login
  },
});

logoutMutation.mutate();
```

---

## 10. Migração de Dados (Se Necessário)

Se havia usuários cadastrados com o OAuth Manus, será necessário:

1. Executar script de migração para converter `openId` em email
2. Gerar senhas temporárias para usuários existentes
3. Notificar usuários para redefinir suas senhas

---

## 11. Conclusão

O sistema de autenticação foi simplificado significativamente, mantendo a segurança e funcionalidade. O novo sistema é:

- **Mais simples:** Menos dependências externas
- **Mais rápido:** Sem chamadas para servidor OAuth externo
- **Mais seguro:** Bcrypt + JWT + Cookies seguros
- **Mais escalável:** Fácil de adicionar recursos como 2FA

---

**Documento preparado por:** Manus AI  
**Data:** 29 de Novembro de 2025  
**Versão:** 2.0 (Atualizado com Autenticação Simples)  
**Status:** Completo
