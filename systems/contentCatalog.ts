/** Original content catalogue for the Shattered Realms.
 * Entries are game data, not references to third-party game content.
 */
export type LootRarity='Common'|'Uncommon'|'Rare'|'Epic'|'Legendary'|'Mythic'|'Relic';
export type GearSlot='weapon'|'head'|'chest'|'hands'|'legs'|'feet'|'charm';
export type GearDefinition={id:string;name:string;slot:GearSlot;rarity:LootRarity;itemLevel:number;power:number;description:string;affixes:string[];classTags:string[]};
export type SkillDefinition={id:string;name:string;className:string;tree:'offense'|'defense'|'support'|'arcane';resourceCost:number;cooldown:number;description:string};
export type CreatureDefinition={id:string;name:string;kind:'beast'|'undead'|'humanoid'|'aberration'|'boss';region:string;level:number;role:string;signature:string;};
export type CraftingRecipe={id:string;name:string;profession:string;ingredients:Record<string,number>;output:Record<string,number>;requiredSkill:number};

export const CLASS_ARCHETYPES=[
 {id:'vanguard',name:'Vanguard',role:'Tank / frontline',primary:'Strength + Vigor',description:'Controls enemy pressure with guard breaks, banners and steadfast defenses.'},
 {id:'spellweaver',name:'Spellweaver',role:'Ranged magic DPS',primary:'Intelligence + Mind',description:'Shapes elemental currents into area control and focused burst.'},
 {id:'wildstalker',name:'Wildstalker',role:'Ranged / mobile DPS',primary:'Dexterity + Arcane',description:'Uses bows, traps, poisons and precision marks to control distance.'},
 {id:'oathkeeper',name:'Oathkeeper',role:'Healer / support',primary:'Faith + Vigor',description:'Restores allies, wards hostile magic and empowers coordinated groups.'},
 {id:'reaver',name:'Reaver',role:'Melee DPS',primary:'Strength + Endurance',description:'Trades safety for escalating pressure, heavy strikes and stagger.'},
 {id:'shadeblade',name:'Shadeblade',role:'Assassin / burst',primary:'Dexterity + Arcane',description:'Builds exposure and exploits openings with mobility and critical attacks.'},
 {id:'runecaller',name:'Runecaller',role:'Hybrid / control',primary:'Intelligence + Faith',description:'Combines sigils, bindings and elemental reactions to reshape encounters.'},
 {id:'warden',name:'Warden',role:'Defender / support',primary:'Vigor + Faith',description:'Protects a party through barriers, taunts and terrain-based control.'}
] as const;

export const GEAR_CATALOG:GearDefinition[]=[
 {id:'ashen-greatblade',name:'Ashen Greatblade',slot:'weapon',rarity:'Legendary',itemLevel:120,power:840,description:'A broad blade quenched in the embers of a fallen star.',affixes:['+Strength','Heavy attacks build poise damage','Critical strikes restore stamina'],classTags:['Vanguard','Reaver']},
 {id:'moonwell-katana',name:'Moonwell Katana',slot:'weapon',rarity:'Mythic',itemLevel:145,power:990,description:'A pale edge that hums when its bearer moves through mist.',affixes:['+Dexterity','Skill cooldown reduction','Bleed buildup'],classTags:['Shadeblade','Wildstalker']},
 {id:'rootheart-focus',name:'Rootheart Focus',slot:'weapon',rarity:'Epic',itemLevel:110,power:710,description:'A living catalyst threaded with amber roots.',affixes:['+Intelligence','+Faith','Spell critical chance'],classTags:['Spellweaver','Runecaller','Oathkeeper']},
 {id:'bastion-plate',name:'Bastion of the First Oath',slot:'chest',rarity:'Legendary',itemLevel:130,power:880,description:'Layered plate bearing the vows of an extinct guardian order.',affixes:['+Vigor','Damage reduction while guarding','Taunt duration'],classTags:['Vanguard','Warden']},
 {id:'mistweave-hood',name:'Mistweave Hood',slot:'head',rarity:'Rare',itemLevel:82,power:460,description:'Soft grey cloth woven with threads that scatter hostile enchantments.',affixes:['+Mind','Mana regeneration'],classTags:['Spellweaver','Runecaller']},
 {id:'emberstep-greaves',name:'Emberstep Greaves',slot:'feet',rarity:'Epic',itemLevel:105,power:690,description:'Greaves that leave brief sparks where they touch the ground.',affixes:['+Endurance','Dodge stamina cost reduction','Fire resistance'],classTags:['Reaver','Shadeblade']},
 {id:'charm-of-the-deep-root',name:'Charm of the Deep Root',slot:'charm',rarity:'Relic',itemLevel:160,power:1120,description:'A seed-shaped relic pulsing with a distant heartbeat.',affixes:['+All attributes','Healing received','World-boss damage'],classTags:['All']}
 {id:'oath-helm',name:'Helm of the First Oath',slot:'head',rarity:'Legendary',itemLevel:128,power:820,description:'A sealed helm worn by the first wardens.',affixes:['+Vigor','Guard strength'],classTags:['Vanguard','Warden']},
 {id:'oath-gauntlets',name:'Gauntlets of the First Oath',slot:'hands',rarity:'Legendary',itemLevel:126,power:790,description:'Articulated gauntlets etched with defensive vows.',affixes:['+Strength','Damage reduction while guarding'],classTags:['Vanguard','Warden']},
 {id:'oath-greaves',name:'Greaves of the First Oath',slot:'legs',rarity:'Legendary',itemLevel:127,power:805,description:'Heavy greaves built for an unbroken front line.',affixes:['+Endurance','Stamina recovery'],classTags:['Vanguard','Warden']},
 {id:'oath-mantle',name:'Mantle of the First Oath',slot:'feet',rarity:'Epic',itemLevel:124,power:760,description:'A warding mantle that anchors its wearer.',affixes:['+Vigor','Guard strength'],classTags:['Vanguard','Warden']},
 {id:'oath-signet',name:'Signet of the First Oath',slot:'charm',rarity:'Legendary',itemLevel:130,power:850,description:'A signet bearing the oath of the first guardian.',affixes:['+Faith','Healing received'],classTags:['All']},
 {id:'moonwell-katana',name:'Moonwell Katana',slot:'weapon',rarity:'Mythic',itemLevel:145,power:990,description:'A pale edge that hums when its bearer moves through mist.',affixes:['+Dexterity','Skill cooldown reduction','Critical chance'],classTags:['Shadeblade','Wildstalker']},
 {id:'moonwell-hood',name:'Hood of the Moonwell',slot:'head',rarity:'Epic',itemLevel:138,power:810,description:'A moon-silk hood that bends hostile spells aside.',affixes:['+Mind','Critical chance'],classTags:['Spellweaver','Shadeblade']},
 {id:'moonwell-wraps',name:'Wraps of the Moonwell',slot:'hands',rarity:'Legendary',itemLevel:140,power:835,description:'Flexible wraps threaded with lunar runes.',affixes:['+Dexterity','Skill cooldown reduction'],classTags:['Shadeblade','Wildstalker']},
 {id:'moonwell-boots',name:'Boots of the Moonwell',slot:'feet',rarity:'Epic',itemLevel:136,power:790,description:'Quiet boots that leave no trace across still water.',affixes:['+Endurance','Stamina recovery'],classTags:['Shadeblade','Wildstalker']},
 {id:'moonwell-charm',name:'Charm of the Moonwell',slot:'charm',rarity:'Legendary',itemLevel:142,power:870,description:'A crescent charm holding a drop of moonlit water.',affixes:['+Intelligence','Critical chance'],classTags:['All']},
 {id:'moonwell-band',name:'Band of the Moonwell',slot:'legs',rarity:'Rare',itemLevel:134,power:745,description:'A woven band that steadies the wearer through swift movement.',affixes:['+Dexterity','Focus regeneration'],classTags:['Shadeblade','Wildstalker']},
 {id:'rootheart-robe',name:'Robe of the Rootheart',slot:'chest',rarity:'Legendary',itemLevel:154,power:930,description:'Living bark-fiber cloth shaped by the heartwood springs.',affixes:['+Vigor','Healing received'],classTags:['Oathkeeper','Warden']},
 {id:'rootheart-gloves',name:'Gloves of the Rootheart',slot:'hands',rarity:'Epic',itemLevel:150,power:880,description:'Gloves that channel restorative sap through the palms.',affixes:['+Faith','Healing received'],classTags:['Oathkeeper','Runecaller']},
 {id:'rootheart-sandals',name:'Sandals of the Rootheart',slot:'feet',rarity:'Epic',itemLevel:148,power:850,description:'Soft sandals that draw strength from living ground.',affixes:['+Endurance','Stamina recovery'],classTags:['Oathkeeper','Warden']},
 {id:'rootheart-loop',name:'Loop of the Rootheart',slot:'head',rarity:'Legendary',itemLevel:152,power:900,description:'A living circlet that shelters the bearer from harm.',affixes:['+Mind','Healing received'],classTags:['Oathkeeper','Warden']}

];

export const SKILL_CATALOG:SkillDefinition[]=[
 {id:'cinderfall-cleave',name:'Cinderfall Cleave',className:'Vanguard',tree:'offense',resourceCost:24,cooldown:8,description:'A broad arc that deals heavy physical damage and fractures enemy poise.'},
 {id:'ironroot-stance',name:'Ironroot Stance',className:'Vanguard',tree:'defense',resourceCost:18,cooldown:16,description:'Brace behind a living ward, reducing incoming damage and resisting stagger.'},
 {id:'star-lance',name:'Star Lance',className:'Spellweaver',tree:'offense',resourceCost:32,cooldown:6,description:'Launch a focused bolt that pierces a line of enemies.'},
 {id:'glacial-prison',name:'Glacial Prison',className:'Spellweaver',tree:'arcane',resourceCost:42,cooldown:22,description:'Create a frost field that slows and briefly roots lesser foes.'},
 {id:'verdant-mending',name:'Verdant Mending',className:'Oathkeeper',tree:'support',resourceCost:35,cooldown:12,description:'Restore an ally and grant a short-lived protective bloom.'},
 {id:'eclipse-mark',name:'Eclipse Mark',className:'Shadeblade',tree:'offense',resourceCost:20,cooldown:10,description:'Mark a target; the next precision strike consumes the mark for bonus damage.'},
 {id:'thornwake-volley',name:'Thornwake Volley',className:'Wildstalker',tree:'offense',resourceCost:26,cooldown:9,description:'Fire a fan of thorn-tipped arrows that apply a stacking wound.'},
 {id:'rune-snare',name:'Rune Snare',className:'Runecaller',tree:'arcane',resourceCost:30,cooldown:18,description:'Place a sigil that detonates when an enemy crosses its boundary.'},
 {id:'bulwark-pulse',name:'Bulwark Pulse',className:'Warden',tree:'support',resourceCost:28,cooldown:20,description:'Send a protective wave through nearby allies and draw hostile attention.'}
];

export const CREATURE_CATALOG:CreatureDefinition[]=[
 {id:'mireglass-stalker',name:'Mireglass Stalker',kind:'beast',region:'Greenwake Rootlands',level:8,role:'Ambusher',signature:'Mirror-step pounce'},
 {id:'hollow-bell-keeper',name:'Hollow Bell-Keeper',kind:'undead',region:'Lantern Archive',level:22,role:'Elite caster',signature:'Resonant silence'},
 {id:'cinderbound-veteran',name:'Cinderbound Veteran',kind:'humanoid',region:'Cinderreach Expanse',level:35,role:'Shield captain',signature:'Ashen formation'},
 {id:'rootheart-drake',name:'Rootheart Drake',kind:'boss',region:'Heartwood Caldera',level:60,role:'World boss',signature:'Root-breath eruption and arena-wide wing sweep'},
 {id:'the-unmoored-king',name:'The Unmoored King',kind:'boss',region:'Drowned Crown',level:85,role:'Raid final boss',signature:'Tide inversion and spectral court'}
];

export const AFFIX_POOL=[
 {id:'of-the-tempest',name:'of the Tempest',effect:'Lightning damage and shock buildup',tier:'offense'},
 {id:'of-the-deep-root',name:'of the Deep Root',effect:'Maximum health and healing received',tier:'defense'},
 {id:'of-the-last-light',name:'of the Last Light',effect:'Resource regeneration after elite kills',tier:'utility'},
 {id:'of-the-hollow-star',name:'of the Hollow Star',effect:'Critical chance against marked targets',tier:'offense'},
 {id:'of-still-water',name:'of Still Water',effect:'Damage reduction while channeling',tier:'defense'},
 {id:'of-the-wayfarer',name:'of the Wayfarer',effect:'Movement speed and exploration rewards',tier:'utility'}
] as const;

export const CRAFTING_RECIPES:CraftingRecipe[]=[
 {id:'temper-ashen-edge',name:'Temper Ashen Edge',profession:'Weapon Smithing',ingredients:{'iron-shard':8,'ember-dust':3},output:{'tempered-ashen-edge':1},requiredSkill:10},
 {id:'rootheart-tonic',name:'Brew Rootheart Tonic',profession:'Alchemy',ingredients:{'greenwake-herb':5,'clearwater-vial':1},output:{'rootheart-tonic':2},requiredSkill:5},
 {id:'rune-of-warding',name:'Etch Rune of Warding',profession:'Runecraft',ingredients:{'rune-fragment':4,'silver-thread':2},output:{'rune-of-warding':1},requiredSkill:15},
 {id:'mistweave-cloak',name:'Stitch Mistweave Cloak',profession:'Tailoring',ingredients:{'mist-silk':6,'moon-thread':2},output:{'mistweave-cloak':1},requiredSkill:12}
];

export const WORLD_REGIONS=[
 {id:'greenwake-rootlands',name:'Greenwake Rootlands',recommendedLevel:1,biome:'Ancient forest',activities:['Story quests','Field bosses','Gathering','Caverns']},
 {id:'lantern-archive',name:'The Lantern Archive',recommendedLevel:20,biome:'Forgotten library',activities:['Puzzle dungeon','Elite patrols','Relic hunts']},
 {id:'cinderreach-expanse',name:'Cinderreach Expanse',recommendedLevel:35,biome:'Volcanic badlands',activities:['World events','Forge materials','Strongholds']},
 {id:'drowned-crown',name:'Drowned Crown',recommendedLevel:70,biome:'Sunken gothic coast',activities:['Raid wings','Tidal world boss','Abyssal gathering']},
 {id:'heartwood-caldera',name:'Heartwood Caldera',recommendedLevel:60,biome:'Living crater',activities:['World boss','Mythic dungeon','Seasonal events']}
] as const;

export const GAMEPLAY_LOOPS=[
 {id:'adventure',name:'Adventure loop',steps:'Explore → discover a landmark → complete an encounter → claim a reward → unlock a route.'},
 {id:'buildcraft',name:'Buildcraft loop',steps:'Earn gear → compare affixes → equip a build → test skills → refine your loadout.'},
 {id:'craft',name:'Crafting loop',steps:'Gather materials → learn a recipe → craft or temper → trade or equip the result.'},
 {id:'group',name:'Group loop',steps:'Form a party → select roles → clear mechanics → distribute rewards → improve group strategy.'},
 {id:'endgame',name:'Endgame loop',steps:'Raise difficulty → pursue targeted loot → complete challenges → earn seasonal cosmetics and titles.'}
] as const;
