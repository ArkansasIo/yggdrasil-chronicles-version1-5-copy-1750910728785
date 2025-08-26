import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Modal,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { toast } from 'sonner-native';
import { useGameContext } from '../context/GameContext';
import { WorldRegion } from '../types/gameTypes';

interface Location {
  id: string;
  name: string;
  region: WorldRegion;
  type: 'site_of_grace' | 'legacy_dungeon' | 'dungeon' | 'ruins' | 'settlement' | 'landmark' | 'boss_arena';
  description: string;
  levelRange: string;
  discoveredAt?: string;
  completedQuests?: number;
  totalQuests?: number;
  secrets?: number;
  totalSecrets?: number;
  fastTravel: boolean;
  discovered: boolean;
  icon: string;
  imageUrl: string;
  coordinates: { x: number; y: number };
  rewards?: string[];
  requirements?: string;
}

const LOCATIONS_DATA: Location[] = [
  {
    id: 'church_elleh',
    name: 'Church of Elleh',
    region: WorldRegion.LIMGRAVE,
    type: 'site_of_grace',
    description: 'A small church where Merchant Kalé resides. The first safe haven for new Tarnished.',
    levelRange: '1-10',
    discoveredAt: 'Start of journey',
    completedQuests: 1,
    totalQuests: 2,
    secrets: 1,
    totalSecrets: 1,
    fastTravel: true,
    discovered: true,
    icon: 'flame',
    imageUrl: 'https://api.a0.dev/assets/image?text=Small%20fantasy%20church&aspect=16:9&seed=church_elleh',
    coordinates: { x: 120, y: 180 },
    rewards: ['Crafting Kit', 'Lantern', 'Torrent'],
  },
  {
    id: 'stormveil_castle',
    name: 'Stormveil Castle',
    region: WorldRegion.LIMGRAVE,
    type: 'legacy_dungeon',
    description: 'A massive castle that dominates the landscape. Home to Godrick the Grafted.',
    levelRange: '20-40',
    discoveredAt: '2024-01-15',
    completedQuests: 3,
    totalQuests: 5,
    secrets: 8,
    totalSecrets: 12,
    fastTravel: true,
    discovered: true,
    icon: 'business',
    imageUrl: 'https://api.a0.dev/assets/image?text=Massive%20fantasy%20castle&aspect=16:9&seed=stormveil',
    coordinates: { x: 180, y: 100 },
    rewards: ['Remembrance of the Grafted', 'Godrick\'s Great Rune'],
    requirements: 'Defeat the Crucible Knight',
  },
  {
    id: 'mistwood_ruins',
    name: 'Mistwood Ruins',
    region: WorldRegion.LIMGRAVE,
    type: 'ruins',
    description: 'Ancient ruins shrouded in perpetual mist. Home to mysterious creatures.',
    levelRange: '15-25',
    discoveredAt: '2024-01-12',
    completedQuests: 1,
    totalQuests: 3,
    secrets: 3,
    totalSecrets: 5,
    fastTravel: false,
    discovered: true,
    icon: 'construct',
    imageUrl: 'https://api.a0.dev/assets/image?text=Misty%20forest%20ruins&aspect=16:9&seed=mistwood',
    coordinates: { x: 220, y: 220 },
    rewards: ['Beast Claw', 'Ash of War: Beast Roar'],
  },
  {
    id: 'raya_lucaria',
    name: 'Raya Lucaria Academy',
    region: WorldRegion.LIURNIA,
    type: 'legacy_dungeon',
    description: 'The grand academy of glintstone sorcery, sealed behind magical barriers.',
    levelRange: '40-60',
    discoveredAt: '2024-01-20',
    completedQuests: 2,
    totalQuests: 6,
    secrets: 10,
    totalSecrets: 15,
    fastTravel: true,
    discovered: true,
    icon: 'library',
    imageUrl: 'https://api.a0.dev/assets/image?text=Magical%20academy%20floating%20island&aspect=16:9&seed=raya_lucaria',
    coordinates: { x: 320, y: 80 },
    rewards: ['Remembrance of the Full Moon Queen', 'Rennala\'s Great Rune'],
    requirements: 'Academy Glintstone Key',
  },
  {
    id: 'caria_manor',
    name: 'Caria Manor',
    region: WorldRegion.LIURNIA,
    type: 'dungeon',
    description: 'An aristocratic manor filled with magical traps and spectral hands.',
    levelRange: '35-50',
    completedQuests: 0,
    totalQuests: 2,
    secrets: 2,
    totalSecrets: 6,
    fastTravel: false,
    discovered: false,
    icon: 'home',
    imageUrl: 'https://api.a0.dev/assets/image?text=Haunted%20manor%20house&aspect=16:9&seed=caria_manor',
    coordinates: { x: 350, y: 40 },
    requirements: 'Defeat Royal Knight Loretta',
  },
  {
    id: 'sellia_town',
    name: 'Sellia, Town of Sorcery',
    region: WorldRegion.CAELID,
    type: 'settlement',
    description: 'A town dedicated to the study of sorcery, now afflicted by scarlet rot.',
    levelRange: '60-70',
    discoveredAt: '2024-01-25',
    completedQuests: 1,
    totalQuests: 4,
    secrets: 4,
    totalSecrets: 8,
    fastTravel: true,
    discovered: true,
    icon: 'library',
    imageUrl: 'https://api.a0.dev/assets/image?text=Red%20corrupted%20town%20sorcery&aspect=16:9&seed=sellia',
    coordinates: { x: 420, y: 200 },
    rewards: ['Night Shard', 'Night Comet'],
  },
  {
    id: 'redmane_castle',
    name: 'Redmane Castle',
    region: WorldRegion.CAELID,
    type: 'legacy_dungeon',
    description: 'Fortress of General Radahn, where the mightiest warriors gather.',
    levelRange: '70-90',
    completedQuests: 0,
    totalQuests: 3,
    secrets: 5,
    totalSecrets: 10,
    fastTravel: false,
    discovered: false,
    icon: 'shield',
    imageUrl: 'https://api.a0.dev/assets/image?text=Red%20war%20fortress%20festival&aspect=16:9&seed=redmane',
    coordinates: { x: 480, y: 240 },
    requirements: 'Complete Radahn Festival',
  },
  {
    id: 'leyndell_capital',
    name: 'Leyndell, Royal Capital',
    region: WorldRegion.ALTUS_PLATEAU,
    type: 'legacy_dungeon',
    description: 'The golden capital city, seat of power in the Lands Between.',
    levelRange: '80-100',
    completedQuests: 0,
    totalQuests: 8,
    secrets: 15,
    totalSecrets: 20,
    fastTravel: false,
    discovered: false,
    icon: 'business',
    imageUrl: 'https://api.a0.dev/assets/image?text=Golden%20capital%20city%20spires&aspect=16:9&seed=leyndell',
    coordinates: { x: 380, y: 320 },
    requirements: 'Two Great Runes',
  },
];

const REGION_NAMES = {
  [WorldRegion.LIMGRAVE]: 'Limgrave',
  [WorldRegion.LIURNIA]: 'Liurnia of the Lakes',
  [WorldRegion.CAELID]: 'Caelid',
  [WorldRegion.ALTUS_PLATEAU]: 'Altus Plateau',
  [WorldRegion.MOUNTAINTOPS]: 'Mountaintops of the Giants',
  [WorldRegion.UNDERGROUND]: 'Siofra River',
  [WorldRegion.CRUMBLING_FARUM_AZULA]: 'Crumbling Farum Azula',
};

const LOCATION_TYPE_ICONS = {
  site_of_grace: 'flame',
  legacy_dungeon: 'business',
  dungeon: 'key',
  ruins: 'construct',
  settlement: 'home',
  landmark: 'flag',
  boss_arena: 'skull',
};

export default function WorldLocationsScreen() {
  const navigation = useNavigation();
  const { player, setActiveRegion } = useGameContext();
  const [selectedRegion, setSelectedRegion] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'region' | 'type' | 'level'>('region');

  if (!player) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No character data available</Text>
      </View>
    );
  }

  const regions = ['all', ...Object.values(WorldRegion)];
  
  const filteredLocations = LOCATIONS_DATA
    .filter(location => selectedRegion === 'all' || location.region === selectedRegion)
    .sort((a, b) => {
      switch (sortBy) {
        case 'name': return a.name.localeCompare(b.name);
        case 'region': return a.region.localeCompare(b.region);
        case 'type': return a.type.localeCompare(b.type);
        case 'level': return parseInt(a.levelRange) - parseInt(b.levelRange);
        default: return 0;
      }
    });

  const getLocationTypeColor = (type: string) => {
    switch (type) {
      case 'site_of_grace': return '#D4AF37';
      case 'legacy_dungeon': return '#c02d28';
      case 'dungeon': return '#a335ee';
      case 'ruins': return '#8b4513';
      case 'settlement': return '#28c04c';
      case 'landmark': return '#2846c0';
      case 'boss_arena': return '#8b0000';
      default: return '#A89968';
    }
  };

  const handleLocationPress = (location: Location) => {
    if (!location.discovered) {
      toast.error('Location not yet discovered');
      return;
    }
    setSelectedLocation(location);
    setShowLocationModal(true);
  };

  const handleFastTravel = (location: Location) => {
    if (!location.fastTravel) {
      toast.error('Fast travel not available for this location');
      return;
    }
    
    setActiveRegion(location.region);
    toast.success(`Fast traveled to ${location.name}`);
    setShowLocationModal(false);
  };

  const getCompletionPercentage = (location: Location): number => {
    const questCompletion = location.totalQuests ? (location.completedQuests! / location.totalQuests) * 50 : 0;
    const secretCompletion = location.totalSecrets ? (location.secrets! / location.totalSecrets) * 50 : 0;
    return Math.round(questCompletion + secretCompletion);
  };

  const renderLocationModal = () => (
    <Modal
      visible={showLocationModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowLocationModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {selectedLocation && (
            <>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: getLocationTypeColor(selectedLocation.type) }]}>
                  {selectedLocation.name}
                </Text>
                <TouchableOpacity onPress={() => setShowLocationModal(false)}>
                  <Ionicons name="close" size={24} color="#D4AF37" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalContent}>
                <ImageBackground
                  source={{ uri: selectedLocation.imageUrl }}
                  style={styles.locationImage}
                >
                  <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.8)']}
                    style={styles.imageGradient}
                  >
                    <Text style={styles.locationRegion}>
                      {REGION_NAMES[selectedLocation.region]}
                    </Text>
                    <Text style={styles.locationType}>
                      {selectedLocation.type.replace(/_/g, ' ').toUpperCase()}
                    </Text>
                  </LinearGradient>
                </ImageBackground>

                <Text style={styles.locationDescription}>{selectedLocation.description}</Text>

                <View style={styles.locationStats}>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Level Range</Text>
                    <Text style={styles.statValue}>{selectedLocation.levelRange}</Text>
                  </View>
                  
                  {selectedLocation.discoveredAt && (
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>Discovered</Text>
                      <Text style={styles.statValue}>{selectedLocation.discoveredAt}</Text>
                    </View>
                  )}
                  
                  {selectedLocation.totalQuests && (
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>Quests</Text>
                      <Text style={styles.statValue}>
                        {selectedLocation.completedQuests} / {selectedLocation.totalQuests}
                      </Text>
                    </View>
                  )}
                  
                  {selectedLocation.totalSecrets && (
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>Secrets</Text>
                      <Text style={styles.statValue}>
                        {selectedLocation.secrets} / {selectedLocation.totalSecrets}
                      </Text>
                    </View>
                  )}
                  
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Completion</Text>
                    <Text style={styles.statValue}>{getCompletionPercentage(selectedLocation)}%</Text>
                  </View>
                </View>

                {selectedLocation.requirements && (
                  <View style={styles.requirementsContainer}>
                    <Text style={styles.requirementsTitle}>Requirements</Text>
                    <Text style={styles.requirementsText}>{selectedLocation.requirements}</Text>
                  </View>
                )}

                {selectedLocation.rewards && (
                  <View style={styles.rewardsContainer}>
                    <Text style={styles.rewardsTitle}>Notable Rewards</Text>
                    {selectedLocation.rewards.map((reward, index) => (
                      <View key={index} style={styles.rewardItem}>
                        <Ionicons name="gift" size={16} color="#D4AF37" />
                        <Text style={styles.rewardText}>{reward}</Text>
                      </View>
                    ))}
                  </View>
                )}

                <View style={styles.progressBar}>
                  <View style={styles.progressBarBackground}>
                    <View 
                      style={[
                        styles.progressBarFill, 
                        { width: `${getCompletionPercentage(selectedLocation)}%` }
                      ]} 
                    />
                  </View>
                </View>

                {selectedLocation.fastTravel && (
                  <TouchableOpacity
                    style={styles.fastTravelButton}
                    onPress={() => handleFastTravel(selectedLocation)}
                  >
                    <Ionicons name="navigate" size={20} color="#fff" />
                    <Text style={styles.fastTravelText}>Fast Travel</Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  const renderLocationItem = ({ item }: { item: Location }) => (
    <TouchableOpacity
      style={[
        styles.locationItem,
        !item.discovered && styles.undiscoveredLocationItem
      ]}
      onPress={() => handleLocationPress(item)}
    >
      <View style={[styles.locationIcon, { backgroundColor: getLocationTypeColor(item.type) }]}>
        <Ionicons
          name={item.discovered ? LOCATION_TYPE_ICONS[item.type] : 'help'}
          size={24}
          color={item.discovered ? "#fff" : "#666"}
        />
      </View>

      <View style={styles.locationInfo}>
        <Text style={[styles.locationName, !item.discovered && styles.undiscoveredText]}>
          {item.discovered ? item.name : '???'}
        </Text>
        <Text style={styles.locationRegionText}>
          {REGION_NAMES[item.region]}
        </Text>
        {item.discovered && (
          <>
            <Text style={styles.locationLevelRange}>Level {item.levelRange}</Text>
            <View style={styles.locationProgress}>
              <Text style={styles.progressText}>
                {getCompletionPercentage(item)}% Complete
              </Text>
            </View>
          </>
        )}
      </View>

      <View style={styles.locationStatus}>
        {item.fastTravel && item.discovered && (
          <Ionicons name="navigate" size={16} color="#28c04c" />
        )}
        {!item.discovered && (
          <Ionicons name="lock-closed" size={16} color="#c02d28" />
        )}
      </View>
    </TouchableOpacity>
  );

  const discoveredLocations = LOCATIONS_DATA.filter(l => l.discovered).length;
  const totalLocations = LOCATIONS_DATA.length;
  const discoveryPercentage = Math.round((discoveredLocations / totalLocations) * 100);

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20world%20map%20with%20locations&aspect=9:16&seed=locations' }}
      style={styles.container}
    >
      <LinearGradient
        colors={['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.6)', 'rgba(0,0,0,0.8)']}
        style={styles.overlay}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#D4AF37" />
          </TouchableOpacity>
          <Text style={styles.title}>DISCOVERED LOCATIONS</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Discovery Stats */}
        <View style={styles.discoveryStats}>
          <View style={styles.statContainer}>
            <Text style={styles.statNumber}>{discoveredLocations}</Text>
            <Text style={styles.statLabel}>Discovered</Text>
          </View>
          <View style={styles.statContainer}>
            <Text style={styles.statNumber}>{totalLocations - discoveredLocations}</Text>
            <Text style={styles.statLabel}>Unknown</Text>
          </View>
          <View style={styles.statContainer}>
            <Text style={styles.statNumber}>{discoveryPercentage}%</Text>
            <Text style={styles.statLabel}>Complete</Text>
          </View>
        </View>

        {/* Region Filter */}
        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {regions.map((region) => (
              <TouchableOpacity
                key={region}
                style={[
                  styles.regionFilter,
                  selectedRegion === region && styles.activeRegionFilter
                ]}
                onPress={() => setSelectedRegion(region)}
              >
                <Text style={[
                  styles.regionFilterText,
                  selectedRegion === region && styles.activeRegionFilterText
                ]}>
                  {region === 'all' ? 'All Regions' : REGION_NAMES[region as WorldRegion] || region}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Sort Options */}
        <View style={styles.sortContainer}>
          <Text style={styles.sortLabel}>Sort by:</Text>
          {['name', 'region', 'type', 'level'].map((sort) => (
            <TouchableOpacity
              key={sort}
              style={[
                styles.sortOption,
                sortBy === sort && styles.activeSortOption
              ]}
              onPress={() => setSortBy(sort as any)}
            >
              <Text style={[
                styles.sortOptionText,
                sortBy === sort && styles.activeSortOptionText
              ]}>
                {sort.charAt(0).toUpperCase() + sort.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Locations List */}
        <FlatList
          data={filteredLocations}
          renderItem={renderLocationItem}
          keyExtractor={(item) => item.id}
          style={styles.locationsList}
          showsVerticalScrollIndicator={false}
        />

        {renderLocationModal()}
      </LinearGradient>
    </ImageBackground>
  );
}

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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
    letterSpacing: 1,
    textAlign: 'center',
    flex: 1,
  },
  placeholder: {
    width: 40,
  },
  discoveryStats: {
    flexDirection: 'row',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  statContainer: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#A89968',
  },
  filtersContainer: {
    marginBottom: 16,
  },
  regionFilter: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  activeRegionFilter: {
    backgroundColor: '#D4AF37',
    borderColor: '#D4AF37',
  },
  regionFilterText: {
    color: '#A89968',
    fontSize: 12,
    fontWeight: '600',
  },
  activeRegionFilterText: {
    color: '#000',
  },
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sortLabel: {
    color: '#A89968',
    fontSize: 12,
    marginRight: 8,
  },
  sortOption: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
  },
  activeSortOption: {
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
  },
  sortOptionText: {
    color: '#A89968',
    fontSize: 10,
  },
  activeSortOptionText: {
    color: '#D4AF37',
  },
  locationsList: {
    flex: 1,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  undiscoveredLocationItem: {
    opacity: 0.6,
  },
  locationIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  locationInfo: {
    flex: 1,
  },
  locationName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 4,
  },
  undiscoveredText: {
    color: '#666',
  },
  locationRegionText: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 2,
  },
  locationLevelRange: {
    fontSize: 12,
    color: '#28c04c',
    marginBottom: 4,
  },
  locationProgress: {
    marginTop: 4,
  },
  progressText: {
    fontSize: 10,
    color: '#D4AF37',
  },
  locationStatus: {
    alignItems: 'center',
    width: 24,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: 'rgba(20, 20, 20, 0.95)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D4AF37',
    width: '100%',
    maxHeight: '90%',
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#3A3A3A',
    paddingBottom: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalContent: {
    flex: 1,
  },
  locationImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 16,
  },
  imageGradient: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 12,
  },
  locationRegion: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 4,
  },
  locationType: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  locationDescription: {
    fontSize: 14,
    color: '#A89968',
    lineHeight: 20,
    marginBottom: 16,
  },
  locationStats: {
    marginBottom: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#3A3A3A',
  },
  statLabel: {
    fontSize: 14,
    color: '#A89968',
  },
  statValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  requirementsContainer: {
    backgroundColor: 'rgba(192, 45, 40, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#c02d28',
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#c02d28',
    marginBottom: 8,
  },
  requirementsText: {
    fontSize: 14,
    color: '#A89968',
  },
  rewardsContainer: {
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#D4AF37',
  },
  rewardsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 8,
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  rewardText: {
    fontSize: 14,
    color: '#A89968',
    marginLeft: 8,
  },
  progressBar: {
    marginBottom: 16,
  },
  progressBarBackground: {
    height: 8,
    backgroundColor: '#3A3A3A',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#D4AF37',
  },
  fastTravelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#28c04c',
    paddingVertical: 12,
    borderRadius: 8,
  },
  fastTravelText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 8,
  },
  errorText: {
    color: '#c02d28',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
});
