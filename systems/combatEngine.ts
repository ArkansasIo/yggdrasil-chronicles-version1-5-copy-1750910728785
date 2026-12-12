import { BOSSES, WEAPONS, type BossEncounter, type WeaponMastery } from './eldenSystems';
import type {BuildStats} from './characterBuild';
import {selectBossTelegraph,type BossTelegraph} from './bossMechanics';

export type CombatAction = 'light' | 'heavy' | 'skill' | 'dodge' | 'guard' | 'heal';
export type Affliction = 'Hemorrhage' | 'Frostbite' | 'Poison';
export interface CombatantState { health:number; maxHealth:number; stamina:number; maxStamina:number; focus:number; maxFocus:number; shield:number; maxShield:number; }
export interface CombatState {
  boss:BossEncounter; bossHealth:number; player:CombatantState; weapon:WeaponMastery;
  bossPoise:number; phaseIndex:number; turn:number; guarded:boolean; dodged:boolean;
  buildup:Record<Affliction,number>; defeated:boolean; victory:boolean; runes:number;
  log:string[]; combatStats:BuildStats; telegraph:BossTelegraph; interruptBoss:boolean; bossStaggered:boolean; skillCooldownRemaining:number;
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
export function createCombat(bossId=BOSSES[0].id,weaponId=WEAPONS[0].id,buildStats?:BuildStats):CombatState {
 const boss=BOSSES.find(x=>x.id===bossId)||BOSSES[0], weapon=WEAPONS.find(x=>x.id===weaponId)||WEAPONS[0];
 const combatStats=buildStats||{strength:10,dexterity:10,vigor:10,endurance:10,intelligence:10,mind:10,faith:10,arcane:10,critical:0,guard:0,healing:0,fire:0,resistance:0,accuracy:0,health:0,focus:0,stamina:0,damage:0,power:0,blockStaminaRestore:0,cooldownReduction:0,skillDamage:0,overhealShield:0};
 const maxHealth=1800+Math.max(0,combatStats.health)+Math.max(0,combatStats.vigor-10)*15;
 const maxStamina=100+Math.max(0,combatStats.stamina)+Math.max(0,combatStats.endurance-10)*2;
 const maxFocus=100+Math.max(0,combatStats.focus)+Math.max(0,combatStats.mind-10)*2;
 return {boss,bossHealth:boss.health,player:{health:maxHealth,maxHealth,stamina:maxStamina,maxStamina,focus:maxFocus,maxFocus,shield:0,maxShield:Math.round(maxHealth*0.25)},weapon,bossPoise:boss.poise,phaseIndex:0,turn:1,guarded:false,dodged:false,buildup:{Hemorrhage:0,Frostbite:0,Poison:0},defeated:false,victory:false,runes:0,log:[boss.name+' enters the arena. Read its tells and manage your stamina.'],combatStats,telegraph:selectBossTelegraph(boss.name,boss.phases[0],1),interruptBoss:false,bossStaggered:false,skillCooldownRemaining:0};
}
function append(state:CombatState,message:string):CombatState{return {...state,log:[message,...state.log].slice(0,8)};}
function bossTurn(state:CombatState):CombatState {
 if(state.victory||state.defeated)return state;
 state={...state,skillCooldownRemaining:Math.max(0,state.skillCooldownRemaining-1)};
 if(state.bossStaggered){const next={...state,bossStaggered:false,guarded:false,dodged:false,interruptBoss:false,turn:state.turn+1};return append({...next,telegraph:selectBossTelegraph(state.boss.name,state.boss.phases[state.phaseIndex],next.turn)},'Boss stance broken! It loses its action and recovers its poise.');}
 const attack=state.telegraph;
 if(state.interruptBoss&&attack.counter==='interrupt'){const next={...state,interruptBoss:false,guarded:false,dodged:false,turn:state.turn+1};return append({...next,telegraph:selectBossTelegraph(state.boss.name,state.boss.phases[state.phaseIndex],next.turn)},'Weapon art interrupts '+attack.name+'! The boss attack is cancelled.');}
 if(state.dodged&&attack.counter==='dodge'){const next={...state,dodged:false,guarded:false,interruptBoss:false,turn:state.turn+1,player:{...state.player,stamina:clamp(state.player.stamina+14,0,state.player.maxStamina)}};return append({...next,telegraph:selectBossTelegraph(state.boss.name,state.boss.phases[state.phaseIndex],next.turn)},'Perfect dodge! '+attack.name+' misses. +14 stamina.');}
 const raw=Math.round((state.boss.level*13+95)*attack.damageMultiplier*(state.phaseIndex?1.22:1));
 const defense=state.combatStats.guard+state.combatStats.resistance;
 const mitigation=Math.min(0.75,Math.max(0,defense/(defense+180)));
 const countered=state.guarded&&attack.counter==='guard';
 const damage=countered?Math.max(1,Math.round(raw*0.18*(1-mitigation))):Math.max(1,Math.round(raw*(state.guarded?0.65:1)*(1-mitigation)));
 const shieldDamage=Math.min(state.player.shield,damage);const remainingDamage=damage-shieldDamage;
 const health=clamp(state.player.health-remainingDamage,0,state.player.maxHealth);
 const staminaGain=countered?Math.round(state.player.maxStamina*(state.combatStats.blockStaminaRestore||2)/100):18;
 const next={...state,guarded:false,dodged:false,interruptBoss:false,turn:state.turn+1,player:{...state.player,health,shield:state.player.shield-shieldDamage,stamina:clamp(state.player.stamina+staminaGain,0,state.player.maxStamina)},defeated:health<=0};
 return append({...next,telegraph:selectBossTelegraph(state.boss.name,state.boss.phases[state.phaseIndex],next.turn)},attack.name+' resolves for '+damage+' damage. '+(countered?'Well-timed guard! +'+staminaGain+' stamina.':health<=0?'You have fallen. Return to a Resting Beacon.':'You recover '+staminaGain+' stamina.'));
}
export function performCombatAction(state:CombatState,action:CombatAction):CombatState {
 if(state.victory||state.defeated)return state;
 if(action==='dodge'){if(state.player.stamina<22)return append(state,'Not enough stamina to dodge.');return bossTurn(append({...state,player:{...state.player,stamina:state.player.stamina-22},dodged:true},'You prepare a dodge roll.'));}
 if(action==='guard'){if(state.player.stamina<12)return append(state,'Not enough stamina to guard.');return bossTurn(append({...state,player:{...state.player,stamina:state.player.stamina-12},guarded:true},'You raise your guard.'));}
 if(action==='skill'&&state.skillCooldownRemaining>0)return append(state,'Weapon art recharging: '+state.skillCooldownRemaining+' turn(s) remain.');
 if(action==='heal'){const amount=650+Math.max(0,state.combatStats.healing)*8;const health=clamp(state.player.health+amount,0,state.player.maxHealth);const overflow=Math.max(0,state.player.health+amount-state.player.maxHealth);const shieldGain=Math.min(state.player.maxShield-state.player.shield,Math.round(overflow*Math.max(0,state.combatStats.overhealShield)/100));if(health===state.player.health&&shieldGain===0)return append(state,'Health and protective bloom are already full.');return bossTurn(append({...state,player:{...state.player,health,shield:state.player.shield+shieldGain}},'Crimson Flask restores '+(health-state.player.health)+' health'+(shieldGain?' and '+shieldGain+' protective shield':'')+'.'));}
 const staminaCost=action==='light'?18:action==='heavy'?32:14;
 if(state.player.stamina<staminaCost)return append(state,'Not enough stamina. Wait for recovery or use a lower-cost action.');
 if(action==='skill'&&state.player.focus<18)return append(state,'Not enough focus points for the weapon art.');
 const attributeScale=(state.weapon.scaling.strength||0)*Math.max(0,state.combatStats.strength-10)+(state.weapon.scaling.dexterity||0)*Math.max(0,state.combatStats.dexterity-10)+(state.weapon.scaling.intelligence||0)*Math.max(0,state.combatStats.intelligence-10)+(state.weapon.scaling.faith||0)*Math.max(0,state.combatStats.faith-10);
 const attackBase=state.weapon.baseDamage*(action==='light'?1:action==='heavy'?1.85:2.15)*(action==='skill'?1.15*(1+Math.max(0,state.combatStats.skillDamage)/100):1);
 const buildMultiplier=1+Math.max(0,state.combatStats.damage+attributeScale*0.35)/100;
 const criticalBonus=state.combatStats.critical>0&&Math.random()<Math.min(0.5,state.combatStats.critical/100)?1.5:1;
 const damage=Math.max(1,Math.round(attackBase*buildMultiplier*criticalBonus));
 const bossHealth=clamp(state.bossHealth-damage,0,state.boss.health);
 const buildup={...state.buildup};
 if(state.weapon.damageType==='bleed')buildup.Hemorrhage+=action==='heavy'?35:20;
 if(state.weapon.damageType==='frost'||state.weapon.damageType==='magic')buildup.Frostbite+=action==='skill'?35:12;
 if(state.weapon.damageType==='poison')buildup.Poison+=action==='skill'?40:18;
 let bonus=0; (Object.keys(buildup) as Affliction[]).forEach(key=>{if(buildup[key]>=100){bonus+=Math.round(state.boss.health*0.08);buildup[key]=0;}});
 const finalHealth=clamp(bossHealth-bonus,0,state.boss.health);
 const poise=state.bossPoise-(action==='heavy'?30:action==='skill'?24:12);
 const nextPhase=state.boss.phases.findIndex((p,i)=>i>state.phaseIndex&&finalHealth/state.boss.health*100<=p.threshold);
 let next:CombatState={...state,bossHealth:finalHealth,bossPoise:poise<=0?state.boss.poise:poise,bossStaggered:poise<=0,skillCooldownRemaining:action==='skill'?Math.max(1,Math.ceil(5*(1-Math.max(0,state.combatStats.cooldownReduction)/100))):state.skillCooldownRemaining,phaseIndex:nextPhase>=0?nextPhase:state.phaseIndex,buildup,interruptBoss:action==='skill',player:{...state.player,stamina:state.player.stamina-staminaCost,focus:action==='skill'?state.player.focus-18:state.player.focus},victory:finalHealth<=0,runes:finalHealth<=0?state.boss.level*240:0};
 next=append(next,(action==='light'?'Quick attack':action==='heavy'?'Charged heavy attack':'Weapon art')+' deals '+damage+' damage.'+(bonus?' Affliction burst adds '+bonus+'!':'')+(poise<=0?' Boss stance broken!':'')+(nextPhase>=0?' Phase transition: '+state.boss.phases[nextPhase].name+'.':''));
 if(next.victory)return append(next,'Victory! Earned '+next.runes.toLocaleString()+' runes and the encounter rewards: '+state.boss.rewards.join(', ')+'.');
 return bossTurn(next);
}
export function recoverAtBeacon(state:CombatState):CombatState {
 return {...state,player:{...state.player,health:state.player.maxHealth,stamina:state.player.maxStamina,focus:state.player.maxFocus,shield:0},bossHealth:state.boss.health,bossPoise:state.boss.poise,phaseIndex:0,turn:1,guarded:false,dodged:false,buildup:{Hemorrhage:0,Frostbite:0,Poison:0},defeated:false,victory:false,runes:0,log:['You rest at a Wayfarer Beacon. Resources restored; the boss encounter has reset.'],telegraph:selectBossTelegraph(state.boss.name,state.boss.phases[0],1),interruptBoss:false,bossStaggered:false,skillCooldownRemaining:0};
}
