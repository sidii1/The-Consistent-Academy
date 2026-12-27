import { Resend } from "resend";

export const ACADEMY_EMAIL = "theconsistentacademy@gmail.com";

export interface EmailContent {
  subject: string;
  html: string;
}

export class EmailError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
  ) {
    super(message);
  }
}

type ResendReply = { data: unknown; error: { name: string; message: string; statusCode?: number | null } | null };

/** Runs a Resend call, waiting and retrying when it is only going too fast. */
export const callResend = async <T extends ResendReply>(call: (r: Resend) => Promise<T>): Promise<NonNullable<T["data"]>> => {
  if (!process.env.RESEND_API_KEY) throw new EmailError("RESEND_API_KEY is not set", null);
  const resend = new Resend(process.env.RESEND_API_KEY);
  for (let attempt = 0; ; attempt++) {
    const { data, error } = await call(resend);
    if (!error) return data as NonNullable<T["data"]>;
    if (error.name === "rate_limit_exceeded" && attempt < 4) {
      await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
      continue;
    }
    throw new EmailError(`${error.name}: ${error.message}`, error.statusCode ?? null);
  }
};

/**
 * Sends now, or at `sendAt` (ms) when that lies ahead. Returns the Resend id, and throws when Resend
 * refuses the email. Sending twice with the same `idempotencyKey` within 24 hours sends one email.
 */
export const sendEmail = async (
  to: string,
  content: EmailContent,
  { idempotencyKey, sendAt, replyTo = ACADEMY_EMAIL }: { idempotencyKey?: string; sendAt?: number; replyTo?: string } = {},
): Promise<string> => {
  const { id } = await callResend((r) =>
    r.emails.send(
      {
        // onboarding@resend.dev only reaches the Resend account owner: verify the domain and set EMAIL_FROM.
        from: process.env.EMAIL_FROM || "The Consistent Academy <onboarding@resend.dev>",
        to: [to],
        replyTo,
        subject: content.subject.replace(/\s+/g, " "),
        html: content.html,
        ...(sendAt && { scheduledAt: new Date(sendAt).toISOString() }),
      },
      idempotencyKey ? { idempotencyKey } : undefined,
    ),
  );
  return id;
};
