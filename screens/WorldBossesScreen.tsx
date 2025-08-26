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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useGameContext } from '../context/GameContext';
import { WorldRegion } from '../types/gameTypes';

interface WorldBoss {
  id: string;
  name: string;
  title: string;
  region: WorldRegion;
  location: string;
  level: number;
  health: number;
  defeated: boolean;
  attempts: number;
  type: 'Greater' | 'Field' | 'Minor' | 'Legendary';
  weaknesses: string[];
  resistances: string[];
  drops: BossReward[];
  lore: string;
  strategy: string;
  requirements: string;
  respawns: boolean;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme' | 'Legendary';
  phase: number;
  maxPhase: number;
  lastAttempt?: Date;
}

interface BossReward {
  item: string;
  type: 'Weapon' | 'Armor' | 'Talisman' | 'Spell' | 'Consumable' | 'Material';
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  dropRate: number;
  obtained: boolean;
}

const WORLD_BOSSES: WorldBoss[] = [
  {
    id: 'margit',
    name: 'Margit',
    title: 'The Fell Omen',
    region: WorldRegion.STORMVEIL,
    location: 'Stormgate Approach',
    level: 20,
    health: 4174,
    defeated: true,
    attempts: 3,
    type: 'Greater',
    weaknesses: ['Bleed', 'Frostbite'],
    resistances: ['Holy', 'Magic'],
    drops: [
      {
        item: 'Talisman Pouch',
        type: 'Consumable',
        rarity: 'Legendary',
        dropRate: 100,
        obtained: true,
      },
      {
        item: 'Margit\'s Shackle',
        type: 'Consumable',
        rarity: 'Epic',
        dropRate: 100,
        obtained: true,
      },
    ],
    lore: 'A powerful Omen who stands guard at the gates of Stormveil Castle, blocking the path to Godrick the Grafted.',
    strategy: 'Stay close to avoid his magic attacks. Use Margit\'s Shackle to stun him twice per fight. Watch for his delayed hammer slam.',
    requirements: 'Reach Stormveil Castle',
    respawns: false,
    difficulty: 'Medium',
    phase: 1,
    maxPhase: 2,
    lastAttempt: new Date('2024-01-15'),
  },
  {
    id: 'godrick',
    name: 'Godrick',
    title: 'The Grafted',
    region: WorldRegion.STORMVEIL,
    location: 'Stormveil Castle Throne Room',
    level: 30,
    health: 6080,
    defeated: false,
    attempts: 1,
    type: 'Legendary',
    weaknesses: ['Fire', 'Lightning'],
    resistances: ['Physical', 'Magic'],
    drops: [
      {
        item: 'Great Rune of Godrick',
        type: 'Consumable',
        rarity: 'Legendary',
        dropRate: 100,
        obtained: false,
      },
      {
        item: 'Axe of Godrick',
        type: 'Weapon',
        rarity: 'Legendary',
        dropRate: 100,
        obtained: false,
      },
      {
        item: 'Dragon Head',
        type: 'Spell',
        rarity: 'Legendary',
        dropRate: 100,
        obtained: false,
      },
    ],
    lore: 'The Lord of Stormveil Castle, a demigod who grafts the limbs of fallen warriors onto his own body to gain their strength.',
    strategy: 'Phase 1: Target his feet and ankles. Phase 2: Stay away from his dragon arm, use ranged attacks when possible.',
    requirements: 'Defeat Margit the Fell Omen',
    respawns: false,
    difficulty: 'Hard',
    phase: 1,
    maxPhase: 2,
    lastAttempt: new Date('2024-01-16'),
  },
  {
    id: 'tree_sentinel',
    name: 'Tree Sentinel',
    title: 'Guardian of the Erdtree',
    region: WorldRegion.LIMGRAVE,
    location: 'Gatefront Ruins',
    level: 15,
    health: 3090,
    defeated: true,
    attempts: 7,
    type: 'Field',
    weaknesses: ['Lightning', 'Magic'],
    resistances: ['Physical', 'Holy'],
    drops: [
      {
        item: 'Golden Halberd',
        type: 'Weapon',
        rarity: 'Epic',
        dropRate: 100,
        obtained: true,
      },
      {
        item: 'Erdtree Greatshield',
        type: 'Armor',
        rarity: 'Epic',
        dropRate: 100,
        obtained: true,
      },
    ],
    lore: 'A mounted knight sworn to protect the Erdtree, patrolling the lands to ensure the Golden Order\'s dominion.',
    strategy: 'Attack the horse\'s legs to topple both rider and mount. Use hit-and-run tactics on horseback.',
    requirements: 'None - Optional boss',
    respawns: false,
    difficulty: 'Medium',
    phase: 1,
    maxPhase: 1,
    lastAttempt: new Date('2024-01-10'),
  },
  {
    id: 'flying_dragon_agheel',
    name: 'Flying Dragon Agheel',
    title: 'Terror of the Skies',
    region: WorldRegion.LIMGRAVE,
    location: 'Dragon-Burnt Ruins',
    level: 25,
    health: 3848,
    defeated: false,
    attempts: 2,
    type: 'Greater',
    weaknesses: ['Lightning', 'Frostbite'],
    resistances: ['Fire', 'Magic'],
    drops: [
      {
        item: 'Dragon Heart',
        type: 'Material',
        rarity: 'Legendary',
        dropRate: 100,
        obtained: false,
      },
      {
        item: 'Dragonfire',
        type: 'Spell',
        rarity: 'Epic',
        dropRate: 100,
        obtained: false,
      },
    ],
    lore: 'An ancient dragon that has awakened from its slumber, bringing destruction to the lands below.',
    strategy: 'Target the head when grounded. Stay behind the dragon to avoid breath attacks. Use mounted combat for mobility.',
    requirements: 'Obtain Torrent (horse)',
    respawns: false,
    difficulty: 'Hard',
    phase: 1,
    maxPhase: 1,
    lastAttempt: new Date('2024-01-14'),
  },
  {
    id: 'crucible_knight',
    name: 'Crucible Knight',
    title: 'Servant of the Crucible',
    region: WorldRegion.LIMGRAVE,
    location: 'Stormhill Evergaol',
    level: 18,
    health: 2620,
    defeated: false,
    attempts: 0,
    type: 'Minor',
    weaknesses: ['Magic', 'Lightning'],
    resistances: ['Physical', 'Fire'],
    drops: [
      {
        item: 'Aspects of the Crucible: Tail',
        type: 'Spell',
        rarity: 'Epic',
        dropRate: 100,
        obtained: false,
      },
    ],
    lore: 'A knight who serves the primordial crucible, the melting pot of life where all things were once blended together.',
    strategy: 'Patience is key. Wait for openings after his combos. Guard counters are very effective.',
    requirements: 'Stonesword Key to unlock Evergaol',
    respawns: false,
    difficulty: 'Hard',
    phase: 1,
    maxPhase: 1,
  },
  {
    id: 'radahn',
    name: 'General Radahn',
    title: 'Starscourge',
    region: WorldRegion.CAELID,
    location: 'Redmane Castle Plaza',
    level: 60,
    health: 9572,
    defeated: false,
    attempts: 0,
    type: 'Legendary',
    weaknesses: ['Scarlet Rot', 'Bleed'],
    resistances: ['All status effects'],
    drops: [
      {
        item: 'Great Rune of Radahn',
        type: 'Consumable',
        rarity: 'Legendary',
        dropRate: 100,
        obtained: false,
      },
      {
        item: 'Starscourge Greatsword',
        type: 'Weapon',
        rarity: 'Legendary',
        dropRate: 100,
        obtained: false,
      },
    ],
    lore: 'The mightiest demigod general, who learned gravity magic to continue riding his beloved horse despite his massive size.',
    strategy: 'Festival boss fight with NPC summons. Use the environment to avoid his gravity attacks.',
    requirements: 'Complete Ranni\'s questline or reach Altus Plateau',
    respawns: false,
    difficulty: 'Legendary',
    phase: 1,
    maxPhase: 2,
  },
];

export default function WorldBossesScreen() {
  const navigation = useNavigation();
  const { player, updatePlayerResources } = useGameContext();

  const [selectedBoss, setSelectedBoss] = useState<WorldBoss | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filterType, setFilterType] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');

  const defeatedBosses = WORLD_BOSSES.filter(boss => boss.defeated).length;
  const totalBosses = WORLD_BOSSES.length;

  const filteredBosses = WORLD_BOSSES.filter(boss => {
    const typeMatch = filterType === 'All' || boss.type === filterType;
    const statusMatch = 
      filterStatus === 'All' || 
      (filterStatus === 'Defeated' && boss.defeated) ||
      (filterStatus === 'Undefeated' && !boss.defeated);
    
    return typeMatch && statusMatch;
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return '#4CAF50';
      case 'Medium': return '#FF9800';
      case 'Hard': return '#F44336';
      case 'Extreme': return '#9C27B0';
      case 'Legendary': return '#FFD700';
      default: return '#666';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Greater': return '#E91E63';
      case 'Field': return '#2196F3';
      case 'Minor': return '#4CAF50';
      case 'Legendary': return '#FFD700';
      default: return '#666';
    }
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'Common': return '#9E9E9E';
      case 'Rare': return '#2196F3';
      case 'Epic': return '#9C27B0';
      case 'Legendary': return '#FFD700';
      default: return '#666';
    }
  };

  const handleChallengeBoss = (boss: WorldBoss) => {
    if (!player) return;

    if (player.progress.level < boss.level) {
      Alert.alert(
        'Level Too Low',
        `You need to be at least level ${boss.level} to challenge ${boss.name}.`,
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Challenge Boss',
      `Are you ready to face ${boss.name}, ${boss.title}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Challenge',
          onPress: () => {
            Alert.alert('Boss Fight', 'Boss fight mechanics would be implemented here.');
          }
        }
      ]
    );
  };

  const BossCard = ({ boss }: { boss: WorldBoss }) => (
    <TouchableOpacity
      style={[styles.bossCard, boss.defeated && styles.defeatedBossCard]}
      onPress={() => {
        setSelectedBoss(boss);
        setShowDetailModal(true);
      }}
    >
      <View style={styles.bossHeader}>
        <View style={styles.bossInfo}>
          <Text style={[styles.bossName, boss.defeated && styles.defeatedText]}>
            {boss.name}
          </Text>
          <Text style={[styles.bossTitle, boss.defeated && styles.defeatedSubtext]}>
            {boss.title}
          </Text>
          <Text style={styles.bossLocation}>
            {boss.location}, {boss.region}
          </Text>
        </View>
        <View style={styles.bossBadges}>
          <View style={[styles.typeBadge, { backgroundColor: getTypeColor(boss.type) }]}>
            <Text style={styles.badgeText}>{boss.type}</Text>
          </View>
          <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor(boss.difficulty) }]}>
            <Text style={styles.badgeText}>{boss.difficulty}</Text>
          </View>
        </View>
      </View>

      <View style={styles.bossStats}>
        <View style={styles.statContainer}>
          <Ionicons name="shield" size={16} color="#F44336" />
          <Text style={styles.statText}>Lv.{boss.level}</Text>
        </View>
        <View style={styles.statContainer}>
          <Ionicons name="heart" size={16} color="#E91E63" />
          <Text style={styles.statText}>{boss.health.toLocaleString()}</Text>
        </View>
        <View style={styles.statContainer}>
          <Ionicons name="repeat" size={16} color="#FF9800" />
          <Text style={styles.statText}>{boss.attempts} attempts</Text>
        </View>
        {boss.defeated && (
          <View style={styles.statContainer}>
            <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
            <Text style={styles.statText}>Defeated</Text>
          </View>
        )}
      </View>

      <View style={styles.weaknessContainer}>
        <Text style={styles.weaknessLabel}>Weaknesses:</Text>
        {boss.weaknesses.map((weakness, index) => (
          <View key={index} style={styles.weaknessBadge}>
            <Text style={styles.weaknessText}>{weakness}</Text>
          </View>
        ))}
      </View>

      {!boss.defeated && (
        <TouchableOpacity
          style={styles.challengeButton}
          onPress={() => handleChallengeBoss(boss)}
        >
          <Text style={styles.challengeButtonText}>Challenge</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20world%20boss%20encounter&aspect=9:16&seed=worldbosses' }}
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
          <Text style={styles.title}>WORLD BOSSES</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.progressContainer}>
          <Text style={styles.progressTitle}>Boss Progress</Text>
          <View style={styles.progressStats}>
            <Text style={styles.progressText}>
              {defeatedBosses}/{totalBosses} Defeated
            </Text>
            <Text style={styles.progressPercentage}>
              {Math.round((defeatedBosses / totalBosses) * 100)}%
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${(defeatedBosses / totalBosses) * 100}%` }
              ]} 
            />
          </View>
        </View>

        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              style={[styles.filterButton, filterType === 'All' && styles.activeFilter]}
              onPress={() => setFilterType('All')}
            >
              <Text style={[styles.filterText, filterType === 'All' && styles.activeFilterText]}>
                All Types
              </Text>
            </TouchableOpacity>
            {['Greater', 'Field', 'Minor', 'Legendary'].map(type => (
              <TouchableOpacity
                key={type}
                style={[styles.filterButton, filterType === type && styles.activeFilter]}
                onPress={() => setFilterType(type)}
              >
                <Text style={[styles.filterText, filterType === type && styles.activeFilterText]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statusFilters}>
            {['All', 'Defeated', 'Undefeated'].map(status => (
              <TouchableOpacity
                key={status}
                style={[styles.filterButton, filterStatus === status && styles.activeFilter]}
                onPress={() => setFilterStatus(status)}
              >
                <Text style={[styles.filterText, filterStatus === status && styles.activeFilterText]}>
                  {status}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <ScrollView style={styles.bossesContainer}>
          <Text style={styles.sectionTitle}>
            {filteredBosses.length} Boss{filteredBosses.length !== 1 ? 'es' : ''} Found
          </Text>
          
          {filteredBosses.map(boss => (
            <BossCard key={boss.id} boss={boss} />
          ))}
        </ScrollView>

        {/* Boss Detail Modal */}
        <Modal
          visible={showDetailModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDetailModal(false)}
        >
          <View style={styles.modalOverlay}>
            <ScrollView style={styles.modalScrollView} contentContainerStyle={styles.modalContent}>
              {selectedBoss && (
                <>
                  <View style={styles.modalHeader}>
                    <View style={styles.modalTitleContainer}>
                      <Text style={styles.modalTitle}>{selectedBoss.name}</Text>
                      <Text style={styles.modalSubtitle}>{selectedBoss.title}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={() => setShowDetailModal(false)}
                    >
                      <Ionicons name="close" size={24} color="#D4AF37" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.modalStatsContainer}>
                    <View style={styles.modalStat}>
                      <Text style={styles.modalStatLabel}>Level</Text>
                      <Text style={styles.modalStatValue}>{selectedBoss.level}</Text>
                    </View>
                    <View style={styles.modalStat}>
                      <Text style={styles.modalStatLabel}>Health</Text>
                      <Text style={styles.modalStatValue}>{selectedBoss.health.toLocaleString()}</Text>
                    </View>
                    <View style={styles.modalStat}>
                      <Text style={styles.modalStatLabel}>Attempts</Text>
                      <Text style={styles.modalStatValue}>{selectedBoss.attempts}</Text>
                    </View>
                    <View style={styles.modalStat}>
                      <Text style={styles.modalStatLabel}>Phase</Text>
                      <Text style={styles.modalStatValue}>{selectedBoss.phase}/{selectedBoss.maxPhase}</Text>
                    </View>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Lore</Text>
                    <Text style={styles.modalText}>{selectedBoss.lore}</Text>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Strategy</Text>
                    <Text style={styles.modalText}>{selectedBoss.strategy}</Text>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Weaknesses & Resistances</Text>
                    <View style={styles.attributesContainer}>
                      <View style={styles.attributeGroup}>
                        <Text style={styles.attributeLabel}>Weaknesses:</Text>
                        {selectedBoss.weaknesses.map((weakness, index) => (
                          <Text key={index} style={styles.weaknessItem}>• {weakness}</Text>
                        ))}
                      </View>
                      <View style={styles.attributeGroup}>
                        <Text style={styles.attributeLabel}>Resistances:</Text>
                        {selectedBoss.resistances.map((resistance, index) => (
                          <Text key={index} style={styles.resistanceItem}>• {resistance}</Text>
                        ))}
                      </View>
                    </View>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Rewards</Text>
                    {selectedBoss.drops.map((drop, index) => (
                      <View key={index} style={styles.rewardItem}>
                        <View style={styles.rewardInfo}>
                          <Text style={[styles.rewardName, drop.obtained && styles.obtainedReward]}>
                            {drop.item}
                          </Text>
                          <View style={styles.rewardDetails}>
                            <View style={[styles.rarityBadge, { backgroundColor: getRarityColor(drop.rarity) }]}>
                              <Text style={styles.rarityText}>{drop.rarity}</Text>
                            </View>
                            <Text style={styles.dropRate}>{drop.dropRate}% drop</Text>
                          </View>
                        </View>
                        {drop.obtained && (
                          <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                        )}
                      </View>
                    ))}
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Requirements</Text>
                    <Text style={styles.modalText}>{selectedBoss.requirements}</Text>
                  </View>

                  {!selectedBoss.defeated && (
                    <TouchableOpacity
                      style={styles.modalChallengeButton}
                      onPress={() => {
                        setShowDetailModal(false);
                        handleChallengeBoss(selectedBoss);
                      }}
                    >
                      <Text style={styles.modalChallengeText}>Challenge Boss</Text>
                    </TouchableOpacity>
                  )}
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
  progressContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 8,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 14,
    color: '#A89968',
  },
  progressPercentage: {
    fontSize: 14,
    color: '#D4AF37',
    fontWeight: 'bold',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#333',
    borderRadius: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#D4AF37',
    borderRadius: 4,
  },
  filtersContainer: {
    marginBottom: 16,
  },
  statusFilters: {
    marginTop: 8,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginHorizontal: 4,
    borderRadius: 16,
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  activeFilter: {
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    borderColor: '#D4AF37',
  },
  filterText: {
    color: '#A89968',
    fontSize: 12,
  },
  activeFilterText: {
    color: '#D4AF37',
    fontWeight: 'bold',
  },
  bossesContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
  },
  bossCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  defeatedBossCard: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    borderColor: 'rgba(76, 175, 80, 0.3)',
  },
  bossHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  bossInfo: {
    flex: 1,
  },
  bossName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 2,
  },
  defeatedText: {
    color: '#4CAF50',
  },
  bossTitle: {
    fontSize: 14,
    color: '#A89968',
    marginBottom: 4,
    fontStyle: 'italic',
  },
  defeatedSubtext: {
    color: '#81C784',
  },
  bossLocation: {
    fontSize: 12,
    color: '#666',
  },
  bossBadges: {
    alignItems: 'flex-end',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginBottom: 4,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  bossStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 12,
    color: '#CCC',
    marginLeft: 4,
  },
  weaknessContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  weaknessLabel: {
    fontSize: 12,
    color: '#A89968',
    marginRight: 8,
  },
  weaknessBadge: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginRight: 4,
    marginBottom: 4,
  },
  weaknessText: {
    fontSize: 10,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  challengeButton: {
    backgroundColor: '#D4AF37',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  challengeButtonText: {
    color: '#000',
    fontSize: 14,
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitleContainer: {
    flex: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#A89968',
    fontStyle: 'italic',
  },
  closeButton: {
    padding: 4,
  },
  modalStatsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderRadius: 8,
    padding: 12,
  },
  modalStat: {
    alignItems: 'center',
  },
  modalStatLabel: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 4,
  },
  modalStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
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
    lineHeight: 18,
  },
  attributesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  attributeGroup: {
    flex: 1,
    marginRight: 8,
  },
  attributeLabel: {
    fontSize: 14,
    color: '#A89968',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  weaknessItem: {
    fontSize: 13,
    color: '#4CAF50',
    marginBottom: 2,
  },
  resistanceItem: {
    fontSize: 13,
    color: '#F44336',
    marginBottom: 2,
  },
  rewardItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 175, 55, 0.05)',
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  rewardInfo: {
    flex: 1,
  },
  rewardName: {
    fontSize: 14,
    color: '#D4AF37',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  obtainedReward: {
    color: '#4CAF50',
  },
  rewardDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rarityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginRight: 8,
  },
  rarityText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  dropRate: {
    fontSize: 12,
    color: '#A89968',
  },
  modalChallengeButton: {
    backgroundColor: '#D4AF37',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 8,
  },
  modalChallengeText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
