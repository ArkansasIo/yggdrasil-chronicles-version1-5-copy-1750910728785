import {rollLootTable,type LootRoll} from './characterAdvancement';
import {GEAR_CATALOG} from './contentCatalog';
export const REWARD_STORAGE_KEY='yggdrasil.encounter-rewards.v1';
export type EncounterReward={id:string;name:string;kind:'dungeon'|'raid'|'trial';level:number;partySize:string;description:string;currency:number;lootCount:number;lootPool:string[];weekly?:boolean};
export const ENCOUNTER_REWARDS:EncounterReward[]=[
 {id:'mireglass-hollow',name:'Mireglass Hollow',kind:'dungeon',level:15,partySize:'2–4',description:'Track the glass-backed predator through a drowned forest shrine.',currency:120,lootCount:1,lootPool:['emberstep-greaves','mistweave-hood']},
 {id:'lantern-archive',name:'The Lantern Archive',kind:'dungeon',level:30,partySize:'2–4',description:'Break the bell-keeper’s silence wards and reclaim the sealed stacks.',currency:180,lootCount:1,lootPool:['mistweave-hood','rootheart-focus']},
 {id:'cinder-vault',name:'Cinder Vault',kind:'dungeon',level:45,partySize:'2–4',description:'Survive the furnace galleries and defeat the Cinderbound Veteran.',currency:240,lootCount:2,lootPool:['ashen-greatblade','emberstep-greaves']},
 {id:'rootheart-caldera',name:'Rootheart Caldera',kind:'dungeon',level:60,partySize:'2–4',description:'Challenge the drake inside a living volcanic crater.',currency:320,lootCount:2,lootPool:['rootheart-focus','charm-of-the-deep-root']},
 {id:'drowned-court',name:'Court of the Drowned Crown',kind:'raid',level:90,partySize:'8–12',description:'A multi-wing raid against the spectral court beneath the black tide.',currency:900,lootCount:3,lootPool:['bastion-plate','moonwell-katana','charm-of-the-deep-root'],weekly:true},
 {id:'eclipse-sanctum',name:'Eclipse Sanctum',kind:'raid',level:120,partySize:'8–12',description:'A final trial of coordination, positioning and phase mastery.',currency:1400,lootCount:4,lootPool:['moonwell-katana','rootheart-focus','oath-signet','charm-of-the-deep-root'],weekly:true},
 {id:'rootbound-gauntlet',name:'Rootbound Gauntlet',kind:'trial',level:75,partySize:'6–8',description:'A timed sequence of escalating elite encounters.',currency:500,lootCount:2,lootPool:['oath-gauntlets','oath-greaves','moonwell-wraps']}
];
export type RewardClaim={encounterId:string;claimKey:string;claimedAt:number;currency:number;loot:LootRoll[]};
export type RewardState={schemaVersion:1;currency:number;claims:Record<string,RewardClaim>;loot:LootRoll[]};
export const createRewardState=():RewardState=>({schemaVersion:1,currency:0,claims:{},loot:[]});
export function normalizeRewardState(raw:any):RewardState {
 const base=createRewardState();if(!raw||typeof raw!=='object')return base;
 return {schemaVersion:1,currency:Math.max(0,Math.floor(Number(raw.currency)||0)),claims:raw.claims&&typeof raw.claims==='object'?raw.claims:{},loot:Array.isArray(raw.loot)?raw.loot.slice(-100):[]};
}
export function getEncounterClaimKey(encounter:EncounterReward,now=Date.now()):string {
 if(!encounter.weekly)return encounter.id;
 const date=new Date(now);date.setUTCHours(0,0,0,0);
 const day=(date.getUTCDay()+6)%7;date.setUTCDate(date.getUTCDate()-day+3);
 const firstThursday=new Date(Date.UTC(date.getUTCFullYear(),0,4));
 const firstDay=(firstThursday.getUTCDay()+6)%7;firstThursday.setUTCDate(firstThursday.getUTCDate()-firstDay+3);
 const week=1+Math.round((date.getTime()-firstThursday.getTime())/604800000);
 return 'weekly:'+encounter.id+':'+date.getUTCFullYear()+'-W'+String(week).padStart(2,'0');
}
export function hasClaimedEncounterReward(state:RewardState,encounter:EncounterReward,now=Date.now()):boolean {
 const key=getEncounterClaimKey(encounter,now);
 if(state.claims[key])return true;
 const legacy=state.claims[encounter.id];
 if(!legacy)return false;
 return !encounter.weekly||getEncounterClaimKey(encounter,legacy.claimedAt)===key;
}
function rollEncounterGear(encounter:EncounterReward,random:()=>number):LootRoll {
 const roll=Math.max(0,Math.min(0.999999,random()));
 const itemId=encounter.lootPool[Math.floor(roll*encounter.lootPool.length)];
 const item=GEAR_CATALOG.find(entry=>entry.id===itemId);
 if(!item)return rollLootTable(encounter.level,random);
 return {id:'drop-'+Math.floor(Math.max(0,random())*1e12).toString(36),name:item.name,rarity:item.rarity,itemLevel:item.itemLevel,power:item.power,affixes:item.affixes.slice(0,2)};
}
export function claimEncounterReward(state:RewardState,encounterId:string,random:()=>number=Math.random,now=Date.now()):{state:RewardState;ok:boolean;message:string;claim?:RewardClaim} {
 const encounter=ENCOUNTER_REWARDS.find(x=>x.id===encounterId);
 if(!encounter)return {state,ok:false,message:'Encounter reward not found.'};
 const claimKey=getEncounterClaimKey(encounter,now);
 if(hasClaimedEncounterReward(state,encounter,now))return {state,ok:false,message:encounter.weekly?'This weekly reward has already been claimed.':'This encounter reward has already been claimed.'};
 const loot=Array.from({length:encounter.lootCount},()=>rollEncounterGear(encounter,random));
 const claim:RewardClaim={encounterId,claimKey,claimedAt:now,currency:encounter.currency,loot};
 return {state:{...state,currency:state.currency+encounter.currency,claims:{...state.claims,[claimKey]:claim},loot:[...state.loot,...loot].slice(-100)},ok:true,message:'Reward claimed: '+encounter.currency+' crowns and '+loot.length+' encounter-specific gear drop(s).',claim};
}

export type GearSet={id:string;name:string;pieces:string[];twoPiece:string;fourPiece:string;sixPiece?:string};
export const GEAR_SETS:GearSet[]=[
 {id:'first-oath',name:'Regalia of the First Oath',pieces:['bastion-plate','oath-helm','oath-gauntlets','oath-greaves','oath-mantle','oath-signet'],twoPiece:'Guard strength +5%.',fourPiece:'Successful blocks restore 2% maximum stamina.',sixPiece:'Gain +8 personal guard; party-wide ward effects require multiplayer combat.'},
 {id:'moonwell',name:'Vestments of the Moonwell',pieces:['moonwell-katana','moonwell-hood','moonwell-wraps','moonwell-boots','moonwell-charm','moonwell-band'],twoPiece:'Critical chance +3%.',fourPiece:'Weapon art cooldown is reduced by 20%.',sixPiece:'Weapon art damage increases by 8%; marked-target effects remain a future mechanic.'},
 {id:'rootheart',name:'Reliquary of the Rootheart',pieces:['rootheart-focus','rootheart-robe','rootheart-gloves','rootheart-sandals','charm-of-the-deep-root','rootheart-loop'],twoPiece:'Healing done +4%.',fourPiece:'Overhealing creates a brief protective bloom.',sixPiece:'Healing power increases by another 8%; revive wards require party combat.'}
];
export function getSetBonus(set:GearSet,equippedIds:string[]):{count:number;bonuses:string[]} {
 const count=set.pieces.filter(id=>equippedIds.includes(id)).length;
 const bonuses:string[]=[];if(count>=2)bonuses.push(set.twoPiece);if(count>=4)bonuses.push(set.fourPiece);if(count>=6&&set.sixPiece)bonuses.push(set.sixPiece);
 return {count,bonuses};
}
