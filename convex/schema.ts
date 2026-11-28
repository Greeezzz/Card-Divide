import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export default defineSchema({
  rooms: defineTable({
    code: v.string(),
    hostSessionId: v.string(),
    status: v.union(
      v.literal('lobby'),
      v.literal('playing'),
      v.literal('finished'),
    ),
    impostorCount: v.number(),
    maxNumber: v.number(),
    round: v.number(),
    createdAt: v.number(),
  }).index('by_code', ['code']),

  players: defineTable({
    roomId: v.id('rooms'),
    sessionId: v.string(),
    name: v.string(),
    isHost: v.boolean(),
    joinedAt: v.number(),
  })
    .index('by_room', ['roomId'])
    .index('by_room_session', ['roomId', 'sessionId']),

  playerCards: defineTable({
    roomId: v.id('rooms'),
    playerId: v.id('players'),
    number: v.union(v.number(), v.null()),
    isImpostor: v.boolean(),
  })
    .index('by_room', ['roomId'])
    .index('by_room_player', ['roomId', 'playerId']),
})
