import { BOSSES, WEAPONS, type BossEncounter, type WeaponMastery } from './eldenSystems';

export type CombatAction = 'light' | 'heavy' | 'skill' | 'dodge' | 'guard' | 'heal';
export type Affliction = 'Hemorrhage' | 'Frostbite' | 'Poison';
export interface CombatantState { health:number; maxHealth:number; stamina:number; maxStamina:number; focus:number; maxFocus:number; }
export interface CombatState {
  boss:BossEncounter; bossHealth:number; player:CombatantState; weapon:WeaponMastery;
  bossPoise:number; phaseIndex:number; turn:number; guarded:boolean; dodged:boolean;
  buildup:Record<Affliction,number>; defeated:boolean; victory:boolean; runes:number;
  log:string[];
}
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
export const COMBAT_ACTIONS:{id:CombatAction;label:string;cost:number;description:string}[]=[
 {id:'light',label:'Light Attack',cost:18,description:'Fast strike; low stamina cost.'},
 {id:'heavy',label:'Heavy Attack',cost:32,description:'Slower strike; high poise damage.'},
 {id:'skill',label:'Weapon Art',cost:14,description:'Spend focus and stamina for a weapon technique.'},
 {id:'dodge',label:'Dodge Roll',cost:22,description:'Evade the next boss attack if timed before its turn.'},
 {id:'guard',label:'Guard',cost:12,description:'Reduce the next incoming hit.'},
 {id:'heal',label:'Crimson Flask',cost:0,description:'Restore health; three charges per encounter.'},
];
export function createCombat(bossId=BOSSES[0].id,weaponId=WEAPONS[0].id):CombatState {
 const boss=BOSSES.find(x=>x.id===bossId)||BOSSES[0], weapon=WEAPONS.find(x=>x.id===weaponId)||WEAPONS[0];
 return {boss,bossHealth:boss.health,player:{health:1800,maxHealth:1800,stamina:100,maxStamina:100,focus:100,maxFocus:100},weapon,bossPoise:boss.poise,phaseIndex:0,turn:1,guarded:false,dodged:false,buildup:{Hemorrhage:0,Frostbite:0,Poison:0},defeated:false,victory:false,runes:0,log:[boss.name+' enters the arena. Read its tells and manage your stamina.']};
}
function append(state:CombatState,message:string):CombatState{return {...state,log:[message,...state.log].slice(0,8)};}
function bossTurn(state:CombatState):CombatState {
 if(state.victory||state.defeated)return state;
 const phase=state.boss.phases[state.phaseIndex];
 const raw=Math.round((state.boss.level*13+95)*(state.phaseIndex?1.22:1));
 if(state.dodged)return append({...state,dodged:false,guarded:false,turn:state.turn+1,player:{...state.player,stamina:clamp(state.player.stamina+14,0,100)}},'Perfect dodge! The boss attack misses. +14 stamina.');
 const damage=state.guarded?Math.max(1,Math.round(raw*0.28)):raw;
 const health=clamp(state.player.health-damage,0,state.player.maxHealth);
 return append({...state,guarded:false,turn:state.turn+1,player:{...state.player,health,stamina:clamp(state.player.stamina+18,0,100)},defeated:health<=0},phase.name+' hits for '+damage+' damage. '+(health<=0?'You have fallen. Return to a Resting Beacon.':'You recover 18 stamina.'));
}
export function performCombatAction(state:CombatState,action:CombatAction):CombatState {
 if(state.victory||state.defeated)return state;
 if(action==='dodge'){if(state.player.stamina<22)return append(state,'Not enough stamina to dodge.');return bossTurn(append({...state,player:{...state.player,stamina:state.player.stamina-22},dodged:true},'You prepare a dodge roll.'));}
 if(action==='guard'){if(state.player.stamina<12)return append(state,'Not enough stamina to guard.');return bossTurn(append({...state,player:{...state.player,stamina:state.player.stamina-12},guarded:true},'You raise your guard.'));}
 if(action==='heal'){const health=clamp(state.player.health+650,0,state.player.maxHealth);if(health===state.player.health)return append(state,'Health is already full.');return bossTurn(append({...state,player:{...state.player,health}},'Crimson Flask restores '+(health-state.player.health)+' health.'));}
 const staminaCost=action==='light'?18:action==='heavy'?32:14;
 if(state.player.stamina<staminaCost)return append(state,'Not enough stamina. Wait for recovery or use a lower-cost action.');
 if(action==='skill'&&state.player.focus<18)return append(state,'Not enough focus points for the weapon art.');
 const attackBase=state.weapon.baseDamage*(action==='light'?1:action==='heavy'?1.85:2.15);
 const upgradeBonus=1;
 const damage=Math.max(1,Math.round(attackBase*upgradeBonus));
 const bossHealth=clamp(state.bossHealth-damage,0,state.boss.health);
 const buildup={...state.buildup};
 if(state.weapon.damageType==='bleed')buildup.Hemorrhage+=action==='heavy'?35:20;
 if(state.weapon.damageType==='frost'||state.weapon.damageType==='magic')buildup.Frostbite+=action==='skill'?35:12;
 if(state.weapon.damageType==='poison')buildup.Poison+=action==='skill'?40:18;
 let bonus=0; (Object.keys(buildup) as Affliction[]).forEach(key=>{if(buildup[key]>=100){bonus+=Math.round(state.boss.health*0.08);buildup[key]=0;}});
 const finalHealth=clamp(bossHealth-bonus,0,state.boss.health);
 const poise=state.bossPoise-(action==='heavy'?30:action==='skill'?24:12);
 const nextPhase=state.boss.phases.findIndex((p,i)=>i>state.phaseIndex&&finalHealth/state.boss.health*100<=p.threshold);
 let next:CombatState={...state,bossHealth:finalHealth,bossPoise:poise<=0?state.boss.poise:poise,phaseIndex:nextPhase>=0?nextPhase:state.phaseIndex,buildup,player:{...state.player,stamina:state.player.stamina-staminaCost,focus:action==='skill'?state.player.focus-18:state.player.focus},victory:finalHealth<=0,runes:finalHealth<=0?state.boss.level*240:0};
 next=append(next,(action==='light'?'Quick attack':action==='heavy'?'Charged heavy attack':'Weapon art')+' deals '+damage+' damage.'+(bonus?' Affliction burst adds '+bonus+'!':'')+(poise<=0?' Boss stance broken!':'')+(nextPhase>=0?' Phase transition: '+state.boss.phases[nextPhase].name+'.':''));
 if(next.victory)return append(next,'Victory! Earned '+next.runes.toLocaleString()+' runes and the encounter rewards: '+state.boss.rewards.join(', ')+'.');
 return bossTurn(next);
}
export function recoverAtBeacon(state:CombatState):CombatState {
 return {...state,player:{...state.player,health:state.player.maxHealth,stamina:state.player.maxStamina,focus:state.player.maxFocus},bossHealth:state.boss.health,bossPoise:state.boss.poise,phaseIndex:0,turn:1,guarded:false,dodged:false,buildup:{Hemorrhage:0,Frostbite:0,Poison:0},defeated:false,victory:false,runes:0,log:['You rest at a Wayfarer Beacon. Resources restored; the boss encounter has reset.']};
}
