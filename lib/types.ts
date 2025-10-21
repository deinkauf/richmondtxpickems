import { Prisma } from '@prisma/client'

// League types with relations
export type LeagueWithMembers = Prisma.LeagueGetPayload<{
  include: {
    members: {
      include: {
        user: true
      }
    }
    commissioner: true
  }
}>

export type LeagueMemberWithUser = Prisma.LeagueMemberGetPayload<{
  include: {
    user: true
  }
}>

// Game types with relations
export type GameWithSpreads = Prisma.GameGetPayload<{
  include: {
    spreads: true
  }
}>

export type LeagueGameWithGame = Prisma.LeagueGameGetPayload<{
  include: {
    game: {
      include: {
        spreads: true
      }
    }
  }
}>

// Pick types with relations
export type PickWithRelations = Prisma.PickGetPayload<{
  include: {
    leagueMember: {
      include: {
        user: true
      }
    }
    leagueGame: {
      include: {
        game: true
      }
    }
  }
}>

// League settings type
export type LeagueSettings = {
  picksVisibleBeforeGames: boolean
  allowLateJoins: boolean
  scoringSystem: 'confidence' | 'straight'
}
