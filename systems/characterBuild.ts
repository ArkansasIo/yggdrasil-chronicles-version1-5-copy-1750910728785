import {GEAR_CATALOG,type GearDefinition} from './contentCatalog';
import {GEAR_SETS,getSetBonus} from './encounterRewards';
import type {ArmoryState} from './gameEconomy';
import type {AdvancementState} from './characterAdvancement';

export type BuildStats={strength:number;dexterity:number;vigor:number;endurance:number;intelligence:number;mind:number;faith:number;arcane:number;critical:number;guard:number;healing:number;fire:number;resistance:number;accuracy:number;health:number;focus:number;stamina:number;damage:number;power:number;blockStaminaRestore:number;cooldownReduction:number;skillDamage:number;overhealShield:number};
export type ActiveSetBonus={setId:string;name:string;pieces:number;bonuses:string[]};
const ATTRIBUTES=['strength','dexterity','vigor','endurance','intelligence','mind','faith','arcane'] as const;
const emptyStats=():BuildStats=>({strength:10,dexterity:10,vigor:10,endurance:10,intelligence:10,mind:10,faith:10,arcane:10,critical:0,guard:0,healing:0,fire:0,resistance:0,accuracy:0,health:0,focus:0,stamina:0,damage:0,power:0,blockStaminaRestore:0,cooldownReduction:0,skillDamage:0,overhealShield:0});
function addStat(stats:BuildStats,key:string,value:number){const normalized=key.toLowerCase();if(normalized in stats)(stats as any)[normalized]+=(Number.isFinite(value)?value:0);}
export function applyGearAffix(stats:BuildStats,affix:string){
 const match=affix.match(/^\\s*\\+\\s*(\\d+(?:\\.\\d+)?)\\s*([a-z ]+)\\s*$/i);
 if(match){addStat(stats,match[2].trim(),Number(match[1]));return;}
 const named=affix.match(/^\\s*\\+?\\s*([a-z ]+)\\s*:\\s*(\\d+(?:\\.\\d+)?)\\s*$/i);
 if(named){addStat(stats,named[1].trim(),Number(named[2]));return;}
 const key=affix.toLowerCase();
 const attribute=key.match(/^\\+(strength|dexterity|vigor|endurance|intelligence|mind|faith|arcane)$/);
 if(attribute){addStat(stats,attribute[1],2);return;}
 if(key.includes('all attributes')){ATTRIBUTES.forEach(attribute=>addStat(stats,attribute,1));return;}
 if(key.includes('critical')){stats.critical+=3;return;}
 if(key.includes('fire resistance')){stats.resistance+=4;return;}
 if(key.includes('healing')){stats.healing+=3;return;}
 if(key.includes('stamina')){stats.stamina+=5;return;}
 if(key.includes('mana')||key.includes('focus')){stats.focus+=5;return;}
 if(key.includes('damage reduction')||key.includes('guard')){stats.guard+=3;return;}
 if(key.includes('bleed')||key.includes('poison')||key.includes('shock')){stats.damage+=2;}
}

export function calculateCharacterBuild(armory:ArmoryState,advancement:AdvancementState):{stats:BuildStats;gearPower:number;talismanPower:number;activeSets:ActiveSetBonus[];equippedItems:GearDefinition[]}{
 const stats=emptyStats();
 const equippedItems=Object.values(armory.equipped).map(id=>GEAR_CATALOG.find(item=>item.id===id)).filter((item):item is GearDefinition=>!!item);
 const equippedIds=Object.values(armory.equipped).filter((id):id is string=>!!id);
 let gearPower=0;
 equippedItems.forEach(item=>{
  gearPower+=item.power;
  item.affixes.forEach(affix=>applyGearAffix(stats,affix));
  const upgrade=advancement.gear[item.id];
  if(upgrade){gearPower+=Math.round(item.power*upgrade.quality*.015);stats.damage+=upgrade.temperRank*0.5+upgrade.masterworkRank;}
 });
 let talismanPower=0;
 Object.values(advancement.talismans).forEach(talisman=>{
  if(!talisman)return;
  talismanPower+=talisman.power;
  Object.entries(talisman.stats).forEach(([key,value])=>{if(key==='allAttributes')ATTRIBUTES.forEach(attribute=>addStat(stats,attribute,value));else addStat(stats,key,value);});
 });
 const activeSets=GEAR_SETS.map(set=>{const result=getSetBonus(set,equippedIds);return {setId:set.id,name:set.name,pieces:result.count,bonuses:result.bonuses};}).filter(set=>set.pieces>0);
 activeSets.forEach(set=>{
  if(set.setId==='first-oath'){if(set.pieces>=2)stats.guard+=5;if(set.pieces>=4)stats.blockStaminaRestore+=2;if(set.pieces>=6)stats.guard+=8;}
  if(set.setId==='moonwell'){if(set.pieces>=2)stats.critical+=3;if(set.pieces>=4)stats.cooldownReduction+=10;if(set.pieces>=6)stats.skillDamage+=8;}
  if(set.setId==='rootheart'){if(set.pieces>=2)stats.healing+=4;if(set.pieces>=4)stats.overhealShield+=5;if(set.pieces>=6)stats.healing+=8;}
 });
 stats.power=gearPower+talismanPower;
 return {stats,gearPower,talismanPower,activeSets,equippedItems};
}
