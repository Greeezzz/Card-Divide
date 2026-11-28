import { makeFunctionReference } from 'convex/server'

export type RoomStatus = 'lobby' | 'playing' | 'finished'

export interface PublicPlayer {
  id: string
  name: string
  isHost: boolean
  isPlaying: boolean
  isMe: boolean
}

export interface RoomState {
  room: {
    code: string
    status: RoomStatus
    impostorCount: number
    maxNumber: number
    round: number
  }
  players: PublicPlayer[]
  me: {
    id: string
    name: string
    isHost: boolean
    isPlaying: boolean
  } | null
}

export interface MyCard {
  number: number | null
  isImpostor: boolean
  secretWord: string | null
}

export interface RevealEntry {
  playerId: string
  name: string
  isHost: boolean
  isMe: boolean
  number: number | null
  isImpostor: boolean
}

export interface RevealBoardData {
  secretWord: string | null
  entries: RevealEntry[]
}

export const gameApi = {
  createRoom: makeFunctionReference<
    'mutation',
    {
      hostName: string
      sessionId: string
      impostorCount?: number
      maxNumber?: number
      hostIsPlaying?: boolean
    },
    { code: string }
  >('game:createRoom'),

  toggleHostPlaying: makeFunctionReference<
    'mutation',
    { code: string; sessionId: string; isPlaying: boolean },
    null
  >('game:toggleHostPlaying'),

  joinRoom: makeFunctionReference<
    'mutation',
    { code: string; name: string; sessionId: string },
    { code: string }
  >('game:joinRoom'),

  getRoomState: makeFunctionReference<
    'query',
    { code: string; sessionId: string },
    RoomState | null
  >('game:getRoomState'),

  startGame: makeFunctionReference<
    'mutation',
    { code: string; sessionId: string },
    null
  >('game:startGame'),

  getMyCard: makeFunctionReference<
    'query',
    { code: string; sessionId: string; round: number },
    MyCard | null
  >('game:getMyCard'),

  revealCards: makeFunctionReference<
    'mutation',
    { code: string; sessionId: string },
    null
  >('game:revealCards'),

  getRevealBoard: makeFunctionReference<
    'query',
    { code: string; sessionId: string; round: number },
    RevealBoardData | null
  >('game:getRevealBoard'),

  playAgain: makeFunctionReference<
    'mutation',
    { code: string; sessionId: string },
    null
  >('game:playAgain'),
}
