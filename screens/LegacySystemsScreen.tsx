import React,{useMemo,useState} from 'react';
import {ScrollView,View,Text,TouchableOpacity,StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {Ionicons} from '@expo/vector-icons';
import {ATTRIBUTES,BOSSES,REGIONS,WEAPONS,WEAPON_ARTS,SPELLS,STATUS_EFFECTS,COVENANTS,MULTIPLAYER_MODES,PROGRESSION,runeCost,weaponAttackRating,equipmentLoadStatus} from '../systems/eldenSystems';

type Tab='overview'|'combat'|'world'|'multiplayer'|'progression';
const GOLD='#D4AF37',MUTED='#A89968',PANEL='#20202b';
export default function LegacySystemsScreen(){
 const navigation=useNavigation(); const [tab,setTab]=useState<Tab>('overview'); const [level,setLevel]=useState(25); const [upgrade,setUpgrade]=useState(5); const [weaponIndex,setWeaponIndex]=useState(0);
 const sampleStats={vigor:25,mind:18,endurance:22,strength:30,dexterity:20,intelligence:28,faith:18,arcane:12};
 const weapon=WEAPONS[weaponIndex]; const attack=useMemo(()=>weaponAttackRating(weapon,sampleStats,upgrade),[weapon,upgrade]);
 const section=(title:string,subtitle?:string)=><View style={s.sectionHead}><Text style={s.sectionTitle}>{title}</Text>{subtitle?<Text style={s.muted}>{subtitle}</Text>:null}</View>;
 const card=(title:string,body:string,meta?:string)=><View key={title} style={s.card}><Text style={s.cardTitle}>{title}</Text>{meta?<Text style={s.meta}>{meta}</Text>:null}<Text style={s.body}>{body}</Text></View>;
 const tabs:[Tab,string,string][]=[['overview','grid','Overview'],['combat','flash','Combat'],['world','map','World'],['multiplayer','people','Online'],['progression','trending-up','Progression']];
 return <SafeAreaView style={s.root}><View style={s.header}><TouchableOpacity onPress={()=>navigation.goBack()}><Ionicons name="chevron-back" size={25} color={GOLD}/></TouchableOpacity><View style={{flex:1}}><Text style={s.kicker}>YGGDRASIL CHRONICLES</Text><Text style={s.heading}>THE SHATTERED REALMS</Text></View><Ionicons name="shield-half" size={25} color={GOLD}/></View>
 <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.tabs}>{tabs.map(([id,icon,label])=><TouchableOpacity key={id} onPress={()=>setTab(id)} style={[s.tab,tab===id&&s.activeTab]}><Ionicons name={icon as any} size={16} color={tab===id?GOLD:MUTED}/><Text style={[s.tabText,tab===id&&{color:GOLD}]}>{label}</Text></TouchableOpacity>)}</ScrollView>
 <ScrollView contentContainerStyle={s.content}>
 {tab==='overview'&&<>{section('Action RPG foundations','Core systems now represented in data and calculation modules.')}
 {ATTRIBUTES.map(a=>card(a.label,a.effect,'ATTRIBUTE'))}
 {section('Progression pillars')}{PROGRESSION.map(p=>card(p.name,p.detail))}
 </>}
 {tab==='combat'&&<>{section('Armament mastery','Select a weapon and test its calculated attack rating.')}
 <View style={s.card}><Text style={s.cardTitle}>{weapon.name}</Text><Text style={s.body}>{weapon.category.toUpperCase()} • {weapon.damageType.toUpperCase()} • {weapon.upgradePath.toUpperCase()}</Text><Text style={s.attack}>{attack} AR</Text><Text style={s.meta}>Upgrade level: +{upgrade} / +{weapon.maxUpgrade}</Text><View style={s.row}><TouchableOpacity style={s.action} onPress={()=>setWeaponIndex((weaponIndex+WEAPONS.length-1)%WEAPONS.length)}><Text style={s.actionText}>PREVIOUS</Text></TouchableOpacity><TouchableOpacity style={s.action} onPress={()=>setWeaponIndex((weaponIndex+1)%WEAPONS.length)}><Text style={s.actionText}>NEXT WEAPON</Text></TouchableOpacity></View><View style={s.row}><TouchableOpacity style={s.action} onPress={()=>setUpgrade(Math.max(0,upgrade-1))}><Text style={s.actionText}>− UPGRADE</Text></TouchableOpacity><TouchableOpacity style={s.action} onPress={()=>setUpgrade(Math.min(weapon.maxUpgrade,upgrade+1))}><Text style={s.actionText}>+ UPGRADE</Text></TouchableOpacity></View></View>
 {section('Weapon arts')}{WEAPON_ARTS.map(a=>card(a.name,a.description, a.affinity+' • '+a.fpCost+' FP'))}
 {section('Sorceries & incantations')}{SPELLS.map(a=>card(a.name,a.description,a.school.toUpperCase()+' • '+a.fpCost+' FP'))}
 {section('Afflictions & status buildup')}{STATUS_EFFECTS.map(a=>card(a.name,a.description,a.type.toUpperCase()+' • '+a.buildUp+' BUILDUP'))}
 </>
 }
 {tab==='world'&&<>{section('Open world regions','Distinct exploration tiers, field bosses and resting points.')}{REGIONS.map(r=>card(r.name,r.biome+'\nSites: '+r.sites.join(', ')+'\nResting beacons: '+r.gracePoints.join(', ')+'\nField bosses: '+r.fieldBosses.join(', '),'RECOMMENDED LEVEL '+r.recommendedLevel))}
 {section('Major boss encounters')}{BOSSES.map(b=>card(b.name,b.phases.map(p=>p.name+': '+p.mechanics.join('; ')).join('\n'),b.region+' • LEVEL '+b.level+' • '+b.health.toLocaleString()+' HP'))}
 {section('Oaths & covenants')}{COVENANTS.map(c=>card(c.name,c.goal+'\nRewards: '+c.reward))}
 </>}
 {tab==='multiplayer'&&<>{section('Online play foundations','These are game rules and UI data; live networking requires a server and authenticated backend.')}{MULTIPLAYER_MODES.map(m=>card(m.name,m.rules,m.party))}{card('Fair-play matchmaking','Normalize level, weapon upgrade and party size for competitive queues. Use server-authoritative combat validation, rate limits and anti-cheat telemetry.','NETWORK ARCHITECTURE')}{card('Persistent guilds','Store membership, ranks, treasury, event contributions and audit logs in a shared backend.','NETWORK ARCHITECTURE')}</>}
 {tab==='progression'&&<>{section('Rune leveling calculator','Illustrative rune curve used by the local progression model.')}{card('Next level cost',runeCost(level).toLocaleString()+' runes','LEVEL '+level)}<View style={s.row}><TouchableOpacity style={s.action} onPress={()=>setLevel(Math.max(1,level-1))}><Text style={s.actionText}>− LEVEL</Text></TouchableOpacity><TouchableOpacity style={s.action} onPress={()=>setLevel(Math.min(713,level+1))}><Text style={s.actionText}>+ LEVEL</Text></TouchableOpacity></View>{card('Equip load breakpoints','Light: below 30% • Medium: 30–69.9% • Heavy: 70–100% • Overloaded: above 100%.',equipmentLoadStatus(62,90).toUpperCase()+' LOAD SAMPLE')}{PROGRESSION.map(p=>card(p.name,p.detail))}</>}
 <View style={s.footer}><Text style={s.footerText}>Original Yggdrasil content • Offline systems prototype • Multiplayer services require backend deployment</Text></View>
 </ScrollView></SafeAreaView>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:'#12121a'},header:{flexDirection:'row',alignItems:'center',gap:14,padding:16,borderBottomWidth:1,borderColor:'#39332a'},kicker:{color:MUTED,fontSize:10,letterSpacing:2},heading:{color:GOLD,fontSize:17,fontWeight:'800',letterSpacing:1},tabs:{maxHeight:54,borderBottomWidth:1,borderColor:'#39332a'},tab:{flexDirection:'row',alignItems:'center',gap:7,paddingHorizontal:15,paddingVertical:15,borderBottomWidth:2,borderBottomColor:'transparent'},activeTab:{borderBottomColor:GOLD},tabText:{color:MUTED,fontSize:12,fontWeight:'700'},content:{padding:15,paddingBottom:40},sectionHead:{marginTop:14,marginBottom:10},sectionTitle:{color:GOLD,fontSize:17,fontWeight:'800'},muted:{color:MUTED,fontSize:12,marginTop:4},card:{backgroundColor:PANEL,borderWidth:1,borderColor:'#39332a',borderRadius:8,padding:14,marginBottom:9},cardTitle:{color:'#eee8d8',fontSize:15,fontWeight:'800'},meta:{color:GOLD,fontSize:10,letterSpacing:1,marginTop:5,marginBottom:5},body:{color:'#bcb8ad',fontSize:13,lineHeight:19,marginTop:5},attack:{color:GOLD,fontSize:30,fontWeight:'900',marginVertical:8},row:{flexDirection:'row',gap:8,marginTop:9},action:{flex:1,backgroundColor:'#302a20',borderColor:'#75602e',borderWidth:1,borderRadius:6,padding:11,alignItems:'center'},actionText:{color:GOLD,fontWeight:'800',fontSize:11},footer:{padding:16,alignItems:'center'},footerText:{color:'#77716a',fontSize:10,textAlign:'center',lineHeight:16}});
