import React,{useEffect,useState} from 'react';
import {SafeAreaView,ScrollView,View,Text,TouchableOpacity,StyleSheet,ActivityIndicator} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useNavigation} from '@react-navigation/native';
import {Ionicons} from '@expo/vector-icons';
import {RAIDS,RAID_STORAGE_KEY,createRaidState,normalizeRaidState,startRaid,getActiveRaidBoss,resolveRaidMechanic,abandonRaid,type RaidState,type RaidRole,type RaidCounter} from '../systems/raidProgression';
const GOLD='#D4AF37',MUTED='#A89968',PANEL='#20202b';
const ROLES:{id:RaidRole;label:string;detail:string}[]=[{id:'tank',label:'TANK',detail:'Improves morale when guarding.'},{id:'healer',label:'HEALER',detail:'Improves morale when cleansing.'},{id:'damage',label:'DAMAGE',detail:'Improves morale when dodging.'},{id:'support',label:'SUPPORT',detail:'Improves morale when interrupting.'}];
const ACTIONS:{id:RaidCounter;label:string;detail:string}[]=[{id:'dodge',label:'DODGE',detail:'Evade the marked attack'},{id:'guard',label:'GUARD',detail:'Brace against heavy impact'},{id:'interrupt',label:'INTERRUPT',detail:'Stop the enemy channel'},{id:'cleanse',label:'CLEANSE',detail:'Remove raid-wide affliction'}];
export default function RaidProgressionScreen(){
 const navigation=useNavigation<any>();
 const [state,setState]=useState<RaidState>(createRaidState);
 const [selected,setSelected]=useState(RAIDS[0].id);
 const [role,setRole]=useState<RaidRole>('damage');
 const [partySize,setPartySize]=useState(8);
 const [ready,setReady]=useState(false);
 const [notice,setNotice]=useState('Select a raid, assign your role and form an expedition.');
 useEffect(()=>{let live=true;AsyncStorage.getItem(RAID_STORAGE_KEY).then(raw=>{if(live&&raw){try{const next=normalizeRaidState(JSON.parse(raw));setState(next);if(next.activeRaidId)setSelected(next.activeRaidId);}catch(error){console.warn('Raid save invalid',error);}}}).catch(error=>console.warn('Raid load failed',error)).finally(()=>{if(live)setReady(true);});return()=>{live=false;};},[]);
 useEffect(()=>{if(ready)AsyncStorage.setItem(RAID_STORAGE_KEY,JSON.stringify(state)).catch(error=>console.warn('Raid save failed',error));},[state,ready]);
 const run=state.activeRaidId?state.runs[state.activeRaidId]:undefined;
 const raid=RAIDS.find(item=>item.id===(run?.raidId||selected))||RAIDS[0];
 const wing=run?raid.wings[run.wingIndex]:undefined;
 const boss=run?getActiveRaidBoss(run):undefined;
 const progress=boss&&run?run.bossProgress[boss.id]:undefined;
 const mechanic=boss&&progress?boss.mechanics[progress.attempts%boss.mechanics.length]:undefined;
 const button=(label:string,onPress:()=>void,disabled=false)=><TouchableOpacity onPress={onPress} disabled={disabled} style={[s.button,disabled&&s.disabled]}><Text style={s.buttonText}>{label}</Text></TouchableOpacity>;
 const begin=(id:string)=>{const result=startRaid(state,id,role,partySize);setNotice(result.message);if(result.ok){setState(result.state);setSelected(id);}};
 const act=(action:RaidCounter)=>{const result=resolveRaidMechanic(state,action);setNotice(result.message);if(result.ok)setState(result.state);};
 if(!ready)return <SafeAreaView style={s.root}><ActivityIndicator color={GOLD}/></SafeAreaView>;
 return <SafeAreaView style={s.root}>
  <View style={s.header}><TouchableOpacity onPress={()=>navigation.goBack()}><Ionicons name="arrow-back" size={22} color={GOLD}/></TouchableOpacity><View style={{flex:1}}><Text style={s.kicker}>ENDGAME • PARTY CONTENT</Text><Text style={s.title}>RAID PROGRESSION</Text></View><Ionicons name="people" size={22} color={GOLD}/></View>
  <ScrollView contentContainerStyle={s.content}>
   <View style={s.summary}><Text style={s.summaryTitle}>MULTI-WING RAID OPERATIONS</Text><Text style={s.desc}>Two original raids, three wings each and six boss encounters per raid. Learn the telegraph, answer mechanics and earn wing checkpoints. This is a local party simulation, not live matchmaking.</Text><Text style={s.notice}>{notice}</Text></View>
   {run&&boss&&wing&&progress&&mechanic?<View style={s.card}>
    <Text style={s.kicker}>ACTIVE RAID • {run.partySize}-PLAYER PARTY • {run.role.toUpperCase()}</Text><Text style={s.name}>{raid.name}</Text><Text style={s.wing}>{wing.name}</Text><Text style={s.desc}>{wing.objective}</Text>
    <View style={s.line}><Text style={s.meta}>WING {run.wingIndex+1}/{raid.wings.length}</Text><Text style={s.meta}>PARTY MORALE {run.morale}%</Text></View><View style={s.track}><View style={[s.fill,{width:run.morale+'%'}]}/></View>
    <View style={s.boss}><Text style={s.kicker}>CURRENT GUARDIAN • LEVEL {boss.level}</Text><Text style={s.bossName}>{boss.name}</Text><Text style={s.meta}>{boss.title.toUpperCase()}</Text><Text style={s.desc}>{boss.description}</Text>
     <Text style={s.warning}>TELEGRAPH: {mechanic.name.toUpperCase()}</Text><Text style={s.desc}>{mechanic.warning}</Text><Text style={s.meta}>SUCCESSFUL RESPONSES {progress.successes}/3 • ATTEMPTS {progress.attempts}</Text>
     <View style={s.actions}>{ACTIONS.map(action=><View key={action.id} style={{flex:1,minWidth:'44%'}}>{button(action.label+' · '+action.detail,()=>act(action.id))}</View>)}</View>
    </View>
    <Text style={s.section}>WING CHECKPOINTS</Text>{raid.wings.map((item,index)=><View key={item.id} style={s.checkpoint}><Text style={s.name}>{item.name}</Text><Text style={s.meta}>{index<run.wingIndex?'CLEARED':index===run.wingIndex?'IN PROGRESS':'LOCKED'}</Text></View>)}
    <Text style={s.section}>RAID LOG</Text>{run.log.map((entry,index)=><Text key={index} style={s.log}>• {entry}</Text>)}
    {button('ABANDON RAID (KEEP CHECKPOINTS)',()=>{setState(abandonRaid(state));setNotice('Raid abandoned. Defeated guardians remain cleared in this local save.');})}
   </View>:null}
   {!run?<><Text style={s.section}>AVAILABLE RAIDS</Text>{RAIDS.map(item=>{const prior=state.runs[item.id];const cleared=prior?Object.values(prior.bossProgress).filter(p=>p.defeated).length:0;return <TouchableOpacity key={item.id} onPress={()=>setSelected(item.id)} style={[s.card,selected===item.id&&s.selected]}><Text style={s.name}>{item.name}</Text><Text style={s.meta}>LEVEL {item.recommendedLevel} • {item.partySize} PLAYERS • 3 WINGS • 6 BOSSES</Text><Text style={s.desc}>{item.description}</Text><Text style={s.meta}>{cleared}/6 GUARDIANS DEFEATED{prior?.completed?' • RAID CLEARED':''}</Text>{selected===item.id?<><Text style={s.section}>CHOOSE YOUR RAID ROLE</Text><View style={s.roles}>{ROLES.map(item=><TouchableOpacity key={item.id} onPress={()=>setRole(item.id)} style={[s.role,role===item.id&&s.roleSelected]}><Text style={s.roleTitle}>{item.label}</Text><Text style={s.desc}>{item.detail}</Text></TouchableOpacity>)}</View><View style={s.line}><Text style={s.meta}>PARTY SIZE</Text><Text style={s.meta}>{partySize} / 12</Text></View><View style={s.actions}>{button('−',()=>setPartySize(x=>Math.max(8,x-1)),partySize<=8)}{button('+',()=>setPartySize(x=>Math.min(12,x+1)),partySize>=12)}</View>{button(prior&&Object.values(prior.bossProgress).some(p=>p.defeated)?'RESUME RAID CHECKPOINT':'FORM RAID PARTY',()=>begin(item.id))}</>:null}</TouchableOpacity>;})}</>:null}
   <Text style={s.footer}>Party size and roles are simulated locally. No other players are connected. Raid progress, boss defeats and morale are saved on this device; online matchmaking, server-authoritative combat, loot distribution and cross-device checkpoints require backend services.</Text>
  </ScrollView>
 </SafeAreaView>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:'#12121a'},header:{flexDirection:'row',alignItems:'center',gap:14,padding:16,borderBottomWidth:1,borderColor:'#39332a'},kicker:{color:MUTED,fontSize:9,letterSpacing:2,fontWeight:'800'},title:{color:GOLD,fontSize:17,fontWeight:'900'},content:{padding:14,paddingBottom:40},summary:{padding:14,backgroundColor:'#191923',borderWidth:1,borderColor:'#39332a',marginBottom:12},summaryTitle:{color:GOLD,fontSize:12,fontWeight:'900'},notice:{color:'#e0c98e',fontSize:11,marginTop:10},section:{color:GOLD,fontSize:11,fontWeight:'900',letterSpacing:1.5,marginVertical:12},card:{backgroundColor:PANEL,borderWidth:1,borderColor:'#39332a',padding:13,borderRadius:6,marginBottom:10},selected:{borderColor:GOLD},line:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8,marginTop:8},name:{color:'#eee5d4',fontSize:13,fontWeight:'900'},wing:{color:GOLD,fontSize:15,fontWeight:'900',marginTop:10},meta:{color:GOLD,fontSize:9,fontWeight:'900',marginTop:7},desc:{color:'#b8ad9b',fontSize:10,lineHeight:16,marginTop:7},track:{height:7,backgroundColor:'#39332a',borderRadius:4,overflow:'hidden',marginTop:8},fill:{height:7,backgroundColor:GOLD},boss:{backgroundColor:'#191923',borderWidth:1,borderColor:'#6e332f',padding:12,marginTop:14},bossName:{color:'#eee5d4',fontSize:17,fontWeight:'900',marginTop:8},warning:{color:'#e28c70',fontSize:11,fontWeight:'900',marginTop:12},actions:{flexDirection:'row',flexWrap:'wrap',gap:7,marginTop:8},button:{padding:10,marginTop:8,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#79622d',borderRadius:4,backgroundColor:'#302819',minHeight:38},buttonText:{color:GOLD,fontSize:9,fontWeight:'900',textAlign:'center'},disabled:{opacity:.3},roles:{flexDirection:'row',flexWrap:'wrap',gap:7},role:{width:'48%',padding:9,borderWidth:1,borderColor:'#39332a',backgroundColor:'#191923'},roleSelected:{borderColor:GOLD,backgroundColor:'#302819'},roleTitle:{color:GOLD,fontSize:10,fontWeight:'900'},checkpoint:{paddingVertical:8,borderBottomWidth:1,borderColor:'#39332a',flexDirection:'row',justifyContent:'space-between'},log:{color:'#b8ad9b',fontSize:10,lineHeight:17,marginTop:5},footer:{color:'#77716a',fontSize:10,lineHeight:16,textAlign:'center',marginTop:16}});
