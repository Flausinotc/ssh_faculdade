import { SignJWT, jwtVerify } from "jose";
import type { Request, Response } from "express";
import { COOKIE_NAME } from "@shared/const";
import * as db from "../db";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "seu-secret-super-seguro-aqui");

export type SessionPayload = {
  userId: number;
  email: string;
};

/**
 * Criar JWT token para sessao
 */
export async function createSessionToken(userId: number, email: string): Promise<string> {
  const token = await new SignJWT({ userId, email })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);

  return token;
}

/**
 * Verificar e decodificar JWT token
 */
export async function verifySessionToken(token: string): Promise<SessionPayload> {
  try {
    const verified = await jwtVerify(token, JWT_SECRET);
    return verified.payload as SessionPayload;
  } catch (error) {
    throw new Error("Token invalido ou expirado");
  }
}

/**
 * Obter token da sessao a partir do cookie
 */
export function getSessionCookie(req: Request): string | undefined {
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return undefined;

  const cookies = cookieHeader.split(";").reduce((acc: Record<string, string>, cookie) => {
    const [key, value] = cookie.trim().split("=");
    acc[key] = decodeURIComponent(value || "");
    return acc;
  }, {});

  return cookies[COOKIE_NAME];
}

/**
 * Obter opcoes de cookie para sessao
 */
export function getSessionCookieOptions(req: Request) {
  const isSecure = req.protocol === "https";
  return {
    httpOnly: true,
    secure: isSecure,
    sameSite: "none" as const,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 dias
    path: "/",
  };
}

/**
 * Definir cookie de sessao
 */
export async function setSessionCookie(res: Response, req: Request, userId: number, email: string) {
  const token = await createSessionToken(userId, email);
  const cookieOptions = getSessionCookieOptions(req);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  return token;
}

/**
 * Obter usuario da sessao
 */
export async function getUserFromSession(req: Request) {
  try {
    const token = getSessionCookie(req);
    if (!token) return null;

    const payload = await verifySessionToken(token);
    const user = await db.getUserById(payload.userId);
    return user || null;
  } catch (error) {
    return null;
  }
}
