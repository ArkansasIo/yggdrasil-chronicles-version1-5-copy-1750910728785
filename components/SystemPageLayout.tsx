import React, { ReactNode, useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

type Entry = { exportName: string; screenName: string; title: string; description?: string };
type Props = { entry: Entry; entries: Entry[]; children: ReactNode };
type Subpage = { id: string; title: string; detail: string };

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

const TREES: Record<string,Subpage[]> = {
 CHARACTER:[
  {id:'profile',title:'Profile & Identity',detail:'Character name, origin, class, race, level, title and current specialization.'},
  {id:'attributes',title:'Primary Attributes',detail:'Strength, Dexterity, Constitution, Intelligence, Wisdom, Vitality, Spirit, Luck, Willpower and Charisma.'},
  {id:'derived',title:'Secondary Attributes',detail:'Health, stamina, focus, attack power, armor, resistance, critical chance, haste and recovery.'},
  {id:'progression',title:'Level & Progression',detail:'Experience, level milestones, attribute points, mastery and advancement rewards.'},
  {id:'class',title:'Class & Specialization',detail:'Class identity, skill trees, subclass paths, role and specialization bonuses.'},
  {id:'appearance',title:'Appearance & Cosmetics',detail:'Visual customization, dyes, outfits, mounts and collected cosmetic unlocks.'},
  {id:'equipment',title:'Equipment & Loadouts',detail:'Weapon sets, armor slots, talismans, saved builds and equipment comparisons.'},
  {id:'effects',title:'Status & Resistances',detail:'Active buffs, debuffs, crowd control, elemental resistance and immunities.'},
  {id:'journal',title:'Character Journal',detail:'Personal milestones, build notes, achievements and progression history.'}
 ],
 WORLD:[
  {id:'atlas',title:'World Atlas',detail:'Continents, regions, realms, world instances and discovered map layers.'},
  {id:'zones',title:'Zones & Biomes',detail:'Zone levels, environmental hazards, settlements, landmarks and exploration state.'},
  {id:'travel',title:'Travel & Waypoints',detail:'Discovered waypoints, fast travel destinations, routes and travel restrictions.'},
  {id:'events',title:'Dynamic Events',detail:'Public events, invasions, world activities, event timers and contribution records.'},
  {id:'bosses',title:'World Bosses',detail:'Boss locations, encounter requirements, mechanics, lockouts and reward tables.'},
  {id:'factions',title:'Factions & Reputation',detail:'Faction standing, allegiance, contracts, reputation ranks and vendors.'},
  {id:'weather',title:'Weather & World Time',detail:'Day/night cycle, weather states and environmental gameplay modifiers.'},
  {id:'secrets',title:'Exploration & Secrets',detail:'Hidden paths, collectibles, lore discoveries, map completion and exploration rewards.'},
  {id:'regions',title:'Realms & Instances',detail:'Realm selection, world capacity, instance status and region information.'}
 ],
 COMBAT:[
  {id:'styles',title:'Combat Styles',detail:'Action combat, turn-based combat, tactical commands, auto-battle and text encounters.'},
  {id:'rotation',title:'Skills & Rotations',detail:'Skill loadouts, resource costs, cooldowns, combos and priority rotations.'},
  {id:'tactics',title:'Tactics & Behavior',detail:'Target priorities, defensive thresholds, interrupts, positioning and AI behavior.'},
  {id:'formations',title:'Party Formations',detail:'Frontline, backline, flanking and role-based formation presets.'},
  {id:'bosses',title:'Boss Mechanics',detail:'Telegraphs, phases, counters, stagger windows, enrage timers and encounter notes.'},
  {id:'conditions',title:'Conditions & Control',detail:'Stagger, guard break, knockdown, silence, poison, burn, freeze and cleanse.'},
  {id:'logs',title:'Combat Logs & Metrics',detail:'Damage, healing, mitigation, threat, interrupts, deaths and encounter performance.'},
  {id:'rewards',title:'Combat Rewards',detail:'Encounter completion, loot, currencies, experience and reward history.'},
  {id:'difficulty',title:'Difficulty & Modifiers',detail:'Challenge tiers, scaling, affixes, accessibility and encounter modifiers.'}
 ],
 MULTIPLAYER:[
  {id:'party',title:'Party & Roles',detail:'Party roster, role assignments, readiness, leadership and group settings.'},
  {id:'guild',title:'Guilds & Alliances',detail:'Guild roster, ranks, permissions, alliances and shared objectives.'},
  {id:'finder',title:'Group Finder',detail:'Activity listings, role requirements, applications and matchmaking preferences.'},
  {id:'coop',title:'Cooperative Play',detail:'Co-op sessions, shared encounters, revive rules and party progression.'},
  {id:'pvp',title:'PvP & Rankings',detail:'Competitive modes, matchmaking rating, seasons, arenas and ranking history.'},
  {id:'social',title:'Social & Messages',detail:'Friends, player messages, invitations, blocks and communication preferences.'},
  {id:'network',title:'World & Server Status',detail:'Connection state, selected region, world population and session status.'}
 ],
 'DUNGEONS & RAIDS':[
  {id:'dungeons',title:'Dungeon Journal',detail:'Dungeon levels, wings, room objectives, bosses and completion records.'},
  {id:'raids',title:'Raid Journal',detail:'Raid wings, boss order, party size, checkpoints and weekly lockouts.'},
  {id:'trials',title:'Trials & Challenges',detail:'Solo and group trials, challenge tiers, scoring and reward milestones.'},
  {id:'towers',title:'Tower Progression',detail:'Floor progression, floor bosses, checkpoints and tower completion.'},
  {id:'finder',title:'Activity Finder',detail:'Queue preferences, role requirements, difficulty and group composition.'},
  {id:'loot',title:'Encounter Loot',detail:'Boss loot tables, set pieces, weekly rewards and collected drops.'},
  {id:'records',title:'Clear Records',detail:'Best times, completion history, deaths and encounter achievements.'}
 ],
 QUESTS:[
  {id:'main',title:'Main Story',detail:'Story chapters, campaign objectives, key decisions and unlock conditions.'},
  {id:'side',title:'Side Stories',detail:'Regional stories, character quests, optional objectives and discoveries.'},
  {id:'contracts',title:'Contracts & Bounties',detail:'Repeatable tasks, target lists, completion conditions and payouts.'},
  {id:'daily',title:'Daily & Weekly',detail:'Rotating objectives, weekly challenges and reset tracking.'},
  {id:'events',title:'Event Quests',detail:'Limited-time questlines, event currencies and participation rewards.'},
  {id:'achievements',title:'Achievements',detail:'Milestones, titles, collection goals and account-wide accomplishments.'},
  {id:'journal',title:'Quest Journal',detail:'Active, completed, failed and abandoned quest records.'}
 ],
 'ITEMS & EQUIPMENT':[
  {id:'inventory',title:'Inventory & Storage',detail:'Bag capacity, sorting, filters, stack management, bank and materials storage.'},
  {id:'weapons',title:'Weapons & Movesets',detail:'Weapon families, scaling, attack patterns, weapon skills and upgrade paths.'},
  {id:'armor',title:'Armor & Defense',detail:'Armor slots, weight classes, mitigation, resistance and appearance.'},
  {id:'accessories',title:'Accessories & Talismans',detail:'Charm slots, unique effects, attributes, substats and item power.'},
  {id:'rarity',title:'Rarity & Affixes',detail:'Item ranks, stars, affix pools, rolls, sockets and item level.'},
  {id:'sets',title:'Gear Sets & Bonuses',detail:'Set collections, thresholds, active bonuses and missing pieces.'},
  {id:'consumables',title:'Consumables',detail:'Potions, food, elixirs, scrolls, buffs and cooldowns.'},
  {id:'salvage',title:'Salvage & Trade',detail:'Repair, dismantle, vendor value, trading rules and item binding.'}
 ],
 CRAFTING:[
  {id:'gathering',title:'Gathering Professions',detail:'Herbalism, mining, logging, resource nodes and gathering skill.'},
  {id:'smithing',title:'Weapon & Armor Smithing',detail:'Weapon crafting, armor crafting, recipes, quality and station requirements.'},
  {id:'alchemy',title:'Alchemy & Cooking',detail:'Potions, elixirs, meals, consumable effects and recipe discovery.'},
  {id:'runes',title:'Runes & Enchanting',detail:'Rune forging, enchantments, sockets, extraction and imbuement.'},
  {id:'tempering',title:'Tempering & Masterworking',detail:'Upgrade ranks, affix enhancement, material costs and failure protection.'},
  {id:'jewelry',title:'Jewelcrafting',detail:'Gems, jewelry, talismans, socketing and stat combinations.'},
  {id:'recipes',title:'Recipes & Blueprints',detail:'Known recipes, research, unlock requirements and crafting discoveries.'},
  {id:'economy',title:'Materials & Economy',detail:'Resource stockpiles, market values, vendors and crafting costs.'}
 ],
 GAME:[
  {id:'save',title:'Save & Load',detail:'Local save slots, backups, restore points and save integrity.'},
  {id:'settings',title:'Game Settings',detail:'Display, audio, controls, accessibility and gameplay preferences.'},
  {id:'difficulty',title:'Difficulty & Rules',detail:'Challenge settings, combat rules, progression modifiers and assist options.'},
  {id:'account',title:'Account & Privacy',detail:'Profile settings, privacy controls and connected-service status.'},
  {id:'help',title:'Help & Codex',detail:'Tutorials, glossary, mechanics reference and support information.'}
 }
};

export default function SystemPageLayout({entry, entries, children}: Props) {
 const navigation = useNavigation<any>();
 const groups = useMemo(() => {
  const map = new Map<string,Entry[]>();
  entries.forEach(item => { const key=getGroup(item.screenName); if(!map.has(key)) map.set(key,[]); map.get(key)!.push(item); });
  return Array.from(map.entries()).map(([title,items])=>({id:title,title,entries:items}));
 }, [entries]);
 const currentGroup = getGroup(entry.screenName);
 const [selectedGroup,setSelectedGroup] = useState(currentGroup);
 const [selectedSubpage,setSelectedSubpage] = useState('');
 const group = groups.find(item=>item.id===selectedGroup) || groups.find(item=>item.id===currentGroup) || groups[0];
 const tree = TREES[selectedGroup] || TREES.GAME;
 const activeSubpage = tree.find(item=>item.id===selectedSubpage);
 const navigate = (item: Entry) => navigation.navigate(routeFor(item));
 return <View style={styles.shell}>
  <View style={styles.brand}><Text style={styles.brandKicker}>YGGDRASIL CHRONICLES</Text><Text style={styles.brandTitle}>SYSTEM NAVIGATION</Text></View>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mainMenu} contentContainerStyle={styles.mainMenuContent}>
   {groups.map(item=><TouchableOpacity key={item.id} onPress={()=>setSelectedGroup(item.id)} style={[styles.mainButton,selectedGroup===item.id&&styles.mainButtonActive]}><Text style={[styles.mainButtonText,selectedGroup===item.id&&styles.mainButtonTextActive]}>{item.title}</Text></TouchableOpacity>)}
  </ScrollView>
  {group ? <View style={styles.subMenuWrap}>
   <Text style={styles.subMenuLabel}>{group.title} / SYSTEM PAGES</Text>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subMenuContent}>
    {group.entries.map(item=><TouchableOpacity key={item.screenName} onPress={()=>navigate(item)} style={[styles.subButton,entry.screenName===item.screenName&&styles.subButtonActive]}>
      <Text numberOfLines={2} style={[styles.subButtonText,entry.screenName===item.screenName&&styles.subButtonTextActive]}>{item.title}</Text>
      {entry.screenName===item.screenName?<View style={styles.activeMark}/>:null}
    </TouchableOpacity>)}
   </ScrollView>
  </View>:null}
  <View style={styles.treeWrap}>
   <Text style={styles.treeLabel}>{currentGroup} / SUBPAGES</Text>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.treeContent}>
    {tree.map(item=><TouchableOpacity key={item.id} onPress={()=>setSelectedSubpage(selectedSubpage===item.id?'':item.id)} style={[styles.treeButton,selectedSubpage===item.id&&styles.treeButtonActive]}>
      <Text style={[styles.treeText,selectedSubpage===item.id&&styles.treeTextActive]}>{item.title}</Text>
    </TouchableOpacity>)}
   </ScrollView>
   {activeSubpage ? <View style={styles.subpageDetail}><Text style={styles.subpageTitle}>{activeSubpage.title}</Text><Text style={styles.subpageText}>{activeSubpage.detail}</Text></View>:null}
  </View>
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
 treeWrap:{backgroundColor:'#111119',borderBottomWidth:1,borderColor:'#39332a',paddingTop:6},
 treeLabel:{fontSize:8,color:'#a89968',fontWeight:'900',letterSpacing:1.3,paddingHorizontal:12,paddingBottom:5},
 treeContent:{paddingHorizontal:8,paddingBottom:7,alignItems:'stretch',gap:5},
 treeButton:{paddingHorizontal:9,paddingVertical:7,borderRadius:3,borderWidth:1,borderColor:'#39332a',backgroundColor:'#191923'},
 treeButtonActive:{borderColor:'#9b7937',backgroundColor:'#302819'},
 treeText:{fontSize:8,color:'#b4aa98',fontWeight:'800'},
 treeTextActive:{color:'#f0d68a'},
 subpageDetail:{marginHorizontal:10,marginBottom:7,padding:9,borderWidth:1,borderColor:'#62502b',backgroundColor:'#211d18',borderRadius:3},
 subpageTitle:{fontSize:9,color:'#e2c477',fontWeight:'900'},
 subpageText:{fontSize:9,color:'#c0b5a3',lineHeight:14,marginTop:3},
 pageContent:{flex:1}
});
