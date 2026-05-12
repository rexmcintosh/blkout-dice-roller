import type { Phase } from './types';

export interface PhaseMeta {
  title: string;
  short: string;
  walkthrough: string;
  ref?: string;
}

export const PHASES: Record<Phase, PhaseMeta> = {
  Setup: {
    title: 'Setup',
    short: 'Build forces, set the table.',
    walkthrough:
      'Pick a game size, choose a scenario, place terrain, and roll for deployment edges. Each Player gets 3 Control Points. When ready, start the first Round.',
    ref: '[4.0] Game Setup',
  },
  OpsPickup: {
    title: 'Operations · Pickup',
    short: 'Clear last round\'s markers from all your Units.',
    walkthrough:
      'At the start of every Round, both Players pick up all Activation Markers, Ready Tokens, and Engaged Tokens from their Models. Pinned Markers stay on (a Pinned Unit must remove their Pinned Marker instead of moving during their next Reposition).',
    ref: '[5.1] Operations',
  },
  OpsInitiative: {
    title: 'Operations · Initiative',
    short: 'Both players roll 1D10. Highest wins. Reroll ties.',
    walkthrough:
      'Each Player rolls a D10, re-rolling ties. The higher result wins Initiative and will Activate first. Either Player may spend 1 Control Point to add an extra D10 to their Initiative roll — use the higher of their two dice.',
    ref: '[5.1] Operations',
  },
  ExecChooseUnit: {
    title: 'Execution · Choose a Unit',
    short: 'Active player picks an un-activated Unit to activate.',
    walkthrough:
      'The Player with Initiative goes first. Pick one of your Units that has no Activation Marker. After your Activation, the other Player Activates — unless you spend a Control Point to chain into another Activation of your own.',
    ref: '[5.3] Execution · [6.0] Activating a Unit',
  },
  ActBattleDrill: {
    title: 'Activation · Battle Drill (optional)',
    short: 'Spend a Control Point to enable a Battle Drill, or skip.',
    walkthrough:
      'Before Repositioning, you may spend 1 Control Point to let this Unit benefit from one Battle Drill from your Force during the Activation. Resolve any Battle Drill effects at the table, then continue.',
    ref: '[6.0] Activating a Unit · [5.2] Matched Play',
  },
  ActReposition: {
    title: 'Activation · Reposition',
    short: 'Move every Model in the Unit at the table.',
    walkthrough:
      'During the Reposition step, every Model in the Unit may Move up to their Movement value. Pinned Units must remove their Pinned Marker instead of moving. Enemy Models may make Overwatch Reactions if a Model finishes a movement longer than half its Movement value in their Line of Sight.',
    ref: '[2.0] Movement · [6.0] Activating a Unit',
  },
  ActLeanOut: {
    title: 'Activation · Lean Out (optional)',
    short: 'Infantry that moved less than half movement may Lean Out.',
    walkthrough:
      'Any Infantry Model that Moved less than half its Movement value may use the remaining half to Lean Out — place a Lean Out marker next to the model. Enemies must target the marker; they have Cover from any Model that can only see the marker. Resolve at the table.',
    ref: '[2.3] Leaning Out',
  },
  ActActionsChoose: {
    title: 'Activation · Actions',
    short: 'Each Model chooses one Action: Shoot, Ready, or Sprint.',
    walkthrough:
      'Resolve each Model in the Unit one at a time. For each Model, pick its Action: Shoot a Target, gain a Ready Token (lets it React later), or Sprint to move further. Engaged Models can\'t Act this turn.',
    ref: '[6.1] Actions',
  },
  ActShootPickTarget: {
    title: 'Shoot · Pick Target',
    short: 'Pick an enemy Model in Line of Sight and weapon range.',
    walkthrough:
      'The Target must be in Line of Sight and within the Weapon\'s Range. Confirm both at the table, then choose the Target on screen.',
    ref: '[3.1] Shooting Steps',
  },
  ActShootCover: {
    title: 'Shoot · Determine Cover',
    short: 'Is the target in Cover?',
    walkthrough:
      'A Model has Cover if Terrain blocks the view of more than half of the Model. In Matched Play, Cover is also "Partial" if the Model is more than 1" away from the obscuring terrain.',
    ref: '[1.7.1] Cover · [5.2] Matched Play',
  },
  ActShootReactions: {
    title: 'Shoot · Reactions',
    short: 'Defender may declare Overwatch / Return Fire / Juke before the shooter rolls.',
    walkthrough:
      'Eligible enemies (un-activated Units or Ready Models) may React: Overwatch (after a long Move or Action in LoS), Return Fire (simultaneous roll vs the active shooter), or Juke (Infantry gain Cover for this Shooting). Reacting Models gain an Engaged Token. Resolve Juke before the shooter rolls so its cover effect counts.',
    ref: '[7.0] Reactions',
  },
  ActShootResolve: {
    title: 'Shoot · Skill Check',
    short: 'Roll 2D10 (±1 for cover). Each die ≥ Skill = success. 10 = Ace.',
    walkthrough:
      'Roll 2D10. Add a D10 if the Target is not in Cover; subtract a D10 if they are. Each D10 that rolls ≥ the Model\'s Skill is a Success. A 10 is an Ace and counts as 2 Successes.',
    ref: '[3.1] Shooting · [1.10] Skill Check',
  },
  ActShootDamage: {
    title: 'Shoot · Damage & Armor',
    short: 'Each success deals weapon damage. Target rolls armor.',
    walkthrough:
      'Total Damage = total Successes × Weapon Damage (an Ace counts as 2 Successes, so it doubles its own damage). The Target rolls Armor: N dice from the first Armor number, each die ≥ the second number blocks 1 Damage. Mark remaining Damage on the Model.',
    ref: '[3.1] Shooting · [3.2] Marking Damage',
  },
  ActDataAttack: {
    title: 'Action · Data Attack',
    short: 'Skill Check to Pin an Enemy Unit or remove a Pinned Marker from a friendly Unit.',
    walkthrough:
      'A Model with a Data Spike — or a non-AI/Powered Infantry Model in Task Force Boone (once per Round) — may make a Data Attack. Pick whether to Pin an Enemy Unit or Unpin a friendly Unit, choose the target Unit, then roll a Skill Check. On at least one Success the effect applies; on a fail, the Action is wasted.',
    ref: '[8.1] Data Attacks · Task Force Boone Force Rule',
  },
  ActComplete: {
    title: 'Activation · Complete',
    short: 'Place an Activation Marker on the Unit.',
    walkthrough:
      'All Models have finished their Actions. Place an Activation Marker on the Unit. If your opponent has Units left to Activate, it\'s now their turn — unless you spend a Control Point to chain into another Activation.',
    ref: '[6.1] Actions · [8.6] Control Points',
  },
  RoundEnd: {
    title: 'Round Complete',
    short: 'Both players finished all activations.',
    walkthrough:
      'All Units have Activated. Check scenario scoring, then start a new Round with Operations. The game ends after Round 5 (or earlier if a Player meets the scenario win condition).',
    ref: '[5.3] Execution',
  },
  GameOver: {
    title: 'Game Over',
    short: 'Tally scenario points to determine the winner.',
    walkthrough:
      'Add up Overrun Points / Scenario Points. The Player with the most wins. Shake hands. Take pictures. Hit Reset to play again.',
    ref: 'Scenarios · Quick Reference',
  },
};
