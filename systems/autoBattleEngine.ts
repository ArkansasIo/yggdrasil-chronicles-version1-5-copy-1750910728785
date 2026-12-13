export type Formation = 'balanced' | 'assault' | 'guardian';
export type UnitRole = 'Vanguard' | 'Striker' | 'Arcanist' | 'Warden';
export interface PartyUnit { id:string; name:string; role:UnitRole; level:number; hp:number; maxHp:number; attack:number; defense:number; speed:number; skill:string; }
export interface BattleEnemy { name:string; level:number; hp:number; maxHp:number; attack:number; defense:number; boss:boolean; }
export interface BattleState {
  version:number; wave:number; turn:number; gold:number; essence:number; victories:number; defeats:number;
  party:PartyUnit[]; enemies:BattleEnemy[]; formation:Formation; auto:boolean; speed:number;
  status:'ready'|'running'|'victory'|'defeat'; log:string[]; xp:number; upgrades:number;
}
const clamp=(v:number,min:number,max:number)=>Math.max(min,Math.min(max,v));
export const FORMATIONS: {id:Formation;name:string;description:string}[]=[
 {id:'balanced',name:'Balanced',description:'Standard frontline protection and stable damage.'},
 {id:'assault',name:'Assault',description:'High damage; party takes increased incoming damage.'},
 {id:'guardian',name:'Guardian',description:'Strong mitigation and improved Warden healing.'}
];
export function createBattle():BattleState {
 const party:PartyUnit[]=[
  {id:'vanguard',name:'Aldric',role:'Vanguard',level:1,hp:520,maxHp:520,attack:38,defense:24,speed:8,skill:'Shield Break'},
  {id:'striker',name:'Nyra',role:'Striker',level:1,hp:330,maxHp:330,attack:58,defense:10,speed:15,skill:'Execution'},
  {id:'arcanist',name:'Solenne',role:'Arcanist',level:1,hp:290,maxHp:290,attack:68,defense:8,speed:12,skill:'Arcane Nova'},
  {id:'warden',name:'Thalen',role:'Warden',level:1,hp:390,maxHp:390,attack:30,defense:18,speed:9,skill:'Renewing Light'}
 ];
 return {version:1,wave:1,turn:0,gold:0,essence:0,victories:0,defeats:0,party,enemies:[],formation:'balanced',auto:false,speed:1400,status:'ready',log:['Your expedition is assembled. Begin the first wave.'],xp:0,upgrades:0};
}
function line(s:BattleState,msg:string):BattleState{return {...s,log:[msg,...s.log].slice(0,14)};}
function aliveParty(s:BattleState){return s.party.filter(x=>x.hp>0);}
function aliveEnemies(s:BattleState){return s.enemies.filter(x=>x.hp>0);}
export function beginWave(s:BattleState):BattleState {
 if(s.status==='running')return s;
 const boss=s.wave%5===0, elite=!boss&&s.wave%3===0, count=boss?1:elite?2:3;
 const enemies=Array.from({length:count},(_,i)=>{
  const level=s.wave+s.upgrades;
  const hp=Math.round((boss?1100:elite?470:260)*Math.pow(1.13,level-1));
  return {name:boss?'Rootbound Warden':elite?['Cinder Knight','Hollow Seer'][i]:'Rootling '+(i+1),level,hp,maxHp:hp,attack:Math.round((boss?72:elite?38:24)*Math.pow(1.1,level-1)),defense:Math.round((boss?22:elite?12:6)*Math.pow(1.08,level-1)),boss};
 });
 return line({...s,enemies,status:'running',turn:0},'Wave '+s.wave+(boss?' — BOSS ENCOUNTER':elite?' — ELITE PACK':'')+' begins!');
}
export function battleStep(input:BattleState):BattleState {
 let s=input.status==='ready'?beginWave(input):input;
 if(s.status!=='running')return s;
 const party= s.party.map(x=>({...x}));
 const enemies=s.enemies.map(x=>({...x}));
 let log:string[]=[];
 const formationMod=s.formation==='assault'?1.22:s.formation==='guardian'?0.88:1;
 const ordered=[...party.filter(x=>x.hp>0).map(x=>({kind:'party' as const,speed:x.speed,id:x.id})),...enemies.map((x,i)=>x.hp>0?({kind:'enemy' as const,speed:6+x.level%5,id:String(i)}):null).filter((x):x is {kind:'enemy';speed:number;id:string}=>x!==null)].sort((a,b)=>b.speed-a.speed);
 for(const actor of ordered){
  if(!party.some(x=>x.hp>0)||!enemies.some(x=>x.hp>0))break;
  if(actor.kind==='party'){
   const unit=party.find(x=>x.id===actor.id)!;
   if(unit.role==='Warden'){
    const target=[...party].filter(x=>x.hp>0).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
    if(target&&target.hp/target.maxHp<0.82){const heal=Math.round((unit.attack*1.5+30)*(s.formation==='guardian'?1.25:1));target.hp=clamp(target.hp+heal,0,target.maxHp);log.push(unit.name+' casts Renewing Light: '+target.name+' +'+heal+' HP.');continue;}
   }
   const target=enemies.filter(x=>x.hp>0).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
   if(!target)continue;
   const multiplier=unit.role==='Striker'?1.55:unit.role==='Arcanist'?1.35:unit.role==='Vanguard'?1.05:0.82;
   const damage=Math.max(1,Math.round(unit.attack*multiplier-target.defense*0.35));
   target.hp=clamp(target.hp-damage,0,target.maxHp);
   log.push(unit.name+' uses '+unit.skill+' on '+target.name+' for '+damage+'.');
  }else{
   const target=party.filter(x=>x.hp>0).sort((a,b)=>(a.role==='Vanguard'?-1:0)-(b.role==='Vanguard'?-1:0)||a.hp/a.maxHp-b.hp/b.maxHp)[0];
   if(!target)continue;
   const mitigation=target.defense*(s.formation==='guardian'?1.45:s.formation==='assault'?0.72:1);
   const damage=Math.max(2,Math.round((enemies[Number(actor.id)].attack-mitigation)*formationMod));
   target.hp=clamp(target.hp-damage,0,target.maxHp);
   log.push(enemies[Number(actor.id)].name+' strikes '+target.name+' for '+damage+'.');
  }
 }
 const nextTurn=s.turn+1;
 if(!party.some(x=>x.hp>0)){
  s={...s,party,enemies,turn:nextTurn,status:'defeat',defeats:s.defeats+1};
  return line({...s,log:[...log,...s.log].slice(0,14)},'Expedition defeated. Recover, upgrade and try again.');
 }
 if(!enemies.some(x=>x.hp>0)){
  const boss=s.enemies.some(x=>x.boss), gold=80+s.wave*24+(boss?500:0),essence=12+s.wave*3+(boss?80:0),xp=40+s.wave*18;
  const healed=party.map(x=>({...x,hp:clamp(x.hp+Math.round(x.maxHp*0.18),0,x.maxHp)}));
  s={...s,party:healed,enemies,turn:nextTurn,status:'victory',gold:s.gold+gold,essence:s.essence+essence,xp:s.xp+xp,victories:s.victories+1};
  return line({...s,log:[...log,...s.log].slice(0,14)},'Wave cleared! +'+gold+' gold, +'+essence+' essence, +'+xp+' XP. Party recovers 18% HP.');
 }
 return {...s,party,enemies,turn:nextTurn,log:[...log,...s.log].slice(0,14)};
}
export function advanceWave(s:BattleState):BattleState {
 if(s.status!=='victory')return s;
 return beginWave({...s,wave:s.wave+1,status:'ready',enemies:[]});
}
export function setFormation(s:BattleState,formation:Formation):BattleState{return {...s,formation};}
export function upgradeParty(s:BattleState):BattleState {
 const cost=100+s.upgrades*75;
 if(s.gold<cost)return line(s,'Not enough gold. Upgrade costs '+cost+'.');
 return line({...s,gold:s.gold-cost,upgrades:s.upgrades+1,party:s.party.map(u=>({...u,attack:u.attack+Math.ceil(u.attack*.08),defense:u.defense+1,maxHp:u.maxHp+20,hp:Math.min(u.maxHp+20,u.hp+20)}))},'Party training complete. All units gain attack, defense and vitality.');
}
export function recoverParty(s:BattleState):BattleState{return {...s,party:s.party.map(u=>({...u,hp:u.maxHp})),status:'ready',enemies:[],log:['The party rests and returns to full health.',...s.log].slice(0,14)};}
