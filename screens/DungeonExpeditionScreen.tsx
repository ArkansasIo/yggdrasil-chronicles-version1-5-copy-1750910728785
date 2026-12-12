import React,{useEffect,useState} from 'react';
import {SafeAreaView,ScrollView,View,Text,TouchableOpacity,StyleSheet,ActivityIndicator} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useNavigation} from '@react-navigation/native';
import {Ionicons} from '@expo/vector-icons';
import {DUNGEONS,DUNGEON_RUN_STORAGE_KEY,createDungeonRunState,normalizeDungeonRunState,startDungeonRun,resolveDungeonAction,abandonDungeonRun,type DungeonRunState,type DungeonAction} from '../systems/dungeonRuns';
const GOLD='#D4AF37',MUTED='#A89968',PANEL='#20202b';
export default function DungeonExpeditionScreen(){
 const navigation=useNavigation<any>();
 const [state,setState]=useState<DungeonRunState>(createDungeonRunState);
 const [selected,setSelected]=useState(DUNGEONS[0].id);
 const [ready,setReady]=useState(false);
 const [notice,setNotice]=useState('Choose an expedition and prepare your party.');
 useEffect(()=>{let live=true;AsyncStorage.getItem(DUNGEON_RUN_STORAGE_KEY).then(raw=>{if(live&&raw){try{const next=normalizeDungeonRunState(JSON.parse(raw));setState(next);if(next.activeRunId)setSelected(next.activeRunId);}catch(error){console.warn('Dungeon save invalid',error);}}}).catch(error=>console.warn('Dungeon load failed',error)).finally(()=>{if(live)setReady(true);});return()=>{live=false;};},[]);
 useEffect(()=>{if(ready)AsyncStorage.setItem(DUNGEON_RUN_STORAGE_KEY,JSON.stringify(state)).catch(error=>console.warn('Dungeon save failed',error));},[state,ready]);
 const run=state.activeRunId?state.runs[state.activeRunId]:undefined;
 const dungeon=DUNGEONS.find(item=>item.id===(run?.dungeonId||selected))||DUNGEONS[0];
 const room=run?dungeon.rooms[run.roomIndex]:undefined;
 const button=(label:string,onPress:()=>void,disabled=false)=><TouchableOpacity onPress={onPress} disabled={disabled} style={[s.button,disabled&&s.disabled]}><Text style={s.buttonText}>{label}</Text></TouchableOpacity>;
 const begin=(id:string)=>{const result=startDungeonRun(state,id);setNotice(result.message);if(result.ok){setState(result.state);setSelected(id);}};
 const act=(action:DungeonAction)=>{const result=resolveDungeonAction(state,action);setNotice(result.message);if(result.ok)setState(result.state);};
 if(!ready)return <SafeAreaView style={s.root}><ActivityIndicator color={GOLD}/></SafeAreaView>;
 return <SafeAreaView style={s.root}>
  <View style={s.header}><TouchableOpacity onPress={()=>navigation.goBack()}><Ionicons name="arrow-back" size={22} color={GOLD}/></TouchableOpacity><View style={{flex:1}}><Text style={s.kicker}>EXPEDITION JOURNAL</Text><Text style={s.title}>DUNGEON DELVES</Text></View><Ionicons name="key" size={22} color={GOLD}/></View>
  <ScrollView contentContainerStyle={s.content}>
   <View style={s.summary}><Text style={s.summaryTitle}>ROOM-BASED EXPEDITIONS</Text><Text style={s.desc}>Explore multi-room dungeons, clear combat waves, solve mechanisms, disarm hazards and defeat the final guardian. Progress is saved locally on this device.</Text><Text style={s.notice}>{notice}</Text></View>
   {run&&room?<View style={s.card}>
    <Text style={s.kicker}>ACTIVE EXPEDITION • ROOM {run.roomIndex+1}/{dungeon.rooms.length}</Text><Text style={s.name}>{dungeon.name}</Text><Text style={s.room}>{room.name}</Text><Text style={s.desc}>{room.objective}</Text>
    <View style={s.progressTrack}><View style={[s.progressFill,{width:((run.progress/room.target*100)+'%') as `${number}%`}]}/></View>
    <Text style={s.meta}>{room.enemy.toUpperCase()} • {run.progress}/{room.target} OBJECTIVES</Text>
    <Text style={s.desc}>Required approach: {room.requiredAction.toUpperCase()}</Text>
    <View style={s.actions}>{(['fight','interact','disarm','defend'] as DungeonAction[]).map(action=><View key={action} style={{flex:1}}>{button(action.toUpperCase(),()=>act(action),action!==room.requiredAction)}</View>)}</View>
    {button('ABANDON EXPEDITION',()=>{setState(abandonDungeonRun(state));setNotice('Expedition abandoned. You can begin another delve.');})}
   </View>:null}
   {!run?<><Text style={s.section}>AVAILABLE DUNGEONS</Text>{DUNGEONS.map(item=>{const prior=state.runs[item.id];return <TouchableOpacity key={item.id} onPress={()=>setSelected(item.id)} style={[s.card,selected===item.id&&s.selected]}><View style={s.line}><Text style={s.name}>{item.name}</Text><Text style={s.meta}>LVL {item.recommendedLevel}</Text></View><Text style={s.desc}>{item.description}</Text><Text style={s.meta}>PARTY {item.partySize} • {item.rooms.length} ROOMS {prior?' • LAST RUN: '+prior.status.toUpperCase():''}</Text>{selected===item.id?button('ENTER DUNGEON',()=>begin(item.id)):null}</TouchableOpacity>;})}</>:null}
   {run?<><Text style={s.section}>EXPEDITION LOG</Text>{run.log.map((entry,index)=><Text key={index} style={s.log}>• {entry}</Text>)}</>:null}
   {!run&&Object.values(state.runs).some(item=>item.status==='completed')?<View style={s.card}><Text style={s.name}>COMPLETED EXPEDITIONS</Text>{Object.values(state.runs).filter(item=>item.status==='completed').map(item=><Text key={item.dungeonId} style={s.log}>✓ {DUNGEONS.find(d=>d.id===item.dungeonId)?.name} — cleared</Text>)}{button('VIEW DUNGEON & RAID REWARDS',()=>navigation.navigate('EncounterRewards'))}</View>:null}
   <Text style={s.footer}>This is a local dungeon progression prototype. Room actions simulate objectives; enemy combat, party matchmaking, server persistence and authoritative reward grants are separate systems.</Text>
  </ScrollView>
 </SafeAreaView>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:'#12121a'},header:{flexDirection:'row',alignItems:'center',gap:14,padding:16,borderBottomWidth:1,borderColor:'#39332a'},kicker:{color:MUTED,fontSize:9,letterSpacing:2,fontWeight:'800'},title:{color:GOLD,fontSize:17,fontWeight:'900'},content:{padding:14,paddingBottom:40},summary:{padding:14,backgroundColor:'#191923',borderWidth:1,borderColor:'#39332a',marginBottom:12},summaryTitle:{color:GOLD,fontSize:12,fontWeight:'900'},notice:{color:'#e0c98e',fontSize:11,marginTop:10},section:{color:GOLD,fontSize:11,fontWeight:'900',letterSpacing:1.5,marginVertical:12},card:{backgroundColor:PANEL,borderWidth:1,borderColor:'#39332a',padding:13,borderRadius:6,marginBottom:10},selected:{borderColor:GOLD},line:{flexDirection:'row',justifyContent:'space-between',gap:8},name:{color:'#eee5d4',fontSize:13,fontWeight:'900',flex:1},room:{color:GOLD,fontSize:16,fontWeight:'900',marginTop:10},meta:{color:GOLD,fontSize:9,fontWeight:'900',marginTop:8},desc:{color:'#b8ad9b',fontSize:10,lineHeight:16,marginTop:7},progressTrack:{height:7,backgroundColor:'#39332a',borderRadius:4,overflow:'hidden',marginTop:13},progressFill:{height:7,backgroundColor:GOLD},actions:{flexDirection:'row',flexWrap:'wrap',gap:6,marginTop:10},button:{padding:10,marginTop:10,alignItems:'center',borderWidth:1,borderColor:'#79622d',borderRadius:4,backgroundColor:'#302819'},buttonText:{color:GOLD,fontSize:9,fontWeight:'900'},disabled:{opacity:.3},log:{color:'#b8ad9b',fontSize:10,lineHeight:17,marginTop:5},footer:{color:'#77716a',fontSize:10,lineHeight:16,textAlign:'center',marginTop:16}});
