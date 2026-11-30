// This file contains the zod schemas for the user service

import { z } from "zod";

//signup model
export const createUserWithEmailAndPasswordInput = z.object({
  fullName: z.string().describe("Full name of the user"),
  email: z.string().describe("Email of the user"),
  password: z.string().describe("Password of the user"),
});

export type CreateUserWithEmailAndPasswordInputType = z.infer<
  typeof createUserWithEmailAndPasswordInput
>;

//signin model
export const signInUserWithEmailAndPasswordOutput = z.object({
  email: z.string().describe("Email of the user"),
  password: z.string().describe("password of the user"),
});
export type SignInUserWithEmailAndPasswordOutputType = z.infer<
  typeof signInUserWithEmailAndPasswordOutput
>;

//Login model
export const signInWithEmailAndPasswordInput = z.object({
  email: z.string().describe("Email of the user"),
  password: z.string().describe("Password of the user"),
});
export type SignInWithEmailAndPasswordInputType = z.infer<typeof signInWithEmailAndPasswordInput>;

//token model
export const generateUserTokenPayload = z.object({
  id: z.string().describe("User id"),
});
export type GenerateUserTokenPayloadType = z.infer<typeof generateUserTokenPayload>;

//Google auth model
export const getAuthenticationMethodOutputSchema = z.object({
  provider: z.enum(["GOOGLE_OAUTH"]),
  displayName: z.string().optional(),
  displayText: z.string().optional(),
  authUrl: z.string(),
});
export type GetAuthenticationMethodOutputSchema = z.infer<
  typeof getAuthenticationMethodOutputSchema
>;

// Response inbox auto-refresh. 0 means auto-refresh is off.
export const RESPONSES_REFRESH_SECONDS = [0, 10, 30, 60, 1800, 3600] as const;
export const responsesRefreshSeconds = z
  .union([
    z.literal(0),
    z.literal(10),
    z.literal(30),
    z.literal(60),
    z.literal(1800),
    z.literal(3600),
  ])
  .describe("How often the response inbox checks for new responses, in seconds (0 = off)");

export const updateResponsesRefreshInput = z.object({
  userId: z.string().uuid().describe("User whose setting is being changed"),
  seconds: responsesRefreshSeconds,
});
export type UpdateResponsesRefreshInputType = z.infer<typeof updateResponsesRefreshInput>;
