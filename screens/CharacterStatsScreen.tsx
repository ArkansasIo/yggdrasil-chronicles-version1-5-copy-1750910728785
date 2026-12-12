import React,{useEffect,useMemo,useState} from 'react';
import {SafeAreaView,ScrollView,View,Text,TouchableOpacity,StyleSheet,ActivityIndicator} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useNavigation} from '@react-navigation/native';
import {Ionicons} from '@expo/vector-icons';
import {ARMORY_STORAGE_KEY,createArmoryState,normalizeArmoryState,type ArmoryState} from '../systems/gameEconomy';
import {ADVANCEMENT_STORAGE_KEY,createAdvancementState,normalizeAdvancementState,type AdvancementState} from '../systems/characterAdvancement';
import {calculateCharacterBuild} from '../systems/characterBuild';
import {ATTRIBUTES} from '../systems/eldenSystems';
const GOLD='#D4AF37',MUTED='#A89968',PANEL='#20202b';
const COMBAT:[string,keyof ReturnType<typeof calculateCharacterBuild>['stats']][]=[
 ['Critical Chance','critical'],['Guard','guard'],['Healing','healing'],['Fire Power','fire'],['Resistance','resistance'],['Accuracy','accuracy'],['Bonus Health','health'],['Focus','focus'],['Stamina','stamina'],['Bonus Damage','damage']
];
export default function CharacterStatsScreen(){
 const nav=useNavigation<any>();
 const [armory,setArmory]=useState<ArmoryState>(createArmoryState);
 const [advancement,setAdvancement]=useState<AdvancementState>(createAdvancementState);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{let live=true;Promise.all([AsyncStorage.getItem(ARMORY_STORAGE_KEY),AsyncStorage.getItem(ADVANCEMENT_STORAGE_KEY)]).then(([a,b])=>{if(!live)return;try{if(a)setArmory(normalizeArmoryState(JSON.parse(a)));}catch(e){console.warn('Could not load character armory',e);}try{if(b)setAdvancement(normalizeAdvancementState(JSON.parse(b)));}catch(e){console.warn('Could not load character advancement',e);}}).catch(e=>console.warn('Character stats load failed',e)).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[]);
 const build=useMemo(()=>calculateCharacterBuild(armory,advancement),[armory,advancement]);
 const primary=ATTRIBUTES.map(a=>({label:a.label,value:build.stats[a.id],detail:a.effect}));
 const equipped=Object.values(armory.equipped).filter(Boolean).length;
 if(loading)return <SafeAreaView style={s.root}><ActivityIndicator color={GOLD}/></SafeAreaView>;
 const statRow=(label:string,value:number,detail?:string)=><View key={label} style={s.statRow}><View style={{flex:1}}><Text style={s.statName}>{label}</Text>{detail?<Text style={s.muted}>{detail}</Text>:null}</View><Text style={s.value}>{Number(value.toFixed(1))}</Text></View>;
 return <SafeAreaView style={s.root}><View style={s.header}><TouchableOpacity onPress={()=>nav.goBack()}><Ionicons name="chevron-back" size={24} color={GOLD}/></TouchableOpacity><View style={{flex:1}}><Text style={s.kicker}>YGGDRASIL • CHARACTER PROFILE</Text><Text style={s.title}>LIVE CHARACTER STATS</Text></View><Ionicons name="stats-chart" size={22} color={GOLD}/></View><ScrollView contentContainerStyle={s.content}>
 <View style={s.hero}><Text style={s.heroLabel}>CALCULATED BUILD POWER</Text><Text style={s.power}>{build.stats.power.toLocaleString()}</Text><Text style={s.muted}>{equipped} equipped gear pieces • {Object.keys(advancement.talismans).length} talismans • {build.activeSets.length} active gear sets</Text></View>
 <Text style={s.section}>PRIMARY ATTRIBUTES</Text><View style={s.card}>{primary.map(x=>statRow(x.label,x.value,x.detail))}</View>
 <Text style={s.section}>SECONDARY & COMBAT RATINGS</Text><View style={s.grid}>{COMBAT.map(([label,key])=><View key={key} style={s.tile}><Text style={s.muted}>{label.toUpperCase()}</Text><Text style={s.tileValue}>{Number(build.stats[key].toFixed(1))}</Text></View>)}</View>
 <Text style={s.section}>EQUIPMENT CONTRIBUTION</Text><View style={s.card}>{build.equippedItems.length?build.equippedItems.map(item=><View key={item.id} style={s.statRow}><View style={{flex:1}}><Text style={s.statName}>{item.name}</Text><Text style={s.muted}>{item.slot} • Item level {item.itemLevel}</Text></View><Text style={s.value}>{item.power} PWR</Text></View>):<Text style={s.muted}>No gear equipped. Visit Equipment or Armory to equip items.</Text>}</View>
 <Text style={s.section}>TALISMAN CONTRIBUTION</Text><View style={s.card}>{Object.values(advancement.talismans).filter(Boolean).length?Object.values(advancement.talismans).filter(Boolean).map(t=><View key={t!.id} style={s.statRow}><View style={{flex:1}}><Text style={s.statName}>{t!.name}</Text><Text style={s.muted}>{t!.slot} • {t!.rarity} • Item level {t!.itemLevel}</Text></View><Text style={s.value}>{t!.power} PWR</Text></View>):<Text style={s.muted}>No talismans equipped. Open Relic & Talisman Mastery to equip a charm.</Text>}</View>
 <Text style={s.section}>ACTIVE SET BONUSES</Text><View style={s.card}>{build.activeSets.length?build.activeSets.map(set=><View key={set.setId} style={{paddingVertical:8}}><Text style={s.statName}>{set.name} • {set.pieces} pieces</Text>{set.bonuses.map(b=><Text key={b} style={s.muted}>• {b}</Text>)}</View>):<Text style={s.muted}>No active set bonuses. Equip matching gear pieces to activate them.</Text>}</View>
 <TouchableOpacity style={s.button} onPress={()=>nav.navigate('CharacterBuild')}><Ionicons name="construct-outline" size={17} color="#17130b"/><Text style={s.buttonText}>OPEN BUILD DETAILS</Text></TouchableOpacity>
 <Text style={s.note}>These values are calculated from the locally saved armory and character advancement state. They are a client-side profile preview, not server-authoritative multiplayer attributes.</Text>
 </ScrollView></SafeAreaView>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:'#12121a'},header:{flexDirection:'row',alignItems:'center',gap:13,padding:15,borderBottomWidth:1,borderColor:'#39332a'},kicker:{fontSize:9,color:MUTED,letterSpacing:1.6},title:{fontSize:16,color:GOLD,fontWeight:'900',marginTop:3},content:{padding:14,paddingBottom:40},hero:{backgroundColor:PANEL,borderWidth:1,borderColor:'#75602e',borderRadius:8,padding:18,alignItems:'center'},heroLabel:{fontSize:9,color:MUTED,letterSpacing:1.6,fontWeight:'900'},power:{fontSize:34,color:GOLD,fontWeight:'900',marginVertical:5},muted:{fontSize:10,color:MUTED,marginTop:3,lineHeight:15},section:{fontSize:11,color:GOLD,fontWeight:'900',letterSpacing:1.3,marginTop:18,marginBottom:8},card:{backgroundColor:PANEL,borderWidth:1,borderColor:'#39332a',borderRadius:7,padding:12,marginBottom:8},statRow:{flexDirection:'row',alignItems:'center',paddingVertical:8,borderBottomWidth:1,borderColor:'#39332a'},statName:{fontSize:12,color:'#eee5d4',fontWeight:'800'},value:{fontSize:16,color:GOLD,fontWeight:'900'},grid:{flexDirection:'row',flexWrap:'wrap',gap:7},tile:{width:'48%',backgroundColor:PANEL,borderWidth:1,borderColor:'#39332a',borderRadius:6,padding:11},tileValue:{fontSize:19,color:'#eee5d4',fontWeight:'900',marginTop:4},button:{marginTop:12,backgroundColor:GOLD,padding:12,borderRadius:5,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8},buttonText:{fontSize:10,color:'#17130b',fontWeight:'900'},note:{fontSize:10,color:'#898274',lineHeight:16,marginTop:14}});
