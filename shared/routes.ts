import { z } from 'zod';
import { insertInteractionSchema, interactions } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  interactions: {
    list: {
      method: 'GET' as const,
      path: '/api/interactions' as const,
      responses: {
        200: z.array(z.custom<typeof interactions.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/interactions' as const,
      input: insertInteractionSchema,
      responses: {
        201: z.custom<typeof interactions.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
