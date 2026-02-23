/**
 * Arcane Dual - Card Database
 * 
 * Card Categories:
 * - Attack: Offensive creatures with power/toughness
 * - Defense: Defensive creatures with power/toughness
 * - Spell: One-time effects that resolve immediately
 * - Trap: Set cards that trigger on opponent actions
 * 
 * Card Properties:
 * - id: Unique identifier
 * - name: Display name
 * - category: Attack | Defense | Spell | Trap
 * - manaCost: 0-10 mana required to play
 * - power: Attack value (creatures only)
 * - toughness: Health value (creatures only)
 * - effect: Mechanical effect description
 * - flavor: Lore text (optional)
 */

const CARDS = [
  // ===== ATTACK CARDS (12) =====
  {
    id: 'atk_001',
    name: 'Spark Imp',
    category: 'Attack',
    manaCost: 1,
    power: 1,
    toughness: 1,
    effect: 'None',
    flavor: 'Small but fierce, it crackles with untamed energy.'
  },
  {
    id: 'atk_002',
    name: 'Arcane Warrior',
    category: 'Attack',
    manaCost: 2,
    power: 2,
    toughness: 2,
    effect: 'None',
    flavor: 'Trained in both blade and spell.'
  },
  {
    id: 'atk_003',
    name: 'Fire Drake',
    category: 'Attack',
    manaCost: 3,
    power: 3,
    toughness: 2,
    effect: 'When this attacks, deal 1 damage to opponent.',
    flavor: 'Its breath scorches the battlefield.'
  },
  {
    id: 'atk_004',
    name: 'Shadow Assassin',
    category: 'Attack',
    manaCost: 3,
    power: 2,
    toughness: 1,
    effect: 'Cannot be blocked by Defense creatures.',
    flavor: 'Strikes from the darkness, unseen and unstoppable.'
  },
  {
    id: 'atk_005',
    name: 'Lightning Elemental',
    category: 'Attack',
    manaCost: 4,
    power: 4,
    toughness: 3,
    effect: 'Haste: Can attack the turn it is played.',
    flavor: 'Pure energy given violent form.'
  },
  {
    id: 'atk_006',
    name: 'Berserker',
    category: 'Attack',
    manaCost: 4,
    power: 5,
    toughness: 2,
    effect: 'Must attack each turn if able.',
    flavor: 'Rage is both weapon and weakness.'
  },
  {
    id: 'atk_007',
    name: 'Chaos Mage',
    category: 'Attack',
    manaCost: 5,
    power: 3,
    toughness: 4,
    effect: 'When this enters play, destroy target creature with toughness 2 or less.',
    flavor: 'Order is an illusion waiting to shatter.'
  },
  {
    id: 'atk_008',
    name: 'Storm Dragon',
    category: 'Attack',
    manaCost: 6,
    power: 5,
    toughness: 5,
    effect: 'Flying: Can only be blocked by creatures with Flying.',
    flavor: 'The sky itself bows to its fury.'
  },
  {
    id: 'atk_009',
    name: 'Void Reaver',
    category: 'Attack',
    manaCost: 7,
    power: 6,
    toughness: 4,
    effect: 'When this attacks, opponent discards 1 card.',
    flavor: 'It hungers for more than flesh.'
  },
  {
    id: 'atk_010',
    name: 'Phoenix Champion',
    category: 'Attack',
    manaCost: 8,
    power: 7,
    toughness: 5,
    effect: 'When destroyed, return to hand instead of graveyard.',
    flavor: 'Death is merely a brief intermission.'
  },
  {
    id: 'atk_011',
    name: 'Titan of Ruin',
    category: 'Attack',
    manaCost: 9,
    power: 9,
    toughness: 7,
    effect: 'When this enters play, destroy all creatures with power 3 or less.',
    flavor: 'Where it walks, civilizations crumble.'
  },
  {
    id: 'atk_012',
    name: 'Inferno Lord',
    category: 'Attack',
    manaCost: 10,
    power: 10,
    toughness: 8,
    effect: 'When this enters play, deal 5 damage to opponent.',
    flavor: 'The embodiment of destructive fire.'
  },

  // ===== DEFENSE CARDS (10) =====
  {
    id: 'def_001',
    name: 'Shield Bearer',
    category: 'Defense',
    manaCost: 1,
    power: 0,
    toughness: 3,
    effect: 'Taunt: Must be blocked if able.',
    flavor: 'A wall of steel and determination.'
  },
  {
    id: 'def_002',
    name: 'Crystal Guardian',
    category: 'Defense',
    manaCost: 2,
    power: 1,
    toughness: 4,
    effect: 'None',
    flavor: 'Forged from the heart of a glacier.'
  },
  {
    id: 'def_003',
    name: 'Stone Sentinel',
    category: 'Defense',
    manaCost: 3,
    power: 1,
    toughness: 5,
    effect: 'Regenerate: When destroyed, pay 2 mana to return to play.',
    flavor: 'Patience outlasts fury.'
  },
  {
    id: 'def_004',
    name: 'Arcane Barrier',
    category: 'Defense',
    manaCost: 3,
    power: 0,
    toughness: 6,
    effect: 'Spells targeting you cost 2 more mana.',
    flavor: 'Magic meets its match.'
  },
  {
    id: 'def_005',
    name: 'Holy Protector',
    category: 'Defense',
    manaCost: 4,
    power: 2,
    toughness: 5,
    effect: 'When this blocks, gain 2 HP.',
    flavor: 'Light shields the faithful.'
  },
  {
    id: 'def_006',
    name: 'Iron Golem',
    category: 'Defense',
    manaCost: 5,
    power: 3,
    toughness: 7,
    effect: 'Taunt: Must be blocked if able.',
    flavor: 'Unyielding and eternal.'
  },
  {
    id: 'def_007',
    name: 'Mirror Mage',
    category: 'Defense',
    manaCost: 5,
    power: 2,
    toughness: 6,
    effect: 'When this blocks an Attack creature, that creature loses 2 power until end of turn.',
    flavor: 'Aggression reflected becomes weakness.'
  },
  {
    id: 'def_008',
    name: 'Fortress Titan',
    category: 'Defense',
    manaCost: 7,
    power: 4,
    toughness: 9,
    effect: 'Other Defense creatures you control gain +1 toughness.',
    flavor: 'An army at its back cannot fall.'
  },
  {
    id: 'def_009',
    name: 'Time Warden',
    category: 'Defense',
    manaCost: 8,
    power: 3,
    toughness: 10,
    effect: 'When this blocks, end the Combat phase immediately after damage.',
    flavor: 'It controls the very flow of battle.'
  },
  {
    id: 'def_010',
    name: 'Worldshield',
    category: 'Defense',
    manaCost: 10,
    power: 5,
    toughness: 12,
    effect: 'You cannot take damage while this is in play.',
    flavor: 'Invincibility made manifest.'
  },

  // ===== SPELL CARDS (10) =====
  {
    id: 'spl_001',
    name: 'Mana Surge',
    category: 'Spell',
    manaCost: 0,
    effect: 'Draw 1 card.',
    flavor: 'Knowledge flows like water.'
  },
  {
    id: 'spl_002',
    name: 'Shock',
    category: 'Spell',
    manaCost: 1,
    effect: 'Deal 2 damage to target creature or player.',
    flavor: 'A bolt of pure destruction.'
  },
  {
    id: 'spl_003',
    name: 'Healing Light',
    category: 'Spell',
    manaCost: 2,
    effect: 'Restore 4 HP to yourself.',
    flavor: 'Life renewed by radiant energy.'
  },
  {
    id: 'spl_004',
    name: 'Dispel',
    category: 'Spell',
    manaCost: 2,
    effect: 'Counter target Spell or Trap.',
    flavor: 'Magic undone by greater will.'
  },
  {
    id: 'spl_005',
    name: 'Fireball',
    category: 'Spell',
    manaCost: 3,
    effect: 'Deal 4 damage to target creature or 3 damage to player.',
    flavor: 'Destruction in its purest form.'
  },
  {
    id: 'spl_006',
    name: 'Dark Bargain',
    category: 'Spell',
    manaCost: 3,
    effect: 'Draw 3 cards, lose 3 HP.',
    flavor: 'Power demands sacrifice.'
  },
  {
    id: 'spl_007',
    name: 'Chain Lightning',
    category: 'Spell',
    manaCost: 4,
    effect: 'Deal 2 damage to target creature and 2 damage to another random creature.',
    flavor: 'Lightning never strikes just once.'
  },
  {
    id: 'spl_008',
    name: 'Resurrection',
    category: 'Spell',
    manaCost: 5,
    effect: 'Return target creature from graveyard to hand.',
    flavor: 'Death is not always the end.'
  },
  {
    id: 'spl_009',
    name: 'Cataclysm',
    category: 'Spell',
    manaCost: 7,
    effect: 'Destroy all creatures.',
    flavor: 'When the world must be remade.'
  },
  {
    id: 'spl_010',
    name: 'Time Warp',
    category: 'Spell',
    manaCost: 9,
    effect: 'Take an extra turn after this one.',
    flavor: 'Mastery over time itself.'
  },

  // ===== TRAP CARDS (8) =====
  {
    id: 'trp_001',
    name: 'Explosive Rune',
    category: 'Trap',
    manaCost: 1,
    effect: 'When opponent plays a creature, deal 2 damage to it.',
    flavor: 'The unwary trigger their own doom.'
  },
  {
    id: 'trp_002',
    name: 'Mana Drain',
    category: 'Trap',
    manaCost: 2,
    effect: 'When opponent plays a Spell, you gain mana equal to its cost.',
    flavor: 'Their power becomes yours.'
  },
  {
    id: 'trp_003',
    name: 'Mirror Force',
    category: 'Trap',
    manaCost: 3,
    effect: 'When opponent declares attack, destroy all attacking creatures.',
    flavor: 'Aggression meets its reflection.'
  },
  {
    id: 'trp_004',
    name: 'Dimensional Rift',
    category: 'Trap',
    manaCost: 3,
    effect: 'When opponent plays a creature with power 4+, exile it instead.',
    flavor: 'The powerful vanish into the void.'
  },
  {
    id: 'trp_005',
    name: 'Life Siphon',
    category: 'Trap',
    manaCost: 4,
    effect: 'When you take damage, opponent takes the same amount.',
    flavor: 'Pain shared is pain doubled.'
  },
  {
    id: 'trp_006',
    name: 'Cursed Ground',
    category: 'Trap',
    manaCost: 4,
    effect: 'When opponent gains mana, they lose 1 HP.',
    flavor: 'Every resource comes at a cost.'
  },
  {
    id: 'trp_007',
    name: 'Void Gate',
    category: 'Trap',
    manaCost: 6,
    effect: 'When opponent plays a Spell costing 5+ mana, counter it and deal 5 damage to them.',
    flavor: 'The greatest magics court the greatest risks.'
  },
  {
    id: 'trp_008',
    name: 'Judgment Day',
    category: 'Trap',
    manaCost: 8,
    effect: 'When your HP drops below 5, destroy all opponent creatures and gain 10 HP.',
    flavor: 'From the brink of defeat comes salvation.'
  }
];

// Helper function to get cards by category
function getCardsByCategory(category) {
  return CARDS.filter(card => card.category === category);
}

// Helper function to get card by ID
function getCardById(id) {
  return CARDS.find(card => card.id === id);
}

// Helper function to get cards by mana cost
function getCardsByManaCost(cost) {
  return CARDS.filter(card => card.manaCost === cost);
}

// Card statistics
const CARD_STATS = {
  total: CARDS.length,
  byCategory: {
    Attack: getCardsByCategory('Attack').length,
    Defense: getCardsByCategory('Defense').length,
    Spell: getCardsByCategory('Spell').length,
    Trap: getCardsByCategory('Trap').length
  }
};

// Export for Node.js, globals for browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CARDS, getCardsByCategory, getCardById, getCardsByManaCost, CARD_STATS };
}
