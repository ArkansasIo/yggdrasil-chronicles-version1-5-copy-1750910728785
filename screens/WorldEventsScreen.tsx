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

interface WorldEvent {
  id: string;
  name: string;
  description: string;
  type: 'Festival' | 'Invasion' | 'Portal' | 'Hunt' | 'Competition' | 'Ritual';
  status: 'Active' | 'Upcoming' | 'Completed' | 'Failed';
  region: WorldRegion;
  location: string;
  startTime: Date;
  endTime: Date;
  duration: number; // in hours
  requirements: string[];
  rewards: EventReward[];
  participants: number;
  maxParticipants?: number;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Extreme';
  objectives: EventObjective[];
  lore: string;
  prerequisites: string;
  repeatType: 'Daily' | 'Weekly' | 'Monthly' | 'Seasonal' | 'One-time';
}

interface EventReward {
  item: string;
  type: 'Weapon' | 'Armor' | 'Talisman' | 'Spell' | 'Consumable' | 'Currency' | 'Title';
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Unique';
  quantity: number;
  obtained: boolean;
}

interface EventObjective {
  id: string;
  description: string;
  progress: number;
  maxProgress: number;
  completed: boolean;
  reward?: string;
}

const WORLD_EVENTS: WorldEvent[] = [
  {
    id: 'radahn_festival',
    name: 'Radahn Festival',
    description: 'A grand festival to honor General Radahn, featuring combat trials and celebrations.',
    type: 'Festival',
    status: 'Active',
    region: WorldRegion.CAELID,
    location: 'Redmane Castle',
    startTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // Started 2 hours ago
    endTime: new Date(Date.now() + 22 * 60 * 60 * 1000), // Ends in 22 hours
    duration: 24,
    requirements: ['Level 40+', 'Spoken to Jerren'],
    rewards: [
      {
        item: 'Festival Medallion',
        type: 'Talisman',
        rarity: 'Epic',
        quantity: 1,
        obtained: false,
      },
      {
        item: 'Radahn\'s Blessing',
        type: 'Consumable',
        rarity: 'Legendary',
        quantity: 1,
        obtained: false,
      },
    ],
    participants: 847,
    maxParticipants: 1000,
    difficulty: 'Hard',
    objectives: [
      {
        id: 'attend_ceremony',
        description: 'Attend the opening ceremony',
        progress: 1,
        maxProgress: 1,
        completed: true,
        reward: 'Festival Token x5',
      },
      {
        id: 'combat_trial',
        description: 'Complete combat trials',
        progress: 2,
        maxProgress: 5,
        completed: false,
      },
      {
        id: 'defeat_champion',
        description: 'Defeat the festival champion',
        progress: 0,
        maxProgress: 1,
        completed: false,
        reward: 'Champion\'s Crown',
      },
    ],
    lore: 'In honor of the mighty General Radahn, Starscourge, who held back the very stars themselves.',
    prerequisites: 'Must have spoken to Jerren at Redmane Castle',
    repeatType: 'Monthly',
  },
  {
    id: 'scarlet_rot_invasion',
    name: 'Scarlet Rot Surge',
    description: 'A surge of Scarlet Rot corrupts the lands, spawning dangerous enemies and rare materials.',
    type: 'Invasion',
    status: 'Upcoming',
    region: WorldRegion.CAELID,
    location: 'Aeonia Swamp',
    startTime: new Date(Date.now() + 6 * 60 * 60 * 1000), // Starts in 6 hours
    endTime: new Date(Date.now() + 18 * 60 * 60 * 1000), // Lasts 12 hours
    duration: 12,
    requirements: ['Rot immunity recommended', 'Level 50+'],
    rewards: [
      {
        item: 'Cleanrot Essence',
        type: 'Consumable',
        rarity: 'Epic',
        quantity: 3,
        obtained: false,
      },
      {
        item: 'Scarlet Aeonia',
        type: 'Spell',
        rarity: 'Legendary',
        quantity: 1,
        obtained: false,
      },
    ],
    participants: 0,
    difficulty: 'Extreme',
    objectives: [
      {
        id: 'survive_corruption',
        description: 'Survive in the corrupted zone for 30 minutes',
        progress: 0,
        maxProgress: 30,
        completed: false,
      },
      {
        id: 'collect_samples',
        description: 'Collect Rot samples',
        progress: 0,
        maxProgress: 10,
        completed: false,
      },
      {
        id: 'defeat_rot_knight',
        description: 'Defeat the Corrupted Cleanrot Knight',
        progress: 0,
        maxProgress: 1,
        completed: false,
        reward: 'Cleanrot Spear',
      },
    ],
    lore: 'When the Scarlet Rot blooms, even the bravest warriors must tread carefully.',
    prerequisites: 'Access to Caelid',
    repeatType: 'Weekly',
  },
  {
    id: 'erdtree_portal',
    name: 'Erdtree Portal Anomaly',
    description: 'Strange portals appear near the Erdtree, leading to mysterious realms.',
    type: 'Portal',
    status: 'Active',
    region: WorldRegion.LEYNDELL,
    location: 'Erdtree Sanctuary',
    startTime: new Date(Date.now() - 4 * 60 * 60 * 1000), // Started 4 hours ago
    endTime: new Date(Date.now() + 8 * 60 * 60 * 1000), // Ends in 8 hours
    duration: 12,
    requirements: ['Erdtree access', 'Level 70+'],
    rewards: [
      {
        item: 'Erdtree Fragment',
        type: 'Consumable',
        rarity: 'Legendary',
        quantity: 1,
        obtained: false,
      },
      {
        item: 'Golden Incantation',
        type: 'Spell',
        rarity: 'Epic',
        quantity: 1,
        obtained: false,
      },
    ],
    participants: 156,
    maxParticipants: 200,
    difficulty: 'Extreme',
    objectives: [
      {
        id: 'enter_portal',
        description: 'Enter the mysterious portal',
        progress: 0,
        maxProgress: 1,
        completed: false,
      },
      {
        id: 'explore_realm',
        description: 'Explore the portal realm',
        progress: 0,
        maxProgress: 100,
        completed: false,
      },
      {
        id: 'collect_fragments',
        description: 'Collect Erdtree fragments',
        progress: 0,
        maxProgress: 5,
        completed: false,
      },
    ],
    lore: 'The Erdtree\'s power sometimes tears holes in reality itself.',
    prerequisites: 'Must have reached Leyndell Royal Capital',
    repeatType: 'Seasonal',
  },
  {
    id: 'dragon_hunt',
    name: 'Ancient Dragon Hunt',
    description: 'A coordinated hunt for the legendary Ancient Dragon hiding in the mountains.',
    type: 'Hunt',
    status: 'Upcoming',
    region: WorldRegion.ALTUS_PLATEAU,
    location: 'Dragonbarrow',
    startTime: new Date(Date.now() + 12 * 60 * 60 * 1000), // Starts in 12 hours
    endTime: new Date(Date.now() + 36 * 60 * 60 * 1000), // Lasts 24 hours
    duration: 24,
    requirements: ['Dragon Communion', 'Level 60+', 'Group of 4+'],
    rewards: [
      {
        item: 'Ancient Dragon Heart',
        type: 'Consumable',
        rarity: 'Legendary',
        quantity: 1,
        obtained: false,
      },
      {
        item: 'Dragonlord\'s Cragblade',
        type: 'Weapon',
        rarity: 'Legendary',
        quantity: 1,
        obtained: false,
      },
    ],
    participants: 0,
    maxParticipants: 20,
    difficulty: 'Extreme',
    objectives: [
      {
        id: 'track_dragon',
        description: 'Track the Ancient Dragon',
        progress: 0,
        maxProgress: 10,
        completed: false,
      },
      {
        id: 'weaken_dragon',
        description: 'Deal 25% damage to the dragon',
        progress: 0,
        maxProgress: 25,
        completed: false,
      },
      {
        id: 'slay_dragon',
        description: 'Deliver the killing blow',
        progress: 0,
        maxProgress: 1,
        completed: false,
        reward: 'Dragonslayer Title',
      },
    ],
    lore: 'An ancient dragon, older than memory, stirs from its eternal slumber.',
    prerequisites: 'Completed Dragon Communion questline',
    repeatType: 'Monthly',
  },
  {
    id: 'magic_tournament',
    name: 'Academy Sorcery Competition',
    description: 'Raya Lucaria hosts a grand competition for the most skilled sorcerers.',
    type: 'Competition',
    status: 'Completed',
    region: WorldRegion.LIURNIA,
    location: 'Raya Lucaria Academy',
    startTime: new Date(Date.now() - 48 * 60 * 60 * 1000), // Started 48 hours ago
    endTime: new Date(Date.now() - 24 * 60 * 60 * 1000), // Ended 24 hours ago
    duration: 24,
    requirements: ['Intelligence 30+', 'Academy membership'],
    rewards: [
      {
        item: 'Glintstone Crown',
        type: 'Armor',
        rarity: 'Epic',
        quantity: 1,
        obtained: true,
      },
      {
        item: 'Master Sorcerer Title',
        type: 'Title',
        rarity: 'Legendary',
        quantity: 1,
        obtained: false,
      },
    ],
    participants: 42,
    maxParticipants: 50,
    difficulty: 'Hard',
    objectives: [
      {
        id: 'qualify_round',
        description: 'Pass qualification round',
        progress: 1,
        maxProgress: 1,
        completed: true,
      },
      {
        id: 'tournament_wins',
        description: 'Win tournament matches',
        progress: 2,
        maxProgress: 4,
        completed: false,
      },
      {
        id: 'final_championship',
        description: 'Win the championship',
        progress: 0,
        maxProgress: 1,
        completed: false,
      },
    ],
    lore: 'The Academy seeks to identify the most promising students of the glintstone arts.',
    prerequisites: 'Academy Glintstone Key required',
    repeatType: 'Seasonal',
  },
];

export default function WorldEventsScreen() {
  const navigation = useNavigation();
  const { player } = useGameContext();

  const [selectedEvent, setSelectedEvent] = useState<WorldEvent | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterType, setFilterType] = useState<string>('All');

  const getTimeRemaining = (endTime: Date) => {
    const now = new Date();
    const diff = endTime.getTime() - now.getTime();
    
    if (diff <= 0) return 'Ended';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h`;
    }
    
    return `${hours}h ${minutes}m`;
  };

  const getTimeUntilStart = (startTime: Date) => {
    const now = new Date();
    const diff = startTime.getTime() - now.getTime();
    
    if (diff <= 0) return 'Started';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h`;
    }
    
    return `${hours}h ${minutes}m`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return '#4CAF50';
      case 'Upcoming': return '#FF9800';
      case 'Completed': return '#9E9E9E';
      case 'Failed': return '#F44336';
      default: return '#666';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Festival': return '#FFD700';
      case 'Invasion': return '#F44336';
      case 'Portal': return '#9C27B0';
      case 'Hunt': return '#FF5722';
      case 'Competition': return '#2196F3';
      case 'Ritual': return '#8BC34A';
      default: return '#666';
    }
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

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'Common': return '#9E9E9E';
      case 'Rare': return '#2196F3';
      case 'Epic': return '#9C27B0';
      case 'Legendary': return '#FFD700';
      case 'Unique': return '#FF4081';
      default: return '#666';
    }
  };

  const filteredEvents = WORLD_EVENTS.filter(event => {
    const statusMatch = filterStatus === 'All' || event.status === filterStatus;
    const typeMatch = filterType === 'All' || event.type === filterType;
    return statusMatch && typeMatch;
  });

  const handleJoinEvent = (event: WorldEvent) => {
    if (!player) return;

    if (event.status !== 'Active' && event.status !== 'Upcoming') {
      Alert.alert('Event Unavailable', 'This event is no longer available.');
      return;
    }

    if (event.maxParticipants && event.participants >= event.maxParticipants) {
      Alert.alert('Event Full', 'This event has reached maximum participants.');
      return;
    }

    Alert.alert(
      'Join Event',
      `Do you want to participate in ${event.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Join',
          onPress: () => {
            Alert.alert('Joined!', `You have joined ${event.name}. Good luck!`);
          }
        }
      ]
    );
  };

  const EventCard = ({ event }: { event: WorldEvent }) => (
    <TouchableOpacity
      style={styles.eventCard}
      onPress={() => {
        setSelectedEvent(event);
        setShowDetailModal(true);
      }}
    >
      <View style={styles.eventHeader}>
        <View style={styles.eventInfo}>
          <Text style={styles.eventName}>{event.name}</Text>
          <Text style={styles.eventLocation}>{event.location}, {event.region}</Text>
        </View>
        <View style={styles.eventBadges}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(event.status) }]}>
            <Text style={styles.badgeText}>{event.status}</Text>
          </View>
          <View style={[styles.typeBadge, { backgroundColor: getTypeColor(event.type) }]}>
            <Text style={styles.badgeText}>{event.type}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.eventDescription} numberOfLines={2}>
        {event.description}
      </Text>

      <View style={styles.eventStats}>
        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <Ionicons name="time" size={14} color="#A89968" />
            <Text style={styles.statText}>
              {event.status === 'Active' 
                ? `${getTimeRemaining(event.endTime)} left`
                : event.status === 'Upcoming'
                ? `Starts in ${getTimeUntilStart(event.startTime)}`
                : 'Ended'
              }
            </Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="people" size={14} color="#A89968" />
            <Text style={styles.statText}>
              {event.participants}{event.maxParticipants ? `/${event.maxParticipants}` : ''}
            </Text>
          </View>
        </View>
        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <Ionicons name="shield" size={14} color={getDifficultyColor(event.difficulty)} />
            <Text style={[styles.statText, { color: getDifficultyColor(event.difficulty) }]}>
              {event.difficulty}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="refresh" size={14} color="#A89968" />
            <Text style={styles.statText}>{event.repeatType}</Text>
          </View>
        </View>
      </View>

      <View style={styles.objectivesPreview}>
        <Text style={styles.objectivesLabel}>Objectives:</Text>
        {event.objectives.slice(0, 2).map(objective => (
          <View key={objective.id} style={styles.objectiveItem}>
            <Ionicons 
              name={objective.completed ? "checkmark-circle" : "radio-button-off"} 
              size={12} 
              color={objective.completed ? "#4CAF50" : "#666"} 
            />
            <Text style={[styles.objectiveText, objective.completed && styles.completedObjective]}>
              {objective.description}
            </Text>
          </View>
        ))}
        {event.objectives.length > 2 && (
          <Text style={styles.moreObjectives}>+{event.objectives.length - 2} more...</Text>
        )}
      </View>

      {event.status === 'Active' || event.status === 'Upcoming' ? (
        <TouchableOpacity
          style={styles.joinButton}
          onPress={() => handleJoinEvent(event)}
        >
          <Text style={styles.joinButtonText}>
            {event.status === 'Active' ? 'Join Event' : 'Register'}
          </Text>
        </TouchableOpacity>
      ) : null}
    </TouchableOpacity>
  );

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20world%20event&aspect=9:16&seed=worldevents' }}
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
          <Text style={styles.title}>WORLD EVENTS</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              style={[styles.filterButton, filterStatus === 'All' && styles.activeFilter]}
              onPress={() => setFilterStatus('All')}
            >
              <Text style={[styles.filterText, filterStatus === 'All' && styles.activeFilterText]}>
                All Status
              </Text>
            </TouchableOpacity>
            {['Active', 'Upcoming', 'Completed'].map(status => (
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
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeFilters}>
            <TouchableOpacity
              style={[styles.filterButton, filterType === 'All' && styles.activeFilter]}
              onPress={() => setFilterType('All')}
            >
              <Text style={[styles.filterText, filterType === 'All' && styles.activeFilterText]}>
                All Types
              </Text>
            </TouchableOpacity>
            {['Festival', 'Invasion', 'Portal', 'Hunt', 'Competition', 'Ritual'].map(type => (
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
        </View>

        <ScrollView style={styles.eventsContainer}>
          <Text style={styles.sectionTitle}>
            {filteredEvents.length} Event{filteredEvents.length !== 1 ? 's' : ''} Found
          </Text>
          
          {filteredEvents.map(event => (
            <EventCard key={event.id} event={event} />
          ))}
        </ScrollView>

        {/* Event Detail Modal */}
        <Modal
          visible={showDetailModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDetailModal(false)}
        >
          <View style={styles.modalOverlay}>
            <ScrollView style={styles.modalScrollView} contentContainerStyle={styles.modalContent}>
              {selectedEvent && (
                <>
                  <View style={styles.modalHeader}>
                    <View style={styles.modalTitleContainer}>
                      <Text style={styles.modalTitle}>{selectedEvent.name}</Text>
                      <Text style={styles.modalSubtitle}>{selectedEvent.location}, {selectedEvent.region}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={() => setShowDetailModal(false)}
                    >
                      <Ionicons name="close" size={24} color="#D4AF37" />
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.modalDescription}>{selectedEvent.description}</Text>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Event Information</Text>
                    <Text style={styles.modalText}>Type: {selectedEvent.type}</Text>
                    <Text style={styles.modalText}>Status: {selectedEvent.status}</Text>
                    <Text style={styles.modalText}>Difficulty: {selectedEvent.difficulty}</Text>
                    <Text style={styles.modalText}>Duration: {selectedEvent.duration} hours</Text>
                    <Text style={styles.modalText}>Repeat: {selectedEvent.repeatType}</Text>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Timing</Text>
                    <Text style={styles.modalText}>
                      Start: {selectedEvent.startTime.toLocaleDateString()} {selectedEvent.startTime.toLocaleTimeString()}
                    </Text>
                    <Text style={styles.modalText}>
                      End: {selectedEvent.endTime.toLocaleDateString()} {selectedEvent.endTime.toLocaleTimeString()}
                    </Text>
                    {selectedEvent.status === 'Active' && (
                      <Text style={styles.modalText}>
                        Time Remaining: {getTimeRemaining(selectedEvent.endTime)}
                      </Text>
                    )}
                    {selectedEvent.status === 'Upcoming' && (
                      <Text style={styles.modalText}>
                        Starts In: {getTimeUntilStart(selectedEvent.startTime)}
                      </Text>
                    )}
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Requirements</Text>
                    {selectedEvent.requirements.map((req, index) => (
                      <Text key={index} style={styles.modalListItem}>• {req}</Text>
                    ))}
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Objectives</Text>
                    {selectedEvent.objectives.map(objective => (
                      <View key={objective.id} style={styles.modalObjective}>
                        <View style={styles.modalObjectiveHeader}>
                          <Text style={[styles.modalObjectiveText, objective.completed && styles.modalCompletedObjective]}>
                            {objective.description}
                          </Text>
                          <Text style={styles.modalObjectiveProgress}>
                            {objective.progress}/{objective.maxProgress}
                          </Text>
                        </View>
                        <View style={styles.modalProgressBar}>
                          <View 
                            style={[
                              styles.modalProgressFill, 
                              { width: `${(objective.progress / objective.maxProgress) * 100}%` }
                            ]} 
                          />
                        </View>
                        {objective.reward && (
                          <Text style={styles.modalObjectiveReward}>Reward: {objective.reward}</Text>
                        )}
                      </View>
                    ))}
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Rewards</Text>
                    {selectedEvent.rewards.map((reward, index) => (
                      <View key={index} style={styles.modalRewardItem}>
                        <View style={styles.modalRewardInfo}>
                          <Text style={[styles.modalRewardName, reward.obtained && styles.modalObtainedReward]}>
                            {reward.item} {reward.quantity > 1 ? `x${reward.quantity}` : ''}
                          </Text>
                          <View style={[styles.modalRarityBadge, { backgroundColor: getRarityColor(reward.rarity) }]}>
                            <Text style={styles.modalRarityText}>{reward.rarity}</Text>
                          </View>
                        </View>
                        {reward.obtained && (
                          <Ionicons name="checkmark-circle" size={20} color="#4CAF50" />
                        )}
                      </View>
                    ))}
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Lore</Text>
                    <Text style={styles.modalText}>{selectedEvent.lore}</Text>
                  </View>

                  {(selectedEvent.status === 'Active' || selectedEvent.status === 'Upcoming') && (
                    <TouchableOpacity
                      style={styles.modalJoinButton}
                      onPress={() => {
                        setShowDetailModal(false);
                        handleJoinEvent(selectedEvent);
                      }}
                    >
                      <Text style={styles.modalJoinText}>
                        {selectedEvent.status === 'Active' ? 'Join Event' : 'Register for Event'}
                      </Text>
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
  filtersContainer: {
    marginBottom: 16,
  },
  typeFilters: {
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
  eventsContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
  },
  eventCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  eventInfo: {
    flex: 1,
  },
  eventName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 4,
  },
  eventLocation: {
    fontSize: 12,
    color: '#A89968',
  },
  eventBadges: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginBottom: 4,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  eventDescription: {
    fontSize: 14,
    color: '#CCC',
    lineHeight: 18,
    marginBottom: 12,
  },
  eventStats: {
    marginBottom: 12,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 12,
    color: '#A89968',
    marginLeft: 4,
  },
  objectivesPreview: {
    marginBottom: 12,
  },
  objectivesLabel: {
    fontSize: 12,
    color: '#D4AF37',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  objectiveItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  objectiveText: {
    fontSize: 11,
    color: '#A89968',
    marginLeft: 6,
    flex: 1,
  },
  completedObjective: {
    color: '#4CAF50',
    textDecorationLine: 'line-through',
  },
  moreObjectives: {
    fontSize: 11,
    color: '#666',
    fontStyle: 'italic',
    marginLeft: 18,
  },
  joinButton: {
    backgroundColor: '#D4AF37',
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  joinButtonText: {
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
    fontSize: 14,
    color: '#A89968',
  },
  closeButton: {
    padding: 4,
  },
  modalDescription: {
    fontSize: 14,
    color: '#CCC',
    lineHeight: 18,
    marginBottom: 16,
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
  modalObjective: {
    backgroundColor: 'rgba(212, 175, 55, 0.05)',
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  modalObjectiveHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalObjectiveText: {
    fontSize: 14,
    color: '#A89968',
    flex: 1,
  },
  modalCompletedObjective: {
    color: '#4CAF50',
    textDecorationLine: 'line-through',
  },
  modalObjectiveProgress: {
    fontSize: 12,
    color: '#D4AF37',
    fontWeight: 'bold',
  },
  modalProgressBar: {
    height: 4,
    backgroundColor: '#333',
    borderRadius: 2,
    marginBottom: 4,
  },
  modalProgressFill: {
    height: '100%',
    backgroundColor: '#D4AF37',
    borderRadius: 2,
  },
  modalObjectiveReward: {
    fontSize: 12,
    color: '#66BB6A',
    fontStyle: 'italic',
  },
  modalRewardItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(212, 175, 55, 0.05)',
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  modalRewardInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalRewardName: {
    fontSize: 14,
    color: '#D4AF37',
    fontWeight: 'bold',
    flex: 1,
  },
  modalObtainedReward: {
    color: '#4CAF50',
  },
  modalRarityBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 8,
  },
  modalRarityText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  modalJoinButton: {
    backgroundColor: '#D4AF37',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 8,
  },
  modalJoinText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
