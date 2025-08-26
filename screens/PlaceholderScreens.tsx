// Placeholder screens for navigation - these can be enhanced later
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const createPlaceholderScreen = (screenName: string, title: string, description: string, backgroundSeed: string) => {
  const PlaceholderScreen = () => {
    const navigation = useNavigation();

    return (
      <ImageBackground
        source={{ uri: `https://api.a0.dev/assets/image?text=${backgroundSeed}&aspect=9:16&seed=${screenName}` }}
        style={styles.container}
      >
        <LinearGradient
          colors={['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0.8)']}
          style={styles.overlay}
        >
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color="#D4AF37" />
            </TouchableOpacity>
            <Text style={styles.title}>{title}</Text>
            <View style={styles.placeholder} />
          </View>

          <View style={styles.content}>
            <View style={styles.centerContainer}>
              <Ionicons name="construct" size={64} color="#D4AF37" />
              <Text style={styles.comingSoonTitle}>Coming Soon</Text>
              <Text style={styles.comingSoonDescription}>{description}</Text>
              <Text style={styles.implementationNote}>
                This feature is currently under development and will be available in a future update.
              </Text>
            </View>
          </View>
        </LinearGradient>
      </ImageBackground>
    );
  };

  // Set display name for debugging
  PlaceholderScreen.displayName = screenName;
  
  return PlaceholderScreen;
};

// Character Screens
export const CharacterInventoryScreen = createPlaceholderScreen(
  'CharacterInventoryScreen',
  'INVENTORY',
  'Manage your items, weapons, armor, and consumables.',
  'Fantasy%20inventory%20bag'
);

export const CharacterStatusScreen = createPlaceholderScreen(
  'CharacterStatusScreen', 
  'STATUS EFFECTS',
  'View active buffs, debuffs, and temporary effects.',
  'Fantasy%20character%20with%20magical%20aura'
);

export const CharacterLevelingScreen = createPlaceholderScreen(
  'CharacterLevelingScreen',
  'LEVELING & PROGRESSION', 
  'Spend attribute points and plan your character build.',
  'Fantasy%20character%20leveling%20up'
);

export const CharacterClassesScreen = createPlaceholderScreen(
  'CharacterClassesScreen',
  'CLASSES & SPECIALIZATIONS',
  'Learn about different character classes and their abilities.',
  'Fantasy%20class%20selection'
);

export const CharacterRacesScreen = createPlaceholderScreen(
  'CharacterRacesScreen',
  'RACES & BLOODLINES',
  'Explore the different races and their unique traits.',
  'Fantasy%20races%20selection'
);

export const CharacterSubclassesScreen = createPlaceholderScreen(
  'CharacterSubclassesScreen',
  'SUBCLASSES',
  'Advanced specializations for your character class.',
  'Fantasy%20subclass%20tree'
);

export const CharacterCustomizationScreen = createPlaceholderScreen(
  'CharacterCustomizationScreen',
  'APPEARANCE',
  'Customize your character\'s appearance and cosmetics.',
  'Fantasy%20character%20customization'
);

export const CharacterLoadoutsScreen = createPlaceholderScreen(
  'CharacterLoadoutsScreen',
  'LOADOUTS',
  'Save and manage different equipment and skill setups.',
  'Fantasy%20equipment%20loadout'
);

// World Screens
export const WorldLocationsScreen = createPlaceholderScreen(
  'WorldLocationsScreen',
  'DISCOVERED LOCATIONS',
  'View all the locations you\'ve discovered in your journey.',
  'Fantasy%20world%20map%20locations'
);

export const WorldFastTravelScreen = createPlaceholderScreen(
  'WorldFastTravelScreen',
  'FAST TRAVEL',
  'Quickly travel between discovered Sites of Grace.',
  'Fantasy%20fast%20travel%20portal'
);

export const WorldCovenantsScreen = createPlaceholderScreen(
  'WorldCovenantsScreen',
  'COVENANTS & FACTIONS',
  'Manage your allegiances and faction relationships.',
  'Fantasy%20covenant%20banners'
);

export const WorldExplorationScreen = createPlaceholderScreen(
  'WorldExplorationScreen',
  'EXPLORATION',
  'Track your exploration progress and hidden secrets.',
  'Fantasy%20exploration%20compass'
);

export const WorldBossesScreen = createPlaceholderScreen(
  'WorldBossesScreen',
  'WORLD BOSSES',
  'View and track world bosses across the Lands Between.',
  'Fantasy%20world%20boss%20encounter'
);

export const WorldEventsScreen = createPlaceholderScreen(
  'WorldEventsScreen',
  'WORLD EVENTS',
  'Participate in limited-time world events and activities.',
  'Fantasy%20world%20event'
);

export const WorldWeatherScreen = createPlaceholderScreen(
  'WorldWeatherScreen',
  'WEATHER & TIME',
  'Current weather conditions and time of day effects.',
  'Fantasy%20weather%20system'
);

export const WorldFactionsScreen = createPlaceholderScreen(
  'WorldFactionsScreen',
  'FACTION STANDINGS',
  'View your reputation with different factions.',
  'Fantasy%20faction%20standings'
);

// Combat Screens
export const CombatBattlesScreen = createPlaceholderScreen(
  'CombatBattlesScreen',
  'ACTIVE BATTLES',
  'Engage in tactical combat encounters.',
  'Fantasy%20combat%20battle'
);

export const CombatTacticsScreen = createPlaceholderScreen(
  'CombatTacticsScreen',
  'BATTLE TACTICS',
  'Plan and execute advanced combat strategies.',
  'Fantasy%20battle%20tactics'
);

export const CombatFormationsScreen = createPlaceholderScreen(
  'CombatFormationsScreen',
  'UNIT FORMATIONS',
  'Organize your party formations for optimal combat.',
  'Fantasy%20combat%20formation'
);

export const CombatCommandsScreen = createPlaceholderScreen(
  'CombatCommandsScreen',
  'COMMAND CENTER',
  'Issue commands and coordinate battle strategies.',
  'Fantasy%20command%20center'
);

export const CombatBossesScreen = createPlaceholderScreen(
  'CombatBossesScreen',
  'BOSS STRATEGIES',
  'Learn strategies for defeating powerful bosses.',
  'Fantasy%20boss%20strategy'
);

export const CombatEncountersScreen = createPlaceholderScreen(
  'CombatEncountersScreen',
  'RECENT ENCOUNTERS',
  'Review your recent combat encounters and performance.',
  'Fantasy%20combat%20history'
);

export const CombatRewardsScreen = createPlaceholderScreen(
  'CombatRewardsScreen',
  'BATTLE REWARDS',
  'Claim rewards from your victorious battles.',
  'Fantasy%20battle%20rewards'
);

export const CombatDifficultyScreen = createPlaceholderScreen(
  'CombatDifficultyScreen',
  'DIFFICULTY SETTINGS',
  'Adjust combat difficulty and challenge modifiers.',
  'Fantasy%20difficulty%20selection'
);

// Multiplayer Screens
export const MultiplayerCoopScreen = createPlaceholderScreen(
  'MultiplayerCoopScreen',
  'COOPERATIVE PLAY',
  'Team up with other players for cooperative adventures.',
  'Fantasy%20coop%20adventure'
);

export const MultiplayerPvPScreen = createPlaceholderScreen(
  'MultiplayerPvPScreen',
  'PVP INVASIONS',
  'Engage in player vs player combat and invasions.',
  'Fantasy%20pvp%20duel'
);

export const MultiplayerMessagesScreen = createPlaceholderScreen(
  'MultiplayerMessagesScreen',
  'PLAYER MESSAGES',
  'Leave messages for other players and read their tips.',
  'Fantasy%20message%20system'
);

export const MultiplayerSummonsScreen = createPlaceholderScreen(
  'MultiplayerSummonsScreen',
  'SUMMON SIGNS',
  'Summon other players or offer your assistance.',
  'Fantasy%20summon%20circle'
);

export const MultiplayerPartyScreen = createPlaceholderScreen(
  'MultiplayerPartyScreen',
  'PARTY MANAGEMENT',
  'Manage your party and coordinate with teammates.',
  'Fantasy%20party%20management'
);

export const MultiplayerGroupFinderScreen = createPlaceholderScreen(
  'MultiplayerGroupFinderScreen',
  'GROUP FINDER',
  'Find groups for dungeons, raids, and other activities.',
  'Fantasy%20group%20finder'
);

export const MultiplayerRankingsScreen = createPlaceholderScreen(
  'MultiplayerRankingsScreen',
  'PVP RANKINGS',
  'View PvP leaderboards and your competitive ranking.',
  'Fantasy%20rankings%20leaderboard'
);

// Dungeon & Raid Screens
export const RaidsListScreen = createPlaceholderScreen(
  'RaidsListScreen',
  'RAIDS (12 PLAYERS)',
  'Browse and join large-scale raid encounters.',
  'Fantasy%20raid%20entrance'
);

export const RaidDetailScreen = createPlaceholderScreen(
  'RaidDetailScreen',
  'RAID DETAILS',
  'View detailed information about raid encounters.',
  'Fantasy%20raid%20boss'
);

export const TrialsListScreen = createPlaceholderScreen(
  'TrialsListScreen',
  'TRIALS (6-8 PLAYERS)',
  'Challenge yourself in trials with unique mechanics.',
  'Fantasy%20trial%20arena'
);

export const TrialDetailScreen = createPlaceholderScreen(
  'TrialDetailScreen',
  'TRIAL DETAILS',
  'Learn about trial mechanics and rewards.',
  'Fantasy%20trial%20challenge'
);

export const TowerSoloScreen = createPlaceholderScreen(
  'TowerSoloScreen',
  'TOWER (SOLO 1-100)',
  'Climb the tower floors in this solo challenge.',
  'Fantasy%20tower%20climbing'
);

// Quest Screens
export const QuestsMainScreen = createPlaceholderScreen(
  'QuestsMainScreen',
  'MAIN QUESTLINE',
  'Follow the main story and discover the truth.',
  'Fantasy%20main%20quest'
);

export const QuestsSideScreen = createPlaceholderScreen(
  'QuestsSideScreen',
  'SIDE QUESTS',
  'Explore optional quests and side stories.',
  'Fantasy%20side%20quest'
);

export const QuestsContractsScreen = createPlaceholderScreen(
  'QuestsContractsScreen',
  'BOUNTIES & CONTRACTS',
  'Take on bounties and contracts for rewards.',
  'Fantasy%20bounty%20board'
);

export const QuestsAchievementsScreen = createPlaceholderScreen(
  'QuestsAchievementsScreen',
  'ACHIEVEMENTS',
  'Track your accomplishments and unlock rewards.',
  'Fantasy%20achievements%20trophy'
);

export const QuestsEventsScreen = createPlaceholderScreen(
  'QuestsEventsScreen',
  'LIMITED EVENTS',
  'Participate in time-limited special events.',
  'Fantasy%20special%20event'
);

export const QuestRewardsScreen = createPlaceholderScreen(
  'QuestRewardsScreen',
  'QUEST REWARDS',
  'Claim rewards from completed quests.',
  'Fantasy%20quest%20rewards'
);

export const QuestProgressScreen = createPlaceholderScreen(
  'QuestProgressScreen',
  'QUEST PROGRESS',
  'Track your progress on active quests.',
  'Fantasy%20quest%20journal'
);

// Items & Equipment Screens
export const ItemsInventoryScreen = createPlaceholderScreen(
  'ItemsInventoryScreen',
  'INVENTORY MANAGEMENT',
  'Organize and manage your inventory items.',
  'Fantasy%20inventory%20management'
);

export const ItemsWeaponsScreen = createPlaceholderScreen(
  'ItemsWeaponsScreen',
  'WEAPONS',
  'Browse and compare different weapon types.',
  'Fantasy%20weapon%20collection'
);

export const ItemsArmorScreen = createPlaceholderScreen(
  'ItemsArmorScreen',
  'ARMOR & APPAREL',
  'View armor sets and their defensive properties.',
  'Fantasy%20armor%20sets'
);

export const ItemsConsumablesScreen = createPlaceholderScreen(
  'ItemsConsumablesScreen',
  'CONSUMABLES',
  'Manage potions, consumables, and temporary items.',
  'Fantasy%20potions%20alchemy'
);

export const ItemsMaterialsScreen = createPlaceholderScreen(
  'ItemsMaterialsScreen',
  'MATERIALS',
  'View crafting materials and upgrade components.',
  'Fantasy%20crafting%20materials'
);

export const ItemsRarityScreen = createPlaceholderScreen(
  'ItemsRarityScreen',
  'ITEM RARITY GUIDE',
  'Learn about different item rarities and qualities.',
  'Fantasy%20item%20rarity'
);

export const ItemsEquipmentSlotsScreen = createPlaceholderScreen(
  'ItemsEquipmentSlotsScreen',
  'EQUIPMENT SLOTS',
  'Understand equipment slots and restrictions.',
  'Fantasy%20equipment%20slots'
);

export const ItemsSetBonusesScreen = createPlaceholderScreen(
  'ItemsSetBonusesScreen',
  'SET BONUSES',
  'Discover powerful set bonuses and combinations.',
  'Fantasy%20set%20bonuses'
);

// Crafting Screens
export const CraftingSmithingScreen = createPlaceholderScreen(
  'CraftingSmithingScreen',
  'SMITHING',
  'Forge and upgrade weapons and armor.',
  'Fantasy%20smithing%20forge'
);

export const CraftingAlchemyScreen = createPlaceholderScreen(
  'CraftingAlchemyScreen',
  'ALCHEMY',
  'Brew potions and create magical consumables.',
  'Fantasy%20alchemy%20lab'
);

export const CraftingEnchantingScreen = createPlaceholderScreen(
  'CraftingEnchantingScreen',
  'ENCHANTING',
  'Enchant equipment with magical properties.',
  'Fantasy%20enchanting%20table'
);

export const CraftingCookingScreen = createPlaceholderScreen(
  'CraftingCookingScreen',
  'COOKING',
  'Prepare food for various beneficial effects.',
  'Fantasy%20cooking%20kitchen'
);

export const CraftingMaterialsScreen = createPlaceholderScreen(
  'CraftingMaterialsScreen',
  'MATERIALS',
  'Manage your crafting materials and components.',
  'Fantasy%20material%20storage'
);

export const CraftingBlueprintsScreen = createPlaceholderScreen(
  'CraftingBlueprintsScreen',
  'BLUEPRINTS & RECIPES',
  'Learn new recipes and crafting blueprints.',
  'Fantasy%20recipe%20book'
);

// Game Management Screens
export const SaveLoadScreen = createPlaceholderScreen(
  'SaveLoadScreen',
  'SAVE & LOAD GAME',
  'Manage your game saves and character data.',
  'Fantasy%20save%20system'
);

export const SettingsScreen = createPlaceholderScreen(
  'SettingsScreen',
  'GAME SETTINGS',
  'Configure game settings and preferences.',
  'Fantasy%20settings%20menu'
);

export const DifficultySettingsScreen = createPlaceholderScreen(
  'DifficultySettingsScreen',
  'DIFFICULTY MODE',
  'Adjust game difficulty and challenge level.',
  'Fantasy%20difficulty%20modes'
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 40,
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D4AF37',
    letterSpacing: 1,
    textAlign: 'center',
    flex: 1,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerContainer: {
    alignItems: 'center',
    padding: 32,
  },
  comingSoonTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginTop: 16,
    marginBottom: 16,
    textAlign: 'center',
  },
  comingSoonDescription: {
    fontSize: 18,
    color: '#A89968',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  implementationNote: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    fontStyle: 'italic',
    lineHeight: 20,
  },
});
