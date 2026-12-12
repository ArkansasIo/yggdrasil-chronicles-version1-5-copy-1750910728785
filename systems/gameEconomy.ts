import {CRAFTING_RECIPES,GEAR_CATALOG,type GearDefinition,type CraftingRecipe} from './contentCatalog';
export const ARMORY_STORAGE_KEY='yggdrasil.armory.v1';
export type OwnedItem={id:string;quantity:number;rolls:string[]};
export type ArmoryState={schemaVersion:1;items:Record<string,OwnedItem>;equipped:Partial<Record<GearDefinition['slot'],string>>;materials:Record<string,number>;craftingSkill:Record<string,number>;craftedCount:number};
export const STARTER_MATERIALS:Record<string,number>={'iron-shard':20,'ember-dust':8,'greenwake-herb':12,'clearwater-vial':4,'rune-fragment':8,'silver-thread':6,'mist-silk':8,'moon-thread':4};
export function createArmoryState():ArmoryState {
 const items:Record<string,OwnedItem>={};
 GEAR_CATALOG.forEach(item=>{items[item.id]={id:item.id,quantity:1,rolls:[...item.affixes]};});
 return {schemaVersion:1,items,equipped:{},materials:{...STARTER_MATERIALS},craftingSkill:{'Weapon Smithing':10,Alchemy:5,Runecraft:15,Tailoring:12},craftedCount:0};
}
export function normalizeArmoryState(raw:any):ArmoryState {
 const base=createArmoryState();
 if(!raw||typeof raw!=='object')return base;
 return {schemaVersion:1,items:{...base.items,...(raw.items||{})},equipped:{...(raw.equipped||{})},materials:{...base.materials,...(raw.materials||{})},craftingSkill:{...base.craftingSkill,...(raw.craftingSkill||{})},craftedCount:Math.max(0,Number(raw.craftedCount)||0)};
}
export function getGear(id:string):GearDefinition|undefined{return GEAR_CATALOG.find(x=>x.id===id);}
export function equipGear(state:ArmoryState,itemId:string):ArmoryState {
 const item=getGear(itemId),owned=state.items[itemId];
 if(!item||!owned||owned.quantity<1)return state;
 return {...state,equipped:{...state.equipped,[item.slot]:itemId}};
}
export function unequipSlot(state:ArmoryState,slot:GearDefinition['slot']):ArmoryState {
 const equipped={...state.equipped};delete equipped[slot];return {...state,equipped};
}
export function gearPower(state:ArmoryState):number {
 return Object.values(state.equipped).reduce((sum,id)=>sum+(getGear(id||'')?.power||0),0);
}
export function canCraft(state:ArmoryState,recipe:CraftingRecipe):boolean {
 if((state.craftingSkill[recipe.profession]||0)<recipe.requiredSkill)return false;
 return Object.entries(recipe.ingredients).every(([id,count])=>(state.materials[id]||0)>=count);
}
export function craftRecipe(state:ArmoryState,recipeId:string):{state:ArmoryState;ok:boolean;message:string} {
 const recipe=CRAFTING_RECIPES.find(x=>x.id===recipeId);
 if(!recipe)return {state,ok:false,message:'Recipe not found.'};
 if(!canCraft(state,recipe))return {state,ok:false,message:'Missing materials or profession skill.'};
 const materials={...state.materials},items={...state.items};
 Object.entries(recipe.ingredients).forEach(([id,count])=>{materials[id]-=count;});
 Object.entries(recipe.output).forEach(([id,count])=>{const prior=items[id];items[id]={id,quantity:(prior?.quantity||0)+count,rolls:prior?.rolls||[]};});
 const skill={...state.craftingSkill,[recipe.profession]:(state.craftingSkill[recipe.profession]||0)+1};
 return {state:{...state,materials,items,craftingSkill:skill,craftedCount:state.craftedCount+1},ok:true,message:'Crafted '+recipe.name+'.'};
}
export function salvageGear(state:ArmoryState,itemId:string):{state:ArmoryState;ok:boolean;message:string} {
 const gear=getGear(itemId),owned=state.items[itemId];
 if(!gear||!owned||owned.quantity<1)return {state,ok:false,message:'Item is not in your inventory.'};
 if(Object.values(state.equipped).includes(itemId))return {state,ok:false,message:'Unequip this item before salvaging it.'};
 const items={...state.items};
 if(owned.quantity===1)delete items[itemId];else items[itemId]={...owned,quantity:owned.quantity-1};
 const materials={...state.materials,'iron-shard':(state.materials['iron-shard']||0)+Math.max(1,Math.floor(gear.itemLevel/25))};
 return {state:{...state,items,materials},ok:true,message:'Salvaged '+gear.name+'.'};
}
export function rollGearAffixes(state:ArmoryState,itemId:string,cost=100):{state:ArmoryState;ok:boolean;message:string} {
 const gear=getGear(itemId),owned=state.items[itemId];
 if(!gear||!owned||owned.quantity<1)return {state,ok:false,message:'Item not found.'};
 const pool=['of-the-tempest','of-the-deep-root','of-the-last-light','of-the-hollow-star','of-still-water','of-the-wayfarer'];
 const current=owned.rolls[owned.rolls.length-1]||'';
 const next=pool[(pool.indexOf(current)+1+pool.length)%pool.length];
 return {state:{...state,items:{...state.items,[itemId]:{...owned,rolls:[...owned.rolls.slice(0,-1),next]}}},ok:true,message:'Affix changed to '+next+'.'};
}
