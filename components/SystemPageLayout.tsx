import React, { ReactNode, useMemo, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

type Entry = { exportName: string; screenName: string; title: string; description?: string };
type Props = { entry: Entry; entries: Entry[]; children: ReactNode };
type Subpage = { id: string; title: string; detail: string };
type SubpageChild = { id: string; title: string; detail: string };
const SUBPAGE_CHILDREN: Record<string, SubpageChild[]> = {
 'CHARACTER:profile': [{id:'identity',title:'Identity',detail:'Name, portrait, origin, race and character biography.'},{id:'class-role',title:'Class & Role',detail:'Current class, specialization, combat role and class traits.'},{id:'titles',title:'Titles',detail:'Earned titles, selected title and milestone records.'}],
 'CHARACTER:attributes': [{id:'strength',title:'Strength',detail:'Physical damage, heavy weapon scaling and carry capacity.'},{id:'dexterity',title:'Dexterity',detail:'Precision, mobility, attack speed and finesse scaling.'},{id:'vigor',title:'Vigor',detail:'Maximum health and physical survivability.'},{id:'endurance',title:'Endurance',detail:'Stamina, guard stability and equipment burden.'},{id:'intelligence',title:'Intelligence',detail:'Arcane power and spell scaling.'},{id:'mind-faith',title:'Mind & Faith',detail:'Focus reserves, restorative power and sacred abilities.'},{id:'arcane-luck',title:'Arcane & Luck',detail:'Status buildup, discovery and unusual effect scaling.'}],
 'CHARACTER:derived': [{id:'health',title:'Health & Recovery',detail:'Maximum health, regeneration, healing received and shields.'},{id:'stamina',title:'Stamina & Guard',detail:'Stamina pool, recovery, block strength and guard break resistance.'},{id:'offense',title:'Offensive Ratings',detail:'Attack power, critical chance, accuracy, haste and skill damage.'},{id:'defense',title:'Defensive Ratings',detail:'Armor, elemental resistance, mitigation and status resistance.'}],
 'CHARACTER:progression': [{id:'experience',title:'Experience',detail:'Current level, experience earned and next-level requirement.'},{id:'attributes-points',title:'Attribute Points',detail:'Available points and allocation rules.'},{id:'mastery',title:'Mastery',detail:'Weapon mastery, profession mastery and account progression.'},{id:'milestones',title:'Milestones',detail:'Level rewards, unlocks and advancement milestones.'}],
 'CHARACTER:class': [{id:'archetype',title:'Archetype',detail:'Choose from Vanguard, Spellweaver, Wildstalker, Oathkeeper, Reaver, Shadeblade, Runecaller and Warden.'},{id:'specialization',title:'Specialization',detail:'Specialization paths, passive traits and role modifiers.'},{id:'skill-tree',title:'Skill Trees',detail:'Offense, defense, support and arcane skill branches.'}],
 'WORLD:atlas': [{id:'continents',title:'Continents',detail:'Large-scale world geography and continent discovery.'},{id:'regions',title:'Regions',detail:'Regional maps, recommended levels and travel connections.'},{id:'map-layers',title:'Map Layers',detail:'Settlements, dungeons, resource nodes and discovered markers.'}],
 'WORLD:zones': [{id:'biomes',title:'Biomes',detail:'Forest, marsh, highland, volcanic, coastal and arcane environments.'},{id:'level-ranges',title:'Zone Levels',detail:'Recommended level ranges and encounter scaling.'},{id:'hazards',title:'Environmental Hazards',detail:'Weather exposure, corruption, traps and terrain threats.'}],
 'WORLD:travel': [{id:'waypoints',title:'Waypoints',detail:'Unlocked fast-travel points and travel restrictions.'},{id:'routes',title:'Routes',detail:'Roads, portals, ferries and cross-region travel.'},{id:'mounts',title:'Mounts',detail:'Mount collection, movement bonuses and unlocks.'}],
 'WORLD:events': [{id:'public-events',title:'Public Events',detail:'Shared regional objectives and participation rewards.'},{id:'invasions',title:'Invasions',detail:'World invasion encounters and defense objectives.'},{id:'timers',title:'Event Schedule',detail:'Event rotation and local activity availability.'}],
 'WORLD:bosses': [{id:'field-bosses',title:'Field Bosses',detail:'Open-world elite bosses and regional spawn locations.'},{id:'world-bosses',title:'World Bosses',detail:'Large group encounters, telegraphs and reward pools.'},{id:'boss-records',title:'Boss Records',detail:'Defeated bosses, first clears and weekly rewards.'}],
 'COMBAT:styles': [{id:'action',title:'Action Combat',detail:'Real-time movement, dodging, guarding, attacks and skill timing.'},{id:'turn-based',title:'Turn-Based Combat',detail:'Initiative, turn order, action points and tactical choices.'},{id:'auto-battle',title:'Auto-Battle',detail:'Party behavior, skill priorities and automated encounter rules.'},{id:'text-combat',title:'Text Encounters',detail:'Narrative combat log, command selection and turn resolution.'}],
 'COMBAT:rotation': [{id:'active-skills',title:'Active Skills',detail:'Equipped skills, resource costs, cooldowns and targeting.'},{id:'passives',title:'Passive Skills',detail:'Persistent bonuses and conditional effects.'},{id:'combos',title:'Combos',detail:'Skill chains, weapon arts and follow-up windows.'}],
 'COMBAT:tactics': [{id:'targeting',title:'Target Priorities',detail:'Target selection, focus fire and threat-based decisions.'},{id:'defense-rules',title:'Defensive Rules',detail:'Dodge, guard, heal and interrupt thresholds.'},{id:'ai-behavior',title:'Party AI',detail:'Role behavior, formation logic and ability priorities.'}],
 'COMBAT:bosses': [{id:'telegraphs',title:'Telegraphs',detail:'Read attack warnings and choose dodge, guard, interrupt or cleanse.'},{id:'phases',title:'Boss Phases',detail:'Phase transitions, escalating patterns and enrage states.'},{id:'stagger',title:'Stagger & Breaks',detail:'Poise damage, stagger windows and vulnerability.'}],
 'COMBAT:logs': [{id:'damage-log',title:'Damage',detail:'Damage dealt, damage per second and skill breakdown.'},{id:'healing-log',title:'Healing',detail:'Healing done, overhealing, shields and support contribution.'},{id:'mitigation-log',title:'Mitigation',detail:'Damage prevented, blocks, dodges and interrupts.'}],
 'MULTIPLAYER:party': [{id:'roster',title:'Roster',detail:'Party members, roles, readiness and member status.'},{id:'roles',title:'Role Assignments',detail:'Tank, healer, damage and support role composition.'},{id:'loot-rules',title:'Loot Rules',detail:'Group reward distribution and personal loot preferences.'}],
 'DUNGEONS & RAIDS:dungeons': [{id:'dungeon-list',title:'Dungeon List',detail:'Available expeditions, recommended level and party size.'},{id:'room-path',title:'Room Progression',detail:'Room objectives, hazards, combat and boss encounters.'},{id:'dungeon-rewards',title:'Dungeon Rewards',detail:'Completion rewards, loot tables and clear records.'}],
 'DUNGEONS & RAIDS:raids': [{id:'raid-wings',title:'Raid Wings',detail:'Wing order, boss encounters and checkpoint progression.'},{id:'raid-roles',title:'Raid Roles',detail:'Party role selection and encounter responsibilities.'},{id:'raid-lockouts',title:'Weekly Lockouts',detail:'Weekly completion status and reward eligibility.'}],
 'QUESTS:main': [{id:'chapters',title:'Chapters',detail:'Main story chapters and campaign milestones.'},{id:'objectives',title:'Objectives',detail:'Current objectives, prerequisites and completion state.'},{id:'decisions',title:'Story Decisions',detail:'Recorded choices and their narrative consequences.'}],
 'ITEMS & EQUIPMENT:inventory': [{id:'bags',title:'Bags',detail:'Inventory slots, sorting, stack sizes and filters.'},{id:'bank',title:'Bank Storage',detail:'Stored equipment, crafting materials and account collections.'},{id:'materials',title:'Materials',detail:'Gathered resources and crafting stockpiles.'}],
 'ITEMS & EQUIPMENT:weapons': [{id:'weapon-types',title:'Weapon Types',detail:'Greatblades, swords, polearms, bows, catalysts and other weapon families.'},{id:'movesets',title:'Movesets',detail:'Light attacks, heavy attacks, charged attacks and weapon arts.'},{id:'upgrades',title:'Weapon Upgrades',detail:'Tempering, masterworking and weapon scaling.'}],
 'CRAFTING:gathering': [{id:'herbalism',title:'Herbalism',detail:'Harvest herbs, flowers and alchemical reagents.'},{id:'mining',title:'Mining',detail:'Extract ores, crystals and forge materials.'},{id:'logging',title:'Logging',detail:'Harvest timber, heartwood and rare logs.'}],
 'CRAFTING:tempering': [{id:'temper',title:'Tempering',detail:'Improve gear ranks and strengthen affixes.'},{id:'masterwork',title:'Masterworking',detail:'Advance item quality and reinforce core attributes.'},{id:'materials',title:'Upgrade Materials',detail:'Track required resources and upgrade costs.'}],
 'GAME:settings': [{id:'display',title:'Display',detail:'Screen layout, resolution and interface scale.'},{id:'audio',title:'Audio',detail:'Music, effects, voice and ambient volume.'},{id:'controls',title:'Controls',detail:'Keyboard, touch and controller bindings.'},{id:'accessibility',title:'Accessibility',detail:'Text size, contrast, motion and gameplay assists.'}]
};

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
 const [selectedChild,setSelectedChild] = useState('');
 const group = groups.find(item=>item.id===selectedGroup) || groups.find(item=>item.id===currentGroup) || groups[0];
 const tree = TREES[selectedGroup] || TREES.GAME;
 const activeSubpage = tree.find(item=>item.id===selectedSubpage);
 const childItems = activeSubpage ? (SUBPAGE_CHILDREN[selectedGroup+':'+activeSubpage.id] || [{id:'overview',title:'Overview',detail:activeSubpage.detail},{id:'requirements',title:'Requirements',detail:'Review unlock conditions, prerequisites and recommended progression.'},{id:'records',title:'Records',detail:'Track your discoveries, history and completion records.'}]) : [];
 const activeChild = childItems.find(item=>item.id===selectedChild);
 const navigate = (item: Entry) => navigation.navigate(routeFor(item));
 return <View style={styles.shell}>
  <View style={styles.brand}><Text style={styles.brandKicker}>YGGDRASIL CHRONICLES</Text><Text style={styles.brandTitle}>SYSTEM NAVIGATION</Text></View>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mainMenu} contentContainerStyle={styles.mainMenuContent}>
   {groups.map(item=><TouchableOpacity key={item.id} onPress={()=>{setSelectedGroup(item.id);setSelectedSubpage('');setSelectedChild('');}} style={[styles.mainButton,selectedGroup===item.id&&styles.mainButtonActive]}><Text style={[styles.mainButtonText,selectedGroup===item.id&&styles.mainButtonTextActive]}>{item.title}</Text></TouchableOpacity>)}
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
   <Text style={styles.treeLabel}>{group?.title || currentGroup} / SUBPAGES</Text>
   <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.treeContent}>
    {tree.map(item=><TouchableOpacity key={item.id} onPress={()=>{setSelectedSubpage(selectedSubpage===item.id?'':item.id);setSelectedChild('');}} style={[styles.treeButton,selectedSubpage===item.id&&styles.treeButtonActive]}>
      <Text style={[styles.treeText,selectedSubpage===item.id&&styles.treeTextActive]}>{item.title}</Text>
    </TouchableOpacity>)}
   </ScrollView>
   {activeSubpage ? <View style={styles.subpageDetail}><Text style={styles.subpageTitle}>{activeSubpage.title} / PAGE SECTIONS</Text><Text style={styles.subpageText}>{activeSubpage.detail}</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.childContent}>{childItems.map(child=><TouchableOpacity key={child.id} onPress={()=>setSelectedChild(selectedChild===child.id?'':child.id)} style={[styles.childButton,selectedChild===child.id&&styles.childButtonActive]}><Text style={[styles.childText,selectedChild===child.id&&styles.childTextActive]}>{child.title}</Text></TouchableOpacity>)}</ScrollView>{activeChild?<View style={styles.childDetail}><Text style={styles.subpageTitle}>{activeChild.title}</Text><Text style={styles.subpageText}>{activeChild.detail}</Text></View>:null}</View>:null}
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
 childContent:{gap:5,paddingTop:8,paddingBottom:2},
 childButton:{paddingHorizontal:8,paddingVertical:6,borderWidth:1,borderColor:'#4a4130',borderRadius:3,backgroundColor:'#17171f'},
 childButtonActive:{borderColor:'#d4af37',backgroundColor:'#352b1a'},
 childText:{fontSize:8,color:'#b8ad9a',fontWeight:'800'},
 childTextActive:{color:'#f0d68a'},
 childDetail:{marginTop:7,padding:8,borderLeftWidth:2,borderLeftColor:'#d4af37',backgroundColor:'#17171f'},
 pageContent:{flex:1}
});
