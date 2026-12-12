import React, { ReactNode, useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';

type Entry = { exportName: string; screenName: string; title: string; description?: string };
type Group = { id: string; title: string; entries: Entry[] };
type Props = { entry: Entry; entries: Entry[]; children: ReactNode };

const GROUP_LABELS: Record<string,string> = {
 Character:'CHARACTER', World:'WORLD', Combat:'COMBAT', Multiplayer:'MULTIPLAYER',
 Dungeon:'DUNGEONS & RAIDS', Dungeons:'DUNGEONS & RAIDS', Raid:'DUNGEONS & RAIDS', Raids:'DUNGEONS & RAIDS', Trials:'DUNGEONS & RAIDS', Tower:'DUNGEONS & RAIDS',
 Quests:'QUESTS', Quest:'QUESTS', Items:'ITEMS & EQUIPMENT', Crafting:'CRAFTING',
 Save:'GAME', Settings:'GAME', Difficulty:'GAME'
};
const getGroup = (name: string) => {
 const prefix = name.replace(/Screen$/, '').match(/^[A-Z][a-z]+/)?.[0] || 'Other';
 return GROUP_LABELS[prefix] || 'GAME';
};
const routeFor = (entry: Entry) => entry.screenName.replace(/Screen$/, '');

export default function SystemPageLayout({entry, entries, children}: Props) {
 const navigation = useNavigation<any>();
 const { width } = useWindowDimensions();
 const groups = useMemo(() => {
  const map = new Map<string,Entry[]>();
  entries.forEach(item => { const key=getGroup(item.screenName); if(!map.has(key)) map.set(key,[]); map.get(key)!.push(item); });
  return Array.from(map.entries()).map(([title,items])=>({id:title,title,entries:items}));
 }, [entries]);
 const currentGroup = getGroup(entry.screenName);
 const [selectedGroup,setSelectedGroup] = useState(currentGroup);
 const group = groups.find(item=>item.id===selectedGroup) || groups.find(item=>item.id===currentGroup) || groups[0];
 const navigate = (item: Entry) => navigation.navigate(routeFor(item));
 return <View style={styles.shell}>
  <View style={styles.brand}><Text style={styles.brandKicker}>YGGDRASIL CHRONICLES</Text><Text style={styles.brandTitle}>SYSTEM NAVIGATION</Text></View>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mainMenu} contentContainerStyle={styles.mainMenuContent}>
   {groups.map(item=><TouchableOpacity key={item.id} onPress={()=>setSelectedGroup(item.id)} style={[styles.mainButton,selectedGroup===item.id&&styles.mainButtonActive]}><Text style={[styles.mainButtonText,selectedGroup===item.id&&styles.mainButtonTextActive]}>{item.title}</Text></TouchableOpacity>)}
  </ScrollView>
  {group ? <View style={styles.subMenuWrap}>
   <Text style={styles.subMenuLabel}>{group.title} / SUBMENUS</Text>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subMenuContent}>
    {group.entries.map(item=><TouchableOpacity key={item.screenName} onPress={()=>navigate(item)} style={[styles.subButton,entry.screenName===item.screenName&&styles.subButtonActive]}>
      <Text numberOfLines={2} style={[styles.subButtonText,entry.screenName===item.screenName&&styles.subButtonTextActive]}>{item.title}</Text>
      {entry.screenName===item.screenName?<View style={styles.activeMark}/>:null}
    </TouchableOpacity>)}
   </ScrollView>
  </View>:null}
  <View style={styles.pageContent}>{children}</View>
 </View>;
}
const styles=StyleSheet.create({
 shell:{flex:1,backgroundColor:'#101016'},
 brand:{paddingHorizontal:14,paddingTop:9,paddingBottom:8,borderBottomWidth:1,borderColor:'#39332a',backgroundColor:'#15151d'},
 brandKicker:{fontSize:8,color:'#a89968',fontWeight:'900',letterSpacing:2},
 brandTitle:{fontSize:12,color:'#d4af37',fontWeight:'900',letterSpacing:1.4,marginTop:3},
 mainMenu:{maxHeight:42,backgroundColor:'#1b1a20',borderBottomWidth:1,borderColor:'#39332a'},
 mainMenuContent:{paddingHorizontal:8,alignItems:'center',gap:5},
 mainButton:{paddingHorizontal:12,paddingVertical:9,borderRadius:3,borderWidth:1,borderColor:'transparent'},
 mainButtonActive:{backgroundColor:'#332a19',borderColor:'#80672e'},
 mainButtonText:{fontSize:9,color:'#a99f8d',fontWeight:'900',letterSpacing:.8},
 mainButtonTextActive:{color:'#d4af37'},
 subMenuWrap:{backgroundColor:'#14141b',borderBottomWidth:1,borderColor:'#39332a',paddingTop:6},
 subMenuLabel:{fontSize:8,color:'#8d826e',fontWeight:'900',letterSpacing:1.4,paddingHorizontal:12,paddingBottom:4},
 subMenuContent:{paddingHorizontal:8,paddingBottom:7,alignItems:'stretch',gap:5},
 subButton:{minWidth:100,maxWidth:160,justifyContent:'center',paddingHorizontal:10,paddingVertical:8,borderWidth:1,borderColor:'#39332a',borderRadius:3,backgroundColor:'#1d1c24'},
 subButtonActive:{borderColor:'#d4af37',backgroundColor:'#302819'},
 subButtonText:{fontSize:9,color:'#b4aa98',fontWeight:'700'},
 subButtonTextActive:{color:'#f0d68a'},
 activeMark:{height:2,backgroundColor:'#d4af37',marginTop:5},
 pageContent:{flex:1}
});
