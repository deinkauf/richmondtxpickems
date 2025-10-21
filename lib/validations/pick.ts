import { z } from 'zod'

export const createPickSchema = z.object({
  leagueGameId: z.string().uuid(),
  pickedTeam: z.string().min(1, 'You must select a team'),
  confidencePoints: z.number().int().min(1, 'Confidence points must be at least 1'),
})

export const bulkCreatePicksSchema = z.object({
  picks: z.array(createPickSchema),
})

export type CreatePickInput = z.infer<typeof createPickSchema>
export type BulkCreatePicksInput = z.infer<typeof bulkCreatePicksSchema>
