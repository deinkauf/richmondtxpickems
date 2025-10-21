import { z } from 'zod'

export const createLeagueSchema = z.object({
  name: z.string().min(3, 'League name must be at least 3 characters'),
  seasonYear: z.number().int().min(2024),
  settings: z.object({
    picksVisibleBeforeGames: z.boolean().default(false),
    allowLateJoins: z.boolean().default(false),
    scoringSystem: z.enum(['confidence', 'straight']).default('confidence'),
  }),
})

export const updateLeagueSchema = z.object({
  name: z.string().min(3).optional(),
  isActive: z.boolean().optional(),
  settings: z.object({
    picksVisibleBeforeGames: z.boolean().optional(),
    allowLateJoins: z.boolean().optional(),
    scoringSystem: z.enum(['confidence', 'straight']).optional(),
  }).optional(),
})

export type CreateLeagueInput = z.infer<typeof createLeagueSchema>
export type UpdateLeagueInput = z.infer<typeof updateLeagueSchema>
