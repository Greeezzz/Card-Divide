import {
  mutationGeneric,
  queryGeneric,
  type DataModelFromSchemaDefinition,
  type MutationBuilder,
  type QueryBuilder,
} from 'convex/server'
import { v } from 'convex/values'
import type schema from './schema'

type AppDataModel = DataModelFromSchemaDefinition<typeof schema>
const mutation = mutationGeneric as MutationBuilder<AppDataModel, 'public'>
const query = queryGeneric as QueryBuilder<AppDataModel, 'public'>

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function generateRoomCode(length = 4): string {
  let result = ''
  for (let i = 0; i < length; i += 1) {
    result += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]
  }
  return result
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export const createRoom = mutation({
  args: {
    hostName: v.string(),
    sessionId: v.string(),
    impostorCount: v.optional(v.number()),
    maxNumber: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const hostName = args.hostName.trim()
    if (!hostName) {
      throw new Error('Nama host tidak boleh kosong.')
    }

    const impostorCount = Math.floor(args.impostorCount ?? 2)
    if (impostorCount < 1 || impostorCount > 5) {
      throw new Error('Jumlah impostor harus antara 1 sampai 5.')
    }

    const maxNumber = Math.floor(args.maxNumber ?? 100)
    if (maxNumber < 20 || maxNumber > 999) {
      throw new Error('Rentang angka maksimal harus antara 20 sampai 999.')
    }

    let code = generateRoomCode(4)
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const existing = await ctx.db
        .query('rooms')
        .withIndex('by_code', (q) => q.eq('code', code))
        .unique()
      if (!existing) break
      code = generateRoomCode(attempt >= 5 ? 5 : 4)
    }

    const now = Date.now()
    const roomId = await ctx.db.insert('rooms', {
      code,
      hostSessionId: args.sessionId,
      status: 'lobby',
      impostorCount,
      maxNumber,
      round: 1,
      createdAt: now,
    })

    await ctx.db.insert('players', {
      roomId,
      sessionId: args.sessionId,
      name: hostName,
      isHost: true,
      joinedAt: now,
    })

    return { code }
  },
})

export const joinRoom = mutation({
  args: {
    code: v.string(),
    name: v.string(),
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const code = args.code.trim().toUpperCase()
    const name = args.name.trim()

    if (!code) {
      throw new Error('Kode room tidak boleh kosong.')
    }

    const room = await ctx.db
      .query('rooms')
      .withIndex('by_code', (q) => q.eq('code', code))
      .unique()

    if (!room) {
      throw new Error('Room tidak ditemukan.')
    }

    const existingPlayer = await ctx.db
      .query('players')
      .withIndex('by_room_session', (q) =>
        q.eq('roomId', room._id).eq('sessionId', args.sessionId),
      )
      .unique()

    if (existingPlayer) {
      return { code: room.code }
    }

    if (!name) {
      throw new Error('Nama pemain tidak boleh kosong.')
    }

    if (room.status !== 'lobby') {
      throw new Error('Game sudah berjalan. Tidak bisa join saat ini.')
    }

    await ctx.db.insert('players', {
      roomId: room._id,
      sessionId: args.sessionId,
      name,
      isHost: false,
      joinedAt: Date.now(),
    })

    return { code: room.code }
  },
})

export const getRoomState = query({
  args: {
    code: v.string(),
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const code = args.code.trim().toUpperCase()
    const room = await ctx.db
      .query('rooms')
      .withIndex('by_code', (q) => q.eq('code', code))
      .unique()

    if (!room) {
      return null
    }

    const players = await ctx.db
      .query('players')
      .withIndex('by_room', (q) => q.eq('roomId', room._id))
      .collect()

    players.sort((a, b) => a.joinedAt - b.joinedAt)

    const mePlayer =
      players.find((player) => player.sessionId === args.sessionId) ?? null

    return {
      room: {
        code: room.code,
        status: room.status,
        impostorCount: room.impostorCount,
        maxNumber: room.maxNumber,
        round: room.round,
      },
      players: players.map((player) => ({
        id: String(player._id),
        name: player.name,
        isHost: player.isHost,
        isMe: player.sessionId === args.sessionId,
      })),
      me: mePlayer
        ? {
            id: String(mePlayer._id),
            name: mePlayer.name,
            isHost: mePlayer.isHost,
          }
        : null,
    }
  },
})

export const startGame = mutation({
  args: {
    code: v.string(),
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const code = args.code.trim().toUpperCase()
    const room = await ctx.db
      .query('rooms')
      .withIndex('by_code', (q) => q.eq('code', code))
      .unique()

    if (!room) {
      throw new Error('Room tidak ditemukan.')
    }
    if (room.hostSessionId !== args.sessionId) {
      throw new Error('Hanya host yang bisa memulai game.')
    }
    if (room.status !== 'lobby') {
      throw new Error('Game sudah dimulai.')
    }

    const players = await ctx.db
      .query('players')
      .withIndex('by_room', (q) => q.eq('roomId', room._id))
      .collect()

    const minPlayers = Math.max(4, room.impostorCount + 2)
    if (players.length < minPlayers) {
      throw new Error(`Minimal ${minPlayers} pemain untuk memulai game.`)
    }

    const crewmateCount = players.length - room.impostorCount
    if (room.maxNumber < crewmateCount) {
      throw new Error('Rentang angka terlalu kecil untuk jumlah crewmate.')
    }

    const existingCards = await ctx.db
      .query('playerCards')
      .withIndex('by_room', (q) => q.eq('roomId', room._id))
      .collect()

    for (const card of existingCards) {
      await ctx.db.delete(card._id)
    }

    const shuffledPlayers = shuffleArray(players)
    const usedNumbers = new Set<number>()

    for (let i = 0; i < shuffledPlayers.length; i += 1) {
      const player = shuffledPlayers[i]
      const isImpostor = i < room.impostorCount
      let assignedNumber: number | null = null

      if (!isImpostor) {
        let candidate = Math.floor(Math.random() * room.maxNumber) + 1
        while (usedNumbers.has(candidate)) {
          candidate = Math.floor(Math.random() * room.maxNumber) + 1
        }
        usedNumbers.add(candidate)
        assignedNumber = candidate
      }

      await ctx.db.insert('playerCards', {
        roomId: room._id,
        playerId: player._id,
        number: assignedNumber,
        isImpostor,
      })
    }

    await ctx.db.patch(room._id, { status: 'playing' })
    return null
  },
})

export const getMyCard = query({
  args: {
    code: v.string(),
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const code = args.code.trim().toUpperCase()
    const room = await ctx.db
      .query('rooms')
      .withIndex('by_code', (q) => q.eq('code', code))
      .unique()

    if (!room || room.status === 'lobby') {
      return null
    }

    const player = await ctx.db
      .query('players')
      .withIndex('by_room_session', (q) =>
        q.eq('roomId', room._id).eq('sessionId', args.sessionId),
      )
      .unique()

    if (!player) {
      return null
    }

    const card = await ctx.db
      .query('playerCards')
      .withIndex('by_room_player', (q) =>
        q.eq('roomId', room._id).eq('playerId', player._id),
      )
      .unique()

    if (!card) {
      return null
    }

    return {
      number: card.number,
      isImpostor: card.isImpostor,
    }
  },
})

export const revealCards = mutation({
  args: {
    code: v.string(),
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const code = args.code.trim().toUpperCase()
    const room = await ctx.db
      .query('rooms')
      .withIndex('by_code', (q) => q.eq('code', code))
      .unique()

    if (!room) {
      throw new Error('Room tidak ditemukan.')
    }
    if (room.hostSessionId !== args.sessionId) {
      throw new Error('Hanya host yang bisa membuka semua kartu.')
    }
    if (room.status !== 'playing') {
      throw new Error('Kartu hanya bisa dibuka saat fase diskusi.')
    }

    await ctx.db.patch(room._id, { status: 'finished' })
    return null
  },
})

export const getRevealBoard = query({
  args: {
    code: v.string(),
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const code = args.code.trim().toUpperCase()
    const room = await ctx.db
      .query('rooms')
      .withIndex('by_code', (q) => q.eq('code', code))
      .unique()

    if (!room || room.status !== 'finished') {
      return null
    }

    const caller = await ctx.db
      .query('players')
      .withIndex('by_room_session', (q) =>
        q.eq('roomId', room._id).eq('sessionId', args.sessionId),
      )
      .unique()

    if (!caller) {
      return null
    }

    const players = await ctx.db
      .query('players')
      .withIndex('by_room', (q) => q.eq('roomId', room._id))
      .collect()

    const cards = await ctx.db
      .query('playerCards')
      .withIndex('by_room', (q) => q.eq('roomId', room._id))
      .collect()

    const cardByPlayerId = new Map(
      cards.map((card) => [String(card.playerId), card]),
    )

    return players.map((player) => {
      const card = cardByPlayerId.get(String(player._id))
      return {
        playerId: String(player._id),
        name: player.name,
        isHost: player.isHost,
        isMe: player.sessionId === args.sessionId,
        number: card?.number ?? null,
        isImpostor: card?.isImpostor ?? false,
      }
    })
  },
})

export const playAgain = mutation({
  args: {
    code: v.string(),
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const code = args.code.trim().toUpperCase()
    const room = await ctx.db
      .query('rooms')
      .withIndex('by_code', (q) => q.eq('code', code))
      .unique()

    if (!room) {
      throw new Error('Room tidak ditemukan.')
    }
    if (room.hostSessionId !== args.sessionId) {
      throw new Error('Hanya host yang bisa memulai ronde baru.')
    }
    if (room.status !== 'finished') {
      throw new Error('Game belum selesai.')
    }

    const cards = await ctx.db
      .query('playerCards')
      .withIndex('by_room', (q) => q.eq('roomId', room._id))
      .collect()

    for (const card of cards) {
      await ctx.db.delete(card._id)
    }

    await ctx.db.patch(room._id, {
      status: 'lobby',
      round: room.round + 1,
    })

    return null
  },
})
