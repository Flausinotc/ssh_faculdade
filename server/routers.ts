import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions, setSessionCookie } from "./_core/auth";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { systemRouter } from "./_core/systemRouter";
import * as db from "./db";
import { z } from "zod";
import { TRPCError } from "@trpc/server";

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

    register: publicProcedure
      .input(z.object({
        email: z.string().email("Email invalido"),
        password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
        name: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          const user = await db.registerUser(input.email, input.password, input.name);
          await setSessionCookie(ctx.res, ctx.req, user.id, user.email);
          return {
            success: true,
            user,
          };
        } catch (error: any) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: error.message || "Erro ao registrar usuario",
          });
        }
      }),

    login: publicProcedure
      .input(z.object({
        email: z.string().email("Email invalido"),
        password: z.string().min(1, "Senha obrigatoria"),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          const user = await db.loginUser(input.email, input.password);
          await setSessionCookie(ctx.res, ctx.req, user.id, user.email);
          return {
            success: true,
            user,
          };
        } catch (error: any) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: error.message || "Email ou senha incorretos",
          });
        }
      }),
  }),

  patients: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1, "Nome obrigatorio"),
        cpf: z.string().length(11, "CPF deve ter 11 digitos"),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        dateOfBirth: z.string().optional(),
        gender: z.string().optional(),
        address: z.string().optional(),
        medicalHistory: z.string().optional(),
        allergies: z.string().optional(),
        medications: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          const result = await db.createPatient({
            userId: ctx.user!.id,
            ...input,
          });
          return { success: true, id: result[0] };
        } catch (error: any) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: error.message || "Erro ao criar paciente",
          });
        }
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getPatientsByUserId(ctx.user!.id);
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getPatientById(input.id);
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        email: z.string().email().optional(),
        phone: z.string().optional(),
        medicalHistory: z.string().optional(),
        allergies: z.string().optional(),
        medications: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updatePatient(id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deletePatient(input.id);
        return { success: true };
      }),
  }),

  consultations: router({
    create: protectedProcedure
      .input(z.object({
        patientId: z.number(),
        consultationDate: z.date(),
        consultationType: z.enum(["presencial", "telemedicina"]),
        notes: z.string().optional(),
        prescription: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        try {
          const result = await db.createConsultation({
            patientId: input.patientId,
            doctorId: ctx.user!.id,
            consultationDate: input.consultationDate,
            consultationType: input.consultationType,
            status: "agendada",
            notes: input.notes,
            prescription: input.prescription,
          });
          return { success: true, id: result[0] };
        } catch (error: any) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: error.message || "Erro ao agendar consulta",
          });
        }
      }),

    listByPatient: protectedProcedure
      .input(z.object({ patientId: z.number() }))
      .query(async ({ input }) => {
        return await db.getConsultationsByPatientId(input.patientId);
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["agendada", "realizada", "cancelada"]).optional(),
        notes: z.string().optional(),
        prescription: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateConsultation(id, data);
        return { success: true };
      }),
  }),

  medicalRecords: router({
    create: protectedProcedure
      .input(z.object({
        patientId: z.number(),
        recordType: z.enum(["consulta", "exame", "internacao"]),
        description: z.string().min(1, "Descricao obrigatoria"),
        findings: z.string().optional(),
        diagnosis: z.string().optional(),
        treatment: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        try {
          const result = await db.createMedicalRecord({
            patientId: input.patientId,
            recordType: input.recordType,
            description: input.description,
            findings: input.findings,
            diagnosis: input.diagnosis,
            treatment: input.treatment,
          });
          return { success: true, id: result[0] };
        } catch (error: any) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: error.message || "Erro ao criar prontuario",
          });
        }
      }),

    listByPatient: protectedProcedure
      .input(z.object({ patientId: z.number() }))
      .query(async ({ input }) => {
        return await db.getMedicalRecordsByPatientId(input.patientId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
