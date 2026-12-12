export type BossCounter='dodge'|'guard'|'interrupt';
export type BossTelegraph={id:string;name:string;description:string;counter:BossCounter;damageMultiplier:number};
type PhaseLike={name:string;mechanics:string[]};
export function selectBossTelegraph(bossName:string,phase:PhaseLike,turn:number):BossTelegraph {
 const source=phase.mechanics.length?phase.mechanics[(turn-1)%phase.mechanics.length]:phase.name;
 const key=source.toLowerCase();
 if(/sweep|wave|wing|tide|eruption|pounce|charge|lunge/.test(key))return {id:'sweeping-assault',name:'Sweeping Assault',description:source+' — evade the marked line or arena sweep.',counter:'dodge',damageMultiplier:1.05};
 if(/spell|curse|silence|bolt|sigil|ritual|channel|summon/.test(key))return {id:'arcane-cast',name:'Arcane Cast',description:source+' — interrupt the channel with a weapon art.',counter:'interrupt',damageMultiplier:1.15};
 if(/slam|crush|smash|cleave|strike|hammer|heavy/.test(key))return {id:'crushing-blow',name:'Crushing Blow',description:source+' — brace and guard the impact.',counter:'guard',damageMultiplier:1.35};
 if(/grab|snare|devour|grasp|impale/.test(key))return {id:'grasping-attack',name:'Grasping Attack',description:source+' — dodge before the grab connects.',counter:'dodge',damageMultiplier:1.25};
 const fallback=['A measured heavy strike','A wide arena sweep','A focused arcane pulse'];
 const index=(turn-1)%fallback.length;
 const descriptions=[
  {id:'crushing-blow',name:'Crushing Blow',description:fallback[0]+' — guard the impact.',counter:'guard' as const,damageMultiplier:1.25},
  {id:'sweeping-assault',name:'Sweeping Assault',description:fallback[1]+' — dodge the sweep.',counter:'dodge' as const,damageMultiplier:1.05},
  {id:'arcane-cast',name:'Arcane Cast',description:fallback[2]+' — interrupt with a weapon art.',counter:'interrupt' as const,damageMultiplier:1.15}
 ];
 return {...descriptions[index],description:bossName+' prepares '+descriptions[index].description};
}
