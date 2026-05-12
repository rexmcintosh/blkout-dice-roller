import { newModel, newUnit } from './reducer';
import type { PlayerId, Unit, Weapon } from './types';

// Weapons as printed on the BLKOUT 2nd Edition Booster cards.
// Format: name | range"/damage | keywords.
const W = {
  // --- Harlow ---
  fal32c: { name: 'FAL-32C', range: 24, damage: 1, keywords: ['CQB'] } as Weapon,
  fal32d: { name: 'FAL-32D', range: 24, damage: 1, keywords: ['CQB', 'Sustained (1)'] } as Weapon,
  p34: { name: 'P34', range: 24, damage: 1, keywords: ['Cyclic', 'Heavy'] } as Weapon,
  harlowGL: { name: 'Grenade Launcher', range: 24, damage: 2, keywords: ['Blast (1)'] } as Weapon,
  carbineHarlow: { name: 'Carbine', range: 18, damage: 1, keywords: ['CQB'] } as Weapon,
  machetes: { name: 'Machetes', range: 2, damage: 1, keywords: ['AP (1)', 'Melee'] } as Weapon,
  pulseGrenades: { name: 'Pulse Grenades', range: 6, damage: 1, keywords: ['Blast (1)', 'EMP'] } as Weapon,
  atLauncher: { name: 'AT Launcher', range: 32, damage: 3, keywords: ['AP (2)', 'Blast (1)'] } as Weapon,
  selfDestruct: { name: 'Self Destruct', range: 4, damage: 1, keywords: ['AP (4)', 'CQB'] } as Weapon,
  dataSpike: { name: 'Data Spike', range: 12, damage: 1, keywords: ['Data Knife'] } as Weapon,

  // --- Manticor ---
  akmz2: { name: 'AKMZ-2', range: 24, damage: 1, keywords: ['Medium'] } as Weapon,
  syy1: { name: 'SYY-1', range: 24, damage: 1, keywords: ['Cyclic', 'Heavy'] } as Weapon,
  manticorHMG: { name: 'HMG', range: 24, damage: 2, keywords: ['Sustained (2)', 'Deployed', 'Shield'] } as Weapon,
  manticorGL: { name: 'Grenade Launcher', range: 24, damage: 2, keywords: ['Blast (1)'] } as Weapon,
  heavyRifle: { name: 'Heavy Rifle', range: 12, damage: 1, keywords: ['AP (3)'] } as Weapon,
  boardingAxe: { name: 'Boarding Axe', range: 2, damage: 1, keywords: ['Melee', 'AP (3)'] } as Weapon,
  cykaSMG: { name: 'SMG', range: 12, damage: 1, keywords: ['CQB'] } as Weapon,

  // --- UN Raid Force Alpha ---
  m7Carbine: { name: 'M7 Carbine', range: 18, damage: 1, keywords: ['CQB'] } as Weapon,
  fprAuto: { name: 'FPR Auto', range: 24, damage: 1, keywords: ['Sustained (1)'] } as Weapon,
  screecher: { name: 'Screecher', range: 18, damage: 2, keywords: ['Seeking'] } as Weapon,
  amr: { name: 'Anti-Material Rifle', range: 32, damage: 2, keywords: ['AP (2)', 'Deployed'] } as Weapon,
  unGL: { name: 'Grenade Launcher', range: 24, damage: 2, keywords: ['Blast (1)'] } as Weapon,

  // --- UN 3rd Battalion ---
  unRifles: { name: 'Rifles', range: 24, damage: 1, keywords: ['Medium'] } as Weapon,
  microGrenades: { name: 'Micro Grenades', range: 6, damage: 1, keywords: ['Blast (1)'] } as Weapon,
  unLMG: { name: 'LMG', range: 32, damage: 1, keywords: ['Cyclic', 'Heavy'] } as Weapon,
  peacemakerHMG: { name: 'HMG', range: 32, damage: 1, keywords: ['AP (2)', 'Auto (1)'] } as Weapon,
  peacemakerMissile: { name: 'Missile System', range: 32, damage: 2, keywords: ['AP (2)', 'Blast (1)'] } as Weapon,

  // --- Task Force Boone ---
  booneCarbine: { name: 'Carbine', range: 18, damage: 1, keywords: ['CQB'] } as Weapon,
  jammer: { name: 'Jammer', range: 12, damage: 0, keywords: ['Jammer'] } as Weapon,
  dataKnife: { name: 'Data Knife', range: 6, damage: 1, keywords: ['Data Knife'] } as Weapon,
  compactLMG: { name: 'Compact LMG', range: 24, damage: 1, keywords: ['Cyclic', 'CQB'] } as Weapon,
  booneHeavyRifle: { name: 'Heavy Rifle', range: 24, damage: 1, keywords: ['AP (1)'] } as Weapon,
  sawLMG: { name: 'LMG', range: 32, damage: 1, keywords: ['Cyclic', 'Heavy'] } as Weapon,
  gaussSAW: { name: 'Gauss SAW', range: 32, damage: 1, keywords: ['Cyclic', 'AP (2)', 'Auto (2)'] } as Weapon,
  razorbackATGM: { name: 'Razorback ATGM', range: 32, damage: 2, keywords: ['Blast (1)', 'Indirect'] } as Weapon,

  // --- Dusters ---
  dusterMMG: { name: 'MMG', range: 32, damage: 1, keywords: ['AP (2)', 'Auto (2)', 'CQB'] } as Weapon,
  dusterSword: { name: 'Sword', range: 6, damage: 2, keywords: ['AP (4)', 'Auto (2)', 'CQB'] } as Weapon,
  duster30mm: { name: '30mm', range: 48, damage: 3, keywords: ['AP (4)', 'Auto (1)', 'Deployed'] } as Weapon,
  dusterAxe: { name: 'Axe', range: 4, damage: 2, keywords: ['AP (4)', 'Auto (2)', 'CQB'] } as Weapon,
  dusterHMG: { name: 'HMG', range: 32, damage: 2, keywords: ['AP (4)', 'Auto (2)', 'CQB'] } as Weapon,
  dusterFist: { name: 'Fist', range: 2, damage: 1, keywords: ['AP (4)', 'Auto (1)', 'CQB'] } as Weapon,

  // --- BLKLIST ---
  pm50: { name: 'PM50 Subgun', range: 10, damage: 1, keywords: ['Auto (1)'] } as Weapon,
  disposable: { name: 'Disposable Launcher', range: 14, damage: 2, keywords: ['Blast (1)', 'AP (1)'] } as Weapon,
  masx101: { name: 'MASX-101 Rifle', range: 20, damage: 1, keywords: ['Medium', 'AP (1)'] } as Weapon,
  fbm3b: { name: 'FB-M3B Battle Rifle', range: 20, damage: 1, keywords: ['Medium'] } as Weapon,
  ewar: { name: 'EWAR Suite', range: 18, damage: 1, keywords: ['Data Knife', 'EMP'] } as Weapon,
  am190: { name: 'AM-190 Gauss Rifle', range: 30, damage: 2, keywords: ['AP (2)', 'Deployed'] } as Weapon,
};

export interface BattleDrillEntry {
  name: string;
  text: string;
}

export interface ArmoryItem {
  name: string;
  detail: string;
}

export interface ForceTemplate {
  key: string;
  name: string;
  cardCode: string;
  blurb: string;
  color: string;
  insignia: string; // key into the insignia component map
  forceRule: string;
  battleDrills: BattleDrillEntry[];
  armory: ArmoryItem[];
  buildPool: (owner: PlayerId) => Unit[];
  defaultUnitNames: string[];
}

export const FORCES: ForceTemplate[] = [
  // ============================================================
  // HARLOW 1st REACTION FORCE — HFR-6770 — yellow/gold
  // ============================================================
  {
    key: 'harlow-1st',
    name: 'HARLOW: 1st Reaction Force',
    cardCode: 'HFR-6770',
    color: '#F5C518',
    insignia: 'harlow',
    blurb: 'The strong right arm of The Authority. Elite mercenaries of Harlow Kinetic Solutions equipped with jump jets, smart weapons, and combat inorganics. They hit hard, and they hit fast.',
    forceRule:
      'Harlow First Reaction Force Units gain +2 Movement when Sprinting.',
    battleDrills: [
      { name: 'Assaulters', text: 'Models in this Unit cannot be Targeted by Overwatch when Repositioning.' },
      { name: 'Chaff', text: 'Place a Smoke Token (Chaff) within 6" of a Model in this Unit before Activating. Chaff Smoke Tokens Dissipate on a 10+.' },
      { name: 'Stims', text: 'Models in this Unit gain +2 Movement for their Activation.' },
    ],
    armory: [
      { name: 'Boost Jump', detail: 'Model gains Jump (4).' },
      { name: 'Frag Launcher', detail: '24"/1 · Sustained (2), Medium' },
      { name: 'Head', detail: '16"/4 · Blast (1)' },
      { name: 'Micro Launcher', detail: '4-16"/2 · Blast (1), Heavy' },
    ],
    defaultUnitNames: ['Harlow Assault Team', 'Harlow Control Team', 'Harlow Springbok AI'],
    buildPool: (owner) => [
      newUnit({
        name: 'Harlow Assault Team',
        ownerId: owner,
        cardCode: 'HFR-6772',
        color: '#F5C518',
        combatLoads: 2,
        models: [
          newModel({ name: 'Assault Trooper', skill: 6, movement: 4, armorDice: 1, armorThreshold: 6, weapon: W.fal32c }),
          newModel({ name: 'Assault Trooper', skill: 6, movement: 4, armorDice: 1, armorThreshold: 6, weapon: W.fal32c }),
          newModel({ name: 'Machine Gunner', skill: 6, movement: 4, armorDice: 1, armorThreshold: 6, weapon: W.p34, isSpecialist: true }),
          newModel({ name: 'Team Leader', skill: 6, movement: 4, armorDice: 1, armorThreshold: 6, weapon: W.fal32c, isSpecialist: true, notes: 'When this Model gains a Ready Token it may give it to a Model in this Unit that has already made an Action.' }),
        ],
      }),
      newUnit({
        name: 'Harlow Control Team',
        ownerId: owner,
        cardCode: 'HFR-6771',
        color: '#E0A714',
        combatLoads: 1,
        notes: 'One Unit may be Activated after this Unit without spending a Control Point.',
        models: [
          newModel({ name: 'Control Trooper', skill: 6, movement: 4, armorDice: 1, armorThreshold: 6, weapon: W.fal32c }),
          newModel({ name: 'Data Specialist', skill: 6, movement: 4, armorDice: 1, armorThreshold: 6, weapon: W.dataSpike, isSpecialist: true }),
          newModel({ name: 'GL Specialist', skill: 6, movement: 4, armorDice: 1, armorThreshold: 6, weapon: W.harlowGL, isSpecialist: true }),
        ],
      }),
      newUnit({
        name: 'Harlow Springbok AI',
        ownerId: owner,
        cardCode: 'HFR-6773',
        color: '#FFE066',
        combatLoads: 2,
        notes: 'AI, Jump (4). Chaff Discharge: mark a box to prevent a single Overwatch Reaction from Targeting this Model during its Activation.',
        models: [
          newModel({ name: 'Springbok AI', skill: 6, movement: 6, armorDice: 2, armorThreshold: 6, weapon: W.fal32d }),
          newModel({ name: 'Springbok AI', skill: 6, movement: 6, armorDice: 2, armorThreshold: 6, weapon: W.fal32d }),
        ],
      }),
      newUnit({
        name: 'Harlow Engineers',
        ownerId: owner,
        cardCode: 'HFR-6774',
        color: '#C68A0F',
        combatLoads: 1,
        models: [
          newModel({ name: 'Engineer', skill: 6, movement: 4, armorDice: 1, armorThreshold: 6, weapon: W.carbineHarlow }),
          newModel({ name: 'Engineer · AT', skill: 6, movement: 4, armorDice: 1, armorThreshold: 6, weapon: W.atLauncher, isSpecialist: true }),
        ],
      }),
      newUnit({
        name: 'Harlow Veterans',
        ownerId: owner,
        cardCode: 'HFR-6775',
        color: '#FFB347',
        combatLoads: 3,
        notes: 'Jump (4), Low Tech.',
        models: [
          newModel({ name: 'Veteran', skill: 5, movement: 6, armorDice: 1, armorThreshold: 6, weapon: W.carbineHarlow, extraWeapons: [W.machetes, W.pulseGrenades] }),
          newModel({ name: 'Veteran', skill: 5, movement: 6, armorDice: 1, armorThreshold: 6, weapon: W.carbineHarlow, extraWeapons: [W.machetes, W.pulseGrenades] }),
        ],
      }),
      newUnit({
        name: 'Harlow Crikets',
        ownerId: owner,
        cardCode: 'HFR-6776',
        color: '#FFEBA1',
        combatLoads: 2,
        notes: 'AI, Drone. Does not count toward the Unit limit when grouped with Harlow Engineers. Cannot benefit from Force Cards.',
        models: [
          newModel({ name: 'Criket', skill: 7, movement: 6, armorDice: 1, armorThreshold: 8, weapon: W.selfDestruct, isInfantry: false, notes: 'Remove this model after using this weapon.' }),
          newModel({ name: 'Criket', skill: 7, movement: 6, armorDice: 1, armorThreshold: 8, weapon: W.selfDestruct, isInfantry: false, notes: 'Remove this model after using this weapon.' }),
        ],
      }),
    ],
  },

  // ============================================================
  // MANTICOR BORZ GROUP — MBG-120 — red/crimson
  // ============================================================
  {
    key: 'manticor-borz',
    name: 'MANTICOR: Borz Group',
    cardCode: 'MBG-120',
    color: '#D03028',
    insignia: 'manticor',
    blurb: 'Manticor prides itself on physical strength, and their combat tactics mirror this. Implacable in their attack, layers of ballistic armor let the soldiers of the Manticor Borz Force shrug off hits that would incapacitate any other force.',
    forceRule:
      'Manticor Borz Group Models ignore the first point of Damage suffered from a Blast Weapon.',
    battleDrills: [
      { name: 'Linked', text: 'When a Model in this Unit makes the Ready Action, one Model in the Unit that has already made an Action may gain a Ready Token instead of the Model making the Action.' },
      { name: 'Targeting Smoke', text: 'Place a Smoke Token within 6" of any Model in this Unit. This Unit will ignore the effects of the Smoke Token during their Activation. Enemy Units will treat the Smoke Token as normal.' },
      { name: 'Thorax Shields', text: 'Models in this Unit gain +1D10 for Armor Checks during this Activation.' },
    ],
    armory: [
      { name: 'Air Burst Rifle', detail: '24"/1 · Seeking' },
      { name: 'RPG33', detail: '16"/4 · Blast (1)' },
      { name: 'Strip Grenades', detail: '6"/2 · Blast (2)' },
      { name: 'Thermite Launcher', detail: '8"/1 · 1 Shot only, Sustained (6)' },
    ],
    defaultUnitNames: ['Manticor Bratva Team', 'Manticor Insertion Team', 'Manticor Cyka Team'],
    buildPool: (owner) => [
      newUnit({
        name: 'Manticor Bratva Team',
        ownerId: owner,
        cardCode: 'MBG-122',
        color: '#D03028',
        combatLoads: 2,
        notes: 'If at least two Models from this Unit are on the Table, you may roll an additional D10 for Initiative.',
        models: [
          newModel({ name: 'Bratva Rifleman', skill: 6, movement: 4, armorDice: 1, armorThreshold: 4, weapon: W.akmz2 }),
          newModel({ name: 'Bratva Rifleman', skill: 6, movement: 4, armorDice: 1, armorThreshold: 4, weapon: W.akmz2 }),
          newModel({ name: 'Data Spike', skill: 6, movement: 4, armorDice: 1, armorThreshold: 4, weapon: W.dataSpike, isSpecialist: true }),
          newModel({ name: 'HMG · Shield', skill: 6, movement: 4, armorDice: 1, armorThreshold: 4, weapon: W.manticorHMG, isSpecialist: true }),
        ],
      }),
      newUnit({
        name: 'Manticor Insertion Team',
        ownerId: owner,
        cardCode: 'MBG-121',
        color: '#B71D11',
        combatLoads: 2,
        models: [
          newModel({ name: 'Breacher', skill: 6, movement: 4, armorDice: 1, armorThreshold: 4, weapon: W.akmz2 }),
          newModel({ name: 'Breacher', skill: 6, movement: 4, armorDice: 1, armorThreshold: 4, weapon: W.akmz2 }),
          newModel({ name: 'Machine Gunner', skill: 6, movement: 4, armorDice: 1, armorThreshold: 4, weapon: W.syy1, isSpecialist: true }),
          newModel({ name: 'Sidewinder', skill: 6, movement: 4, armorDice: 1, armorThreshold: 4, weapon: W.akmz2, isSpecialist: true, notes: 'Check a box to use Action to make a Skill Check; if passed, give a Unit within 12" a Pinned Marker.' }),
        ],
      }),
      newUnit({
        name: 'Manticor Cyka Team',
        ownerId: owner,
        cardCode: 'MBG-123',
        color: '#FF5C4A',
        combatLoads: 1,
        notes: 'Powered.',
        models: [
          newModel({ name: 'Cyka Heavy', skill: 6, movement: 4, armorDice: 2, armorThreshold: 4, damageTrack: 2, weapon: W.syy1, extraWeapons: [W.manticorGL], isInfantry: false, isSpecialist: true }),
        ],
      }),
      newUnit({
        name: 'Manticor Ubiytsa',
        ownerId: owner,
        cardCode: 'MBG-124',
        color: '#FF7567',
        combatLoads: 3,
        notes: 'Low Tech.',
        models: [
          newModel({ name: 'Ubiytsa', skill: 6, movement: 6, armorDice: 1, armorThreshold: 6, weapon: W.heavyRifle, extraWeapons: [W.boardingAxe] }),
          newModel({ name: 'Ubiytsa', skill: 6, movement: 6, armorDice: 1, armorThreshold: 6, weapon: W.heavyRifle, extraWeapons: [W.boardingAxe] }),
        ],
      }),
      newUnit({
        name: 'Ubiytsa Control Team',
        ownerId: owner,
        cardCode: 'MBG-125',
        color: '#8E1108',
        combatLoads: 1,
        notes: 'Low Tech. One Unit may be Activated after this Unit without spending a Control Point.',
        models: [
          newModel({ name: 'Ubiytsa', skill: 6, movement: 6, armorDice: 1, armorThreshold: 6, weapon: W.heavyRifle, extraWeapons: [W.boardingAxe] }),
          newModel({ name: 'Controller', skill: 6, movement: 6, armorDice: 1, armorThreshold: 6, weapon: W.heavyRifle, extraWeapons: [W.boardingAxe], isSpecialist: true }),
        ],
      }),
      newUnit({
        name: 'Manticor Cyka Bravo',
        ownerId: owner,
        cardCode: 'MBG-126',
        color: '#F0463A',
        combatLoads: 2,
        notes: 'Powered.',
        models: [
          newModel({ name: 'Cyka Bravo', skill: 6, movement: 4, armorDice: 2, armorThreshold: 4, damageTrack: 2, weapon: W.cykaSMG, extraWeapons: [W.boardingAxe], isInfantry: false, isSpecialist: true }),
        ],
      }),
    ],
  },

  // ============================================================
  // UN 3rd BATTALION — UNR-460 — sky blue
  // ============================================================
  {
    key: 'un-3rd',
    name: 'UN: 3rd Battalion',
    cardCode: 'UNR-460',
    color: '#2DAFE0',
    insignia: 'un',
    blurb: "Veterans of the 'Yellow Riots,' the UN's 3rd Battalion serves as the professional arm of the United Nations Force Command. Battle-hardened, equipped with smart rifles and Combat Kinetic Suits, supported by 'Pointman' inorganics.",
    forceRule:
      'All UN 3rd Battalion non-AI Infantry Models that are Base-to-Base with another Infantry Model may re-roll all Failed Shots with non Armory weapons.',
    battleDrills: [
      { name: 'Arsenal', text: 'This Unit may use one Armory Item without marking a Combat Load during this Activation.' },
      { name: 'Peel Back', text: 'Infantry Models in this Unit may be moved up to 2" at the end of the unit\'s activation.' },
      { name: 'Switchback', text: 'Place a Smoke Token within 4" of a Model in this Unit before Activating. All Models may be Moved up to 2" before Activating.' },
    ],
    armory: [
      { name: 'Boost Jump', detail: 'Model gains Jump (4).' },
      { name: 'Corner Chasers', detail: '16"/1 · CQB, Indirect' },
      { name: 'Microwave Gun', detail: '8"/1 · EMP' },
      { name: 'Shotgun', detail: '8"/1 · AP (3), CQB' },
    ],
    defaultUnitNames: ['UN Reserve Fireteam', 'UN Pointmen', 'UN Peacemaker'],
    buildPool: (owner) => [
      newUnit({
        name: 'UN Reserve Fireteam',
        ownerId: owner,
        cardCode: 'UNR-462',
        color: '#4FC0E8',
        combatLoads: 2,
        models: [
          newModel({ name: 'Reserve Trooper', skill: 7, movement: 4, armorDice: 1, armorThreshold: 5, weapon: W.unRifles, extraWeapons: [W.microGrenades] }),
          newModel({ name: 'Reserve Trooper', skill: 7, movement: 4, armorDice: 1, armorThreshold: 5, weapon: W.unRifles, extraWeapons: [W.microGrenades] }),
          newModel({ name: 'Data Specialist', skill: 7, movement: 4, armorDice: 1, armorThreshold: 5, weapon: W.dataSpike, isSpecialist: true }),
          newModel({ name: 'AT Specialist', skill: 7, movement: 4, armorDice: 1, armorThreshold: 5, weapon: W.atLauncher, isSpecialist: true }),
        ],
      }),
      newUnit({
        name: 'UN Pointmen',
        ownerId: owner,
        cardCode: 'UNR-461',
        color: '#2DAFE0',
        combatLoads: 1,
        notes: 'AI, Shield.',
        models: [
          newModel({ name: 'Pointman', skill: 6, movement: 4, armorDice: 3, armorThreshold: 5, weapon: W.unRifles }),
          newModel({ name: 'SAW Gunner', skill: 6, movement: 4, armorDice: 3, armorThreshold: 5, weapon: W.unLMG, isSpecialist: true }),
        ],
      }),
      newUnit({
        name: 'UN Peacemaker',
        ownerId: owner,
        cardCode: 'UNR-463',
        color: '#1E78AB',
        combatLoads: 1,
        notes: 'Drone, AI. Jammer 12".',
        models: [
          newModel({ name: 'Peacemaker', skill: 6, movement: 4, armorDice: 3, armorThreshold: 5, damageTrack: 3, weapon: W.peacemakerHMG, extraWeapons: [W.peacemakerMissile], isInfantry: false, isSpecialist: true }),
        ],
      }),
    ],
  },

  // ============================================================
  // UN RAID FORCE ALPHA — RFA-4390 — sky blue (lighter)
  // ============================================================
  {
    key: 'un-raid-alpha',
    name: 'UN: Raid Force Alpha',
    cardCode: 'RFA-4390',
    color: '#38B8E0',
    insignia: 'unAlpha',
    blurb: "The pinnacle of UN forces on Abol. Genetically augmented apex warriors, two women fireteams supported by 'Golem' inorganics. If you see them on the battlefield, it's already too late.",
    forceRule:
      'All UN Raid Team UTG Assaulter and Specialist Units gain an additional D10 roll in all Skill Checks, including Shooting and CQC.',
    battleDrills: [
      { name: 'Close Assault', text: "Models in this Unit may Move 2\" after their Activation ends, only if it would bring them into CQC with an Enemy Model." },
      { name: 'Cross Fire', text: 'If more than one Model in this Unit Targets the same Enemy Model, their Weapons gain +1 Damage.' },
      { name: 'Switchback', text: 'Place a Smoke Token within 4" of a Model in this Unit before Activating. All Models may be Moved up to 2" before Activating.' },
    ],
    armory: [
      { name: 'Boost Jump', detail: 'Model gains Jump (6).' },
      { name: 'Lance', detail: '12"/1 · AP (3)' },
      { name: 'Micro Launcher', detail: '4-16"/2 · Blast (1), Heavy' },
      { name: 'Surge', detail: '16"/2 · EMP Only' },
    ],
    defaultUnitNames: ['UN UTG Assaulters', 'UN UTG Specialists', 'UN Golem Unit'],
    buildPool: (owner) => [
      newUnit({
        name: 'UN UTG Assaulters',
        ownerId: owner,
        cardCode: 'RFA-4391',
        color: '#38B8E0',
        combatLoads: 1,
        notes: 'Jump (4).',
        models: [
          newModel({ name: 'UTG Trooper', skill: 5, movement: 6, armorDice: 1, armorThreshold: 5, weapon: W.m7Carbine }),
          newModel({ name: 'UTG Trooper', skill: 5, movement: 6, armorDice: 1, armorThreshold: 5, weapon: W.m7Carbine }),
          newModel({ name: 'Grenadier', skill: 5, movement: 6, armorDice: 1, armorThreshold: 5, weapon: W.unGL, isSpecialist: true }),
        ],
      }),
      newUnit({
        name: 'UN UTG Specialists',
        ownerId: owner,
        cardCode: 'RFA-4392',
        color: '#5BCBEC',
        combatLoads: 1,
        notes: 'Jump (4).',
        models: [
          newModel({ name: 'UTG Trooper', skill: 5, movement: 6, armorDice: 1, armorThreshold: 5, weapon: W.m7Carbine }),
          newModel({ name: 'Marksman', skill: 5, movement: 6, armorDice: 1, armorThreshold: 5, weapon: W.amr, isSpecialist: true }),
        ],
      }),
      newUnit({
        name: 'UN Golem Unit',
        ownerId: owner,
        cardCode: 'RFA-4393',
        color: '#1A85B5',
        combatLoads: 1,
        notes: 'Jump (4).',
        models: [
          newModel({ name: 'Golem', skill: 5, movement: 4, armorDice: 3, armorThreshold: 5, weapon: W.fprAuto, isInfantry: false }),
          newModel({ name: 'Fire Support', skill: 5, movement: 4, armorDice: 3, armorThreshold: 5, weapon: W.screecher, isInfantry: false, isSpecialist: true }),
        ],
      }),
    ],
  },

  // ============================================================
  // TASK FORCE BOONE: RECON — TFB-9860 — olive green
  // ============================================================
  {
    key: 'tf-boone',
    name: 'Boone Recon Force',
    cardCode: 'TFB-9860',
    color: '#6FA340',
    insignia: 'boone',
    blurb: "Burning in from Mars, fueled by vengeance, Task Force Boone is here to wipe the Authority off the face of Abol. With Pathfinders, Void Assault Troopers, and Razorback heavy inorganics, they fire, maneuver, and finish — swiftly and efficiently.",
    forceRule:
      'Once Per Round one non-AI or Powered Infantry Model may make the Data Attack Action.',
    battleDrills: [
      { name: 'Overwhelming Fire', text: 'Return Fire Reactions that Target Models in this Unit with the Cyclic Special Rule may never roll more than 1D10.' },
      { name: 'Small Unit Tactics', text: 'Up to half of the Models rounding up in the Unit may make the Shoot Action during the Reposition step of their Activation. This will cost them their Action during their Activation. Afterward, the remaining Models in the Unit may Reposition and then make an Action.' },
      { name: 'Tactical Positioning', text: 'During this Activation, Overwatch Targeting Models in this Unit suffers -1D10.' },
    ],
    armory: [
      { name: 'Disposable Launcher', detail: '4-18"/3 · Blast (1)' },
      { name: 'Pulse Grenade', detail: '6"/1 · EMP, Blast (1)' },
      { name: 'Smoke Grenade', detail: 'Place a Smoke Token within 4" of a Grunt Model in this Unit before Repositioning.' },
      { name: 'Tracking Bombs', detail: '16"/1 · AP (2), Indirect' },
    ],
    defaultUnitNames: ['Boone Recon Team', 'Boone VAT Element', 'Boone Razorback'],
    buildPool: (owner) => [
      newUnit({
        name: 'Boone Recon Team',
        ownerId: owner,
        cardCode: 'TFB-9861',
        color: '#6FA340',
        combatLoads: 2,
        models: [
          newModel({ name: 'Pathfinder', skill: 6, movement: 4, armorDice: 1, armorThreshold: 6, weapon: W.booneHeavyRifle }),
          newModel({ name: 'Pathfinder', skill: 6, movement: 4, armorDice: 1, armorThreshold: 6, weapon: W.booneHeavyRifle }),
          newModel({ name: 'Team Leader', skill: 6, movement: 4, armorDice: 1, armorThreshold: 6, weapon: W.booneHeavyRifle, isSpecialist: true, notes: 'When this Model would gain a Ready token from the Ready Action, it may instead give it to a Model in the Unit that has already made an Action.' }),
          newModel({ name: 'SAW Gunner', skill: 6, movement: 4, armorDice: 1, armorThreshold: 6, weapon: W.sawLMG, isSpecialist: true }),
        ],
      }),
      newUnit({
        name: 'Boone VAT Element',
        ownerId: owner,
        cardCode: 'TFB-9862',
        color: '#87B05A',
        combatLoads: 1,
        notes: 'Jump (4).',
        models: [
          newModel({ name: 'VAT Trooper', skill: 6, movement: 6, armorDice: 1, armorThreshold: 6, weapon: W.booneCarbine }),
          newModel({ name: 'Data Specialist', skill: 6, movement: 6, armorDice: 1, armorThreshold: 6, weapon: W.jammer, extraWeapons: [W.dataKnife], isSpecialist: true }),
          newModel({ name: 'SAW Gunner', skill: 6, movement: 6, armorDice: 1, armorThreshold: 6, weapon: W.compactLMG, isSpecialist: true }),
        ],
      }),
      newUnit({
        name: 'Boone Razorback',
        ownerId: owner,
        cardCode: 'TFB-9863',
        color: '#9DC56C',
        combatLoads: 1,
        notes: 'Drone, AI.',
        models: [
          newModel({ name: 'Razorback', skill: 5, movement: 4, armorDice: 3, armorThreshold: 4, damageTrack: 2, weapon: W.gaussSAW, extraWeapons: [W.razorbackATGM], isInfantry: false, isSpecialist: true }),
        ],
      }),
    ],
  },

  // ============================================================
  // BLKLIST: BADLANDS MERCENARIES — for-hire — orange/rust
  // ============================================================
  {
    key: 'blklist',
    name: 'BLKLIST: Badlands Mercenaries',
    cardCode: 'BLK-001',
    color: '#E87A30',
    insignia: 'blklist',
    blurb: 'For-hire elements that may replace a single Unit in a matched-play group. Banak Dust brings short-range data warfare; Szabla bring rifle + Gauss precision. Cannot use Battle Drills, Armory Items, or Force Special Rules.',
    forceRule: 'BLKLIST Units cannot use Battle Drills, Armory Items, or Force Special Rules.',
    battleDrills: [],
    armory: [],
    defaultUnitNames: ['Banak Dust Element', 'Szabla Element'],
    buildPool: (owner) => [
      newUnit({
        name: 'Banak Dust Element',
        ownerId: owner,
        cardCode: 'BLK-002',
        color: '#E87A30',
        combatLoads: 1,
        models: [
          newModel({ name: 'Banak Grunt', skill: 6, movement: 5, armorDice: 1, armorThreshold: 6, weapon: W.pm50 }),
          newModel({ name: 'Banak Grunt', skill: 6, movement: 5, armorDice: 1, armorThreshold: 6, weapon: W.disposable }),
          newModel({ name: 'Data Specialist', skill: 5, movement: 5, armorDice: 1, armorThreshold: 6, weapon: W.dataSpike, isSpecialist: true }),
          newModel({ name: 'Djinn', skill: 5, movement: 5, armorDice: 2, armorThreshold: 6, weapon: W.masx101, isSpecialist: true }),
        ],
      }),
      newUnit({
        name: 'Szabla Element',
        ownerId: owner,
        cardCode: 'BLK-003',
        color: '#B85929',
        combatLoads: 1,
        models: [
          newModel({ name: 'Szabla Rifleman', skill: 6, movement: 5, armorDice: 1, armorThreshold: 6, weapon: W.fbm3b }),
          newModel({ name: 'Szabla Rifleman', skill: 6, movement: 5, armorDice: 1, armorThreshold: 6, weapon: W.fbm3b }),
          newModel({ name: 'EWAR Operative', skill: 5, movement: 5, armorDice: 1, armorThreshold: 6, weapon: W.ewar, isSpecialist: true }),
          newModel({ name: 'Heavy Marksman', skill: 5, movement: 4, armorDice: 1, armorThreshold: 6, weapon: W.am190, isSpecialist: true }),
        ],
      }),
    ],
  },

  // ============================================================
  // DUSTERS — vehicle expansion — orange
  // ============================================================
  {
    key: 'dusters',
    name: 'Dusters',
    cardCode: 'DST-000',
    color: '#E87A30',
    insignia: 'duster',
    blurb:
      'The universal nickname for massive armored combat Units. Rare on ABOL but perfect for its environment. Both Players must agree before a Duster Model is used. Replaces one Unit + all of the Player\'s Control Points with a single Duster.',
    forceRule:
      'A Duster Unit replaces both one Unit and all of the Player\'s Control Points. Dusters can Fightit, Juke, and have separate Mobility and Chassis damage tracks. Mobility fills = can\'t Move. Chassis fills = Destroyed.',
    battleDrills: [],
    armory: [
      { name: 'Smoke Discharge', detail: 'Place a Smoke Marker within 8" of this Model before Repositioning.' },
      { name: 'TOW', detail: '8-32"/3 · AP (2)' },
      { name: 'Boost', detail: 'This Model\'s mobility may not be Targeted during this Action. It gains Cover if it doesn\'t have it.' },
      { name: 'Cluster', detail: '8-32"/1 · Blast (4)' },
      { name: 'Targeting Array', detail: 'This Model may ignore Cover when Targeting Infantry Models during this Action.' },
    ],
    defaultUnitNames: ['Caber'],
    buildPool: (owner) => [
      newUnit({
        name: 'Caber',
        ownerId: owner,
        cardCode: 'DST-001',
        color: '#FF8A3D',
        notes: 'Chassis ●●●●●●● · Mobility ●●●● · Jump (8). Mobility fills = can\'t Move. Chassis fills = Destroyed.',
        models: [
          newModel({
            name: 'Caber',
            skill: 5,
            movement: 12,
            armorDice: 3,
            armorThreshold: 4,
            damageTrack: 7,
            mobilityTrack: 4,
            weapon: W.dusterMMG,
            extraWeapons: [W.dusterSword],
            isInfantry: false,
            isSpecialist: true,
            isDuster: true,
          }),
        ],
      }),
      newUnit({
        name: 'Topor',
        ownerId: owner,
        cardCode: 'DST-002',
        color: '#E87A30',
        notes: 'Chassis ●●●●●●● · Mobility ●●● · Sniper variant — Deployed 30mm cannon.',
        models: [
          newModel({
            name: 'Topor',
            skill: 5,
            movement: 8,
            armorDice: 3,
            armorThreshold: 2,
            damageTrack: 7,
            mobilityTrack: 3,
            weapon: W.duster30mm,
            extraWeapons: [W.dusterMMG],
            isInfantry: false,
            isSpecialist: true,
            isDuster: true,
          }),
        ],
      }),
      newUnit({
        name: 'Mattis',
        ownerId: owner,
        cardCode: 'DST-003',
        color: '#D6671F',
        notes: 'Chassis ●●●●●●● · Mobility ●●● · Jump (4). Heavy ranged + axe CQB.',
        models: [
          newModel({
            name: 'Mattis',
            skill: 5,
            movement: 8,
            armorDice: 3,
            armorThreshold: 2,
            damageTrack: 7,
            mobilityTrack: 3,
            weapon: W.duster30mm,
            extraWeapons: [W.dusterAxe],
            isInfantry: false,
            isSpecialist: true,
            isDuster: true,
          }),
        ],
      }),
      newUnit({
        name: 'Aveles',
        ownerId: owner,
        cardCode: 'DST-004',
        color: '#B85929',
        notes: 'Chassis ●●●●●●● · Mobility ●●● · Jump (8). Brawler — HMG + fist.',
        models: [
          newModel({
            name: 'Aveles',
            skill: 5,
            movement: 10,
            armorDice: 3,
            armorThreshold: 3,
            damageTrack: 7,
            mobilityTrack: 3,
            weapon: W.dusterHMG,
            extraWeapons: [W.dusterFist],
            isInfantry: false,
            isSpecialist: true,
            isDuster: true,
          }),
        ],
      }),
    ],
  },
];

export function getForce(key: string): ForceTemplate | undefined {
  return FORCES.find((f) => f.key === key);
}

export function getDefaultUnits(forceKey: string, owner: PlayerId): Unit[] {
  const f = getForce(forceKey);
  if (!f) return [];
  const pool = f.buildPool(owner);
  return pool.filter((u) => f.defaultUnitNames.includes(u.name));
}
