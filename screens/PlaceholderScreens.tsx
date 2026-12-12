import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import SystemPageLayout from '../components/SystemPageLayout';

type Entry = { exportName: string; screenName: string; title: string; description: string };
const ENTRIES: Entry[] = [{"exportName":"CharacterInventoryScreen","screenName":"CharacterInventoryScreen","title":"INVENTORY","description":"Manage your items, weapons, armor, and consumables."},{"exportName":"CharacterStatusScreen","screenName":"CharacterStatusScreen","title":"STATUS EFFECTS","description":"View active buffs, debuffs, and temporary effects."},{"exportName":"CharacterLevelingScreen","screenName":"CharacterLevelingScreen","title":"LEVELING & PROGRESSION","description":"Spend attribute points and plan your character build."},{"exportName":"CharacterClassesScreen","screenName":"CharacterClassesScreen","title":"CLASSES & SPECIALIZATIONS","description":"Learn about different character classes and their abilities."},{"exportName":"CharacterRacesScreen","screenName":"CharacterRacesScreen","title":"RACES & BLOODLINES","description":"Explore the different races and their unique traits."},{"exportName":"CharacterSubclassesScreen","screenName":"CharacterSubclassesScreen","title":"SUBCLASSES","description":"Advanced specializations for your character class."},{"exportName":"CharacterLoadoutsScreen","screenName":"CharacterLoadoutsScreen","title":"LOADOUTS","description":"Save and manage different equipment and skill setups."},{"exportName":"WorldFastTravelScreen","screenName":"WorldFastTravelScreen","title":"FAST TRAVEL","description":"Quickly travel between discovered Sites of Grace."},{"exportName":"WorldCovenantsScreen","screenName":"WorldCovenantsScreen","title":"COVENANTS & FACTIONS","description":"Manage your allegiances and faction relationships."},{"exportName":"WorldExplorationScreen","screenName":"WorldExplorationScreen","title":"EXPLORATION","description":"Track your exploration progress and hidden secrets."},{"exportName":"WorldBossesScreen","screenName":"WorldBossesScreen","title":"WORLD BOSSES","description":"View and track world bosses across the Lands Between."},{"exportName":"WorldEventsScreen","screenName":"WorldEventsScreen","title":"WORLD EVENTS","description":"Participate in limited-time world events and activities."},{"exportName":"WorldWeatherScreen","screenName":"WorldWeatherScreen","title":"WEATHER & TIME","description":"Current weather conditions and time of day effects."},{"exportName":"WorldFactionsScreen","screenName":"WorldFactionsScreen","title":"FACTION STANDINGS","description":"View your reputation with different factions."},{"exportName":"CombatBattlesScreen","screenName":"CombatBattlesScreen","title":"ACTIVE BATTLES","description":"Engage in tactical combat encounters."},{"exportName":"CombatTacticsScreen","screenName":"CombatTacticsScreen","title":"BATTLE TACTICS","description":"Plan and execute advanced combat strategies."},{"exportName":"CombatFormationsScreen","screenName":"CombatFormationsScreen","title":"UNIT FORMATIONS","description":"Organize your party formations for optimal combat."},{"exportName":"CombatCommandsScreen","screenName":"CombatCommandsScreen","title":"COMMAND CENTER","description":"Issue commands and coordinate battle strategies."},{"exportName":"CombatBossesScreen","screenName":"CombatBossesScreen","title":"BOSS STRATEGIES","description":"Learn strategies for defeating powerful bosses."},{"exportName":"CombatEncountersScreen","screenName":"CombatEncountersScreen","title":"RECENT ENCOUNTERS","description":"Review your recent combat encounters and performance."},{"exportName":"CombatRewardsScreen","screenName":"CombatRewardsScreen","title":"BATTLE REWARDS","description":"Claim rewards from your victorious battles."},{"exportName":"CombatDifficultyScreen","screenName":"CombatDifficultyScreen","title":"DIFFICULTY SETTINGS","description":"Adjust combat difficulty and challenge modifiers."},{"exportName":"MultiplayerCoopScreen","screenName":"MultiplayerCoopScreen","title":"COOPERATIVE PLAY","description":"Team up with other players for cooperative adventures."},{"exportName":"MultiplayerPvPScreen","screenName":"MultiplayerPvPScreen","title":"PVP INVASIONS","description":"Engage in player vs player combat and invasions."},{"exportName":"MultiplayerMessagesScreen","screenName":"MultiplayerMessagesScreen","title":"PLAYER MESSAGES","description":"Leave messages for other players and read their tips."},{"exportName":"MultiplayerSummonsScreen","screenName":"MultiplayerSummonsScreen","title":"SUMMON SIGNS","description":"Summon other players or offer your assistance."},{"exportName":"MultiplayerPartyScreen","screenName":"MultiplayerPartyScreen","title":"PARTY MANAGEMENT","description":"Manage your party and coordinate with teammates."},{"exportName":"MultiplayerGroupFinderScreen","screenName":"MultiplayerGroupFinderScreen","title":"GROUP FINDER","description":"Find groups for dungeons, raids, and other activities."},{"exportName":"MultiplayerRankingsScreen","screenName":"MultiplayerRankingsScreen","title":"PVP RANKINGS","description":"View PvP leaderboards and your competitive ranking."},{"exportName":"RaidsListScreen","screenName":"RaidsListScreen","title":"RAIDS (12 PLAYERS)","description":"Browse and join large-scale raid encounters."},{"exportName":"RaidDetailScreen","screenName":"RaidDetailScreen","title":"RAID DETAILS","description":"View detailed information about raid encounters."},{"exportName":"TrialsListScreen","screenName":"TrialsListScreen","title":"TRIALS (6-8 PLAYERS)","description":"Challenge yourself in trials with unique mechanics."},{"exportName":"TrialDetailScreen","screenName":"TrialDetailScreen","title":"TRIAL DETAILS","description":"Learn about trial mechanics and rewards."},{"exportName":"TowerSoloScreen","screenName":"TowerSoloScreen","title":"TOWER (SOLO 1-100)","description":"Climb the tower floors in this solo challenge."},{"exportName":"QuestsMainScreen","screenName":"QuestsMainScreen","title":"MAIN QUESTLINE","description":"Follow the main story and discover the truth."},{"exportName":"QuestsSideScreen","screenName":"QuestsSideScreen","title":"SIDE QUESTS","description":"Explore optional quests and side stories."},{"exportName":"QuestsContractsScreen","screenName":"QuestsContractsScreen","title":"BOUNTIES & CONTRACTS","description":"Take on bounties and contracts for rewards."},{"exportName":"QuestsAchievementsScreen","screenName":"QuestsAchievementsScreen","title":"ACHIEVEMENTS","description":"Track your accomplishments and unlock rewards."},{"exportName":"QuestsEventsScreen","screenName":"QuestsEventsScreen","title":"LIMITED EVENTS","description":"Participate in time-limited special events."},{"exportName":"QuestRewardsScreen","screenName":"QuestRewardsScreen","title":"QUEST REWARDS","description":"Claim rewards from completed quests."},{"exportName":"QuestProgressScreen","screenName":"QuestProgressScreen","title":"QUEST PROGRESS","description":"Track your progress on active quests."},{"exportName":"ItemsInventoryScreen","screenName":"ItemsInventoryScreen","title":"INVENTORY MANAGEMENT","description":"Organize and manage your inventory items."},{"exportName":"ItemsWeaponsScreen","screenName":"ItemsWeaponsScreen","title":"WEAPONS","description":"Browse and compare different weapon types."},{"exportName":"ItemsArmorScreen","screenName":"ItemsArmorScreen","title":"ARMOR & APPAREL","description":"View armor sets and their defensive properties."},{"exportName":"ItemsConsumablesScreen","screenName":"ItemsConsumablesScreen","title":"CONSUMABLES","description":"Manage potions, consumables, and temporary items."},{"exportName":"ItemsMaterialsScreen","screenName":"ItemsMaterialsScreen","title":"MATERIALS","description":"View crafting materials and upgrade components."},{"exportName":"ItemsRarityScreen","screenName":"ItemsRarityScreen","title":"ITEM RARITY GUIDE","description":"Learn about different item rarities and qualities."},{"exportName":"ItemsEquipmentSlotsScreen","screenName":"ItemsEquipmentSlotsScreen","title":"EQUIPMENT SLOTS","description":"Understand equipment slots and restrictions."},{"exportName":"ItemsSetBonusesScreen","screenName":"ItemsSetBonusesScreen","title":"SET BONUSES","description":"Discover powerful set bonuses and combinations."},{"exportName":"CraftingSmithingScreen","screenName":"CraftingSmithingScreen","title":"SMITHING","description":"Forge and upgrade weapons and armor."},{"exportName":"CraftingAlchemyScreen","screenName":"CraftingAlchemyScreen","title":"ALCHEMY","description":"Brew potions and create magical consumables."},{"exportName":"CraftingEnchantingScreen","screenName":"CraftingEnchantingScreen","title":"ENCHANTING","description":"Enchant equipment with magical properties."},{"exportName":"CraftingCookingScreen","screenName":"CraftingCookingScreen","title":"COOKING","description":"Prepare food for various beneficial effects."},{"exportName":"CraftingMaterialsScreen","screenName":"CraftingMaterialsScreen","title":"MATERIALS","description":"Manage your crafting materials and components."},{"exportName":"CraftingBlueprintsScreen","screenName":"CraftingBlueprintsScreen","title":"BLUEPRINTS & RECIPES","description":"Learn new recipes and crafting blueprints."},{"exportName":"SaveLoadScreen","screenName":"SaveLoadScreen","title":"SAVE & LOAD GAME","description":"Manage your game saves and character data."},{"exportName":"SettingsScreen","screenName":"SettingsScreen","title":"GAME SETTINGS","description":"Configure game settings and preferences."},{"exportName":"DifficultySettingsScreen","screenName":"DifficultySettingsScreen","title":"DIFFICULTY MODE","description":"Adjust game difficulty and challenge level."}];
const GOLD = '#D4AF37';
const PANEL = '#191923';
const STORAGE_PREFIX = 'yggdrasil.submenu-ui.v1.';
type RecordItem = { id: string; label: string; detail: string; done: boolean };
type PageState = { activeTab: 'overview'|'details'|'journal'; query: string; records: RecordItem[]; selected: string; notice: string };

function makeRecords(entry: Entry): RecordItem[] {
  const title = entry.title.toLowerCase();
  let labels: string[];
  if (title.includes('class') || title.includes('subclass') || title.includes('race') || title.includes('bloodline')) labels = ['Archetype & identity', 'Core traits and passive bonuses', 'Skill and progression paths', 'Advanced specialization'];
  else if (title.includes('weapon') || title.includes('armor') || title.includes('equipment') || title.includes('inventory') || title.includes('loadout') || title.includes('item')) labels = ['Equipped gear and item slots', 'Rarity, item level and affixes', 'Set bonuses and synergies', 'Storage, sorting and loadout plan'];
  else if (title.includes('quest') || title.includes('achievement') || title.includes('contract') || title.includes('bount')) labels = ['Available objectives', 'Active progress and milestones', 'Completion requirements', 'Rewards and claim history'];
  else if (title.includes('dungeon') || title.includes('raid') || title.includes('trial') || title.includes('tower')) labels = ['Encounter overview and recommended power', 'Boss mechanics and counterplay', 'Party composition and roles', 'Clear history and reward table'];
  else if (title.includes('craft') || title.includes('smith') || title.includes('alchemy') || title.includes('enchant') || title.includes('cook') || title.includes('blueprint') || title.includes('material')) labels = ['Profession rank and mastery', 'Known recipes and blueprints', 'Required materials and stations', 'Crafting quality and upgrade options'];
  else if (title.includes('world') || title.includes('map') || title.includes('location') || title.includes('travel') || title.includes('weather') || title.includes('explor')) labels = ['Region and point-of-interest overview', 'Discovered locations and routes', 'World events and local threats', 'Exploration records and discoveries'];
  else if (title.includes('multiplayer') || title.includes('party') || title.includes('guild') || title.includes('pvp') || title.includes('group') || title.includes('summon') || title.includes('coop') || title.includes('ranking')) labels = ['Roster and role composition', 'Group activity and availability', 'Social settings and permissions', 'Recent activity and results'];
  else if (title.includes('combat') || title.includes('battle') || title.includes('boss') || title.includes('tactic') || title.includes('formation') || title.includes('encounter')) labels = ['Combat readiness and loadout', 'Enemy patterns and telegraphs', 'Tactics, counters and formations', 'Battle records and rewards'];
  else if (title.includes('save') || title.includes('setting') || title.includes('difficulty')) labels = ['Current configuration', 'Available options and controls', 'Persistence and accessibility', 'Apply and review changes'];
  else labels = ['Current overview and status', 'Core attributes and available options', 'Progression, unlocks and requirements', 'History, records and rewards'];
  return labels.map((label, i) => ({ id: entry.screenName + '-' + i, label, detail: i===0 ? entry.description : ['Review current values and available actions for this section.','Compare requirements, bonuses and progression effects before committing changes.','Track milestones, unlock conditions and related systems.','Review recent activity and the rewards associated with this feature.'][i], done: false }));
}

function SubmenuPage({ entry }: { entry: Entry }) {
  const navigation = useNavigation<any>();
  const [tab, setTab] = useState<'overview'|'details'|'journal'>('overview');
  const [query, setQuery] = useState('');
  const [records, setRecords] = useState<RecordItem[]>(() => makeRecords(entry));
  const [selected, setSelected] = useState('');
  const [notice, setNotice] = useState('Changes are saved on this device.');
  const [loading, setLoading] = useState(true);
  const storageKey = STORAGE_PREFIX + entry.screenName;
  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(storageKey).then(raw => {
      if (!alive || !raw) return;
      try { const saved = JSON.parse(raw); if (Array.isArray(saved.records)) setRecords(saved.records); if (typeof saved.notice === 'string') setNotice(saved.notice); }
      catch { setNotice('A saved page record could not be read; defaults restored.'); }
    }).catch(() => setNotice('Local storage is unavailable; changes remain in this session.'))
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [storageKey]);
  const persist = async (next: RecordItem[], message: string) => {
    setRecords(next); setNotice(message);
    try { await AsyncStorage.setItem(storageKey, JSON.stringify({ records: next, notice: message, updatedAt: Date.now() })); }
    catch { setNotice('Updated in this session; device storage could not be written.'); }
  };
  const filtered = useMemo(() => records.filter(item => (item.label + ' ' + item.detail).toLowerCase().includes(query.toLowerCase())), [records, query]);
  const toggle = (item: RecordItem) => {
    const next = records.map(row => row.id === item.id ? { ...row, done: !row.done } : row);
    void persist(next, item.label + (item.done ? ' marked for review.' : ' marked complete in this local checklist.'));
  };
  const addJournal = () => {
    const next = [...records, { id: entry.screenName + '-note-' + Date.now(), label: 'Personal note ' + (records.length - 3), detail: 'Added from the ' + entry.title + ' page.', done: false }];
    void persist(next, 'A journal entry was added to this page.');
  };
  const reset = () => void persist(makeRecords(entry), 'This page checklist was reset to its defaults.');
  const completed = records.filter(x => x.done).length;
  return <SystemPageLayout entry={entry} entries={ENTRIES}>{<View style={styles.root}>
    <View style={styles.header}>
      <TouchableOpacity accessibilityLabel="Go back" onPress={() => navigation.goBack()} style={styles.back}><Ionicons name="arrow-back" size={21} color={GOLD}/></TouchableOpacity>
      <View style={{flex:1}}><Text style={styles.kicker}>YGGDRASIL CHRONICLES / SYSTEMS</Text><Text style={styles.title}>{entry.title}</Text></View>
      <View style={styles.counter}><Text style={styles.counterText}>{completed}/{records.length}</Text></View>
    </View>
    <View style={styles.hero}><Text style={styles.heroTitle}>{entry.title}</Text><Text style={styles.description}>{entry.description}</Text><View style={styles.progressTrack}><View style={[styles.progressFill,{width:(records.length ? completed/records.length*100 : 0)+'%'}]}/></View><Text style={styles.muted}>{completed} sections reviewed • {records.length} tracked sections</Text></View>
    <View style={styles.tabs}>{(['overview','details','journal'] as const).map(value=><TouchableOpacity key={value} onPress={()=>setTab(value)} style={[styles.tab,tab===value&&styles.activeTab]}><Text style={[styles.tabText,tab===value&&styles.activeTabText]}>{value.toUpperCase()}</Text></TouchableOpacity>)}</View>
    {tab==='overview' ? <View style={styles.body}>
      <TextInput value={query} onChangeText={setQuery} placeholder="Search this submenu..." placeholderTextColor="#827b70" style={styles.search}/>
      <ScrollView contentContainerStyle={{paddingBottom:28}}>{loading ? <ActivityIndicator color={GOLD}/> : filtered.map((item,index)=><TouchableOpacity key={item.id} onPress={()=>setSelected(selected===item.id?'':item.id)} style={[styles.card,selected===item.id&&styles.cardSelected]}>
        <View style={styles.cardTop}><View style={styles.index}><Text style={styles.indexText}>{String(index+1).padStart(2,'0')}</Text></View><View style={{flex:1}}><Text style={styles.cardTitle}>{item.label}</Text><Text style={styles.cardDetail}>{item.detail}</Text></View><Ionicons name={selected===item.id?'chevron-up':'chevron-down'} color={GOLD} size={17}/></View>
        {selected===item.id ? <View style={styles.expanded}><Text style={styles.expandedText}>Review this section, track its state, and use the checklist to record your progress. This page is connected to local device persistence.</Text><TouchableOpacity onPress={()=>toggle(item)} style={styles.action}><Ionicons name={item.done?'refresh':'checkmark-circle'} size={16} color={GOLD}/><Text style={styles.actionText}>{item.done?'MARK FOR REVIEW':'MARK REVIEWED'}</Text></TouchableOpacity></View> : null}
        <View style={styles.statusRow}><Text style={styles.status}>{item.done?'REVIEWED':'NOT REVIEWED'}</Text><Text style={styles.openHint}>SELECT TO EXPAND</Text></View>
      </TouchableOpacity>)}
      {!filtered.length ? <Text style={styles.empty}>No sections match that search.</Text> : null}
      </ScrollView>
    </View> : tab==='details' ? <ScrollView style={styles.body} contentContainerStyle={{paddingBottom:30}}>
      <Text style={styles.section}>SYSTEM DETAILS</Text><View style={styles.detailCard}><Text style={styles.cardTitle}>Feature purpose</Text><Text style={styles.cardDetail}>{entry.description}</Text></View>
      <View style={styles.detailCard}><Text style={styles.cardTitle}>Progress tracking</Text><Text style={styles.cardDetail}>This submenu tracks {records.length} review sections. {completed} are currently marked complete. Updates persist locally using the device storage layer.</Text></View>
      <View style={styles.detailCard}><Text style={styles.cardTitle}>Integration status</Text><Text style={styles.cardDetail}>This page is an interactive system component. Online account synchronization, shared multiplayer state and server validation are not implied by local records.</Text></View>
      <TouchableOpacity style={styles.action} onPress={reset}><Ionicons name="refresh" size={16} color={GOLD}/><Text style={styles.actionText}>RESET PAGE CHECKLIST</Text></TouchableOpacity>
    </ScrollView> : <View style={styles.body}>
      <Text style={styles.section}>PAGE JOURNAL</Text><Text style={styles.cardDetail}>Record notes and review items associated with {entry.title}.</Text>
      <TouchableOpacity style={styles.primary} onPress={addJournal}><Ionicons name="add-circle-outline" size={17} color="#17130b"/><Text style={styles.primaryText}>ADD JOURNAL ENTRY</Text></TouchableOpacity>
      <ScrollView contentContainerStyle={{paddingBottom:24}}>{records.filter(x=>x.id.includes('-note-')).map(item=><View key={item.id} style={styles.detailCard}><Text style={styles.cardTitle}>{item.label}</Text><Text style={styles.cardDetail}>{item.detail}</Text></View>)}</ScrollView>
    </View>}
    <View style={styles.footer}><Ionicons name="save-outline" color={GOLD} size={14}/><Text style={styles.footerText}>{notice}</Text></View>
  </View>}</SystemPageLayout>;
}

export const CharacterInventoryScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CharacterInventoryScreen')!} />;
export const CharacterStatusScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CharacterStatusScreen')!} />;
export const CharacterLevelingScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CharacterLevelingScreen')!} />;
export const CharacterClassesScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CharacterClassesScreen')!} />;
export const CharacterRacesScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CharacterRacesScreen')!} />;
export const CharacterSubclassesScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CharacterSubclassesScreen')!} />;
export const CharacterLoadoutsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CharacterLoadoutsScreen')!} />;
export const WorldFastTravelScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'WorldFastTravelScreen')!} />;
export const WorldCovenantsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'WorldCovenantsScreen')!} />;
export const WorldExplorationScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'WorldExplorationScreen')!} />;
export const WorldBossesScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'WorldBossesScreen')!} />;
export const WorldEventsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'WorldEventsScreen')!} />;
export const WorldWeatherScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'WorldWeatherScreen')!} />;
export const WorldFactionsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'WorldFactionsScreen')!} />;
export const CombatBattlesScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CombatBattlesScreen')!} />;
export const CombatTacticsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CombatTacticsScreen')!} />;
export const CombatFormationsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CombatFormationsScreen')!} />;
export const CombatCommandsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CombatCommandsScreen')!} />;
export const CombatBossesScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CombatBossesScreen')!} />;
export const CombatEncountersScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CombatEncountersScreen')!} />;
export const CombatRewardsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CombatRewardsScreen')!} />;
export const CombatDifficultyScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CombatDifficultyScreen')!} />;
export const MultiplayerCoopScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'MultiplayerCoopScreen')!} />;
export const MultiplayerPvPScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'MultiplayerPvPScreen')!} />;
export const MultiplayerMessagesScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'MultiplayerMessagesScreen')!} />;
export const MultiplayerSummonsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'MultiplayerSummonsScreen')!} />;
export const MultiplayerPartyScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'MultiplayerPartyScreen')!} />;
export const MultiplayerGroupFinderScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'MultiplayerGroupFinderScreen')!} />;
export const MultiplayerRankingsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'MultiplayerRankingsScreen')!} />;
export const RaidsListScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'RaidsListScreen')!} />;
export const RaidDetailScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'RaidDetailScreen')!} />;
export const TrialsListScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'TrialsListScreen')!} />;
export const TrialDetailScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'TrialDetailScreen')!} />;
export const TowerSoloScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'TowerSoloScreen')!} />;
export const QuestsMainScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'QuestsMainScreen')!} />;
export const QuestsSideScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'QuestsSideScreen')!} />;
export const QuestsContractsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'QuestsContractsScreen')!} />;
export const QuestsAchievementsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'QuestsAchievementsScreen')!} />;
export const QuestsEventsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'QuestsEventsScreen')!} />;
export const QuestRewardsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'QuestRewardsScreen')!} />;
export const QuestProgressScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'QuestProgressScreen')!} />;
export const ItemsInventoryScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'ItemsInventoryScreen')!} />;
export const ItemsWeaponsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'ItemsWeaponsScreen')!} />;
export const ItemsArmorScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'ItemsArmorScreen')!} />;
export const ItemsConsumablesScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'ItemsConsumablesScreen')!} />;
export const ItemsMaterialsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'ItemsMaterialsScreen')!} />;
export const ItemsRarityScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'ItemsRarityScreen')!} />;
export const ItemsEquipmentSlotsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'ItemsEquipmentSlotsScreen')!} />;
export const ItemsSetBonusesScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'ItemsSetBonusesScreen')!} />;
export const CraftingSmithingScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CraftingSmithingScreen')!} />;
export const CraftingAlchemyScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CraftingAlchemyScreen')!} />;
export const CraftingEnchantingScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CraftingEnchantingScreen')!} />;
export const CraftingCookingScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CraftingCookingScreen')!} />;
export const CraftingMaterialsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CraftingMaterialsScreen')!} />;
export const CraftingBlueprintsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'CraftingBlueprintsScreen')!} />;
export const SaveLoadScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'SaveLoadScreen')!} />;
export const SettingsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'SettingsScreen')!} />;
export const DifficultySettingsScreen = () => <SubmenuPage entry={ENTRIES.find(x => x.exportName === 'DifficultySettingsScreen')!} />;

const styles = StyleSheet.create({
 root:{flex:1,backgroundColor:'#101016'},header:{minHeight:66,flexDirection:'row',alignItems:'center',paddingHorizontal:13,paddingTop:8,paddingBottom:10,borderBottomWidth:1,borderColor:'#39332a',gap:10},back:{width:38,height:38,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#62502b',borderRadius:5,backgroundColor:'#201c17'},kicker:{color:'#9b8d70',fontSize:8,fontWeight:'800',letterSpacing:1.5},title:{color:GOLD,fontSize:15,fontWeight:'900',marginTop:4},counter:{borderWidth:1,borderColor:'#62502b',paddingHorizontal:9,paddingVertical:6,borderRadius:4},counterText:{color:GOLD,fontSize:11,fontWeight:'900'},hero:{padding:15,backgroundColor:'#191923',borderBottomWidth:1,borderColor:'#39332a'},heroTitle:{color:'#eee5d4',fontSize:17,fontWeight:'900'},description:{color:'#b8ad9b',fontSize:11,lineHeight:17,marginTop:6},progressTrack:{height:5,backgroundColor:'#39332a',marginTop:13,borderRadius:3,overflow:'hidden'},progressFill:{height:5,backgroundColor:GOLD},muted:{color:'#8d8578',fontSize:9,marginTop:6},tabs:{flexDirection:'row',paddingHorizontal:12,paddingTop:10,gap:7},tab:{flex:1,paddingVertical:10,alignItems:'center',borderWidth:1,borderColor:'#39332a',backgroundColor:'#191923',borderRadius:4},activeTab:{borderColor:GOLD,backgroundColor:'#302819'},tabText:{color:'#9b927f',fontSize:9,fontWeight:'900',letterSpacing:1},activeTabText:{color:GOLD},body:{flex:1,padding:12},search:{height:40,borderWidth:1,borderColor:'#51452f',backgroundColor:'#191923',borderRadius:4,paddingHorizontal:12,color:'#eee5d4',marginBottom:10,fontSize:12},card:{backgroundColor:PANEL,borderWidth:1,borderColor:'#39332a',borderRadius:5,padding:12,marginBottom:8},cardSelected:{borderColor:GOLD},cardTop:{flexDirection:'row',alignItems:'center',gap:10},index:{width:30,height:30,alignItems:'center',justifyContent:'center',backgroundColor:'#302819',borderRadius:4},indexText:{color:GOLD,fontWeight:'900',fontSize:10},cardTitle:{color:'#eee5d4',fontSize:12,fontWeight:'900'},cardDetail:{color:'#b8ad9b',fontSize:10,lineHeight:16,marginTop:5},expanded:{borderTopWidth:1,borderColor:'#39332a',marginTop:11,paddingTop:10},expandedText:{color:'#b8ad9b',fontSize:10,lineHeight:16},action:{flexDirection:'row',alignItems:'center',gap:7,alignSelf:'flex-start',borderWidth:1,borderColor:'#79622d',paddingHorizontal:11,paddingVertical:9,marginTop:10,borderRadius:4},actionText:{color:GOLD,fontSize:9,fontWeight:'900'},statusRow:{flexDirection:'row',justifyContent:'space-between',marginTop:10},status:{color:GOLD,fontSize:8,fontWeight:'900'},openHint:{color:'#77716a',fontSize:8},empty:{color:'#b8ad9b',textAlign:'center',padding:20},section:{color:GOLD,fontSize:10,fontWeight:'900',letterSpacing:1.5,marginBottom:10},detailCard:{backgroundColor:PANEL,borderWidth:1,borderColor:'#39332a',padding:13,borderRadius:5,marginBottom:9},primary:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,padding:12,backgroundColor:GOLD,borderRadius:4,marginVertical:12},primaryText:{color:'#17130b',fontSize:10,fontWeight:'900'},footer:{minHeight:34,borderTopWidth:1,borderColor:'#39332a',paddingHorizontal:12,flexDirection:'row',alignItems:'center',gap:7},footerText:{color:'#9b927f',fontSize:9,flex:1}
});
