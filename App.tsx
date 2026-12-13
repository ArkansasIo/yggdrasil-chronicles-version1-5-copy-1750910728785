import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from "react-native-safe-area-context"
import { Toaster } from 'sonner-native';
import { GameProvider } from './context/GameContext';
import ErrorBoundary from './components/ErrorBoundary';

// Import existing screens
import HomeScreen from "./screens/HomeScreen"
import AutoBattleScreen from "./screens/AutoBattleScreen"
import LegacySystemsScreen from "./screens/LegacySystemsScreen"
import CombatArenaScreen from "./screens/CombatArenaScreen"
import GameModesScreen from "./screens/GameModesScreen"
import ArmoryCodexScreen from "./screens/ArmoryCodexScreen"
import ArmoryWorkshopScreen from "./screens/ArmoryWorkshopScreen"
import RelicMasteryScreen from "./screens/RelicMasteryScreen"
import EncounterRewardsScreen from "./screens/EncounterRewardsScreen"
import DungeonExpeditionScreen from "./screens/DungeonExpeditionScreen"
import RaidProgressionScreen from "./screens/RaidProgressionScreen"
import CharacterBuildScreen from "./screens/CharacterBuildScreen"
import EndgameSystemsScreen from "./screens/EndgameSystemsScreen"
import CharacterStatsScreen from "./screens/CharacterStatsScreen"
import CharacterScreen from "./screens/CharacterScreen"
import CombatScreen from "./screens/CombatScreen"
import DungeonsListScreen from "./screens/DungeonsListScreen"
import DungeonsScreen from "./screens/DungeonsScreen"
import EquipmentScreen from "./screens/EquipmentScreen"
import PartyScreen from "./screens/PartyScreen"
import WorldMapScreen from "./screens/WorldMapScreen"
import WorldRegionCodexScreen from "./screens/WorldRegionCodexScreen"
import QuestProgressScreen from "./screens/QuestProgressScreen"
import TitanSystemsScreen from "./screens/TitanSystemsScreen"

// Import new screens
import CharacterEquipmentScreen from "./screens/CharacterEquipmentScreen"
import CharacterSkillsScreen from "./screens/CharacterSkillsScreen"
import CharacterInventoryScreen from "./screens/CharacterInventoryScreen"
import DungeonDetailScreen from "./screens/DungeonDetailScreen"
import MultiplayerGuildsScreen from "./screens/MultiplayerGuildsScreen"

// Import placeholder screens
import {
  // Character Screens
  CharacterStatusScreen,
  CharacterLevelingScreen,
  CharacterClassesScreen,
  CharacterRacesScreen,
  CharacterSubclassesScreen,
  CharacterCustomizationScreen,
  CharacterLoadoutsScreen,

  // World Screens
  WorldLocationsScreen,
  WorldFastTravelScreen,
  WorldCovenantsScreen,
  WorldExplorationScreen,
  WorldBossesScreen,
  WorldEventsScreen,
  WorldWeatherScreen,
  WorldFactionsScreen,

  // Combat Screens
  CombatBattlesScreen,
  CombatTacticsScreen,
  CombatFormationsScreen,
  CombatCommandsScreen,
  CombatBossesScreen,
  CombatEncountersScreen,
  CombatRewardsScreen,
  CombatDifficultyScreen,

  // Multiplayer Screens
  MultiplayerCoopScreen,
  MultiplayerPvPScreen,
  MultiplayerMessagesScreen,
  MultiplayerSummonsScreen,
  MultiplayerPartyScreen,
  MultiplayerGroupFinderScreen,
  MultiplayerRankingsScreen,

  // Dungeon & Raid Screens
  RaidsListScreen,
  RaidDetailScreen,
  TrialsListScreen,
  TrialDetailScreen,
  TowerSoloScreen,

  // Quest Screens
  QuestsMainScreen,
  QuestsSideScreen,
  QuestsContractsScreen,
  QuestsAchievementsScreen,
  QuestsEventsScreen,
  QuestRewardsScreen,

  // Items & Equipment Screens
  ItemsInventoryScreen,
  ItemsWeaponsScreen,
  ItemsArmorScreen,
  ItemsConsumablesScreen,
  ItemsMaterialsScreen,
  ItemsRarityScreen,
  ItemsEquipmentSlotsScreen,
  ItemsSetBonusesScreen,

  // Crafting Screens
  CraftingSmithingScreen,
  CraftingAlchemyScreen,
  CraftingEnchantingScreen,
  CraftingCookingScreen,
  CraftingMaterialsScreen,
  CraftingBlueprintsScreen,

  // Game Management Screens
  SaveLoadScreen,
  SettingsScreen,
  DifficultySettingsScreen,
} from "./screens/PlaceholderScreens"

// Define the navigation types
export type RootStackParamList = {
  Home: undefined;
  TitanSystems: undefined;
  AutoBattle: undefined;
  LegacySystems: undefined;
  CombatArena: undefined;
  GameModes: undefined;
  ArmoryCodex: undefined;
  ArmoryWorkshop: undefined;
  RelicMastery: undefined;
  EncounterRewards: undefined;
  CharacterBuild: undefined;
  EndgameSystems: undefined;
  
  // Character screens
  CharacterStats: undefined;
  CharacterEquipment: undefined;
  CharacterSkills: undefined;
  CharacterInventory: undefined;
  CharacterStatus: undefined;
  CharacterLeveling: undefined;
  CharacterClasses: undefined;
  CharacterRaces: undefined;
  CharacterSubclasses: undefined;
  CharacterCustomization: undefined;
  CharacterLoadouts: undefined;
  
  // World screens
  WorldMap: undefined;
  WorldRegionCodex: undefined;
  WorldLocations: undefined;
  WorldFastTravel: undefined;
  WorldCovenants: undefined;
  WorldExploration: undefined;
  WorldBosses: undefined;
  WorldEvents: undefined;
  WorldWeather: undefined;
  WorldFactions: undefined;
  
  // Combat screens
  CombatBattles: undefined;
  CombatTactics: undefined;
  CombatFormations: undefined;
  CombatCommands: undefined;
  CombatBosses: undefined;
  CombatEncounters: undefined;
  CombatRewards: undefined;
  CombatDifficulty: undefined;
  
  // Multiplayer screens
  MultiplayerCoop: undefined;
  MultiplayerPvP: undefined;
  MultiplayerMessages: undefined;
  MultiplayerSummons: undefined;
  MultiplayerGuilds: undefined;
  MultiplayerParty: undefined;
  MultiplayerGroupFinder: undefined;
  MultiplayerRankings: undefined;
  
  // Dungeon & Raid screens
  DungeonExpedition: undefined;
  RaidProgression: undefined;
  DungeonsList: undefined;
  DungeonDetail: { dungeonId: string };
  RaidsList: undefined;
  RaidDetail: { raidId: string };
  TrialsList: undefined;
  TrialDetail: { trialId: string };
  TowerSolo: undefined;
  
  // Quest screens
  QuestsMain: undefined;
  QuestsSide: undefined;
  QuestsContracts: undefined;
  QuestsAchievements: undefined;
  QuestsEvents: undefined;
  QuestRewards: undefined;
  QuestProgress: undefined;
  
  // Item & Equipment screens
  ItemsInventory: undefined;
  ItemsWeapons: undefined;
  ItemsArmor: undefined;
  ItemsConsumables: undefined;
  ItemsMaterials: undefined;
  ItemsRarity: undefined;
  ItemsEquipmentSlots: undefined;
  ItemsSetBonuses: undefined;
  
  // Crafting screens
  CraftingSmithing: undefined;
  CraftingAlchemy: undefined;
  CraftingEnchanting: undefined;
  CraftingCooking: undefined;
  CraftingMaterials: undefined;
  CraftingBlueprints: undefined;
  
  // Game Management screens
  SaveLoad: undefined;
  Settings: undefined;
  DifficultySettings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

function RootStack() {
  return (
    <Stack.Navigator id={undefined} screenOptions={{
      headerShown: false
    }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="TitanSystems" component={TitanSystemsScreen} />
      <Stack.Screen name="AutoBattle" component={AutoBattleScreen} />
      <Stack.Screen name="LegacySystems" component={LegacySystemsScreen} />
      <Stack.Screen name="CombatArena" component={CombatArenaScreen} />
      <Stack.Screen name="GameModes" component={GameModesScreen} />
      <Stack.Screen name="ArmoryCodex" component={ArmoryCodexScreen} />
      <Stack.Screen name="ArmoryWorkshop" component={ArmoryWorkshopScreen} />
      <Stack.Screen name="RelicMastery" component={RelicMasteryScreen} />
      <Stack.Screen name="EncounterRewards" component={EncounterRewardsScreen} />
      <Stack.Screen name="CharacterBuild" component={CharacterBuildScreen} />
      <Stack.Screen name="EndgameSystems" component={EndgameSystemsScreen} />

      {/* Character screens */}
      <Stack.Screen name="CharacterStats" component={CharacterStatsScreen} />
      <Stack.Screen name="CharacterEquipment" component={CharacterEquipmentScreen} />
      <Stack.Screen name="CharacterSkills" component={CharacterSkillsScreen} />
      <Stack.Screen name="CharacterInventory" component={CharacterInventoryScreen} />
      <Stack.Screen name="CharacterStatus" component={CharacterStatusScreen} />
      <Stack.Screen name="CharacterLeveling" component={CharacterLevelingScreen} />
      <Stack.Screen name="CharacterClasses" component={CharacterClassesScreen} />
      <Stack.Screen name="CharacterRaces" component={CharacterRacesScreen} />
      <Stack.Screen name="CharacterSubclasses" component={CharacterSubclassesScreen} />
      <Stack.Screen name="CharacterCustomization" component={CharacterCustomizationScreen} />
      <Stack.Screen name="CharacterLoadouts" component={CharacterLoadoutsScreen} />

      {/* World screens */}
      <Stack.Screen name="WorldMap" component={WorldMapScreen} />
      <Stack.Screen name="WorldRegionCodex" component={WorldRegionCodexScreen} />
      <Stack.Screen name="WorldLocations" component={WorldLocationsScreen} />
      <Stack.Screen name="WorldFastTravel" component={WorldFastTravelScreen} />
      <Stack.Screen name="WorldCovenants" component={WorldCovenantsScreen} />
      <Stack.Screen name="WorldExploration" component={WorldExplorationScreen} />
      <Stack.Screen name="WorldBosses" component={WorldBossesScreen} />
      <Stack.Screen name="WorldEvents" component={WorldEventsScreen} />
      <Stack.Screen name="WorldWeather" component={WorldWeatherScreen} />
      <Stack.Screen name="WorldFactions" component={WorldFactionsScreen} />

      {/* Combat screens */}
      <Stack.Screen name="CombatBattles" component={CombatBattlesScreen} />
      <Stack.Screen name="CombatTactics" component={CombatTacticsScreen} />
      <Stack.Screen name="CombatFormations" component={CombatFormationsScreen} />
      <Stack.Screen name="CombatCommands" component={CombatCommandsScreen} />
      <Stack.Screen name="CombatBosses" component={CombatBossesScreen} />
      <Stack.Screen name="CombatEncounters" component={CombatEncountersScreen} />
      <Stack.Screen name="CombatRewards" component={CombatRewardsScreen} />
      <Stack.Screen name="CombatDifficulty" component={CombatDifficultyScreen} />

      {/* Multiplayer screens */}
      <Stack.Screen name="MultiplayerCoop" component={MultiplayerCoopScreen} />
      <Stack.Screen name="MultiplayerPvP" component={MultiplayerPvPScreen} />
      <Stack.Screen name="MultiplayerMessages" component={MultiplayerMessagesScreen} />
      <Stack.Screen name="MultiplayerSummons" component={MultiplayerSummonsScreen} />
      <Stack.Screen name="MultiplayerGuilds" component={MultiplayerGuildsScreen} />
      <Stack.Screen name="MultiplayerParty" component={MultiplayerPartyScreen} />
      <Stack.Screen name="MultiplayerGroupFinder" component={MultiplayerGroupFinderScreen} />
      <Stack.Screen name="MultiplayerRankings" component={MultiplayerRankingsScreen} />

      {/* Dungeon & Raid screens */}
      <Stack.Screen name="DungeonExpedition" component={DungeonExpeditionScreen} />
      <Stack.Screen name="RaidProgression" component={RaidProgressionScreen} />
      <Stack.Screen name="DungeonsList" component={DungeonsListScreen} />
      <Stack.Screen name="DungeonDetail" component={DungeonDetailScreen} />
      <Stack.Screen name="RaidsList" component={RaidsListScreen} />
      <Stack.Screen name="RaidDetail" component={RaidDetailScreen} />
      <Stack.Screen name="TrialsList" component={TrialsListScreen} />
      <Stack.Screen name="TrialDetail" component={TrialDetailScreen} />
      <Stack.Screen name="TowerSolo" component={TowerSoloScreen} />

      {/* Quest screens */}
      <Stack.Screen name="QuestsMain" component={QuestsMainScreen} />
      <Stack.Screen name="QuestsSide" component={QuestsSideScreen} />
      <Stack.Screen name="QuestsContracts" component={QuestsContractsScreen} />
      <Stack.Screen name="QuestsAchievements" component={QuestsAchievementsScreen} />
      <Stack.Screen name="QuestsEvents" component={QuestsEventsScreen} />
      <Stack.Screen name="QuestRewards" component={QuestRewardsScreen} />
      <Stack.Screen name="QuestProgress" component={QuestProgressScreen} />

      {/* Items & Equipment screens */}
      <Stack.Screen name="ItemsInventory" component={ItemsInventoryScreen} />
      <Stack.Screen name="ItemsWeapons" component={ItemsWeaponsScreen} />
      <Stack.Screen name="ItemsArmor" component={ItemsArmorScreen} />
      <Stack.Screen name="ItemsConsumables" component={ItemsConsumablesScreen} />
      <Stack.Screen name="ItemsMaterials" component={ItemsMaterialsScreen} />
      <Stack.Screen name="ItemsRarity" component={ItemsRarityScreen} />
      <Stack.Screen name="ItemsEquipmentSlots" component={ItemsEquipmentSlotsScreen} />
      <Stack.Screen name="ItemsSetBonuses" component={ItemsSetBonusesScreen} />

      {/* Crafting screens */}
      <Stack.Screen name="CraftingSmithing" component={CraftingSmithingScreen} />
      <Stack.Screen name="CraftingAlchemy" component={CraftingAlchemyScreen} />
      <Stack.Screen name="CraftingEnchanting" component={CraftingEnchantingScreen} />
      <Stack.Screen name="CraftingCooking" component={CraftingCookingScreen} />
      <Stack.Screen name="CraftingMaterials" component={CraftingMaterialsScreen} />
      <Stack.Screen name="CraftingBlueprints" component={CraftingBlueprintsScreen} />

      {/* Game Management screens */}
      <Stack.Screen name="SaveLoad" component={SaveLoadScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="DifficultySettings" component={DifficultySettingsScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider style={styles.container}>
        <GameProvider>
          <Toaster />
          <NavigationContainer>
            <RootStack />
          </NavigationContainer>
        </GameProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    userSelect: "none"
  }
});
