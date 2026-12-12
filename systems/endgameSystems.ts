import {GEAR_CATALOG,type GearDefinition,type LootRarity} from './contentCatalog';
export type Profession={id:string;name:string;kind:'crafting'|'gathering';description:string;};
export const PROFESSIONS:Profession[]=[
{id:'alchemy',name:'Alchemy',kind:'crafting',description:'Potions, elixirs and combat tonics.'},
{id:'blacksmithing',name:'Blacksmithing',kind:'crafting',description:'Weapons, plate armor and metal components.'},
{id:'leatherworking',name:'Leatherworking',kind:'crafting',description:'Leather armor, straps and ranged gear.'},
{id:'tailoring',name:'Tailoring',kind:'crafting',description:'Cloth armor, bags and enchanted fabrics.'},
{id:'jewelcrafting',name:'Jewelcrafting',kind:'crafting',description:'Rings, gems, charms and socketed relics.'},
{id:'enchanting',name:'Enchanting',kind:'crafting',description:'Disenchant gear and bind magical properties.'},
{id:'inscription',name:'Inscription',kind:'crafting',description:'Runes, glyphs, scrolls and sigils.'},
{id:'cooking',name:'Cooking',kind:'crafting',description:'Meals, feasts and long-duration buffs.'},
{id:'herbalism',name:'Herbalism',kind:'gathering',description:'Harvest medicinal and arcane plants.'},
{id:'mining',name:'Mining',kind:'gathering',description:'Extract ore, crystals and forge minerals.'},
{id:'skinning',name:'Skinning',kind:'gathering',description:'Recover hides, scales and monster reagents.'}
];
export const TALISMAN_SLOTS=Array.from({length:9},(_,i)=>({id:'talisman-'+(i+1),name:'Talisman '+(i+1)}));
export type Enhancement={temperRank:number;masterworkRank:number;};
export type EndgameState={schemaVersion:1;materials:Record<string,number>;professionSkill:Record<string,number>;enhancements:Record<string,Enhancement>;talismans:Record<string,string>;loot:Record<string,number>;};
export const ENDGAME_STORAGE_KEY='yggdrasil.endgame.v1';
export function createEndgameState():EndgameState{return {schemaVersion:1,materials:{'iron-shard':12,'ember-dust':6,'rune-fragment':6,'greenwake-herb':8,'moon-thread':4},professionSkill:Object.fromEntries(PROFESSIONS.map(p=>[p.id,1])),enhancements:{},talismans:{},loot:{}};}
export function normalizeEndgameState(raw:any):EndgameState{const base=createEndgameState();if(!raw||typeof raw!=='object')return base;return {...base,...raw,materials:{...base.materials,...(raw.materials||{})},professionSkill:{...base.professionSkill,...(raw.professionSkill||{})},enhancements:{...(raw.enhancements||{})},talismans:{...(raw.talismans||{})},loot:{...(raw.loot||{})}};}
const rarityWeights:{rarity:LootRarity;weight:number}[]=[{rarity:'Common',weight:42},{rarity:'Uncommon',weight:27},{rarity:'Rare',weight:17},{rarity:'Epic',weight:9},{rarity:'Legendary',weight:4},{rarity:'Mythic',weight:0.8},{rarity:'Relic',weight:0.2}];
export function rollLoot(random:()=>number=Math.random):GearDefinition {
 const roll=Math.max(0,Math.min(.999999,random()))*100;let cursor=0;let rarity:LootRarity='Common';
 for(const entry of rarityWeights){cursor+=entry.weight;if(roll<cursor){rarity=entry.rarity;break;}}
 const pool=GEAR_CATALOG.filter(g=>g.rarity===rarity);const candidates=pool.length?pool:GEAR_CATALOG;
 return candidates[Math.floor(Math.max(0,Math.min(.999999,random()))*candidates.length)];
}
export function claimLoot(state:EndgameState,item:GearDefinition):EndgameState{return {...state,loot:{...state.loot,[item.id]:(state.loot[item.id]||0)+1}};}
export function temperItem(state:EndgameState,itemId:string):{state:EndgameState;ok:boolean;message:string}{
 const item=GEAR_CATALOG.find(g=>g.id===itemId);if(!item)return {state,ok:false,message:'Unknown item.'};
 const current=state.enhancements[itemId]||{temperRank:0,masterworkRank:0};if(current.temperRank>=12)return {state,ok:false,message:'Temper rank cap reached.'};
 const shardCost=3+current.temperRank*2,emberCost=1+Math.floor(current.temperRank/3);
 if((state.materials['iron-shard']||0)<shardCost||(state.materials['ember-dust']||0)<emberCost)return {state,ok:false,message:'Not enough iron shards or ember dust.'};
 return {state:{...state,materials:{...state.materials,'iron-shard':state.materials['iron-shard']-shardCost,'ember-dust':state.materials['ember-dust']-emberCost},enhancements:{...state.enhancements,[itemId]:{...current,temperRank:current.temperRank+1}}},ok:true,message:item.name+' tempered to +'+(current.temperRank+1)+'.'};
}
export function masterworkItem(state:EndgameState,itemId:string):{state:EndgameState;ok:boolean;message:string}{
 const item=GEAR_CATALOG.find(g=>g.id===itemId);if(!item)return {state,ok:false,message:'Unknown item.'};
 const current=state.enhancements[itemId]||{temperRank:0,masterworkRank:0};if(current.temperRank<4)return {state,ok:false,message:'Temper to +4 before masterworking.'};if(current.masterworkRank>=4)return {state,ok:false,message:'Masterwork rank cap reached.'};
 const cost=5+current.masterworkRank*5;if((state.materials['rune-fragment']||0)<cost)return {state,ok:false,message:'Not enough rune fragments.'};
 return {state:{...state,materials:{...state.materials,'rune-fragment':state.materials['rune-fragment']-cost},enhancements:{...state.enhancements,[itemId]:{...current,masterworkRank:current.masterworkRank+1}}},ok:true,message:item.name+' masterworked to rank '+(current.masterworkRank+1)+'.'};
}
export function equipTalisman(state:EndgameState,slotId:string,itemId:string|null):EndgameState{
 if(!TALISMAN_SLOTS.some(s=>s.id===slotId))return state;
 const talismans={...state.talismans};if(itemId)talismans[slotId]=itemId;else delete talismans[slotId];return {...state,talismans};
}
export function gatherMaterial(state:EndgameState,professionId:string,random:()=>number=Math.random):{state:EndgameState;ok:boolean;message:string}{
 const drops:Record<string,string[]>={herbalism:['greenwake-herb','moon-thread'],mining:['iron-shard','ember-dust','rune-fragment'],skinning:['hide-scrap','drake-scale']};
 const pool=drops[professionId];if(!pool)return {state,ok:false,message:'Gathering profession not found.'};
 const skill=(state.professionSkill[professionId]||1);const item=pool[Math.floor(Math.max(0,Math.min(.999999,random()))*pool.length)];const amount=1+(random()<Math.min(.75,skill/100)?1:0);
 return {state:{...state,materials:{...state.materials,[item]:(state.materials[item]||0)+amount},professionSkill:{...state.professionSkill,[professionId]:skill+1}},ok:true,message:'Gathered '+amount+' '+item.replace(/-/g,' ')+'.'};
}
