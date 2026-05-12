export type PlayerId = 'P1' | 'P2';

export interface Weapon {
  name: string;
  range: number;
  damage: number;
  keywords: string[];
}

export interface Model {
  id: string;
  name: string;
  skill: number;
  armorDice: number;
  armorThreshold: number;
  movement: number;
  damageTrack: number;
  damageTaken: number;
  weapon: Weapon;
  extraWeapons?: Weapon[];
  isInfantry: boolean;
  isSpecialist: boolean;
  ready: boolean;
  engaged: boolean;
  destroyed: boolean;
  notes?: string;
  // Duster / vehicle-only fields
  isDuster?: boolean;
  mobilityTrack?: number;
  mobilityDamage?: number;
}

export interface Unit {
  id: string;
  name: string;
  ownerId: PlayerId;
  models: Model[];
  activated: boolean;
  pinned: boolean;
  color?: string;
  combatLoads?: number;
  combatLoadsUsed?: number;
  cardCode?: string;
  notes?: string;
}

export interface Player {
  id: PlayerId;
  name: string;
  controlPoints: number;
  initialControlPoints: number;
  units: Unit[];
  forceKey?: string;
}

export type Phase =
  | 'Setup'
  | 'OpsPickup'
  | 'OpsInitiative'
  | 'ExecChooseUnit'
  | 'ActBattleDrill'
  | 'ActReposition'
  | 'ActLeanOut'
  | 'ActActionsChoose'
  | 'ActShootPickTarget'
  | 'ActShootCover'
  | 'ActShootResolve'
  | 'ActShootReactions'
  | 'ActShootDamage'
  | 'ActDataAttack'
  | 'ActComplete'
  | 'RoundEnd'
  | 'GameOver';

export type CoverState = 'none' | 'partial' | 'full';

export interface Die {
  value: number;
  isAce: boolean;
  isSuccess: boolean;
}

export interface SkillCheck {
  diceRolled: number;
  skill: number;
  dice: Die[];
  successes: number;
  passed: boolean;
  rolledAt: number;
}

export interface ArmorCheck {
  diceRolled: number;
  threshold: number;
  dice: Die[];
  blocked: number;
  damageThrough: number;
  marked: boolean;
  rolledAt: number;
}

export type DusterTarget = 'chassis' | 'mobility';

export interface PendingShoot {
  shooterUnitId: string;
  shooterModelId: string;
  targetUnitId?: string;
  targetModelId?: string;
  cover: CoverState;
  skillCheck?: SkillCheck;
  armorCheck?: ArmorCheck;
  damageDealt: number;
  reactionsDeclared: ReactionDeclaration[];
  dusterTarget?: DusterTarget;
  shooterB2B?: boolean;
}

export interface SmokeToken {
  id: string;
  ownerId: PlayerId;
  light: boolean;
  source: string;
}

export type DataIntent = 'pin' | 'unpin';

export interface PendingDataAttack {
  shooterUnitId: string;
  shooterModelId: string;
  intent: DataIntent | null;
  targetUnitId: string | null;
  skillCheck?: SkillCheck;
  applied: boolean;
}

export type ReactionType = 'overwatch' | 'returnFire' | 'juke';

export interface ReactionDeclaration {
  reactorUnitId: string;
  reactorModelId: string;
  type: ReactionType;
  resolved: boolean;
  result?: SkillCheck;
}

export interface LogEntry {
  id: number;
  timestamp: number;
  text: string;
  detail?: string;
}

export type ActionChoice = 'shoot' | 'ready' | 'sprint';

export interface ShotRecord {
  shooterUnitId: string;
  shooterModelId: string;
  targetUnitId: string;
  targetModelId: string;
}

export interface GameState {
  phase: Phase;
  round: number;
  maxRounds: number;
  players: Record<PlayerId, Player>;
  initiative: {
    p1Roll?: number;
    p2Roll?: number;
    winner: PlayerId | null;
    extraDie?: { player: PlayerId; value: number };
    rolledAt?: number;
  };
  activePlayer: PlayerId | null;
  activeUnitId: string | null;
  activeModelIndex: number;
  activeBattleDrill: string | null;
  shotsThisActivation: ShotRecord[];
  dataAttackUsedThisRound: Record<PlayerId, boolean>;
  smokeTokens: SmokeToken[];
  pendingShoot: PendingShoot | null;
  pendingDataAttack: PendingDataAttack | null;
  matchedPlayCover: boolean;
  walkthrough: boolean;
  log: LogEntry[];
  nextLogId: number;
  scoring: Record<PlayerId, number>;
  winner: PlayerId | 'draw' | null;
}
