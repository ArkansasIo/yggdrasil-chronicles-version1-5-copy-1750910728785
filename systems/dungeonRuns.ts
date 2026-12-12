export const DUNGEON_RUN_STORAGE_KEY='yggdrasil.dungeon-runs.v1';
export type DungeonAction='fight'|'interact'|'disarm'|'defend';
export type DungeonRoom={id:string;name:string;type:'combat'|'objective'|'hazard'|'boss';objective:string;requiredAction:DungeonAction;target:number;enemy:string;};
export type DungeonDefinition={id:string;name:string;recommendedLevel:number;partySize:string;description:string;rooms:DungeonRoom[];};
export const DUNGEONS: DungeonDefinition[]=[
 {id:'mireglass-hollow',name:'Mireglass Hollow',recommendedLevel:15,partySize:'2–4',description:'Follow the glass-backed predator through drowned groves and a shattered shrine.',rooms:[
  {id:'sunken-trail',name:'The Sunken Trail',type:'combat',objective:'Defeat the mirebound scouts',requiredAction:'fight',target:3,enemy:'Mirebound Scout'},
  {id:'root-seal',name:'Root-Sealed Gate',type:'objective',objective:'Restore the three root sigils',requiredAction:'interact',target:3,enemy:'Root Sigil'},
  {id:'glass-marsh',name:'Glassmarsh Crossing',type:'hazard',objective:'Disarm the brittle mirror traps',requiredAction:'disarm',target:2,enemy:'Mirror Trap'},
  {id:'hollow-stalker',name:'Hollow Stalker Shrine',type:'boss',objective:'Defeat the Glassback Stalker',requiredAction:'fight',target:5,enemy:'Glassback Stalker'}
 ]},
 {id:'lantern-archive',name:'The Lantern Archive',recommendedLevel:30,partySize:'2–4',description:'Break the bell-keeper silence wards and recover the sealed folios.',rooms:[
  {id:'scribe-hall',name:'Hall of Lost Scribes',type:'combat',objective:'Clear the animated scribes',requiredAction:'fight',target:3,enemy:'Animated Scribe'},
  {id:'silent-bells',name:'The Silent Bells',type:'objective',objective:'Reactivate the archive bells',requiredAction:'interact',target:4,enemy:'Silenced Bell'},
  {id:'ink-flood',name:'Ink-Flooded Stacks',type:'hazard',objective:'Disarm cursed ink seals',requiredAction:'disarm',target:3,enemy:'Ink Seal'},
  {id:'bellkeeper',name:'Bell-Keeper Reliquary',type:'boss',objective:'Defeat the Bell-Keeper',requiredAction:'fight',target:6,enemy:'Bell-Keeper'}
 ]},
 {id:'cinder-vault',name:'Cinder Vault',recommendedLevel:45,partySize:'2–4',description:'Survive furnace galleries and extinguish the heart of the vault.',rooms:[
  {id:'slag-gallery',name:'Slag Gallery',type:'combat',objective:'Defeat the slagbound guards',requiredAction:'fight',target:4,enemy:'Slagbound Guard'},
  {id:'pressure-wheels',name:'Pressure Wheel Chamber',type:'objective',objective:'Turn the pressure wheels',requiredAction:'interact',target:3,enemy:'Pressure Wheel'},
  {id:'ember-bridge',name:'Ember Bridge',type:'hazard',objective:'Brace through the furnace vents',requiredAction:'defend',target:3,enemy:'Furnace Vent'},
  {id:'cinder-veteran',name:'Cinder Veteran Foundry',type:'boss',objective:'Defeat the Cinderbound Veteran',requiredAction:'fight',target:7,enemy:'Cinderbound Veteran'}
 ]},
 {id:'rootheart-caldera',name:'Rootheart Caldera',recommendedLevel:60,partySize:'2–4',description:'Descend into a living volcanic crater and silence its ancient guardian.',rooms:[
  {id:'ash-garden',name:'Ashen Root Garden',type:'combat',objective:'Defeat the ash-root sentries',requiredAction:'fight',target:4,enemy:'Ash-root Sentry'},
  {id:'living-lattice',name:'Living Lattice',type:'objective',objective:'Align the living root lattice',requiredAction:'interact',target:4,enemy:'Root Lattice'},
  {id:'magma-veins',name:'Magma Veins',type:'hazard',objective:'Disarm unstable magma vents',requiredAction:'disarm',target:3,enemy:'Magma Vent'},
  {id:'caldera-drake',name:'Caldera Heart',type:'boss',objective:'Defeat the Rootheart Drake',requiredAction:'fight',target:8,enemy:'Rootheart Drake'}
 ]}
];
export type DungeonRun={schemaVersion:1;dungeonId:string;roomIndex:number;progress:number;status:'active'|'completed'|'abandoned';startedAt:number;completedAt?:number;log:string[]};
export type DungeonRunState={schemaVersion:1;runs:Record<string,DungeonRun>;activeRunId:string|null};
export const createDungeonRunState=():DungeonRunState=>({schemaVersion:1,runs:{},activeRunId:null});
export function normalizeDungeonRunState(raw:any):DungeonRunState{
 const base=createDungeonRunState();if(!raw||typeof raw!=='object')return base;
 const runs:Record<string,DungeonRun>={};
 if(raw.runs&&typeof raw.runs==='object')Object.entries(raw.runs).forEach(([id,value]:[string,any])=>{
  if(!DUNGEONS.some(d=>d.id===id)||!value||typeof value!=='object')return;
  const maxRoom=DUNGEONS.find(d=>d.id===id)!.rooms.length-1;
  runs[id]={schemaVersion:1,dungeonId:id,roomIndex:Math.max(0,Math.min(maxRoom,Math.floor(Number(value.roomIndex)||0))),progress:Math.max(0,Math.floor(Number(value.progress)||0)),status:['active','completed','abandoned'].includes(value.status)?value.status:'active',startedAt:Number(value.startedAt)||Date.now(),completedAt:Number(value.completedAt)||undefined,log:Array.isArray(value.log)?value.log.slice(0,30):[]};
 });
 const active=typeof raw.activeRunId==='string'&&runs[raw.activeRunId]?.status==='active'?raw.activeRunId:null;
 return {schemaVersion:1,runs,activeRunId:active};
}
export function startDungeonRun(state:DungeonRunState,dungeonId:string,now=Date.now()):{state:DungeonRunState;ok:boolean;message:string}{
 const dungeon=DUNGEONS.find(x=>x.id===dungeonId);if(!dungeon)return {state,ok:false,message:'Dungeon not found.'};
 if(state.activeRunId&&state.runs[state.activeRunId]?.status==='active')return {state,ok:false,message:'Finish or abandon the active dungeon before starting another.'};
 const run:DungeonRun={schemaVersion:1,dungeonId,roomIndex:0,progress:0,status:'active',startedAt:now,log:['Expedition entered: '+dungeon.name+'. Room one: '+dungeon.rooms[0].name+'.']};
 return {state:{...state,runs:{...state.runs,[dungeonId]:run},activeRunId:dungeonId},ok:true,message:'Expedition started.'};
}
export function resolveDungeonAction(state:DungeonRunState,action:DungeonAction):{state:DungeonRunState;ok:boolean;message:string}{
 const id=state.activeRunId,run=id?state.runs[id]:undefined,dungeon=DUNGEONS.find(x=>x.id===id);
 if(!run||!dungeon||run.status!=='active')return {state,ok:false,message:'There is no active expedition.'};
 const room=dungeon.rooms[run.roomIndex];if(action!==room.requiredAction)return {state,ok:false,message:'This room requires '+room.requiredAction+'.'};
 const progress=run.progress+1,done=progress>=room.target,last=run.roomIndex===dungeon.rooms.length-1;
 const message=done?(last?'Final guardian defeated. Expedition complete!':room.name+' cleared. The path to the next chamber opens.'):'Progress: '+progress+'/'+room.target+' — '+room.objective+'.';
 const nextRun:DungeonRun={...run,roomIndex:done&&!last?run.roomIndex+1:run.roomIndex,progress:done?0:progress,status:done&&last?'completed':'active',completedAt:done&&last?Date.now():undefined,log:[message,...run.log].slice(0,30)};
 return {state:{...state,runs:{...state.runs,[id]:nextRun},activeRunId:done&&last?null:id},ok:true,message};
}
export function abandonDungeonRun(state:DungeonRunState):DungeonRunState{
 const id=state.activeRunId,run=id?state.runs[id]:undefined;if(!id||!run)return state;
 return {...state,runs:{...state.runs,[id]:{...run,status:'abandoned',log:['Expedition abandoned.',...run.log].slice(0,30)}},activeRunId:null};
}
