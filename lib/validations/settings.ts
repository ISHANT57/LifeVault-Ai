import { z } from "zod";

export const notificationSettingsSchema = z.object({
  criticalDays: z.coerce.number().int().min(0).max(365),
  normalDays: z.coerce.number().int().min(0).max(365),
  advanceDays: z.coerce.number().int().min(0).max(365),
  longTermDays: z.coerce.number().int().min(0).max(365),
  emailEnabled: z.coerce.boolean(),
});
