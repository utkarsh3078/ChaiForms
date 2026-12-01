// This file will contain the input and output models for the authentication related procedures. These models will be used in the trpc router for authentication.

import { z } from "zod";

// User creation
//Input
export const createUserWithEmailAndPasswordInputModel = z.object({
  fullName: z.string().describe("Name of the user"),
  email: z.string().describe("Email of the user"),
  password: z.string().describe("Password of the user"),
});
//Output
export const createUserWithEmailAndPasswordOutputModel = z.object({
  id: z.string().describe("id of the user"),
});
//

// Sign in user
//Input
export const signInUserWithEmailAndPasswordInputModel = z.object({
  email: z.string().describe("Email of the user"),
  password: z.string().describe("Password of the user"),
});
//Output
export const signInUserWithEmailAndPasswordOutputModel = z.object({
  id: z.string().describe("id of the user"),
});

// Sign out user
//Input
// Not `z.undefined()`: this is a POST, and `express.json()` turns the tRPC client's
// empty mutation body into `{}` before the procedure sees it, which `z.undefined()`
// rejects with a 400 and leaves the session cookie in place.
export const signOutUserInputModel = z.object({}).optional();
//Output
export const signOutUserOutputModel = z.object({
  success: z.boolean().describe("Whether the sign out request completed successfully"),
});

//Fetch user info
//Input
export const getLoggedInUserInfoInput = z.undefined();
//Output
export const getLoggedInUserInfoOutput = z
  .object({
    id: z.string().describe("id of the user"),
    email: z.string().describe("Email of the user"),
    fullName: z.string().describe("Name of the user"),
    profileImageUrl: z.string().describe("Profile image url of the user").optional().nullable(),
    responsesRefreshSeconds: z
      .number()
      .int()
      .describe("How often the response inbox checks for new responses, in seconds (0 = off)"),
  })
  .nullable()
  .describe("The signed-in user, or null when nobody is signed in");
//

//Response inbox auto-refresh setting
export const responsesRefreshSecondsModel = z
  .union([
    z.literal(0),
    z.literal(10),
    z.literal(30),
    z.literal(60),
    z.literal(1800),
    z.literal(3600),
  ])
  .describe("Seconds between automatic checks for new responses (0 = off)");

export const updateResponsesRefreshIntervalInput = z.object({
  seconds: responsesRefreshSecondsModel,
});
export const updateResponsesRefreshIntervalOutput = z.object({
  responsesRefreshSeconds: z.number().int(),
});
