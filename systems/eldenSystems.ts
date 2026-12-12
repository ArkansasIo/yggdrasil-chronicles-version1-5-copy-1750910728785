/** Original dark-fantasy action-RPG systems for Yggdrasil Chronicles.
 * Inspired by broad genre mechanics; all setting, names and content are original.
 */
export type Attribute = 'vigor'|'mind'|'endurance'|'strength'|'dexterity'|'intelligence'|'faith'|'arcane';
export type DamageType = 'physical'|'magic'|'fire'|'lightning'|'holy'|'frost'|'poison'|'bleed';
export type WeaponCategory = 'dagger'|'straight-sword'|'greatsword'|'colossal'|'curved-sword'|'katana'|'twinblade'|'axe'|'hammer'|'spear'|'halberd'|'reaper'|'fist'|'claw'|'bow'|'staff'|'seal';
export interface WeaponMastery { id:string; name:string; category:WeaponCategory; baseDamage:number; damageType:DamageType; scaling:Partial<Record<Attribute,number>>; requirements:Partial<Record<Attribute,number>>; skill:string; upgradePath:'standard'|'somber'|'ancient'; maxUpgrade:number; }
export interface AshArt { id:string; name:string; weaponCategories:WeaponCategory[]; fpCost:number; affinity:string; description:string; }
export interface SpellArt { id:string; name:string; school:'sorcery'|'incantation'; fpCost:number; requirement:Partial<Record<Attribute,number>>; damageType:DamageType; description:string; }
export interface BossEncounter { id:string; name:string; region:string; level:number; health:number; poise:number; phases:{name:string;threshold:number;mechanics:string[]}[]; rewards:string[]; }
export interface RegionNode { id:string; name:string; recommendedLevel:number; biome:string; sites:string[]; gracePoints:string[]; fieldBosses:string[]; }
export const ATTRIBUTES: {id:Attribute;label:string;effect:string}[] = [
{id:'vigor',label:'Vigor',effect:'Maximum health and fire resistance.'},{id:'mind',label:'Mind',effect:'Focus points and skill capacity.'},{id:'endurance',label:'Endurance',effect:'Stamina, equip load and poise.'},{id:'strength',label:'Strength',effect:'Heavy weapon scaling and physical power.'},{id:'dexterity',label:'Dexterity',effect:'Agility, finesse scaling and cast speed.'},{id:'intelligence',label:'Intelligence',effect:'Arcane arts and spell potency.'},{id:'faith',label:'Faith',effect:'Oaths, restoration and sacred arts.'},{id:'arcane',label:'Arcane',effect:'Discovery, occult scaling and affliction buildup.'}
];
export const WEAPONS:WeaponMastery[] = [
{id:'ashen-greatblade',name:'Ashen Greatblade',category:'greatsword',baseDamage:142,damageType:'physical',scaling:{strength:0.8,dexterity:0.35},requirements:{strength:24,dexterity:12},skill:'Cinderfall Cleave',upgradePath:'standard',maxUpgrade:25},
{id:'moonlit-katana',name:'Moonlit Katana',category:'katana',baseDamage:108,damageType:'magic',scaling:{dexterity:0.65,intelligence:0.55},requirements:{dexterity:18,intelligence:16},skill:'Pale Horizon',upgradePath:'somber',maxUpgrade:10},
{id:'pilgrim-seal',name:'Pilgrim Seal',category:'seal',baseDamage:42,damageType:'holy',scaling:{faith:0.9},requirements:{faith:18},skill:'Oath of Mending',upgradePath:'somber',maxUpgrade:10},
{id:'gravewarden-hammer',name:'Gravewarden Maul',category:'hammer',baseDamage:176,damageType:'physical',scaling:{strength:0.95},requirements:{strength:30,endurance:16},skill:'Tombquake',upgradePath:'standard',maxUpgrade:25},
{id:'thornbow',name:'Thornwake Bow',category:'bow',baseDamage:96,damageType:'physical',scaling:{dexterity:0.75},requirements:{dexterity:20},skill:'Briar Volley',upgradePath:'standard',maxUpgrade:25},
{id:'starfall-staff',name:'Starfall Staff',category:'staff',baseDamage:38,damageType:'magic',scaling:{intelligence:1},requirements:{intelligence:24},skill:'Falling Constellation',upgradePath:'somber',maxUpgrade:10}
];
export const WEAPON_ARTS:AshArt[] = [
{id:'cinderfall',name:'Cinderfall Cleave',weaponCategories:['greatsword','colossal','axe'],fpCost:18,affinity:'Flame',description:'A committed sweeping strike that releases a short cone of embers.'},
{id:'pale-horizon',name:'Pale Horizon',weaponCategories:['katana','curved-sword','straight-sword'],fpCost:14,affinity:'Keen / Frost',description:'A quick draw slash followed by a delayed frost arc.'},
{id:'stonewall',name:'Stonewall Stance',weaponCategories:['straight-sword','greatsword','hammer'],fpCost:10,affinity:'Heavy',description:'Brace against an incoming hit, then counter with a guard-break.'},
{id:'briar-volley',name:'Briar Volley',weaponCategories:['bow'],fpCost:12,affinity:'Poison',description:'Loose a rapid spread of thornbound arrows.'},
{id:'tombquake',name:'Tombquake',weaponCategories:['hammer','colossal','axe'],fpCost:22,affinity:'Heavy',description:'Drive the weapon into the ground to stagger nearby foes.'}
];
export const SPELLS:SpellArt[] = [
{id:'comet-of-dusk',name:'Comet of Dusk',school:'sorcery',fpCost:24,requirement:{intelligence:28},damageType:'magic',description:'A focused astral projectile with high stance pressure.'},
{id:'mending-light',name:'Mending Light',school:'incantation',fpCost:30,requirement:{faith:22},damageType:'holy',description:'Restore a portion of health to the caster and nearby allies.'},
{id:'storm-lance',name:'Storm Lance',school:'incantation',fpCost:18,requirement:{faith:16},damageType:'lightning',description:'Hurl a lightning spear that can interrupt charging enemies.'},
{id:'grave-mist',name:'Grave Mist',school:'sorcery',fpCost:20,requirement:{intelligence:20,arcane:12},damageType:'frost',description:'Create a lingering chill field that builds frostbite.'},
{id:'ember-vow',name:'Ember Vow',school:'incantation',fpCost:16,requirement:{faith:18},damageType:'fire',description:'Temporarily strengthen fire damage for the party.'}
];
export const REGIONS:RegionNode[] = [
{id:'greenwake',name:'Greenwake March',recommendedLevel:1,biome:'Golden grasslands and ruined keeps',sites:['Hollow Crown Gate','Mossbell Village','The Sunken Watch'],gracePoints:['Wayfarer’s Rest','Old Crown Road'],fieldBosses:['The Briarbound Warden','Ashmaw the Exiled']},
{id:'glassmere',name:'Glassmere Basin',recommendedLevel:35,biome:'Flooded academy ruins and mirror lakes',sites:['Lumen Archive','Drowned Belfry','Mirror Causeway'],gracePoints:['Scholar’s Lantern','Stillwater Steps'],fieldBosses:['The Pale Astrologer','Mirror-Eater Serpent']},
{id:'redscar',name:'Redscar Expanse',recommendedLevel:65,biome:'Crimson badlands and volcanic fissures',sites:['Cinder Maw','Broken Sun Basilica','Wyrmglass Quarry'],gracePoints:['Scorched Pilgrim Camp','Emberfall Overlook'],fieldBosses:['Crownless Drake','The Furnace Saint']},
{id:'hollowdeep',name:'The Hollowdeep',recommendedLevel:90,biome:'Underground root sea and forgotten cities',sites:['Rootbound Throne','Sable Aqueduct','The Quiet Necropolis'],gracePoints:['Rootheart Sanctuary','Silent Descent'],fieldBosses:['Elder of the Last Root','The Nameless Choir']}
];
export const BOSSES:BossEncounter[] = [
{id:'briar-warden',name:'The Briarbound Warden',region:'Greenwake March',level:12,health:4200,poise:85,phases:[{name:'Thorn Guard',threshold:100,mechanics:['Wide cleave; roll through the weapon arc','Root snare telegraph; leave marked ground']},{name:'Briar Ascendant',threshold:45,mechanics:['Adds thornlings at arena edge','Charged slam creates radial roots']}],rewards:['Warden’s Thornblade','2,400 runes','Briar Sigil']},
{id:'pale-astrologer',name:'The Pale Astrologer',region:'Glassmere Basin',level:42,health:18500,poise:60,phases:[{name:'Astral Study',threshold:100,mechanics:['Three-beam star pattern','Punish long cast recovery']},{name:'Falling Firmament',threshold:50,mechanics:['Arena-wide meteor markers','Destroy mirror pylons to weaken shield']}],rewards:['Pale Star Staff','9,800 runes','Memory of the Glass Sky']},
{id:'crownless-drake',name:'Crownless Drake',region:'Redscar Expanse',level:72,health:46000,poise:140,phases:[{name:'Ashen Flight',threshold:100,mechanics:['Stay near hind legs during breath sweep','Watch tail follow-up']},{name:'Molten Descent',threshold:35,mechanics:['Lava pools persist after landing','Break wing poise to ground the drake']}],rewards:['Drakeheart Core','28,000 runes','Crownless Scale']},
{id:'last-root',name:'Elder of the Last Root',region:'The Hollowdeep',level:100,health:98000,poise:180,phases:[{name:'Rootbound',threshold:100,mechanics:['Root pillars divide the arena','Strike glowing growths to stagger']},{name:'The Quiet End',threshold:40,mechanics:['Healing pulses invert into damage zones','Party members must split to sever root links']}],rewards:['Elder Root Relic','75,000 runes','Oath of the Deep']}
];
export const STATUS_EFFECTS = [
{name:'Hemorrhage',type:'burst',buildUp:100,description:'At threshold, deal a burst of damage based on target maximum health.'},
{name:'Frostbite',type:'debuff',buildUp:100,description:'Burst damage followed by reduced damage negation.'},
{name:'Poison',type:'damage-over-time',buildUp:100,description:'Deals gradual damage until the timer expires.'},
{name:'Scarlet Rot',type:'damage-over-time',buildUp:120,description:'Severe long-duration damage; rare cures required.'},
{name:'Sleep',type:'control',buildUp:100,description:'Temporarily disables susceptible enemies.'},
{name:'Madness',type:'control',buildUp:100,description:'Disrupts focus and deals burst damage to vulnerable targets.'}
] as const;
export const COVENANTS = [
{name:'Keepers of the First Ember',goal:'Defend waystones and escort pilgrims.',reward:'Flameguard armor and cooperative ward incantations.'},
{name:'The Veiled Constellation',goal:'Recover lost star charts and defeat astral bosses.',reward:'Sorcery catalysts and intelligence-focused talismans.'},
{name:'The Rootbound Pact',goal:'Explore the deep roots and cleanse corrupted groves.',reward:'Nature seals, restorative arts and rot resistance.'},
{name:'The Red Oath',goal:'Challenge rival champions and invade hostile territories.',reward:'Duelist weapons, gestures and PvP cosmetics.'}
];
export const MULTIPLAYER_MODES = [
{name:'Co-op Summons',party:'1 host + up to 3 allies',rules:'Use a Wayfarer Sigil at a summoning pool; boss defeat or host defeat ends the session.'},
{name:'Duel Arenas',party:'1v1 or 2v2',rules:'Level and weapon-upgrade brackets; healing flask limits; ranked seasons.'},
{name:'World Invasions',party:'1 invader vs host party',rules:'Invasion only in opted-in regions; level and gear normalization.'},
{name:'Guild Expeditions',party:'Up to 8 players',rules:'Shared objectives, contribution rewards and weekly expedition bosses.'},
{name:'World Bosses',party:'Up to 16 players',rules:'Public event scaling, role-agnostic combat and personal reward rolls.'}
];
export const PROGRESSION = [
{name:'Leveling',detail:'Spend runes at a Resting Beacon. Attribute cost rises with level; respec consumes a rare Rebirth Tear.'},
{name:'Resting Beacons',detail:'Rest, refill flasks, memorize arts, level attributes and respawn after defeat.'},
{name:'Flask Charges',detail:'Find Golden Seeds to add charges and Sacred Tears to improve healing potency.'},
{name:'Weapon Tempering',detail:'Standard arms use Forge Shards to +25; unique arms use Ancient Shards to +10.'},
{name:'Spirit Companions',detail:'Collect spirit echoes, upgrade them with Grave Ash, and summon in marked PvE encounters.'},
{name:'Mount & Traversal',detail:'Unlock a spectral mount for open-world travel, mounted combat and spirit springs.'},
{name:'Memory Relics',detail:'Defeat major bosses to earn a memory; exchange it for a signature weapon or spell.'},
{name:'New Game Cycle',detail:'Begin a higher-cycle journey with stronger enemies, retained discoveries and unique rewards.'}
];
export function runeCost(level:number):number { const n=Math.max(1,Math.floor(level)); return Math.floor(100 + 0.55*n*n*n + 12*n*n); }
export function weaponAttackRating(weapon:WeaponMastery,stats:Partial<Record<Attribute,number>>,upgrade=0):number {
 const scaling=Object.entries(weapon.scaling).reduce((sum,[key,coefficient])=>sum+(Math.max(1,stats[key as Attribute]||1)*Number(coefficient)),0);
 return Math.round(weapon.baseDamage*(1+Math.max(0,Math.min(weapon.maxUpgrade,upgrade))*0.035)+scaling*8);
}
export function meetsRequirements(weapon:WeaponMastery,stats:Partial<Record<Attribute,number>>):boolean {
 return Object.entries(weapon.requirements).every(([key,value])=>(stats[key as Attribute]||0)>=Number(value));
}
export function equipmentLoadStatus(load:number,capacity:number):'Light'|'Medium'|'Heavy'|'Overloaded' {
 const ratio=capacity>0?load/capacity:1;
 return ratio<0.3?'Light':ratio<0.7?'Medium':ratio<=1?'Heavy':'Overloaded';
}
export function mitigationAfterDefense(rawDamage:number,defense:number):number {
 const reduction=Math.max(0,Math.min(0.85,defense/(defense+100)));
 return Math.max(1,Math.round(rawDamage*(1-reduction)));
}
