import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ImageBackground,
  Alert,
  Modal,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useGameContext } from '../context/GameContext';
import { WorldRegion } from '../types/gameTypes';

interface ExplorationData {
  region: WorldRegion;
  name: string;
  totalLocations: number;
  discoveredLocations: number;
  totalSecrets: number;
  discoveredSecrets: number;
  totalBosses: number;
  defeatedBosses: number;
  totalTreasures: number;
  foundTreasures: number;
  explorationPercentage: number;
  recommendedLevel: number;
  dangerLevel: 'Safe' | 'Moderate' | 'Dangerous' | 'Lethal';
  specialFeatures: string[];
  hiddenQuests: number;
  completedQuests: number;
}

interface Secret {
  id: string;
  name: string;
  region: WorldRegion;
  type: 'Hidden Wall' | 'Secret Passage' | 'Illusory Floor' | 'Hidden Item' | 'Easter Egg';
  discovered: boolean;
  description: string;
  reward: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme';
  hint: string;
}

const EXPLORATION_DATA: ExplorationData[] = [
  {
    region: WorldRegion.LIMGRAVE,
    name: 'Limgrave',
    totalLocations: 45,
    discoveredLocations: 38,
    totalSecrets: 12,
    discoveredSecrets: 8,
    totalBosses: 8,
    defeatedBosses: 6,
    totalTreasures: 25,
    foundTreasures: 20,
    explorationPercentage: 82,
    recommendedLevel: 10,
    dangerLevel: 'Safe',
    specialFeatures: ['Torrent riding', 'Sites of Grace', 'Tutorial area'],
    hiddenQuests: 5,
    completedQuests: 3,
  },
  {
    region: WorldRegion.STORMVEIL,
    name: 'Stormveil Castle',
    totalLocations: 25,
    discoveredLocations: 15,
    totalSecrets: 8,
    discoveredSecrets: 4,
    totalBosses: 3,
    defeatedBosses: 1,
    totalTreasures: 15,
    foundTreasures: 8,
    explorationPercentage: 55,
    recommendedLevel: 25,
    dangerLevel: 'Dangerous',
    specialFeatures: ['Legacy Dungeon', 'Godrick the Grafted', 'Storm winds'],
    hiddenQuests: 3,
    completedQuests: 1,
  },
  {
    region: WorldRegion.LIURNIA,
    name: 'Liurnia of the Lakes',
    totalLocations: 52,
    discoveredLocations: 18,
    totalSecrets: 15,
    discoveredSecrets: 5,
    totalBosses: 12,
    defeatedBosses: 3,
    totalTreasures: 30,
    foundTreasures: 10,
    explorationPercentage: 35,
    recommendedLevel: 40,
    dangerLevel: 'Moderate',
    specialFeatures: ['Academy Gate', 'Glintstone Sorcery', 'Lake navigation'],
    hiddenQuests: 8,
    completedQuests: 2,
  },
  {
    region: WorldRegion.CAELID,
    name: 'Caelid',
    totalLocations: 38,
    discoveredLocations: 5,
    totalSecrets: 20,
    discoveredSecrets: 1,
    totalBosses: 15,
    defeatedBosses: 0,
    totalTreasures: 28,
    foundTreasures: 3,
    explorationPercentage: 12,
    recommendedLevel: 60,
    dangerLevel: 'Lethal',
    specialFeatures: ['Scarlet Rot', 'General Radahn', 'Corrupted lands'],
    hiddenQuests: 6,
    completedQuests: 0,
  },
  {
    region: WorldRegion.LEYNDELL,
    name: 'Leyndell Royal Capital',
    totalLocations: 35,
    discoveredLocations: 0,
    totalSecrets: 18,
    discoveredSecrets: 0,
    totalBosses: 8,
    defeatedBosses: 0,
    totalTreasures: 22,
    foundTreasures: 0,
    explorationPercentage: 0,
    recommendedLevel: 80,
    dangerLevel: 'Lethal',
    specialFeatures: ['Royal Capital', 'Erdtree access', 'Golden Order'],
    hiddenQuests: 4,
    completedQuests: 0,
  },
];

const SECRETS_DATA: Secret[] = [
  {
    id: 'limgrave_wall_1',
    name: 'Hidden Merchant Chamber',
    region: WorldRegion.LIMGRAVE,
    type: 'Hidden Wall',
    discovered: true,
    description: 'A secret chamber behind an illusory wall containing a merchant.',
    reward: 'Lantern, Arrows x20, Stonesword Key',
    difficulty: 'Easy',
    hint: 'Look for walls that seem different from the rest...',
  },
  {
    id: 'limgrave_passage_1',
    name: 'Underground Tunnel',
    region: WorldRegion.LIMGRAVE,
    type: 'Secret Passage',
    discovered: true,
    description: 'A hidden tunnel leading to an underground area.',
    reward: 'Flask of Wondrous Physick',
    difficulty: 'Medium',
    hint: 'Sometimes the floor tells a different story...',
  },
  {
    id: 'stormveil_wall_1',
    name: 'Grafted Scion Chamber',
    region: WorldRegion.STORMVEIL,
    type: 'Hidden Wall',
    discovered: false,
    description: 'A hidden chamber with a powerful enemy and rare loot.',
    reward: 'Ornamental Straight Sword, Twinblade Talisman',
    difficulty: 'Hard',
    hint: 'The walls of castles hold many secrets...',
  },
  {
    id: 'liurnia_floor_1',
    name: 'Academy Crystal Cave',
    region: WorldRegion.LIURNIA,
    type: 'Illusory Floor',
    discovered: false,
    description: 'An illusory floor hiding a crystal-filled cave.',
    reward: 'Glintstone Sorcery, Crystal Dagger',
    difficulty: 'Medium',
    hint: 'Magic creates illusions that deceive the eye...',
  },
  {
    id: 'caelid_item_1',
    name: 'Cleanrot Knight Armor',
    region: WorldRegion.CAELID,
    type: 'Hidden Item',
    discovered: false,
    description: 'Hidden armor set of the Cleanrot Knights.',
    reward: 'Cleanrot Armor Set, Cleanrot Spear',
    difficulty: 'Extreme',
    hint: 'Among the rot, purity still exists...',
  },
];

export default function WorldExplorationScreen() {
  const navigation = useNavigation();
  const { player, activeRegion } = useGameContext();

  const [selectedRegion, setSelectedRegion] = useState<ExplorationData | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showSecretsModal, setShowSecretsModal] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'overview' | 'secrets' | 'achievements'>('overview');

  const totalExploration = Math.round(
    EXPLORATION_DATA.reduce((sum, region) => sum + region.explorationPercentage, 0) / EXPLORATION_DATA.length
  );

  const totalDiscovered = EXPLORATION_DATA.reduce((sum, region) => sum + region.discoveredLocations, 0);
  const totalLocations = EXPLORATION_DATA.reduce((sum, region) => sum + region.totalLocations, 0);

  const getDangerColor = (level: string) => {
    switch (level) {
      case 'Safe': return '#4CAF50';
      case 'Moderate': return '#FF9800';
      case 'Dangerous': return '#F44336';
      case 'Lethal': return '#9C27B0';
      default: return '#666';
    }
  };

  const getExplorationColor = (percentage: number) => {
    if (percentage >= 90) return '#4CAF50';
    if (percentage >= 70) return '#8BC34A';
    if (percentage >= 50) return '#FF9800';
    if (percentage >= 25) return '#FF5722';
    return '#F44336';
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return '#4CAF50';
      case 'Medium': return '#FF9800';
      case 'Hard': return '#F44336';
      case 'Extreme': return '#9C27B0';
      default: return '#666';
    }
  };

  const getSecretTypeIcon = (type: string) => {
    switch (type) {
      case 'Hidden Wall': return 'cube-outline';
      case 'Secret Passage': return 'enter-outline';
      case 'Illusory Floor': return 'layers-outline';
      case 'Hidden Item': return 'gift-outline';
      case 'Easter Egg': return 'star-outline';
      default: return 'help-outline';
    }
  };

  const RegionCard = ({ region }: { region: ExplorationData }) => (
    <TouchableOpacity
      style={styles.regionCard}
      onPress={() => {
        setSelectedRegion(region);
        setShowDetailModal(true);
      }}
    >
      <View style={styles.regionHeader}>
        <View style={styles.regionInfo}>
          <Text style={styles.regionName}>{region.name}</Text>
          <Text style={styles.regionLevel}>Recommended Level: {region.recommendedLevel}</Text>
        </View>
        <View style={styles.regionBadges}>
          <View style={[styles.dangerBadge, { backgroundColor: getDangerColor(region.dangerLevel) }]}>
            <Text style={styles.dangerText}>{region.dangerLevel}</Text>
          </View>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <Text style={styles.progressLabel}>
          Exploration: {region.explorationPercentage}%
        </Text>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill,
              { 
                width: `${region.explorationPercentage}%`,
                backgroundColor: getExplorationColor(region.explorationPercentage)
              }
            ]}
          />
        </View>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Ionicons name="location" size={16} color="#D4AF37" />
          <Text style={styles.statText}>
            {region.discoveredLocations}/{region.totalLocations}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="eye" size={16} color="#66BB6A" />
          <Text style={styles.statText}>
            {region.discoveredSecrets}/{region.totalSecrets}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="skull" size={16} color="#F44336" />
          <Text style={styles.statText}>
            {region.defeatedBosses}/{region.totalBosses}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="diamond" size={16} color="#FFB74D" />
          <Text style={styles.statText}>
            {region.foundTreasures}/{region.totalTreasures}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20exploration%20compass&aspect=9:16&seed=exploration' }}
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
          <Text style={styles.title}>EXPLORATION</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.overallStatsContainer}>
          <Text style={styles.overallTitle}>Overall Progress</Text>
          <View style={styles.overallStats}>
            <View style={styles.overallStat}>
              <Text style={styles.overallNumber}>{totalExploration}%</Text>
              <Text style={styles.overallLabel}>Exploration</Text>
            </View>
            <View style={styles.overallStat}>
              <Text style={styles.overallNumber}>{totalDiscovered}</Text>
              <Text style={styles.overallLabel}>Locations</Text>
            </View>
            <View style={styles.overallStat}>
              <Text style={styles.overallNumber}>
                {SECRETS_DATA.filter(s => s.discovered).length}
              </Text>
              <Text style={styles.overallLabel}>Secrets</Text>
            </View>
          </View>
        </View>

        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'overview' && styles.activeTab]}
            onPress={() => setSelectedTab('overview')}
          >
            <Text style={[styles.tabText, selectedTab === 'overview' && styles.activeTabText]}>
              Regions
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'secrets' && styles.activeTab]}
            onPress={() => setSelectedTab('secrets')}
          >
            <Text style={[styles.tabText, selectedTab === 'secrets' && styles.activeTabText]}>
              Secrets
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'achievements' && styles.activeTab]}
            onPress={() => setSelectedTab('achievements')}
          >
            <Text style={[styles.tabText, selectedTab === 'achievements' && styles.activeTabText]}>
              Achievements
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {selectedTab === 'overview' && (
            <>
              {EXPLORATION_DATA.map(region => (
                <RegionCard key={region.region} region={region} />
              ))}
            </>
          )}

          {selectedTab === 'secrets' && (
            <>
              <Text style={styles.sectionTitle}>
                Discovered Secrets ({SECRETS_DATA.filter(s => s.discovered).length}/{SECRETS_DATA.length})
              </Text>
              {SECRETS_DATA.map(secret => (
                <TouchableOpacity
                  key={secret.id}
                  style={[styles.secretCard, !secret.discovered && styles.hiddenSecretCard]}
                >
                  <View style={styles.secretHeader}>
                    <View style={styles.secretInfo}>
                      <View style={styles.secretTitleRow}>
                        <Ionicons 
                          name={getSecretTypeIcon(secret.type)} 
                          size={16} 
                          color={secret.discovered ? "#D4AF37" : "#666"} 
                        />
                        <Text style={[styles.secretName, !secret.discovered && styles.hiddenSecretName]}>
                          {secret.discovered ? secret.name : '???'}
                        </Text>
                      </View>
                      <Text style={styles.secretRegion}>{secret.region}</Text>
                    </View>
                    <View style={styles.secretBadges}>
                      <View style={[styles.typeBadge, { backgroundColor: secret.discovered ? '#4CAF50' : '#666' }]}>
                        <Text style={styles.typeText}>{secret.type}</Text>
                      </View>
                      <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(secret.difficulty) }]}>
                        <Text style={styles.difficultyText}>{secret.difficulty}</Text>
                      </View>
                    </View>
                  </View>
                  
                  <Text style={[styles.secretDescription, !secret.discovered && styles.hiddenSecretDescription]}>
                    {secret.discovered ? secret.description : secret.hint}
                  </Text>
                  
                  {secret.discovered && (
                    <View style={styles.rewardContainer}>
                      <Text style={styles.rewardLabel}>Reward:</Text>
                      <Text style={styles.rewardText}>{secret.reward}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              ))}
            </>
          )}

          {selectedTab === 'achievements' && (
            <View style={styles.achievementsContainer}>
              <Text style={styles.sectionTitle}>Exploration Achievements</Text>
              
              <View style={styles.achievementCard}>
                <Ionicons name="trophy" size={24} color="#FFD700" />
                <View style={styles.achievementInfo}>
                  <Text style={styles.achievementName}>First Steps</Text>
                  <Text style={styles.achievementDescription}>Discover your first location</Text>
                </View>
                <Text style={styles.achievementStatus}>✓</Text>
              </View>

              <View style={styles.achievementCard}>
                <Ionicons name="trophy" size={24} color="#C0C0C0" />
                <View style={styles.achievementInfo}>
                  <Text style={styles.achievementName}>Keen Eye</Text>
                  <Text style={styles.achievementDescription}>Discover 10 secrets</Text>
                </View>
                <Text style={styles.achievementProgress}>8/10</Text>
              </View>

              <View style={styles.achievementCard}>
                <Ionicons name="trophy" size={24} color="#666" />
                <View style={styles.achievementInfo}>
                  <Text style={styles.achievementName}>Master Explorer</Text>
                  <Text style={styles.achievementDescription}>100% exploration in all regions</Text>
                </View>
                <Text style={styles.achievementProgress}>0/5</Text>
              </View>

              <View style={styles.achievementCard}>
                <Ionicons name="trophy" size={24} color="#CD7F32" />
                <View style={styles.achievementInfo}>
                  <Text style={styles.achievementName}>Treasure Hunter</Text>
                  <Text style={styles.achievementDescription}>Find 50 hidden treasures</Text>
                </View>
                <Text style={styles.achievementProgress}>41/50</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Region Detail Modal */}
        <Modal
          visible={showDetailModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDetailModal(false)}
        >
          <View style={styles.modalOverlay}>
            <ScrollView style={styles.modalScrollView} contentContainerStyle={styles.modalContent}>
              {selectedRegion && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>{selectedRegion.name}</Text>
                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={() => setShowDetailModal(false)}
                    >
                      <Ionicons name="close" size={24} color="#D4AF37" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.modalStatsGrid}>
                    <View style={styles.modalStatItem}>
                      <Text style={styles.modalStatNumber}>{selectedRegion.explorationPercentage}%</Text>
                      <Text style={styles.modalStatLabel}>Explored</Text>
                    </View>
                    <View style={styles.modalStatItem}>
                      <Text style={styles.modalStatNumber}>
                        {selectedRegion.discoveredLocations}/{selectedRegion.totalLocations}
                      </Text>
                      <Text style={styles.modalStatLabel}>Locations</Text>
                    </View>
                    <View style={styles.modalStatItem}>
                      <Text style={styles.modalStatNumber}>
                        {selectedRegion.discoveredSecrets}/{selectedRegion.totalSecrets}
                      </Text>
                      <Text style={styles.modalStatLabel}>Secrets</Text>
                    </View>
                    <View style={styles.modalStatItem}>
                      <Text style={styles.modalStatNumber}>
                        {selectedRegion.defeatedBosses}/{selectedRegion.totalBosses}
                      </Text>
                      <Text style={styles.modalStatLabel}>Bosses</Text>
                    </View>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Special Features</Text>
                    {selectedRegion.specialFeatures.map((feature, index) => (
                      <Text key={index} style={styles.modalListItem}>• {feature}</Text>
                    ))}
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Quest Progress</Text>
                    <Text style={styles.modalText}>
                      Hidden Quests: {selectedRegion.completedQuests}/{selectedRegion.hiddenQuests}
                    </Text>
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </Modal>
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
  overallStatsContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  overallTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
    textAlign: 'center',
  },
  overallStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  overallStat: {
    alignItems: 'center',
  },
  overallNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  overallLabel: {
    fontSize: 12,
    color: '#A89968',
    marginTop: 4,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 8,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
  },
  tabText: {
    fontSize: 14,
    color: '#A89968',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#D4AF37',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
  },
  regionCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  regionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  regionInfo: {
    flex: 1,
  },
  regionName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 4,
  },
  regionLevel: {
    fontSize: 12,
    color: '#A89968',
  },
  regionBadges: {
    alignItems: 'flex-end',
  },
  dangerBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  dangerText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressLabel: {
    fontSize: 14,
    color: '#D4AF37',
    marginBottom: 4,
    fontWeight: '500',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#333',
    borderRadius: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 12,
    color: '#CCC',
    marginLeft: 4,
    fontWeight: '500',
  },
  secretCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  hiddenSecretCard: {
    borderColor: 'rgba(102, 102, 102, 0.3)',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  secretHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  secretInfo: {
    flex: 1,
  },
  secretTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  secretName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginLeft: 8,
  },
  hiddenSecretName: {
    color: '#666',
  },
  secretRegion: {
    fontSize: 12,
    color: '#A89968',
    marginLeft: 24,
  },
  secretBadges: {
    alignItems: 'flex-end',
  },
  typeBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginBottom: 4,
  },
  typeText: {
    fontSize: 9,
    color: 'white',
    fontWeight: 'bold',
  },
  difficultyBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 9,
    color: 'white',
    fontWeight: 'bold',
  },
  secretDescription: {
    fontSize: 13,
    color: '#CCC',
    lineHeight: 16,
    marginBottom: 8,
  },
  hiddenSecretDescription: {
    color: '#888',
    fontStyle: 'italic',
  },
  rewardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rewardLabel: {
    fontSize: 12,
    color: '#A89968',
    marginRight: 8,
  },
  rewardText: {
    fontSize: 12,
    color: '#66BB6A',
    flex: 1,
  },
  achievementsContainer: {
    flex: 1,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  achievementInfo: {
    flex: 1,
    marginLeft: 12,
  },
  achievementName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 12,
    color: '#A89968',
  },
  achievementStatus: {
    fontSize: 18,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  achievementProgress: {
    fontSize: 12,
    color: '#FF9800',
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    padding: 16,
  },
  modalScrollView: {
    maxHeight: '90%',
  },
  modalContent: {
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderRadius: 12,
    padding: 24,
    borderWidth: 1,
    borderColor: '#D4AF37',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D4AF37',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  modalStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalStatItem: {
    width: '48%',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  modalStatNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  modalStatLabel: {
    fontSize: 12,
    color: '#A89968',
    marginTop: 4,
  },
  modalSection: {
    marginBottom: 16,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 8,
  },
  modalText: {
    fontSize: 14,
    color: '#CCC',
    marginBottom: 4,
  },
  modalListItem: {
    fontSize: 14,
    color: '#A89968',
    marginBottom: 4,
  },
});
