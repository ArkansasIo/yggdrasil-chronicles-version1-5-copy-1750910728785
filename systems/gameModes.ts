import { BOSSES, WEAPONS, type WeaponMastery } from './eldenSystems';

export type BattleMode='auto'|'text'|'turn'|'action';
export type CombatRole='vanguard'|'striker'|'arcanist'|'support';
export type AutoStrategy='balanced'|'aggressive'|'defensive'|'support';
export interface BattleUnit {id:string;name:string;role:CombatRole;hp:number;maxHp:number;attack:number;defense:number;speed:number;alive:boolean;status:string[];}
export interface BattleLog {id:number;text:string;}
export interface AutoBattleState {round:number;strategy:AutoStrategy;party:BattleUnit[];enemies:BattleUnit[];running:boolean;won:boolean;lost:boolean;gold:number;logs:BattleLog[];}
export interface TurnBattleState {round:number;activeIndex:number;order:string[];party:BattleUnit[];enemies:BattleUnit[];selectedTarget:number;logs:BattleLog[];won:boolean;lost:boolean;}
export interface ActionState {health:number;maxHealth:number;stamina:number;maxStamina:number;focus:number;maxFocus:number;enemyHealth:number;enemyMaxHealth:number;enemyTelegraph:'idle'|'strike'|'heavy'|'area';cooldowns:Record<string,number>;combo:number;logs:string[];}
export interface StoryState {chapter:number;scene:number;resolve:number;health:number;inventory:string[];flags:string[];logs:string[];}
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
const unit=(id:string,name:string,role:CombatRole,hp:number,attack:number,defense:number,speed:number):BattleUnit=>({id,name,role,hp,maxHp:hp,attack,defense,speed,alive:true,status:[]});
const addLog=(logs:BattleLog[],text:string)=>[{id:(logs[0]?.id||0)+1,text},...logs].slice(0,12);
const alive=(units:BattleUnit[])=>units.filter(x=>x.alive&&x.hp>0);
export const AUTO_STRATEGIES:{id:AutoStrategy;label:string;detail:string}[]=[
{id:'balanced',label:'Balanced',detail:'Prioritizes the weakest ally while maintaining steady damage.'},
{id:'aggressive',label:'Aggressive',detail:'Focuses attacks on the most vulnerable enemy.'},
{id:'defensive',label:'Defensive',detail:'Reduces incoming damage and protects low-health allies.'},
{id:'support',label:'Support',detail:'Heals the most injured ally before attacking.'}
];
export function createAutoBattle():AutoBattleState{return {round:0,strategy:'balanced',party:[unit('hero','Wayfarer','vanguard',1400,185,90,75),unit('lyra','Lyra • Spellblade','arcanist',820,230,35,95),unit('brann','Brann • Warden','support',1120,115,75,55)],enemies:[unit('raider','Ashen Raider','striker',620,105,25,65),unit('hound','Grave Hound','striker',480,90,18,105)],running:false,won:false,lost:false,gold:0,logs:[{id:1,text:'Your party enters the encounter. Choose a strategy and advance the simulation.'}]};}
export function setAutoStrategy(s:AutoBattleState,strategy:AutoStrategy):AutoBattleState{return {...s,strategy};}
export function stepAutoBattle(s:AutoBattleState):AutoBattleState{
 if(s.won||s.lost)return s;
 let party=s.party.map(x=>({...x})),enemies=s.enemies.map(x=>({...x})),logs=s.logs,round=s.round+1;
 const p=alive(party),e=alive(enemies);
 const healer=party.find(x=>x.role==='support'&&x.alive);
 for(const actor of [...p].sort((a,b)=>b.speed-a.speed)){
  if(!alive(enemies).length)break;
  if(s.strategy==='support'&&healer?.id===actor.id||actor.role==='support'){
   const target=party.filter(x=>x.alive&&x.hp<x.maxHp).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
   if(target){const amount=actor.id==='brann'?190:110;target.hp=clamp(target.hp+amount,0,target.maxHp);logs=addLog(logs,actor.name+' restores '+amount+' HP to '+target.name+'.');continue;}
  }
  const target=enemies.filter(x=>x.alive).sort((a,b)=>s.strategy==='aggressive'?a.hp-b.hp:b.hp-a.hp)[0];
  if(target){const damage=Math.max(1,actor.attack-target.defense*(s.strategy==='aggressive'?0.35:0.5));target.hp=clamp(target.hp-damage,0,target.maxHp);logs=addLog(logs,actor.name+' hits '+target.name+' for '+Math.round(damage)+'.');if(target.hp<=0){target.alive=false;logs=addLog(logs,target.name+' is defeated.');}}
 }
 for(const foe of alive(enemies)){
  const target=party.filter(x=>x.alive).sort((a,b)=>s.strategy==='defensive'?a.hp/a.maxHp-b.hp/b.maxHp:a.hp-b.hp)[0];
  if(!target)break;
  const reduction=s.strategy==='defensive'?0.72:1;
  const damage=Math.max(1,Math.round((foe.attack-target.defense*0.35)*reduction));
  target.hp=clamp(target.hp-damage,0,target.maxHp);logs=addLog(logs,foe.name+' attacks '+target.name+' for '+damage+'.');if(target.hp<=0){target.alive=false;logs=addLog(logs,target.name+' falls.');}
 }
 const won=alive(enemies).length===0,lost=alive(party).length===0;
 if(won)logs=addLog(logs,'Victory! The party earns 450 experience and 180 runes.');
 if(lost)logs=addLog(logs,'Party defeated. Adjust your strategy and retry.');
 return {...s,round,party,enemies,logs,won,lost,gold:won?180:s.gold};
}
export function resetAutoBattle():AutoBattleState{return createAutoBattle();}
export function createTurnBattle():TurnBattleState{
 const party=[unit('t-hero','Wayfarer','vanguard',1250,210,80,90),unit('t-mage','Lyra','arcanist',760,250,25,105),unit('t-warden','Brann','support',1000,125,65,55)];
 const enemies=[unit('t-knight','Ruin Knight','vanguard',980,155,55,70),unit('t-acolyte','Cinder Acolyte','arcanist',610,190,20,85)];
 return {round:1,activeIndex:0,order:[...party,...enemies].sort((a,b)=>b.speed-a.speed).map(x=>x.id),party,enemies,selectedTarget:0,logs:[{id:1,text:'Turn order is determined by speed. Select an action for the active ally.'}],won:false,lost:false};
}
export function turnAction(s:TurnBattleState,action:'attack'|'heavy'|'guard'|'skill'|'heal'):TurnBattleState{
 if(s.won||s.lost)return s;
 const party=s.party.map(x=>({...x})),enemies=s.enemies.map(x=>({...x}));let logs=s.logs;
 const actorId=s.order[s.activeIndex],actor=party.find(x=>x.id===actorId);
 if(!actor||!actor.alive)return advanceTurn({...s,party,enemies,logs});
 if(action==='heal'||action==='skill'&&actor.role==='support'){
  const target=party.filter(x=>x.alive&&x.hp<x.maxHp).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
  if(target){target.hp=clamp(target.hp+260,0,target.maxHp);logs=addLog(logs,actor.name+' uses a restorative art on '+target.name+'.');}
 }else if(action==='guard'){actor.defense+=45;logs=addLog(logs,actor.name+' braces and gains 45 defense until the next round.');}
 else {
  const target=enemies.filter(x=>x.alive)[s.selectedTarget%Math.max(1,alive(enemies).length)]||alive(enemies)[0];
  if(target){const damage=Math.round(actor.attack*(action==='heavy'?1.65:action==='skill'?1.35:1)-target.defense*0.45);target.hp=clamp(target.hp-Math.max(1,damage),0,target.maxHp);logs=addLog(logs,actor.name+' uses '+action+' against '+target.name+' for '+Math.max(1,damage)+' damage.');if(target.hp<=0){target.alive=false;logs=addLog(logs,target.name+' is defeated.');}}
 }
 const won=alive(enemies).length===0;
 if(won)return {...s,party,enemies,logs:addLog(logs,'Encounter cleared. All remaining allies survive.'),won:true};
 return advanceTurn({...s,party,enemies,logs});
}
function advanceTurn(s:TurnBattleState):TurnBattleState{
 let idx=s.activeIndex,round=s.round,logs=s.logs,party=s.party.map(x=>({...x})),enemies=s.enemies.map(x=>({...x}));
 for(let i=0;i<s.order.length;i++){idx=(idx+1)%s.order.length;if(idx===0)round++;const id=s.order[idx];const ally=party.find(x=>x.id===id);if(ally?.alive)break;}
 const id=s.order[idx],foe=enemies.find(x=>x.id===id);
 if(foe?.alive){const target=party.filter(x=>x.alive).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];if(target){const damage=Math.max(1,foe.attack-target.defense*0.45);target.hp=clamp(target.hp-damage,0,target.maxHp);logs=addLog(logs,foe.name+' attacks '+target.name+' for '+Math.round(damage)+'.');if(target.hp<=0)target.alive=false;}}
 const lost=alive(party).length===0;
 return {...s,party,enemies,logs,activeIndex:idx,round,lost};
}
export function createActionCombat():ActionState{return {health:1500,maxHealth:1500,stamina:100,maxStamina:100,focus:100,maxFocus:100,enemyHealth:2200,enemyMaxHealth:2200,enemyTelegraph:'idle',cooldowns:{skill:0,heavy:0},combo:0,logs:['A Ruin Knight blocks the path. Watch its telegraph, evade, then punish its recovery.']};}
export function actionCombat(s:ActionState,action:'light'|'heavy'|'skill'|'dodge'|'guard'|'wait'):ActionState{
 let n={...s,cooldowns:{...s.cooldowns},logs:[...s.logs]};const push=(m:string)=>{n.logs=[m,...n.logs].slice(0,7);};
 if(action==='wait'){n.stamina=clamp(n.stamina+28,0,n.maxStamina);n.focus=clamp(n.focus+10,0,n.maxFocus);push('You recover stamina and focus.');}
 else if(action==='dodge'){if(n.stamina<24){push('Not enough stamina to dodge.');return n;}n.stamina-=24;push('You evade the attack window.');}
 else if(action==='guard'){if(n.stamina<15){push('Not enough stamina to guard.');return n;}n.stamina-=15;push('You brace behind your guard.');}
 else {const cost=action==='light'?12:action==='heavy'?30:20;if(n.stamina<cost){push('Not enough stamina.');return n;}if(action==='skill'&&n.focus<20){push('Not enough focus.');return n;}if(action!=='light'&&n.cooldowns[action]>0){push('That technique is still recovering.');return n;}n.stamina-=cost;if(action==='skill')n.focus-=20;const damage=action==='light'?145:action==='heavy'?290:365;n.enemyHealth=clamp(n.enemyHealth-damage,0,n.enemyMaxHealth);n.combo++;if(action!=='light')n.cooldowns[action]=3;push(action.toUpperCase()+' connects for '+damage+' damage. Combo x'+n.combo+'.');}
 if(n.enemyHealth<=0){push('Ruin Knight defeated. Encounter complete.');return n;}
 const telegraph=n.enemyTelegraph==='idle'?'strike':n.enemyTelegraph==='strike'?'heavy':'area';n.enemyTelegraph=telegraph;
 if(action!=='dodge'){const raw=telegraph==='heavy'?270:telegraph==='area'?210:150;const damage=action==='guard'?Math.round(raw*0.25):raw;n.health=clamp(n.health-damage,0,n.maxHealth);push('Enemy '+telegraph+' hits for '+damage+'.');}else push('The enemy attack misses.');
 n.stamina=clamp(n.stamina+8,0,n.maxStamina);n.cooldowns={skill:Math.max(0,n.cooldowns.skill-1),heavy:Math.max(0,n.cooldowns.heavy-1)};return n;
}
export const STORY_SCENES=[
 {title:'The Bell Beneath the Roots',body:'A buried bell rings beneath the old road. Its sound draws pale figures from the mist. A wounded courier offers you a sealed map.',choices:[{label:'Help the courier',detail:'Spend time and gain an ally.',resolve:2,flag:'courier-aided',item:'Sealed Map'},{label:'Take the map and press on',detail:'Gain the map, but leave the courier behind.',resolve:0,flag:'map-taken',item:'Sealed Map'},{label:'Ignore the road and follow the bell',detail:'Risk injury for a hidden route.',resolve:-1,flag:'bell-route',item:'Rootglass Shard'}]},
 {title:'The Lantern Archive',body:'At the archive gate, a blind keeper asks for a memory in exchange for passage. The map glows when held near the sealed door.',choices:[{label:'Offer a memory',detail:'Open the archive peacefully.',resolve:2,flag:'archive-open',item:'Memory Sigil'},{label:'Break the seal',detail:'Force the gate and alert its guardians.',resolve:-1,flag:'archive-forced',item:'Iron Key'},{label:'Show the courier’s mark',detail:'Use the earlier choice to negotiate.',resolve:1,flag:'keeper-trust',item:'Archive Token'}]},
 {title:'The Rootheart Oath',body:'The final chamber breathes like a living forest. A voice asks whether you will bind the root, burn it, or claim its power.',choices:[{label:'Bind the root',detail:'Preserve the region and accept its burden.',resolve:3,flag:'root-bound',item:'Rootheart Oath'},{label:'Burn the root',detail:'End the corruption at a cost.',resolve:-2,flag:'root-burned',item:'Cinder Crown'},{label:'Claim its power',detail:'Take the forbidden relic.',resolve:0,flag:'root-claimed',item:'Elder Relic'}]}
] as const;
export function createStory():StoryState{return {chapter:1,scene:0,resolve:0,health:100,inventory:[],flags:[],logs:['Chapter I begins: The road to Greenwake.']};}
export function chooseStory(s:StoryState,index:number):StoryState{
 const scene=STORY_SCENES[s.scene];if(!scene)return s;const choice=scene.choices[index];if(!choice)return s;
 const flags=[...s.flags,choice.flag],inventory=[...s.inventory,choice.item],health=clamp(s.health+(choice.resolve<0?-8:5),0,100),resolve=s.resolve+choice.resolve;
 const nextScene=s.scene+1;const logs=[choice.label+': '+choice.detail,...s.logs].slice(0,8);
 return nextScene>=STORY_SCENES.length?{...s,chapter:2,scene:STORY_SCENES.length,resolve,health,inventory,flags,logs:['The chapter conclusion is reached. Your choices shape the next chapter.',...logs]}:{...s,scene:nextScene,resolve,health,inventory,flags,logs};
}
export const GAME_COMPONENTS=[
 {name:'Combat & AI',items:'Aggro, threat, telegraphs, stagger, poise, hit reactions, combo chains, animation cancel windows'},
 {name:'Character',items:'Attributes, classes, skills, equipment load, resistances, talents, status ailments'},
 {name:'Progression',items:'Experience, levels, rune currency, mastery, quests, achievements, titles, reputation'},
 {name:'World',items:'Regions, exploration, day/night, weather, events, gathering, fast travel, checkpoints'},
 {name:'Items & Crafting',items:'Loot tables, rarity, affixes, sockets, tempering, smithing, alchemy, enchanting'},
 {name:'Social & Online',items:'Parties, guilds, chat, co-op, duels, invasions, matchmaking, server-authoritative saves'},
 {name:'PvE Activities',items:'Dungeons, raids, trials, towers, world bosses, elite patrols, challenge modes'},
 {name:'Narrative',items:'Dialogue trees, branching flags, companion affinity, faction reputation, endings'},
 {name:'Economy',items:'Vendors, trading, currencies, auction house, repair, salvage, rewards'},
 {name:'Accessibility',items:'Input remapping, text size, reduced motion, color-safe indicators, combat assist'}
] as const;
