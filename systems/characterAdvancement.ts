/** Character progression extensions: talismans, gear advancement, gathering and loot.
 * Pure local rules. A production MMO must validate rolls and inventory mutations server-side.
 */
export const ADVANCEMENT_STORAGE_KEY='yggdrasil.character-advancement.v1';
export const TALISMAN_SLOTS = ['Crown','Heart','Memory','Oath','Hunt','Flame','Tide','Root','Eclipse'] as const;
export type TalismanSlot = typeof TALISMAN_SLOTS[number];
export type TalismanRarity = 'Uncommon'|'Rare'|'Epic'|'Legendary'|'Mythic';
export type Talisman = {id:string;name:string;slot:TalismanSlot;rarity:TalismanRarity;itemLevel:number;power:number;stats:Record<string,number>;effect:string};
export type GearAdvancement = {temperRank:number;masterworkRank:number;quality:number};
export type GatheringProfession = 'Herbalism'|'Mining'|'Logging';
export type ProfessionProgress = Record<GatheringProfession,{level:number;experience:number;gathered:number}>;
export type AdvancementState = {schemaVersion:1;talismans:Partial<Record<TalismanSlot,Talisman>>;gear:Record<string,GearAdvancement>;profession:ProfessionProgress;materials:Record<string,number>;};
export const TALISMAN_CATALOG:Talisman[]=[
 {id:'crown-of-embers',name:'Crown of Embers',slot:'Crown',rarity:'Legendary',itemLevel:120,power:180,stats:{intelligence:14,critical:5},effect:'Spell critical hits kindle a small ember ward.'},
 {id:'heart-of-the-deep-root',name:'Heart of the Deep Root',slot:'Heart',rarity:'Mythic',itemLevel:160,power:240,stats:{vigor:18,healing:8},effect:'Taking a heavy hit grants brief regeneration.'},
 {id:'memory-of-the-first-light',name:'Memory of First Light',slot:'Memory',rarity:'Epic',itemLevel:95,power:125,stats:{mind:12,focus:6},effect:'Restore focus after an elite encounter.'},
 {id:'oath-knot',name:'Oath-Knot of the Last Guard',slot:'Oath',rarity:'Legendary',itemLevel:135,power:195,stats:{faith:15,guard:7},effect:'Guarding an ally strengthens your next ward.'},
 {id:'hunters-eye',name:'Hunter’s Glass Eye',slot:'Hunt',rarity:'Rare',itemLevel:75,power:90,stats:{dexterity:10,accuracy:4},effect:'Marked creatures take increased precision damage.'},
 {id:'cinder-seal',name:'Cinder Seal',slot:'Flame',rarity:'Epic',itemLevel:105,power:145,stats:{strength:9,fire:8},effect:'Heavy attacks build additional stagger.'},
 {id:'tide-pearl',name:'Pearl of the Drowned Crown',slot:'Tide',rarity:'Rare',itemLevel:82,power:98,stats:{vigor:8,resistance:5},effect:'Improves resistance to slowing effects.'},
 {id:'root-sigil',name:'Rootbound Sigil',slot:'Root',rarity:'Legendary',itemLevel:128,power:188,stats:{endurance:12,health:7},effect:'Dodging through an attack restores stamina.'},
 {id:'eclipse-shard',name:'Shard of the Unmoored Eclipse',slot:'Eclipse',rarity:'Mythic',itemLevel:170,power:260,stats:{allAttributes:5,critical:6},effect:'Elite takedowns briefly empower all attributes.'}
];
export const GATHERING_PROFESSIONS:GatheringProfession[]=['Herbalism','Mining','Logging'];
export const CRAFTING_PROFESSIONS=['Weapon Smithing','Armorsmithing','Tailoring','Leatherworking','Alchemy','Runecraft','Jewelcrafting','Cooking'] as const;
export const createAdvancementState=():AdvancementState=>({
 schemaVersion:1,talismans:{},gear:{},
 profession:{Herbalism:{level:1,experience:0,gathered:0},Mining:{level:1,experience:0,gathered:0},Logging:{level:1,experience:0,gathered:0}},
 materials:{'greenwake-herb':0,'iron-ore':0,'heartwood-log':0}
});
export function normalizeAdvancementState(raw:any):AdvancementState {
 const base=createAdvancementState();if(!raw||typeof raw!=='object')return base;
 const profession={...base.profession,...(raw.profession||{})};
 (Object.keys(profession) as GatheringProfession[]).forEach(k=>{const p=profession[k]||base.profession[k];profession[k]={level:Math.max(1,Math.min(100,Math.floor(Number(p.level)||1))),experience:Math.max(0,Math.floor(Number(p.experience)||0)),gathered:Math.max(0,Math.floor(Number(p.gathered)||0))};});
 return {schemaVersion:1,talismans:{...(raw.talismans||{})},gear:{...(raw.gear||{})},profession,materials:{...base.materials,...(raw.materials||{})}};
}
export const professionXpToNext=(level:number)=>100+Math.max(1,level)*Math.max(1,level)*15;
export function gatherResource(state:AdvancementState,profession:GatheringProfession,amount=1):AdvancementState {
 const safe=Math.max(1,Math.min(20,Math.floor(amount)||1)),p={...state.profession[profession]};
 const resource=profession==='Herbalism'?'greenwake-herb':profession==='Mining'?'iron-ore':'heartwood-log';
 p.experience+=safe*20;p.gathered+=safe;
 while(p.level<100&&p.experience>=professionXpToNext(p.level)){p.experience-=professionXpToNext(p.level);p.level++;}
 return {...state,profession:{...state.profession,[profession]:p},materials:{...state.materials,[resource]:(state.materials[resource]||0)+safe}};
}
export function equipTalisman(state:AdvancementState,talismanId:string):AdvancementState {
 const talisman=TALISMAN_CATALOG.find(x=>x.id===talismanId);if(!talisman)return state;
 return {...state,talismans:{...state.talismans,[talisman.slot]:talisman}};
}
export function unequipTalisman(state:AdvancementState,slot:TalismanSlot):AdvancementState {
 const talismans={...state.talismans};delete talismans[slot];return {...state,talismans};
}
export function talismanPower(state:AdvancementState):number{return Object.values(state.talismans).reduce((n,t)=>n+(t?.power||0),0);}
export function advanceGear(state:AdvancementState,gearId:string,kind:'temper'|'masterwork'):{state:AdvancementState;ok:boolean;message:string} {
 if(!gearId)return {state,ok:false,message:'Choose a gear item first.'};
 const prior=state.gear[gearId]||{temperRank:0,masterworkRank:0,quality:0};
 const rank=kind==='temper'?prior.temperRank:prior.masterworkRank;
 const cap=kind==='temper'?12:8;
 if(rank>=cap)return {state,ok:false,message:'This advancement track is already at maximum rank.'};
 const cost=kind==='temper'?{ 'iron-shard':5+rank*2,'ember-dust':2+rank}:{'iron-shard':8+rank*3,'rune-fragment':2+rank};
 const missing=Object.entries(cost).find(([id,n])=>(state.materials[id]||0)<n);
 if(missing)return {state,ok:false,message:'Missing '+missing[0].replace(/-/g,' ')+'.'};
 const materials={...state.materials};Object.entries(cost).forEach(([id,n])=>materials[id]-=n);
 const next={...prior,[kind==='temper'?'temperRank':'masterworkRank']:rank+1,quality:prior.quality+1};
 return {state:{...state,materials,gear:{...state.gear,[gearId]:next}},ok:true,message:gearId+' advanced: '+kind+' rank '+(rank+1)+'.'};
}
export type LootRoll={id:string;name:string;rarity:string;itemLevel:number;power:number;affixes:string[]};
export function rollLootTable(tableLevel:number,seededRandom:()=>number=Math.random):LootRoll {
 const level=Math.max(1,Math.min(720,Math.floor(tableLevel)||1));
 const roll=seededRandom();const rarity=roll>.995?'Mythic':roll>.96?'Legendary':roll>.82?'Epic':roll>.55?'Rare':'Uncommon';
 const bases=['Wayfarer’s','Ashen','Rootbound','Moonlit','Drowned','Cinderforged'];
 const types=['Blade','Mantle','Charm','Focus','Greaves','Signet'];
 const pick=(a:string[])=>a[Math.min(a.length-1,Math.floor(Math.max(0,Math.min(.999999,seededRandom()))*a.length))];
 const name=pick(bases)+' '+pick(types),power=Math.floor(level*(4.5+(seededRandom()*2.5)));
 const affixes=['Vigor','Strength','Dexterity','Intelligence','Faith','Critical Chance','Stamina Recovery'];
 return {id:'loot-'+Math.floor(seededRandom()*1e9).toString(36),name,rarity,itemLevel:level,power,affixes:[pick(affixes),pick(affixes)]};
}
