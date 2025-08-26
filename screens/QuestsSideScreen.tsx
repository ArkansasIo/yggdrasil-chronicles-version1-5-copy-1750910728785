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

interface SideQuest {
  id: string;
  title: string;
  description: string;
  questGiver: string;
  region: string;
  location: string;
  level: number;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Very Hard';
  status: 'available' | 'active' | 'completed' | 'failed' | 'locked';
  type: 'character' | 'exploration' | 'combat' | 'collection' | 'mystery' | 'relationship';
  objectives: QuestObjective[];
  rewards: {
    experience: number;
    runes: number;
    items: string[];
    reputation?: string;
  };
  timeLimit?: number; // in hours
  isRepeatable: boolean;
  prerequisite?: string;
  choices?: string[];
  consequences?: string;
}

interface QuestObjective {
  id: string;
  description: string;
  completed: boolean;
  progress?: { current: number; max: number };
  location?: string;
}

const SIDE_QUESTS: SideQuest[] = [
  {
    id: 'ranni_questline',
    title: 'Ranni the Witch',
    description: 'Aid the mysterious witch Ranni in her dark conspiracy against the Two Fingers.',
    questGiver: 'Ranni the Witch',
    region: 'Liurnia of the Lakes',
    location: 'Ranni\'s Rise',
    level: 40,
    difficulty: 'Very Hard',
    status: 'active',
    type: 'character',
    objectives: [
      { id: 'meet_ranni', description: 'Speak with Ranni at Ranni\'s Rise', completed: true },
      { id: 'serve_ranni', description: 'Agree to serve Ranni', completed: true },
      { id: 'caria_manor', description: 'Clear Caria Manor', completed: true },
      { id: 'meet_blaidd', description: 'Find Blaidd in Siofra River', completed: false, location: 'Siofra River' },
      { id: 'radahn_festival', description: 'Participate in Radahn Festival', completed: false },
      { id: 'nokron', description: 'Explore Nokron, Eternal City', completed: false },
      { id: 'ranni_doll', description: 'Speak to miniature Ranni', completed: false },
    ],
    rewards: {
      experience: 15000,
      runes: 100000,
      items: ['Dark Moon Greatsword', 'Ranni\'s Hat', 'Age of Stars Ending'],
    },
    isRepeatable: false,
    choices: ['Serve Ranni', 'Refuse to serve'],
    consequences: 'Unlocks Age of Stars ending path',
  },
  {
    id: 'fia_questline',
    title: 'Fia, Deathbed Companion',
    description: 'Help Fia in her quest to birth the Prince of Death.',
    questGiver: 'Fia',
    region: 'Various',
    location: 'Roundtable Hold',
    level: 35,
    difficulty: 'Hard',
    status: 'available',
    type: 'character',
    objectives: [
      { id: 'meet_fia', description: 'Receive Fia\'s embrace at Roundtable Hold', completed: false },
      { id: 'find_dagger', description: 'Acquire the Cursemark of Death', completed: false },
      { id: 'deeproot_depths', description: 'Journey to Deeproot Depths', completed: false },
      { id: 'fia_champions', description: 'Defeat Fia\'s Champions', completed: false },
      { id: 'lichdragon', description: 'Face Lichdragon Fortissax', completed: false },
    ],
    rewards: {
      experience: 12000,
      runes: 75000,
      items: ['Mending Rune of the Death-Prince', 'Fia\'s Set'],
    },
    isRepeatable: false,
    prerequisite: 'Progress in main quest',
  },
  {
    id: 'nepheli_loux',
    title: 'Nepheli Loux\'s Journey',
    description: 'Guide the young warrior Nepheli Loux to her destiny as a lord.',
    questGiver: 'Nepheli Loux',
    region: 'Limgrave / Stormveil',
    location: 'Stormveil Castle',
    level: 25,
    difficulty: 'Medium',
    status: 'active',
    type: 'character',
    objectives: [
      { id: 'meet_nepheli', description: 'Meet Nepheli outside Godrick\'s arena', completed: true },
      { id: 'defeat_godrick', description: 'Defeat Godrick with Nepheli', completed: true },
      { id: 'village_albinaurics', description: 'Find Nepheli at Village of Albinaurics', completed: false },
      { id: 'stormhawk_king', description: 'Give Nepheli the Stormhawk King', completed: false },
      { id: 'nepheli_lord', description: 'Witness Nepheli become Lord of Limgrave', completed: false },
    ],
    rewards: {
      experience: 8000,
      runes: 25000,
      items: ['Arsenal Charm +1', 'Ancient Dragon Smithing Stone'],
    },
    isRepeatable: false,
  },
  {
    id: 'patches_questline',
    title: 'Patches the Untethered',
    description: 'Deal with the notorious trickster Patches and his schemes.',
    questGiver: 'Patches',
    region: 'Various',
    location: 'Murkwater Cave',
    level: 15,
    difficulty: 'Easy',
    status: 'active',
    type: 'character',
    objectives: [
      { id: 'murkwater_cave', description: 'Encounter Patches in Murkwater Cave', completed: true },
      { id: 'spare_patches', description: 'Spare Patches when he surrenders', completed: true },
      { id: 'patches_shop', description: 'Use Patches as a merchant', completed: false },
      { id: 'scenic_isle', description: 'Accept Patches\' request at Scenic Isle', completed: false },
      { id: 'volcano_manor', description: 'Find Patches at Volcano Manor', completed: false },
    ],
    rewards: {
      experience: 3000,
      runes: 10000,
      items: ['Patches\' Bell Bearing', 'Dancer\'s Castanets'],
    },
    isRepeatable: false,
    choices: ['Kill Patches', 'Spare Patches'],
  },
  {
    id: 'millicent_questline',
    title: 'Millicent\'s Journey',
    description: 'Help the young maiden Millicent on her pilgrimage and discover her true nature.',
    questGiver: 'Gowry',
    region: 'Caelid',
    location: 'Gowry\'s Shack',
    level: 50,
    difficulty: 'Hard',
    status: 'locked',
    type: 'character',
    objectives: [
      { id: 'meet_gowry', description: 'Speak with Gowry about Millicent', completed: false },
      { id: 'unalloyed_needle', description: 'Find the Unalloyed Gold Needle', completed: false },
      { id: 'cure_millicent', description: 'Cure Millicent\'s scarlet rot', completed: false },
      { id: 'prosthesis', description: 'Give Millicent the Valkyrie\'s Prosthesis', completed: false },
      { id: 'final_choice', description: 'Make the final choice for Millicent', completed: false },
    ],
    rewards: {
      experience: 10000,
      runes: 50000,
      items: ['Millicent\'s Prosthesis', 'Rotten Winged Sword Insignia'],
    },
    isRepeatable: false,
    prerequisite: 'Defeat Commander O\'Neil',
    choices: ['Help Millicent', 'Challenge Millicent'],
  },
  {
    id: 'bell_bearings',
    title: 'The Bell Bearing Hunter',
    description: 'Track down the mysterious Bell Bearing Hunter who appears at merchant locations.',
    questGiver: 'Various Merchants',
    region: 'Various',
    location: 'Merchant Locations at Night',
    level: 60,
    difficulty: 'Very Hard',
    status: 'available',
    type: 'combat',
    objectives: [
      { id: 'warmaster_shack', description: 'Defeat Bell Bearing Hunter at Warmaster\'s Shack', completed: false },
      { id: 'church_vows', description: 'Defeat Bell Bearing Hunter at Church of Vows', completed: false },
      { id: 'hermit_shack', description: 'Defeat Bell Bearing Hunter at Hermit Merchant\'s Shack', completed: false },
      { id: 'isolated_shack', description: 'Defeat Bell Bearing Hunter at Isolated Merchant\'s Shack', completed: false },
    ],
    rewards: {
      experience: 20000,
      runes: 150000,
      items: ['All Merchant Bell Bearings', 'Bone Peddler\'s Bell Bearing'],
    },
    timeLimit: 48, // Only appears at night
    isRepeatable: false,
  },
  {
    id: 'dragon_communion',
    title: 'Dragon Communion',
    description: 'Hunt ancient dragons and consume their hearts to gain their power.',
    questGiver: 'Dragon Communion Altar',
    region: 'Various',
    location: 'Caelid Dragonbarrow',
    level: 70,
    difficulty: 'Very Hard',
    status: 'available',
    type: 'collection',
    objectives: [
      { 
        id: 'dragon_hearts', 
        description: 'Collect Dragon Hearts from Ancient Dragons', 
        completed: false,
        progress: { current: 3, max: 10 }
      },
      { id: 'greyoll', description: 'Defeat Elder Dragon Greyoll', completed: false },
      { id: 'agheel', description: 'Defeat Flying Dragon Agheel', completed: true },
      { id: 'smarag', description: 'Defeat Glintstone Dragon Smarag', completed: false },
      { id: 'adula', description: 'Defeat Glintstone Dragon Adula', completed: false },
    ],
    rewards: {
      experience: 25000,
      runes: 200000,
      items: ['All Dragon Communion Incantations', 'Dragon King Cragblade'],
    },
    isRepeatable: true,
  },
  {
    id: 'painting_mysteries',
    title: 'The Artist\'s Legacy',
    description: 'Solve the mysteries of the paintings scattered throughout the Lands Between.',
    questGiver: 'Various Paintings',
    region: 'Various',
    location: 'Various Locations',
    level: 30,
    difficulty: 'Medium',
    status: 'available',
    type: 'mystery',
    objectives: [
      { 
        id: 'paintings_found', 
        description: 'Find and solve painting mysteries', 
        completed: false,
        progress: { current: 2, max: 8 }
      },
      { id: 'resurrection_painting', description: 'Solve Resurrection Painting', completed: true },
      { id: 'homing_instinct', description: 'Solve Homing Instinct Painting', completed: true },
      { id: 'redmane_painting', description: 'Solve Redmane Painting', completed: false },
      { id: 'champion_painting', description: 'Solve Champion\'s Song Painting', completed: false },
    ],
    rewards: {
      experience: 15000,
      runes: 50000,
      items: ['Artist\'s Shack Key', 'Painting Rewards Collection'],
    },
    isRepeatable: false,
  },
];

export default function QuestsSideScreen() {
  const navigation = useNavigation();
  const { player, activeQuests, acceptQuest, completeQuest } = useGameContext();
  const [selectedQuest, setSelectedQuest] = useState<SideQuest | null>(null);
  const [showQuestModal, setShowQuestModal] = useState(false);
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  if (!player) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No character data available</Text>
      </View>
    );
  }

  const questTypes = ['all', 'character', 'exploration', 'combat', 'collection', 'mystery', 'relationship'];
  const questStatuses = ['all', 'available', 'active', 'completed', 'failed', 'locked'];

  const getQuestTypeColor = (type: string) => {
    switch (type) {
      case 'character': return '#D4AF37';
      case 'exploration': return '#28c04c';
      case 'combat': return '#c02d28';
      case 'collection': return '#2846c0';
      case 'mystery': return '#a335ee';
      case 'relationship': return '#ff69b4';
      default: return '#A89968';
    }
  };

  const getQuestStatusColor = (status: string) => {
    switch (status) {
      case 'available': return '#2846c0';
      case 'active': return '#D4AF37';
      case 'completed': return '#28c04c';
      case 'failed': return '#c02d28';
      case 'locked': return '#666';
      default: return '#A89968';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return '#28c04c';
      case 'Medium': return '#D4AF37';
      case 'Hard': return '#ff8c00';
      case 'Very Hard': return '#c02d28';
      default: return '#A89968';
    }
  };

  const filteredQuests = SIDE_QUESTS.filter(quest => {
    const typeMatch = filterType === 'all' || quest.type === filterType;
    const statusMatch = filterStatus === 'all' || quest.status === filterStatus;
    return typeMatch && statusMatch;
  });

  const getCompletionPercentage = (quest: SideQuest): number => {
    const completedObjectives = quest.objectives.filter(obj => obj.completed).length;
    return Math.round((completedObjectives / quest.objectives.length) * 100);
  };

  const handleQuestPress = (quest: SideQuest) => {
    setSelectedQuest(quest);
    setShowQuestModal(true);
  };

  const handleAcceptQuest = (quest: SideQuest) => {
    if (quest.status !== 'available') {
      toast.error('Quest not available');
      return;
    }
    
    // In a real game, this would call acceptQuest from GameContext
    toast.success(`Accepted quest: ${quest.title}`);
    setShowQuestModal(false);
  };

  const handleTrackQuest = (quest: SideQuest) => {
    if (quest.status !== 'active') {
      toast.error('Quest not active');
      return;
    }
    
    toast.success(`Now tracking: ${quest.title}`);
    setShowQuestModal(false);
  };

  const renderQuestModal = () => (
    <Modal
      visible={showQuestModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowQuestModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {selectedQuest && (
            <>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: getQuestTypeColor(selectedQuest.type) }]}>
                  {selectedQuest.title}
                </Text>
                <TouchableOpacity onPress={() => setShowQuestModal(false)}>
                  <Ionicons name="close" size={24} color="#D4AF37" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalContent}>
                <View style={styles.questHeaderInfo}>
                  <View style={styles.questBadges}>
                    <View style={[styles.badge, { backgroundColor: getQuestTypeColor(selectedQuest.type) }]}>
                      <Text style={styles.badgeText}>{selectedQuest.type.toUpperCase()}</Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: getDifficultyColor(selectedQuest.difficulty) }]}>
                      <Text style={styles.badgeText}>{selectedQuest.difficulty}</Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: getQuestStatusColor(selectedQuest.status) }]}>
                      <Text style={styles.badgeText}>{selectedQuest.status.toUpperCase()}</Text>
                    </View>
                  </View>
                </View>

                <Text style={styles.questDescription}>{selectedQuest.description}</Text>

                <View style={styles.questInfo}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Quest Giver:</Text>
                    <Text style={styles.infoValue}>{selectedQuest.questGiver}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Location:</Text>
                    <Text style={styles.infoValue}>{selectedQuest.location}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Region:</Text>
                    <Text style={styles.infoValue}>{selectedQuest.region}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Level:</Text>
                    <Text style={styles.infoValue}>{selectedQuest.level}</Text>
                  </View>
                  {selectedQuest.timeLimit && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Time Limit:</Text>
                      <Text style={styles.infoValue}>{selectedQuest.timeLimit}h</Text>
                    </View>
                  )}
                </View>

                <View style={styles.objectivesContainer}>
                  <Text style={styles.objectivesTitle}>Objectives</Text>
                  {selectedQuest.objectives.map((objective, index) => (
                    <View key={objective.id} style={styles.objectiveItem}>
                      <Ionicons 
                        name={objective.completed ? "checkmark-circle" : "radio-button-off"} 
                        size={20} 
                        color={objective.completed ? "#28c04c" : "#A89968"} 
                      />
                      <View style={styles.objectiveInfo}>
                        <Text style={[
                          styles.objectiveText,
                          objective.completed && styles.completedObjective
                        ]}>
                          {objective.description}
                        </Text>
                        {objective.progress && (
                          <Text style={styles.progressText}>
                            Progress: {objective.progress.current}/{objective.progress.max}
                          </Text>
                        )}
                        {objective.location && (
                          <Text style={styles.objectiveLocation}>Location: {objective.location}</Text>
                        )}
                      </View>
                    </View>
                  ))}
                </View>

                <View style={styles.rewardsContainer}>
                  <Text style={styles.rewardsTitle}>Rewards</Text>
                  <View style={styles.rewardsList}>
                    <View style={styles.rewardItem}>
                      <Ionicons name="star" size={16} color="#D4AF37" />
                      <Text style={styles.rewardText}>{selectedQuest.rewards.experience.toLocaleString()} XP</Text>
                    </View>
                    <View style={styles.rewardItem}>
                      <Ionicons name="logo-bitcoin" size={16} color="#D4AF37" />
                      <Text style={styles.rewardText}>{selectedQuest.rewards.runes.toLocaleString()} Runes</Text>
                    </View>
                    {selectedQuest.rewards.items.map((item, index) => (
                      <View key={index} style={styles.rewardItem}>
                        <Ionicons name="gift" size={16} color="#D4AF37" />
                        <Text style={styles.rewardText}>{item}</Text>
                      </View>
                    ))}
                    {selectedQuest.rewards.reputation && (
                      <View style={styles.rewardItem}>
                        <Ionicons name="people" size={16} color="#28c04c" />
                        <Text style={styles.rewardText}>{selectedQuest.rewards.reputation}</Text>
                      </View>
                    )}
                  </View>
                </View>

                {selectedQuest.choices && (
                  <View style={styles.choicesContainer}>
                    <Text style={styles.choicesTitle}>Important Choices</Text>
                    {selectedQuest.choices.map((choice, index) => (
                      <View key={index} style={styles.choiceItem}>
                        <Ionicons name="git-branch" size={16} color="#ff8c00" />
                        <Text style={styles.choiceText}>{choice}</Text>
                      </View>
                    ))}
                    {selectedQuest.consequences && (
                      <Text style={styles.consequencesText}>Consequences: {selectedQuest.consequences}</Text>
                    )}
                  </View>
                )}

                {selectedQuest.prerequisite && (
                  <View style={styles.prerequisiteContainer}>
                    <Text style={styles.prerequisiteTitle}>Prerequisites</Text>
                    <Text style={styles.prerequisiteText}>{selectedQuest.prerequisite}</Text>
                  </View>
                )}

                <View style={styles.actionButtons}>
                  {selectedQuest.status === 'available' && (
                    <TouchableOpacity
                      style={styles.acceptButton}
                      onPress={() => handleAcceptQuest(selectedQuest)}
                    >
                      <Ionicons name="add-circle" size={20} color="#fff" />
                      <Text style={styles.acceptButtonText}>Accept Quest</Text>
                    </TouchableOpacity>
                  )}
                  
                  {selectedQuest.status === 'active' && (
                    <TouchableOpacity
                      style={styles.trackButton}
                      onPress={() => handleTrackQuest(selectedQuest)}
                    >
                      <Ionicons name="navigate" size={20} color="#fff" />
                      <Text style={styles.trackButtonText}>Track Quest</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </ScrollView>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  const renderQuestItem = ({ item }: { item: SideQuest }) => (
    <TouchableOpacity
      style={[
        styles.questItem,
        item.status === 'locked' && styles.lockedQuestItem
      ]}
      onPress={() => handleQuestPress(item)}
      disabled={item.status === 'locked'}
    >
      <View style={styles.questHeader}>
        <View style={[styles.questTypeIcon, { backgroundColor: getQuestTypeColor(item.type) }]}>
          <Ionicons 
            name={
              item.type === 'character' ? 'person' :
              item.type === 'exploration' ? 'compass' :
              item.type === 'combat' ? 'sword' :
              item.type === 'collection' ? 'albums' :
              item.type === 'mystery' ? 'help' : 'heart'
            } 
            size={20} 
            color="#fff" 
          />
        </View>
        
        <View style={styles.questTitleContainer}>
          <Text style={[styles.questTitle, { color: getQuestStatusColor(item.status) }]}>
            {item.title}
          </Text>
          <Text style={styles.questGiver}>{item.questGiver}</Text>
        </View>
        
        <View style={styles.questMeta}>
          <Text style={[styles.questDifficulty, { color: getDifficultyColor(item.difficulty) }]}>
            {item.difficulty}
          </Text>
          <Text style={styles.questLevel}>Lv.{item.level}</Text>
        </View>
      </View>

      <Text style={styles.questDescriptionShort} numberOfLines={2}>
        {item.description}
      </Text>

      <View style={styles.questProgress}>
        <View style={styles.progressInfo}>
          <Text style={styles.progressText}>
            {item.objectives.filter(obj => obj.completed).length}/{item.objectives.length} objectives
          </Text>
          <Text style={styles.progressPercentage}>
            {getCompletionPercentage(item)}%
          </Text>
        </View>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { 
                width: `${getCompletionPercentage(item)}%`,
                backgroundColor: getQuestStatusColor(item.status)
              }
            ]} 
          />
        </View>
      </View>

      <View style={styles.questFooter}>
        <Text style={styles.questLocation}>{item.location}</Text>
        <View style={styles.questFlags}>
          {item.isRepeatable && (
            <View style={styles.flag}>
              <Ionicons name="refresh" size={12} color="#28c04c" />
              <Text style={styles.flagText}>Repeatable</Text>
            </View>
          )}
          {item.timeLimit && (
            <View style={styles.flag}>
              <Ionicons name="time" size={12} color="#ff8c00" />
              <Text style={styles.flagText}>Timed</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const activeQuests = SIDE_QUESTS.filter(q => q.status === 'active').length;
  const completedQuests = SIDE_QUESTS.filter(q => q.status === 'completed').length;
  const availableQuests = SIDE_QUESTS.filter(q => q.status === 'available').length;

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20side%20quests&aspect=9:16&seed=sidequests' }}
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
          <Text style={styles.title}>SIDE QUESTS</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Quest Stats */}
        <View style={styles.questStats}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{activeQuests}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{availableQuests}</Text>
            <Text style={styles.statLabel}>Available</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{completedQuests}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>

        {/* Filters */}
        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            {questTypes.map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.filterButton,
                  filterType === type && styles.activeFilterButton
                ]}
                onPress={() => setFilterType(type)}
              >
                <Text style={[
                  styles.filterButtonText,
                  filterType === type && styles.activeFilterButtonText
                ]}>
                  {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            {questStatuses.map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.filterButton,
                  filterStatus === status && styles.activeFilterButton
                ]}
                onPress={() => setFilterStatus(status)}
              >
                <Text style={[
                  styles.filterButtonText,
                  filterStatus === status && styles.activeFilterButtonText
                ]}>
                  {status === 'all' ? 'All Status' : status.charAt(0).toUpperCase() + status.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Quests List */}
        <FlatList
          data={filteredQuests}
          renderItem={renderQuestItem}
          keyExtractor={(item) => item.id}
          style={styles.questsList}
          showsVerticalScrollIndicator={false}
        />

        {renderQuestModal()}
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
  questStats: {
    flexDirection: 'row',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  statItem: {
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
  filterScroll: {
    marginBottom: 8,
  },
  filterButton: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  activeFilterButton: {
    backgroundColor: '#D4AF37',
    borderColor: '#D4AF37',
  },
  filterButtonText: {
    color: '#A89968',
    fontSize: 12,
    fontWeight: '600',
  },
  activeFilterButtonText: {
    color: '#000',
  },
  questsList: {
    flex: 1,
  },
  questItem: {
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  lockedQuestItem: {
    opacity: 0.6,
  },
  questHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  questTypeIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  questTitleContainer: {
    flex: 1,
  },
  questTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  questGiver: {
    fontSize: 12,
    color: '#A89968',
  },
  questMeta: {
    alignItems: 'flex-end',
  },
  questDifficulty: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  questLevel: {
    fontSize: 12,
    color: '#28c04c',
  },
  questDescriptionShort: {
    fontSize: 14,
    color: '#A89968',
    lineHeight: 20,
    marginBottom: 12,
  },
  questProgress: {
    marginBottom: 12,
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 12,
    color: '#A89968',
  },
  progressPercentage: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  progressBar: {
    height: 6,
    backgroundColor: '#3A3A3A',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  questFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  questLocation: {
    fontSize: 12,
    color: '#2846c0',
    flex: 1,
  },
  questFlags: {
    flexDirection: 'row',
  },
  flag: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  flagText: {
    fontSize: 10,
    color: '#A89968',
    marginLeft: 4,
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
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  modalContent: {
    flex: 1,
  },
  questHeaderInfo: {
    marginBottom: 16,
  },
  questBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginHorizontal: 4,
    marginVertical: 2,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  questDescription: {
    fontSize: 16,
    color: '#A89968',
    lineHeight: 22,
    marginBottom: 16,
    textAlign: 'center',
  },
  questInfo: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#A89968',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  objectivesContainer: {
    marginBottom: 16,
  },
  objectivesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
  },
  objectiveItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  objectiveInfo: {
    flex: 1,
    marginLeft: 12,
  },
  objectiveText: {
    fontSize: 14,
    color: '#A89968',
    lineHeight: 20,
  },
  completedObjective: {
    textDecorationLine: 'line-through',
    color: '#666',
  },
  progressText: {
    fontSize: 12,
    color: '#28c04c',
    marginTop: 4,
  },
  objectiveLocation: {
    fontSize: 12,
    color: '#2846c0',
    marginTop: 4,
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
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
  },
  rewardsList: {
    marginLeft: 8,
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  rewardText: {
    fontSize: 14,
    color: '#A89968',
    marginLeft: 8,
  },
  choicesContainer: {
    backgroundColor: 'rgba(255, 140, 0, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ff8c00',
  },
  choicesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ff8c00',
    marginBottom: 8,
  },
  choiceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  choiceText: {
    fontSize: 14,
    color: '#A89968',
    marginLeft: 8,
    flex: 1,
  },
  consequencesText: {
    fontSize: 12,
    color: '#ff8c00',
    fontStyle: 'italic',
    marginTop: 8,
  },
  prerequisiteContainer: {
    backgroundColor: 'rgba(192, 45, 40, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#c02d28',
  },
  prerequisiteTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#c02d28',
    marginBottom: 8,
  },
  prerequisiteText: {
    fontSize: 14,
    color: '#A89968',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  acceptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#28c04c',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  acceptButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 8,
  },
  trackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D4AF37',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  trackButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginLeft: 8,
  },
  errorText: {
    color: '#c02d28',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
});
