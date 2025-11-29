import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, InsertPatient, patients, InsertConsultation, consultations, InsertMedicalRecord, medicalRecords, InsertAuditLog, auditLogs } from "../drizzle/schema";
import { ENV } from './_core/env';
import bcrypt from "bcrypt";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

/**
 * Autenticacao - Registro de novo usuario
 */
export async function registerUser(email: string, password: string, name?: string): Promise<{ id: number; email: string; name: string | null }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Verificar se usuario ja existe
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) {
    throw new Error("Email ja cadastrado");
  }

  // Criptografar senha
  const hashedPassword = await bcrypt.hash(password, 10);

  // Inserir novo usuario
  const result = await db.insert(users).values({
    email,
    password: hashedPassword,
    name: name || null,
    role: "user",
  });

  return {
    id: result[0] as unknown as number,
    email,
    name: name || null,
  };
}

/**
 * Autenticacao - Login do usuario
 */
export async function loginUser(email: string, password: string): Promise<{ id: number; email: string; name: string | null; role: string }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Buscar usuario por email
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (result.length === 0) {
    throw new Error("Email ou senha incorretos");
  }

  const user = result[0];

  // Verificar senha
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error("Email ou senha incorretos");
  }

  // Atualizar lastSignedIn
  await db.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, user.id));

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}

/**
 * Autenticacao - Obter usuario por ID
 */
export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Pacientes queries
 */
export async function createPatient(data: InsertPatient) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(patients).values(data);
  return result;
}

export async function getPatientById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(patients).where(eq(patients.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPatientsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(patients).where(eq(patients.userId, userId));
  return result;
}

export async function updatePatient(id: number, data: Partial<InsertPatient>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.update(patients).set(data).where(eq(patients.id, id));
  return result;
}

export async function deletePatient(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.delete(patients).where(eq(patients.id, id));
  return result;
}

/**
 * Consultas queries
 */
export async function createConsultation(data: InsertConsultation) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(consultations).values(data);
  return result;
}

export async function getConsultationById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db.select().from(consultations).where(eq(consultations.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getConsultationsByPatientId(patientId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(consultations).where(eq(consultations.patientId, patientId));
  return result;
}

export async function updateConsultation(id: number, data: Partial<InsertConsultation>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.update(consultations).set(data).where(eq(consultations.id, id));
  return result;
}

/**
 * Prontuarios queries
 */
export async function createMedicalRecord(data: InsertMedicalRecord) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(medicalRecords).values(data);
  return result;
}

export async function getMedicalRecordsByPatientId(patientId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db.select().from(medicalRecords).where(eq(medicalRecords.patientId, patientId));
  return result;
}

/**
 * Auditoria queries
 */
export async function createAuditLog(data: InsertAuditLog) {
  const db = await getDb();
  if (!db) {
    console.warn("[Audit] Cannot log: database not available");
    return;
  }
  
  try {
    await db.insert(auditLogs).values(data);
  } catch (error) {
    console.error("[Audit] Failed to create log:", error);
  }
}
