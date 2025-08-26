import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { toast } from 'sonner-native';
import { useGameContext } from '../context/GameContext';

interface MainQuest {
  id: string;
  chapter: number;
  title: string;
  description: string;
  objectives: QuestObjective[];
  region: string;
  level: number;
  status: 'locked' | 'available' | 'active' | 'completed';
  rewards: {
    experience: number;
    runes: number;
    items: string[];
    advancement?: string;
  };
  prerequisite?: string;
  lore: string;
  keyCharacters: string[];
  importantChoices?: string[];
}

interface QuestObjective {
  id: string;
  description: string;
  completed: boolean;
  location?: string;
  optional?: boolean;
}

const MAIN_QUESTLINE: MainQuest[] = [
  {
    id: 'the_first_step',
    chapter: 1,
    title: 'The First Step',
    description: 'Begin your journey as a Tarnished and discover the Lands Between.',
    objectives: [
      { id: 'wake_up', description: 'Wake up in the Cave of Knowledge', completed: true },
      { id: 'tutorial', description: 'Complete basic combat training', completed: true },
      { id: 'meet_maiden', description: 'Encounter Melina at Gatefront Ruins', completed: true },
      { id: 'get_torrent', description: 'Receive Torrent from Melina', completed: true },
      { id: 'first_grace', description: 'Rest at your first Site of Grace', completed: true },
    ],
    region: 'Limgrave',
    level: 1,
    status: 'completed',
    rewards: {
      experience: 500,
      runes: 1000,
      items: ['Torrent', 'Flask of Crimson Tears', 'Crafting Kit'],
      advancement: 'Unlocked: Fast Travel',
    },
    lore: 'Long ago, Queen Marika the Eternal was driven to shatter the Elden Ring. Now, her offspring, demigods all, possess the Great Runes, fragments of the Elden Ring.',
    keyCharacters: ['Melina', 'Varre'],
  },
  {
    id: 'limgrave_exploration',
    chapter: 2,
    title: 'Lord of Limgrave',
    description: 'Gain strength and seek the lord of Stormveil Castle.',
    objectives: [
      { id: 'explore_limgrave', description: 'Explore Limgrave and gain strength', completed: true },
      { id: 'storm_gate', description: 'Reach the main gate of Stormveil Castle', completed: true },
      { id: 'gatekeeper', description: 'Defeat the Gatekeeper Gargyle', completed: true },
      { id: 'enter_stormveil', description: 'Enter Stormveil Castle', completed: true },
      { id: 'defeat_godrick', description: 'Defeat Godrick the Grafted', completed: false },
    ],
    region: 'Limgrave / Stormveil Castle',
    level: 20,
    status: 'active',
    rewards: {
      experience: 2500,
      runes: 20000,
      items: ['Remembrance of the Grafted', "Godrick's Great Rune"],
      advancement: 'Unlocked: Roundtable Hold',
    },
    prerequisite: 'The First Step',
    lore: 'Godrick the Grafted is the lord of Stormveil Castle. Once a member of the Golden Lineage, he has fallen far from grace, resorting to grafting the limbs of his fallen foes.',
    keyCharacters: ['Godrick the Grafted', 'Nepheli Loux', 'Kenneth Haight'],
    importantChoices: ['Spare or kill Godrick after defeat'],
  },
  {
    id: 'roundtable_hold',
    chapter: 3,
    title: 'The Roundtable Hold',
    description: 'Visit the sanctuary of the Tarnished and learn of your destiny.',
    objectives: [
      { id: 'visit_roundtable', description: 'Travel to the Roundtable Hold', completed: false },
      { id: 'meet_finger_reader', description: 'Speak with the Two Fingers', completed: false },
      { id: 'finger_maiden', description: 'Learn about Finger Maidens', completed: false },
      { id: 'great_runes', description: 'Understand the purpose of Great Runes', completed: false },
      { id: 'elden_lord', description: 'Accept the path to become Elden Lord', completed: false },
    ],
    region: 'Roundtable Hold',
    level: 25,
    status: 'locked',
    rewards: {
      experience: 1500,
      runes: 5000,
      items: ['Finger Maiden Robe', 'Memory Stone'],
      advancement: 'Quest: Journey to the Capital',
    },
    prerequisite: 'Lord of Limgrave',
    lore: 'The Roundtable Hold exists outside of time and space, a sanctuary for the Tarnished. Here, the guidance of Grace gathers to discuss the mending of the Elden Ring.',
    keyCharacters: ['Finger Reader Enia', 'Gideon Ofnir', 'Hewg', 'Roderika'],
  },
  {
    id: 'academy_gate_town',
    chapter: 4,
    title: 'The Academy of Raya Lucaria',
    description: 'Seek the Academy Key and claim another Great Rune.',
    objectives: [
      { id: 'reach_liurnia', description: 'Travel to Liurnia of the Lakes', completed: false },
      { id: 'academy_key', description: 'Find the Academy Glintstone Key', completed: false },
      { id: 'enter_academy', description: 'Enter Raya Lucaria Academy', completed: false },
      { id: 'defeat_rennala', description: 'Defeat Rennala, Queen of the Full Moon', completed: false },
      { id: 'second_great_rune', description: 'Claim the second Great Rune', completed: false },
    ],
    region: 'Liurnia of the Lakes',
    level: 40,
    status: 'locked',
    rewards: {
      experience: 3000,
      runes: 35000,
      items: ['Remembrance of the Full Moon Queen', "Rennala's Great Rune", 'Larval Tear'],
      advancement: 'Unlocked: Rebirth',
    },
    prerequisite: 'The Roundtable Hold',
    lore: 'Rennala was once the head of the Carian royal family and the Academy of Raya Lucaria. After her husband Radagon left her, she fell into madness and obsession with rebirth.',
    keyCharacters: ['Rennala', 'Sorceress Sellen', 'Thops'],
    importantChoices: ['How to deal with the Academy'],
  },
  {
    id: 'capital_approach',
    chapter: 5,
    title: 'The Royal Capital',
    description: 'Journey to Leyndell with two Great Runes in hand.',
    objectives: [
      { id: 'two_great_runes', description: 'Possess two Great Runes', completed: false },
      { id: 'altus_plateau', description: 'Reach the Altus Plateau', completed: false },
      { id: 'capital_outskirts', description: 'Reach the Capital Outskirts', completed: false },
      { id: 'enter_leyndell', description: 'Enter Leyndell, Royal Capital', completed: false },
      { id: 'find_morgott', description: 'Confront Morgott, the Omen King', completed: false },
    ],
    region: 'Altus Plateau / Leyndell',
    level: 70,
    status: 'locked',
    rewards: {
      experience: 5000,
      runes: 50000,
      items: ['Remembrance of the Omen King', "Morgott's Great Rune"],
      advancement: 'Unlocked: Forbidden Lands',
    },
    prerequisite: 'The Academy of Raya Lucaria',
    lore: 'Leyndell, the Royal Capital, stands as the seat of power in the Lands Between. Here dwells Morgott, the last king, who bears the burden of defending the Erdtree.',
    keyCharacters: ['Morgott', 'Melina', 'Godfrey'],
  },
  {
    id: 'forbidden_lands',
    chapter: 6,
    title: 'The Forbidden Lands',
    description: 'Venture beyond the capital to the land of the Fire Giants.',
    objectives: [
      { id: 'grand_lift', description: 'Activate the Grand Lift of Rold', completed: false },
      { id: 'mountaintops', description: 'Reach the Mountaintops of the Giants', completed: false },
      { id: 'fire_giant', description: 'Defeat the Fire Giant', completed: false },
      { id: 'forge_giants', description: 'Reach the Forge of the Giants', completed: false },
      { id: 'melina_sacrifice', description: 'Witness Melina\'s sacrifice', completed: false, optional: true },
    ],
    region: 'Mountaintops of the Giants',
    level: 90,
    status: 'locked',
    rewards: {
      experience: 7500,
      runes: 80000,
      items: ['Remembrance of the Fire Giant', 'Flame of Ruin'],
      advancement: 'Unlocked: Crumbling Farum Azula',
    },
    prerequisite: 'The Royal Capital',
    lore: 'The Mountaintops of the Giants are the last bastion of the Fire Giants, ancient enemies of the Erdtree. Here burns the flame that can harm the Erdtree itself.',
    keyCharacters: ['Fire Giant', 'Melina'],
    importantChoices: ['Let Melina sacrifice herself or use the Three Fingers'],
  },
  {
    id: 'farum_azula',
    chapter: 7,
    title: 'Crumbling Farum Azula',
    description: 'Travel to the ancient dragon city beyond time.',
    objectives: [
      { id: 'reach_farum', description: 'Arrive at Crumbling Farum Azula', completed: false },
      { id: 'maliketh', description: 'Confront Maliketh, the Black Blade', completed: false },
      { id: 'destined_death', description: 'Claim the Destined Death', completed: false },
      { id: 'return_capital', description: 'Return to the burning capital', completed: false },
    ],
    region: 'Crumbling Farum Azula',
    level: 100,
    status: 'locked',
    rewards: {
      experience: 10000,
      runes: 100000,
      items: ['Remembrance of the Black Blade', 'Destined Death'],
      advancement: 'Final Chapter Unlocked',
    },
    prerequisite: 'The Forbidden Lands',
    lore: 'Farum Azula is an ancient city that exists outside of time, once home to the dragons. Here dwells Maliketh, guardian of Destined Death.',
    keyCharacters: ['Maliketh', 'Gurranq'],
  },
  {
    id: 'elden_lord',
    chapter: 8,
    title: 'Elden Lord',
    description: 'Face the final challenges and claim your destiny.',
    objectives: [
      { id: 'ash_capital', description: 'Navigate the Ashen Capital', completed: false },
      { id: 'radagon', description: 'Confront Radagon of the Golden Order', completed: false },
      { id: 'elden_beast', description: 'Defeat the Elden Beast', completed: false },
      { id: 'mend_ring', description: 'Mend the Elden Ring', completed: false },
      { id: 'become_lord', description: 'Become the Elden Lord', completed: false },
    ],
    region: 'Erdtree / Elden Throne',
    level: 120,
    status: 'locked',
    rewards: {
      experience: 25000,
      runes: 500000,
      items: ['Elden Remembrance', 'Elden Lord Crown'],
      advancement: 'Game Complete',
    },
    prerequisite: 'Crumbling Farum Azula',
    lore: 'The final confrontation awaits within the Erdtree itself. Face the last vestiges of the Golden Order and determine the fate of the Lands Between.',
    keyCharacters: ['Radagon', 'Elden Beast', 'Marika'],
    importantChoices: ['Choose your ending - Mend the Ring, Age of Stars, Lord of Chaos, etc.'],
  },
];

export default function QuestsMainScreen() {
  const navigation = useNavigation();
  const { player, activeQuests, completeQuest } = useGameContext();
  const [selectedQuest, setSelectedQuest] = useState<MainQuest | null>(null);
  const [showQuestModal, setShowQuestModal] = useState(false);

  if (!player) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No character data available</Text>
      </View>
    );
  }

  const getQuestStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#28c04c';
      case 'active': return '#D4AF37';
      case 'available': return '#2846c0';
      case 'locked': return '#666';
      default: return '#A89968';
    }
  };

  const getQuestStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return 'checkmark-circle';
      case 'active': return 'play-circle';
      case 'available': return 'radio-button-off';
      case 'locked': return 'lock-closed';
      default: return 'help-circle';
    }
  };

  const getCompletionPercentage = (quest: MainQuest): number => {
    const completedObjectives = quest.objectives.filter(obj => obj.completed).length;
    return Math.round((completedObjectives / quest.objectives.length) * 100);
  };

  const handleQuestPress = (quest: MainQuest) => {
    setSelectedQuest(quest);
    setShowQuestModal(true);
  };

  const handleTrackQuest = (quest: MainQuest) => {
    if (quest.status !== 'active' && quest.status !== 'available') {
      toast.error('Quest not available for tracking');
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
                <Text style={[styles.modalTitle, { color: getQuestStatusColor(selectedQuest.status) }]}>
                  Chapter {selectedQuest.chapter}: {selectedQuest.title}
                </Text>
                <TouchableOpacity onPress={() => setShowQuestModal(false)}>
                  <Ionicons name="close" size={24} color="#D4AF37" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalContent}>
                <View style={styles.questStatusContainer}>
                  <Ionicons 
                    name={getQuestStatusIcon(selectedQuest.status)} 
                    size={24} 
                    color={getQuestStatusColor(selectedQuest.status)} 
                  />
                  <Text style={[styles.questStatus, { color: getQuestStatusColor(selectedQuest.status) }]}>
                    {selectedQuest.status.toUpperCase()}
                  </Text>
                </View>

                <Text style={styles.questDescription}>{selectedQuest.description}</Text>

                <View style={styles.questInfo}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Region:</Text>
                    <Text style={styles.infoValue}>{selectedQuest.region}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Recommended Level:</Text>
                    <Text style={styles.infoValue}>{selectedQuest.level}</Text>
                  </View>
                  {selectedQuest.prerequisite && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Prerequisite:</Text>
                      <Text style={styles.infoValue}>{selectedQuest.prerequisite}</Text>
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
                        {objective.location && (
                          <Text style={styles.objectiveLocation}>Location: {objective.location}</Text>
                        )}
                        {objective.optional && (
                          <Text style={styles.optionalLabel}>Optional</Text>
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
                    {selectedQuest.rewards.advancement && (
                      <View style={styles.rewardItem}>
                        <Ionicons name="arrow-up-circle" size={16} color="#28c04c" />
                        <Text style={styles.rewardText}>{selectedQuest.rewards.advancement}</Text>
                      </View>
                    )}
                  </View>
                </View>

                <View style={styles.loreContainer}>
                  <Text style={styles.loreTitle}>Lore</Text>
                  <Text style={styles.loreText}>{selectedQuest.lore}</Text>
                </View>

                <View style={styles.charactersContainer}>
                  <Text style={styles.charactersTitle}>Key Characters</Text>
                  <View style={styles.charactersList}>
                    {selectedQuest.keyCharacters.map((character, index) => (
                      <Text key={index} style={styles.characterItem}>{character}</Text>
                    ))}
                  </View>
                </View>

                {selectedQuest.importantChoices && (
                  <View style={styles.choicesContainer}>
                    <Text style={styles.choicesTitle}>Important Choices</Text>
                    {selectedQuest.importantChoices.map((choice, index) => (
                      <View key={index} style={styles.choiceItem}>
                        <Ionicons name="warning" size={16} color="#ff8c00" />
                        <Text style={styles.choiceText}>{choice}</Text>
                      </View>
                    ))}
                  </View>
                )}

                {(selectedQuest.status === 'active' || selectedQuest.status === 'available') && (
                  <TouchableOpacity
                    style={styles.trackButton}
                    onPress={() => handleTrackQuest(selectedQuest)}
                  >
                    <Ionicons name="navigate" size={20} color="#fff" />
                    <Text style={styles.trackButtonText}>Track Quest</Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  const renderQuestItem = (quest: MainQuest) => (
    <TouchableOpacity
      key={quest.id}
      style={[
        styles.questItem,
        quest.status === 'locked' && styles.lockedQuestItem
      ]}
      onPress={() => handleQuestPress(quest)}
      disabled={quest.status === 'locked'}
    >
      <View style={styles.questHeader}>
        <View style={styles.questChapter}>
          <Text style={styles.chapterNumber}>{quest.chapter}</Text>
        </View>
        <View style={styles.questTitleContainer}>
          <Text style={[styles.questTitle, { color: getQuestStatusColor(quest.status) }]}>
            {quest.title}
          </Text>
          <Text style={styles.questRegion}>{quest.region}</Text>
        </View>
        <View style={styles.questStatusIndicator}>
          <Ionicons 
            name={getQuestStatusIcon(quest.status)} 
            size={24} 
            color={getQuestStatusColor(quest.status)} 
          />
        </View>
      </View>

      <Text style={styles.questDescriptionShort} numberOfLines={2}>
        {quest.description}
      </Text>

      <View style={styles.questProgress}>
        <View style={styles.progressInfo}>
          <Text style={styles.progressText}>
            {quest.objectives.filter(obj => obj.completed).length}/{quest.objectives.length} objectives
          </Text>
          <Text style={styles.progressPercentage}>
            {getCompletionPercentage(quest)}%
          </Text>
        </View>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { 
                width: `${getCompletionPercentage(quest)}%`,
                backgroundColor: getQuestStatusColor(quest.status)
              }
            ]} 
          />
        </View>
      </View>

      <View style={styles.questFooter}>
        <Text style={styles.questLevel}>Level {quest.level}</Text>
        {quest.prerequisite && quest.status === 'locked' && (
          <Text style={styles.prerequisiteText}>
            Requires: {quest.prerequisite}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const completedQuests = MAIN_QUESTLINE.filter(q => q.status === 'completed').length;
  const totalQuests = MAIN_QUESTLINE.length;
  const overallProgress = Math.round((completedQuests / totalQuests) * 100);

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20main%20quest&aspect=9:16&seed=mainquest' }}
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
          <Text style={styles.title}>MAIN QUESTLINE</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Progress Summary */}
        <View style={styles.progressSummary}>
          <View style={styles.summaryStats}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{completedQuests}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{MAIN_QUESTLINE.filter(q => q.status === 'active').length}</Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{overallProgress}%</Text>
              <Text style={styles.statLabel}>Progress</Text>
            </View>
          </View>
          <View style={styles.overallProgressBar}>
            <View 
              style={[styles.overallProgressFill, { width: `${overallProgress}%` }]} 
            />
          </View>
        </View>

        {/* Quest Description */}
        <View style={styles.questlineDescription}>
          <Text style={styles.descriptionTitle}>The Tarnished's Journey</Text>
          <Text style={styles.descriptionText}>
            Follow the path of Grace to become the Elden Lord. Each chapter brings you closer to mending the Elden Ring and restoring order to the Lands Between.
          </Text>
        </View>

        {/* Quest List */}
        <ScrollView style={styles.questsList}>
          {MAIN_QUESTLINE.map(renderQuestItem)}
        </ScrollView>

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
  progressSummary: {
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  statItem: {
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
  overallProgressBar: {
    height: 8,
    backgroundColor: '#3A3A3A',
    borderRadius: 4,
    overflow: 'hidden',
  },
  overallProgressFill: {
    height: '100%',
    backgroundColor: '#D4AF37',
  },
  questlineDescription: {
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: '#A89968',
    lineHeight: 20,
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
  questChapter: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#D4AF37',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  chapterNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  questTitleContainer: {
    flex: 1,
  },
  questTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  questRegion: {
    fontSize: 12,
    color: '#A89968',
  },
  questStatusIndicator: {
    marginLeft: 12,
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
  questLevel: {
    fontSize: 12,
    color: '#28c04c',
    fontWeight: 'bold',
  },
  prerequisiteText: {
    fontSize: 10,
    color: '#c02d28',
    fontStyle: 'italic',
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
  questStatusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    justifyContent: 'center',
  },
  questStatus: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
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
  objectiveLocation: {
    fontSize: 12,
    color: '#28c04c',
    marginTop: 4,
  },
  optionalLabel: {
    fontSize: 10,
    color: '#ff8c00',
    fontStyle: 'italic',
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
  loreContainer: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  loreTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 8,
  },
  loreText: {
    fontSize: 14,
    color: '#A89968',
    lineHeight: 20,
    fontStyle: 'italic',
  },
  charactersContainer: {
    marginBottom: 16,
  },
  charactersTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 8,
  },
  charactersList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginLeft: 8,
  },
  characterItem: {
    fontSize: 14,
    color: '#A89968',
    marginRight: 16,
    marginBottom: 4,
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
  trackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#28c04c',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  trackButtonText: {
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
