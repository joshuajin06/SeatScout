import { z } from "zod";

/** Term codes look like 27W, 27S, 27F, 271 (summer sessions use digits). */
export const TermSchema = z.string().regex(/^\d{2}[WSF1]$/i).transform((t) => t.toUpperCase());

/** Stable per-section id taken from the Schedule of Classes row id (e.g. 187093210). */
export const ClassIdSchema = z.string().regex(/^\d{6,12}$/);

export const EventType = { SeatOpened: "SEAT_OPENED", WaitlistOpened: "WAITLIST_OPENED" } as const;
export type EventType = (typeof EventType)[keyof typeof EventType];
export const EventTypeSchema = z.enum(["SEAT_OPENED", "WAITLIST_OPENED"]);

export const SubscriptionStatusSchema = z.enum(["active", "notified", "cancelled"]);
export type SubscriptionStatus = z.infer<typeof SubscriptionStatusSchema>;

export const CreateSubscriptionSchema = z.object({
  term: TermSchema,
  classId: ClassIdSchema,
  course: z.string().min(1).max(40),
  eventTypes: z.array(EventTypeSchema).min(1).default(["SEAT_OPENED"]),
  email: z.string().email().max(254),
});
export type CreateSubscription = z.infer<typeof CreateSubscriptionSchema>;

/** One parsed reading of a section from the Schedule of Classes. */
export const SectionReadingSchema = z.object({
  classId: ClassIdSchema,
  seatsOpen: z.number().int().min(0),
  capacity: z.number().int().min(0).nullable(),
  waitlistOpen: z.boolean(),
  waitlistTaken: z.number().int().min(0).nullable(),
  state: z.enum(["open", "closed", "waitlist", "cancelled", "unknown"]),
});
export type SectionReading = z.infer<typeof SectionReadingSchema>;
