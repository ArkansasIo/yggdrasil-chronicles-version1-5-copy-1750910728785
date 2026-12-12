import {GEAR_CATALOG} from './contentCatalog';
export const RAID_STORAGE_KEY='yggdrasil.raid-progression.v1';
export type RaidRole='tank'|'healer'|'damage'|'support';
export type RaidCounter='dodge'|'guard'|'interrupt'|'cleanse';
export type RaidBoss={id:string;name:string;title:string;description:string;level:number;phases:string[];mechanics:{name:string;counter:RaidCounter;warning:string}[];};
export type RaidWing={id:string;name:string;objective:string;bosses:RaidBoss[];};
export type RaidDefinition={id:string;name:string;recommendedLevel:number;partySize:string;description:string;wings:RaidWing[];};
const boss=(id:string,name:string,title:string,description:string,level:number,mechanics:RaidBoss['mechanics']):RaidBoss=>({id,name,title,description,level,phases:level>=100?['Opening','Eclipse Shift','Final Assault']:['Opening','Final Assault'],mechanics});
export const RAID_BOSS_LOOT:Record<string,string[]>={
 'court-warden':['bastion-plate','oath-helm'], 'bell-of-depths':['moonwell-band','rootheart-focus'],
 'court-magister':['moonwell-katana','moonwell-hood'], 'drowned-champion':['oath-gauntlets','oath-greaves'],
 'abyss-herald':['charm-of-the-deep-root','moonwell-charm'], 'drowned-sovereign':['oath-signet','rootheart-loop'],
 'ash-sentinel':['ashen-greatblade','oath-mantle'], 'choir-keeper':['moonwell-wraps','moonwell-boots'],
 'sun-custodian':['emberstep-greaves','bastion-plate'], 'moon-custodian':['moonwell-katana','moonwell-charm'],
 'eclipse-avatar':['rootheart-focus','rootheart-robe'], 'starless-regent-boss':['oath-signet','rootheart-loop']
};
export function getRaidLootName(itemId:string):string{return GEAR_CATALOG.find(item=>item.id===itemId)?.name||itemId;}
export const RAIDS:RaidDefinition[]=[
 {id:'drowned-court',name:'Court of the Drowned Crown',recommendedLevel:90,partySize:'8–12',description:'Descend beneath the black tide and break the drowned monarch’s pact.',wings:[
  {id:'tidebound-galleries',name:'I • Tidebound Galleries',objective:'Break the tide seals and clear the royal guard.',bosses:[
   boss('court-warden','Warden of the Undertow','Tide Seal Guardian','A plated sentinel commands crushing waves.',90,[{name:'Undertow Sweep',counter:'dodge',warning:'A broad current sweeps across the arena.'},{name:'Anchorfall',counter:'guard',warning:'The warden raises its anchor for a crushing blow.'}]),
   boss('bell-of-depths','The Bell Below','Abyssal Resonator','A living bell summons pressure from the deep.',92,[{name:'Pressure Hymn',counter:'interrupt',warning:'The bell begins channeling a pressure hymn.'},{name:'Drowning Chime',counter:'cleanse',warning:'A curse mark spreads across the raid.'}])
  ]},
  {id:'sunken-throne','name':'II • Sunken Throne',objective:'Silence the court magisters and shatter the royal ward.',bosses:[
   boss('court-magister','Magister Veyra','Mistress of the Black Tide','A spellblade bends water into blades.',94,[{name:'Tidal Script',counter:'interrupt',warning:'Veyra channels a tidal spell.'},{name:'Mirror Flood',counter:'dodge',warning:'Reflected waves cross the chamber.'}]),
   boss('drowned-champion','Champion of the Last Oath','Royal Executioner','The champion punishes unguarded formations.',96,[{name:'Execution Arc',counter:'guard',warning:'The champion winds up a heavy execution strike.'},{name:'Blackwater Brand',counter:'cleanse',warning:'A spreading brand weakens the party.'}])
  ]},
  {id:'crown-abyss','name':'III • Crown of the Abyss',objective:'Defeat the royal herald and the drowned sovereign.',bosses:[
   boss('abyss-herald','Herald of the Drowned Crown','Crown Herald','A winged herald guards the monarch’s final seal.',98,[{name:'Rift Dive',counter:'dodge',warning:'The herald vanishes above the arena.'},{name:'Abyssal Invocation',counter:'interrupt',warning:'The herald invokes the abyss.'}]),
   boss('drowned-sovereign','The Drowned Sovereign','Final Raid Guardian','The monarch shifts between tide and shadow.',100,[{name:'Sovereign Crush',counter:'guard',warning:'The sovereign gathers force for a throne-shattering blow.'},{name:'Black Tide Plague',counter:'cleanse',warning:'A raid-wide tide plague takes hold.'},{name:'Eclipse Deluge',counter:'dodge',warning:'A final arena-wide deluge approaches.'}])
  ]}
 ]},
 {id:'eclipse-sanctum',name:'Eclipse Sanctum',recommendedLevel:120,partySize:'8–12',description:'Climb the eclipsed sanctuary and defeat the starless regent.',wings:[
  {id:'ashen-approach',name:'I • Ashen Approach',objective:'Secure the outer sanctum and extinguish its ward beacons.',bosses:[
   boss('ash-sentinel','Ashen Gate Sentinel','Sanctum Gatekeeper','A colossal sentinel guards the first eclipse seal.',120,[{name:'Cinder Sweep',counter:'dodge',warning:'Burning ash sweeps the platform.'},{name:'Gatebreaker',counter:'guard',warning:'The sentinel raises its greatblade.'}]),
   boss('choir-keeper','Keeper of the Silent Choir','Choir Warden','A masked cantor weaponizes silence.',122,[{name:'Mute Canticle',counter:'interrupt',warning:'The keeper channels a raid-wide silence.'},{name:'Hollow Note',counter:'cleanse',warning:'A silence sigil attaches to the party.'}])
  ]},
  {id:'eclipse-engine','name':'II • Eclipse Engine',objective:'Disrupt the engine conduits and defeat its twin custodians.',bosses:[
   boss('sun-custodian','Custodian of the Last Sun','Solar Custodian','A radiant guardian burns through defenses.',124,[{name:'Solar Lance',counter:'dodge',warning:'A focused lance marks the arena.'},{name:'Radiant Rupture',counter:'guard',warning:'A radiant shockwave is about to land.'}]),
   boss('moon-custodian','Custodian of the Hollow Moon','Lunar Custodian','A lunar shade binds targets with gravity.',126,[{name:'Gravity Well',counter:'cleanse',warning:'A gravity bind grips the party.'},{name:'Moonfall',counter:'interrupt',warning:'The custodian channels a falling moon.'}])
  ]},
  {id:'starless-regent','name':'III • Starless Regent',objective:'Break the regent’s eclipse shield and end the eternal night.',bosses:[
   boss('eclipse-avatar','Avatar of the Long Night','Eclipse Avatar','An avatar of darkness tests every raid role.',128,[{name:'Nightfall Rush',counter:'dodge',warning:'The avatar rushes through the raid.'},{name:'Starless Chant',counter:'interrupt',warning:'A starless chant begins.'}]),
   boss('starless-regent-boss','The Starless Regent','Final Raid Guardian','The regent commands the eclipse engine itself.',130,[{name:'Regent’s Verdict',counter:'guard',warning:'The regent prepares a devastating verdict.'},{name:'Eclipse Rot',counter:'cleanse',warning:'Eclipse rot spreads through the party.'},{name:'Totality',counter:'dodge',warning:'Totality consumes the entire arena.'}])
  ]}
 ]}
];
export type RaidBossProgress={attempts:number;successes:number;defeated:boolean;};
export type RaidRun={raidId:string;role:RaidRole;wingIndex:number;bossIndex:number;bossProgress:Record<string,RaidBossProgress>;partySize:number;morale:number;startedAt:number;completed:boolean;log:string[];lootDrops:string[];partyHealth:number;tankThreat:number;bossPhase:number;healingDone:number;};
export type RaidState={schemaVersion:1;runs:Record<string,RaidRun>;activeRaidId:string|null};
export const createRaidState=():RaidState=>({schemaVersion:1,runs:{},activeRaidId:null});
export function normalizeRaidState(raw:any):RaidState{
 const base=createRaidState();if(!raw||typeof raw!=='object')return base;
 const runs:Record<string,RaidRun>={};
 if(raw.runs&&typeof raw.runs==='object')Object.entries(raw.runs).forEach(([id,value]:[string,any])=>{
  const raid=RAIDS.find(r=>r.id===id);if(!raid||!value||typeof value!=='object')return;
  const bossIds=raid.wings.flatMap(w=>w.bosses.map(b=>b.id));
  const progress:Record<string,RaidBossProgress>={};
  bossIds.forEach(bid=>{const p=value.bossProgress?.[bid];progress[bid]={attempts:Math.max(0,Math.floor(Number(p?.attempts)||0)),successes:Math.max(0,Math.floor(Number(p?.successes)||0)),defeated:!!p?.defeated};});
  const wi=Math.max(0,Math.min(raid.wings.length-1,Math.floor(Number(value.wingIndex)||0)));
  const bi=Math.max(0,Math.min(raid.wings[wi].bosses.length-1,Math.floor(Number(value.bossIndex)||0)));
  runs[id]={raidId:id,role:['tank','healer','damage','support'].includes(value.role)?value.role:'damage',wingIndex:wi,bossIndex:bi,bossProgress:progress,partySize:Math.max(8,Math.min(12,Math.floor(Number(value.partySize)||8))),morale:Math.max(0,Math.min(100,Number.isFinite(Number(value.morale))?Number(value.morale):100)),startedAt:Number(value.startedAt)||Date.now(),completed:!!value.completed,log:Array.isArray(value.log)?value.log.slice(0,40):[],lootDrops:Array.isArray(value.lootDrops)?value.lootDrops.filter((itemId:string)=>GEAR_CATALOG.some(item=>item.id===itemId)).slice(-60):[],partyHealth:Math.max(0,Math.min(100,Number.isFinite(Number(value.partyHealth))?Number(value.partyHealth):100)),tankThreat:Math.max(0,Math.floor(Number(value.tankThreat)||0)),bossPhase:Math.max(0,Math.floor(Number(value.bossPhase)||0)),healingDone:Math.max(0,Math.floor(Number(value.healingDone)||0))};
 });
 const active=typeof raw.activeRaidId==='string'&&runs[raw.activeRaidId]&&!runs[raw.activeRaidId].completed?raw.activeRaidId:null;
 return {schemaVersion:1,runs,activeRaidId:active};
}
export function startRaid(state:RaidState,raidId:string,role:RaidRole,partySize=8,now=Date.now()):{state:RaidState;ok:boolean;message:string}{
 const raid=RAIDS.find(r=>r.id===raidId);if(!raid)return {state,ok:false,message:'Raid not found.'};
 if(state.activeRaidId&&state.runs[state.activeRaidId]&&!state.runs[state.activeRaidId].completed)return {state,ok:false,message:'Complete or abandon the active raid first.'};
 const size=Math.max(8,Math.min(12,Math.floor(partySize)));
 const prior=state.runs[raidId];
 if(prior&&!prior.completed){
  const resumed:RaidRun={...prior,role,partySize:size,morale:Math.max(35,prior.morale),partyHealth:Math.max(35,prior.partyHealth),log:['Raid checkpoint resumed: '+raid.name+'. Current wing '+(prior.wingIndex+1)+'.',...prior.log].slice(0,40)};
  return {state:{...state,runs:{...state.runs,[raidId]:resumed},activeRaidId:raidId},ok:true,message:'Raid checkpoint resumed.'};
 }
 const progress:Record<string,RaidBossProgress>={};raid.wings.forEach(w=>w.bosses.forEach(b=>progress[b.id]={attempts:0,successes:0,defeated:false}));
 const run:RaidRun={raidId,role,wingIndex:0,bossIndex:0,bossProgress:progress,partySize:size,morale:100,startedAt:now,completed:false,log:['Raid formed: '+raid.name+'. Role: '+role+'. Party size: '+size+'.'],lootDrops:[],partyHealth:100,tankThreat:0,bossPhase:0,healingDone:0};
 return {state:{...state,runs:{...state.runs,[raidId]:run},activeRaidId:raidId},ok:true,message:'Raid expedition formed.'};
}
export function getActiveRaidBoss(run:RaidRun):RaidBoss|undefined{const raid=RAIDS.find(r=>r.id===run.raidId);return raid?.wings[run.wingIndex]?.bosses[run.bossIndex];}
export function resolveRaidMechanic(state:RaidState,action:RaidCounter):{state:RaidState;ok:boolean;message:string;bossDefeated?:boolean;wingCleared?:boolean;raidCompleted?:boolean;wiped?:boolean}{
 const id=state.activeRaidId,run=id?state.runs[id]:undefined,raid=RAIDS.find(r=>r.id===id),boss=run?getActiveRaidBoss(run):undefined;
 if(!run||!raid||!boss||run.completed)return {state,ok:false,message:'No active raid encounter.'};
 const progress=run.bossProgress[boss.id]||{attempts:0,successes:0,defeated:false};if(progress.defeated)return {state,ok:false,message:'This guardian is already defeated.'};
 const mechanic=boss.mechanics[progress.attempts%boss.mechanics.length];const success=mechanic.counter===action;
 const roleBonus=run.role==='tank'&&action==='guard'?8:run.role==='healer'&&action==='cleanse'?8:run.role==='support'&&action==='interrupt'?8:run.role==='damage'&&action==='dodge'?8:0;
 const successes=progress.successes+(success?1:0),attempts=progress.attempts+1;
 const defeated=successes>=3;
 const morale=Math.max(0,Math.min(100,run.morale+(success?roleBonus+6:-18)));
 const partyDamage=success?3:run.role==='tank'&&action==='guard'?5:15;
 const partyHeal=success&&run.role==='healer'&&action==='cleanse'?18:0;
 const partyHealth=Math.max(0,Math.min(100,run.partyHealth-partyDamage+partyHeal));
 const tankThreat=run.tankThreat+(run.role==='tank'&&action==='guard'&&success?25:run.role==='damage'&&success?8:0);
 const healingDone=run.healingDone+partyHeal;
 const bossPhase=successes>=2?Math.min(boss.phases.length-1,1):0;
 const nextProgress={attempts,successes,defeated};
 const dropPool=defeated?(RAID_BOSS_LOOT[boss.id]||[]):[];
 const drop=dropPool.length?dropPool[Math.floor(Math.random()*dropPool.length)]:undefined;
 let wingIndex=run.wingIndex,bossIndex=run.bossIndex,completed=false;
 if(defeated){const lastBoss=bossIndex===raid.wings[wingIndex].bosses.length-1;if(lastBoss){wingIndex++;bossIndex=0;if(wingIndex>=raid.wings.length)completed=true;}else bossIndex++;}
 const nextRun:RaidRun={...run,wingIndex:completed?run.wingIndex:wingIndex,bossIndex:completed?run.bossIndex:bossIndex,bossProgress:{...run.bossProgress,[boss.id]:nextProgress},morale,partyHealth,tankThreat,healingDone,bossPhase,completed,lootDrops:drop?[...run.lootDrops,drop].slice(-60):run.lootDrops,log:[(success?'Mechanic answered correctly: ':'Mechanic failed: ')+mechanic.name+'. '+(defeated?'Guardian defeated.':'')+(drop?' Loot: '+getRaidLootName(drop)+'.':success?successes+'/3 successful mechanics.':'Party morale -18.'),...run.log].slice(0,40)};
 const wiped=morale<=0||partyHealth<=0;
 const nextState={...state,runs:{...state.runs,[id]:nextRun],activeRaidId:completed||wiped?null:id};
 return {state:nextState,ok:true,message:(success?'Correct response. ':'Incorrect response. ')+(defeated?'Boss defeated.':successes+'/3 successful responses required.')+(wiped?' Party morale or party health depleted; raid wiped. Resume from the current checkpoint.':''),bossDefeated:defeated,wingCleared:defeated&&bossIndex===raid.wings[run.wingIndex].bosses.length-1,raidCompleted:completed,wiped};
}
export function abandonRaid(state:RaidState):RaidState{
 const id=state.activeRaidId,run=id?state.runs[id]:undefined;if(!id||!run)return state;
 return {...state,activeRaidId:null,runs:{...state.runs,[id]:{...run,log:['Raid abandoned. Your local checkpoint progress is retained.',...run.log].slice(0,40)}}};
}
