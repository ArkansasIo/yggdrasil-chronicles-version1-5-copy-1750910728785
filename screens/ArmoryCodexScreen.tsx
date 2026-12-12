import React from 'react';
import {SafeAreaView,ScrollView,View,Text,TouchableOpacity,StyleSheet} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Ionicons} from '@expo/vector-icons';
import {CLASS_ARCHETYPES,GEAR_CATALOG,SKILL_CATALOG,CREATURE_CATALOG,AFFIX_POOL,CRAFTING_RECIPES,WORLD_REGIONS,GAMEPLAY_LOOPS} from '../systems/contentCatalog';
const GOLD='#D4AF37',MUTED='#A89968',PANEL='#20202b';
export default function ArmoryCodexScreen(){
 const navigation=useNavigation();
 const section=(title:string,subtitle:string,children:React.ReactNode)=><View style={s.card}><Text style={s.section}>{title}</Text><Text style={s.muted}>{subtitle}</Text>{children}</View>;
 const row=(name:string,meta:string,description:string,extra?:string)=><View key={name} style={s.entry}><View style={s.row}><Text style={s.name}>{name}</Text><Text style={s.tag}>{meta}</Text></View><Text style={s.body}>{description}</Text>{extra?<Text style={s.detail}>{extra}</Text>:null}</View>;
 return <SafeAreaView style={s.root}><View style={s.header}><TouchableOpacity onPress={()=>navigation.goBack()}><Ionicons name="chevron-back" size={24} color={GOLD}/></TouchableOpacity><View style={{flex:1}}><Text style={s.kicker}>YGGDRASIL • FIELD MANUAL</Text><Text style={s.title}>ARMORY & WORLD CODEX</Text></View><Ionicons name="book" size={23} color={GOLD}/></View><ScrollView contentContainerStyle={s.content}>
 {section('CLASS ARCHETYPES','Eight original party roles designed around tank, healer, damage and hybrid play.',CLASS_ARCHETYPES.map(x=>row(x.name,x.role,x.description,'Primary attributes: '+x.primary)))}
 {section('WEAPONRY & RELICS','Starter gear catalogue. Item power and affixes are data definitions; equip and drop systems are separate.',GEAR_CATALOG.map(x=>row(x.name,x.rarity+' • iLvl '+x.itemLevel+' • Power '+x.power,x.description,x.affixes.join(' / '))))}
 {section('SKILL LIBRARY','Initial class skills with resource cost and cooldown metadata.',SKILL_CATALOG.map(x=>row(x.name,x.className+' • '+x.tree,x.description,'Cost '+x.resourceCost+' • Cooldown '+x.cooldown+'s')))}
 {section('AFFIX COMPENDIUM','Affixes define offensive, defensive and utility build identities.',AFFIX_POOL.map(x=>row(x.name,x.tier,x.effect)))}
 {section('BESTIARY','Original enemy and boss concepts for the world encounter pipeline.',CREATURE_CATALOG.map(x=>row(x.name,x.kind.toUpperCase()+' • Lv '+x.level,x.role+' — '+x.signature,'Region: '+x.region)))}
 {section('CRAFTING RECIPES','Recipes list required inputs and outputs; crafting execution and skill progression are a next integration stage.',CRAFTING_RECIPES.map(x=>row(x.name,x.profession,x.requiredSkill+' skill required','Inputs: '+Object.entries(x.ingredients).map(([k,v])=>k+' ×'+v).join(', ')+' → '+Object.entries(x.output).map(([k,v])=>k+' ×'+v).join(', '))))}
 {section('WORLD REGIONS','Original region progression and activity themes.',WORLD_REGIONS.map(x=>row(x.name,'Recommended Lv '+x.recommendedLevel,x.biome,x.activities.join(' • '))))}
 {section('CORE GAME LOOPS','The repeatable player loops that connect exploration, builds, crafting, group play and endgame.',GAMEPLAY_LOOPS.map(x=>row(x.name,'SYSTEM LOOP',x.steps)))}
 <Text style={s.footer}>This codex is local game content. Online trading, authoritative drops, party matchmaking and shared world state require server-side services.</Text>
 </ScrollView></SafeAreaView>;
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:'#12121a'},header:{flexDirection:'row',alignItems:'center',gap:14,padding:16,borderBottomWidth:1,borderColor:'#39332a'},kicker:{color:MUTED,fontSize:10,letterSpacing:2},title:{color:GOLD,fontSize:17,fontWeight:'900'},content:{padding:14,paddingBottom:40},card:{backgroundColor:PANEL,borderWidth:1,borderColor:'#39332a',borderRadius:9,padding:14,marginBottom:11},section:{color:GOLD,fontSize:13,fontWeight:'900',letterSpacing:1.2},muted:{color:MUTED,fontSize:10,lineHeight:16,marginTop:5},entry:{paddingVertical:10,borderBottomWidth:1,borderColor:'#39332a'},row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8},name:{color:'#F0E8D8',fontSize:13,fontWeight:'800',flex:1},tag:{color:GOLD,fontSize:9,fontWeight:'800'},body:{color:'#c4bcae',fontSize:11,lineHeight:17,marginTop:5},detail:{color:'#8f9a9a',fontSize:10,lineHeight:15,marginTop:4},footer:{color:'#77716a',fontSize:10,textAlign:'center',lineHeight:16,marginTop:10}});
