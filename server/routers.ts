import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { createPatient, getPatientsByUserId, getPatientById, updatePatient, deletePatient } from "../server/db";
import { createConsultation, getConsultationsByPatientId, updateConsultation } from "../server/db";
import { createMedicalRecord, getMedicalRecordsByPatientId } from "../server/db";
import { createAuditLog } from "../server/db";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Pacientes router
  patients: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        cpf: z.string().min(11).max(11),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        dateOfBirth: z.string().optional(),
        gender: z.string().optional(),
        address: z.string().optional(),
        medicalHistory: z.string().optional(),
        allergies: z.string().optional(),
        medications: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const patient = await createPatient({
          userId: ctx.user.id,
          ...input,
        });
        await createAuditLog({
          userId: ctx.user.id,
          action: "CREATE_PATIENT",
          entityType: "patient",
          details: `Created patient: ${input.name}`,
        });
        return patient;
      }),
    
    list: protectedProcedure.query(async ({ ctx }) => {
      return getPatientsByUserId(ctx.user.id);
    }),
    
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getPatientById(input.id);
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        address: z.string().optional(),
        medicalHistory: z.string().optional(),
        allergies: z.string().optional(),
        medications: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await updatePatient(id, data);
        await createAuditLog({
          userId: ctx.user.id,
          action: "UPDATE_PATIENT",
          entityType: "patient",
          entityId: id,
          details: `Updated patient ${id}`,
        });
        return { success: true };
      }),
    
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deletePatient(input.id);
        await createAuditLog({
          userId: ctx.user.id,
          action: "DELETE_PATIENT",
          entityType: "patient",
          entityId: input.id,
          details: `Deleted patient ${input.id}`,
        });
        return { success: true };
      }),
  }),

  // Consultas router
  consultations: router({
    create: protectedProcedure
      .input(z.object({
        patientId: z.number(),
        consultationDate: z.date(),
        consultationType: z.enum(["presencial", "telemedicina"]),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const consultation = await createConsultation({
          ...input,
          doctorId: ctx.user.id,
          status: "agendada",
        });
        await createAuditLog({
          userId: ctx.user.id,
          action: "CREATE_CONSULTATION",
          entityType: "consultation",
          details: `Scheduled consultation for patient ${input.patientId}`,
        });
        return consultation;
      }),
    
    listByPatient: protectedProcedure
      .input(z.object({ patientId: z.number() }))
      .query(async ({ input }) => {
        return getConsultationsByPatientId(input.patientId);
      }),
    
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["agendada", "realizada", "cancelada"]).optional(),
        notes: z.string().optional(),
        prescription: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await updateConsultation(id, data);
        await createAuditLog({
          userId: ctx.user.id,
          action: "UPDATE_CONSULTATION",
          entityType: "consultation",
          entityId: id,
          details: `Updated consultation ${id}`,
        });
        return { success: true };
      }),
  }),

  // Prontuários router
  medicalRecords: router({
    create: protectedProcedure
      .input(z.object({
        patientId: z.number(),
        consultationId: z.number().optional(),
        recordType: z.enum(["consulta", "exame", "internacao"]),
        description: z.string().min(1),
        findings: z.string().optional(),
        diagnosis: z.string().optional(),
        treatment: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const record = await createMedicalRecord(input);
        await createAuditLog({
          userId: ctx.user.id,
          action: "CREATE_MEDICAL_RECORD",
          entityType: "medicalRecord",
          details: `Created medical record for patient ${input.patientId}`,
        });
        return record;
      }),
    
    listByPatient: protectedProcedure
      .input(z.object({ patientId: z.number() }))
      .query(async ({ input }) => {
        return getMedicalRecordsByPatientId(input.patientId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
