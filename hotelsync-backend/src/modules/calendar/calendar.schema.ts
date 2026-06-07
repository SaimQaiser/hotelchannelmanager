import { z } from 'zod';

export const createSourceSchema = z.object({
  roomId: z.string().min(1),
  source: z.enum(['airbnb', 'booking']),
  icalUrl: z
    .string()
    .trim()
    .url('icalUrl must be a valid URL')
    .refine((u) => u.startsWith('http://') || u.startsWith('https://'), {
      message: 'icalUrl must be an http(s) URL',
    }),
});

export const sourceIdParamSchema = z.object({
  id: z.string().min(1),
});

export type CreateSourceInput = z.infer<typeof createSourceSchema>;
