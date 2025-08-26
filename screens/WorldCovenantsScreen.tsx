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
import { Covenant } from '../types/gameTypes';

interface CovenantInfo {
  covenant: Covenant;
  name: string;
  description: string;
  requirements: string;
  benefits: string[];
  drawbacks: string[];
  reputation: number;
  maxReputation: number;
  memberCount: number;
  leader: string;
  headquarters: string;
  questline: string;
  rewards: string[];
  conflictsWith: Covenant[];
  icon: string;
}

const COVENANT_DATA: CovenantInfo[] = [
  {
    covenant: Covenant.ROUNDTABLE_HOLD,
    name: 'Roundtable Hold',
    description: 'The sacred gathering place of Tarnished warriors, guided by the Two Fingers.',
    requirements: 'Available to all Tarnished',
    benefits: [
      'Access to Roundtable Hold services',
      'Finger Reader Crone guidance',
      'Spirit Tuning with Roderika',
      'Weapon enhancement with Hewg',
      'Safe haven between journeys'
    ],
    drawbacks: ['None'],
    reputation: 75,
    maxReputation: 100,
    memberCount: 1247,
    leader: 'Gideon Ofnir, the All-Knowing',
    headquarters: 'Roundtable Hold',
    questline: 'The path to becoming Elden Lord',
    rewards: ['Spirit Ash upgrades', 'Weapon enhancements', 'Guidance'],
    conflictsWith: [Covenant.VOLCANO_MANOR, Covenant.THREE_FINGERS],
    icon: 'shield-checkmark',
  },
  {
    covenant: Covenant.VOLCANO_MANOR,
    name: 'Volcano Manor',
    description: 'A dark covenant of assassins led by Lady Tanith, serving Praetor Rykard.',
    requirements: 'Accept Lady Tanith\'s invitation',
    benefits: [
      'Assassination contracts',
      'Unique weapons and items',
      'Access to forbidden knowledge',
      'Protection from other assassins',
      'Volcano Manor facilities'
    ],
    drawbacks: [
      'Conflicts with Roundtable Hold',
      'Requires killing other Tarnished',
      'Moral consequences'
    ],
    reputation: 25,
    maxReputation: 100,
    memberCount: 87,
    leader: 'Lady Tanith',
    headquarters: 'Volcano Manor, Mt. Gelmir',
    questline: 'Recusant assassination missions',
    rewards: ['Serpent weapons', 'Assassination rewards', 'Manor privileges'],
    conflictsWith: [Covenant.ROUNDTABLE_HOLD],
    icon: 'flame',
  },
  {
    covenant: Covenant.DRAGON_COMMUNION,
    name: 'Dragon Communion',
    description: 'Ancient practitioners who consume dragon hearts to gain draconic power.',
    requirements: 'Defeat a dragon and consume its heart',
    benefits: [
      'Dragon Communion incantations',
      'Draconic transformations',
      'Fire resistance',
      'Access to Dragon Communion sanctuaries',
      'Ancient dragon knowledge'
    ],
    drawbacks: [
      'Gradual transformation',
      'Loss of humanity',
      'Draconic madness risk'
    ],
    reputation: 40,
    maxReputation: 100,
    memberCount: 23,
    leader: 'Ancient Dragon Priest',
    headquarters: 'Dragon Communion Sanctuaries',
    questline: 'The path of draconic ascension',
    rewards: ['Dragon incantations', 'Draconic powers', 'Dragon equipment'],
    conflictsWith: [],
    icon: 'flame-outline',
  },
  {
    covenant: Covenant.ACADEMY_OF_RAYA_LUCARIA,
    name: 'Academy of Raya Lucaria',
    description: 'The premier institution of glintstone sorcery, seeking magical knowledge.',
    requirements: 'Academy Glintstone Key',
    benefits: [
      'Advanced sorcery training',
      'Access to the Grand Library',
      'Glintstone research facilities',
      'Scholar privileges',
      'Magical protections'
    ],
    drawbacks: [
      'Strict academic requirements',
      'Conflicts with faith-based magic',
      'Research obligations'
    ],
    reputation: 60,
    maxReputation: 100,
    memberCount: 312,
    leader: 'Rennala, Queen of the Full Moon',
    headquarters: 'Raya Lucaria Academy',
    questline: 'Mastery of glintstone sorcery',
    rewards: ['Sorcery spells', 'Academy equipment', 'Magical knowledge'],
    conflictsWith: [Covenant.GOLDEN_ORDER],
    icon: 'library',
  },
  {
    covenant: Covenant.GOLDEN_ORDER,
    name: 'Golden Order',
    description: 'Fundamentalists who follow the orthodox teachings of the Erdtree.',
    requirements: 'Faith 15+ and Golden Order oath',
    benefits: [
      'Golden Order incantations',
      'Erdtree blessings',
      'Divine protection',
      'Access to sacred sites',
      'Fundamentalist knowledge'
    ],
    drawbacks: [
      'Strict religious doctrine',
      'Conflicts with other magic schools',
      'Dogmatic restrictions'
    ],
    reputation: 55,
    maxReputation: 100,
    memberCount: 892,
    leader: 'Brother Corhyn',
    headquarters: 'Churches of the Erdtree',
    questline: 'Perfect Order through fundamentalism',
    rewards: ['Golden incantations', 'Sacred seals', 'Divine blessings'],
    conflictsWith: [Covenant.ACADEMY_OF_RAYA_LUCARIA, Covenant.THREE_FINGERS],
    icon: 'sunny',
  },
  {
    covenant: Covenant.THREE_FINGERS,
    name: 'Three Fingers',
    description: 'Followers of the Frenzied Flame, seeking to burn away all that divides.',
    requirements: 'Accept the Frenzied Flame',
    benefits: [
      'Frenzied Flame incantations',
      'Madness immunity',
      'Chaos magic',
      'Frenzy resistance',
      'Flame of Frenzy power'
    ],
    drawbacks: [
      'Permanent madness marks',
      'Conflicts with all other covenants',
      'May lock out certain endings',
      'Gradual loss of sanity'
    ],
    reputation: 10,
    maxReputation: 100,
    memberCount: 7,
    leader: 'Shabriri',
    headquarters: 'Cathedral of the Forsaken',
    questline: 'May chaos take the world!',
    rewards: ['Frenzy incantations', 'Madness powers', 'Flame spells'],
    conflictsWith: [Covenant.ROUNDTABLE_HOLD, Covenant.GOLDEN_ORDER],
    icon: 'eye',
  },
];

export default function WorldCovenantsScreen() {
  const navigation = useNavigation();
  const { player, updatePlayerStats, gameMessage, setGameMessage } = useGameContext();

  const [selectedCovenant, setSelectedCovenant] = useState<CovenantInfo | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);

  const playerCovenants = player?.covenants || [Covenant.ROUNDTABLE_HOLD];

  const handleJoinCovenant = (covenant: CovenantInfo) => {
    if (playerCovenants.includes(covenant.covenant)) {
      Alert.alert('Already Joined', 'You are already a member of this covenant.');
      return;
    }

    // Check for conflicts
    const conflicts = covenant.conflictsWith.filter(c => playerCovenants.includes(c));
    if (conflicts.length > 0) {
      const conflictNames = conflicts.map(c => 
        COVENANT_DATA.find(cd => cd.covenant === c)?.name || c
      ).join(', ');
      
      Alert.alert(
        'Covenant Conflict',
        `Joining ${covenant.name} will conflict with your membership in: ${conflictNames}. You must leave those covenants first.`,
        [{ text: 'OK' }]
      );
      return;
    }

    // Check requirements (simplified)
    if (covenant.covenant === Covenant.GOLDEN_ORDER && (player?.stats?.faith || 0) < 15) {
      Alert.alert('Requirements Not Met', 'You need at least 15 Faith to join the Golden Order.');
      return;
    }

    setGameMessage(`You have joined ${covenant.name}!`);
    setShowJoinModal(false);
    setSelectedCovenant(null);
  };

  const handleLeaveCovenant = (covenant: CovenantInfo) => {
    if (covenant.covenant === Covenant.ROUNDTABLE_HOLD) {
      Alert.alert('Cannot Leave', 'You cannot abandon the Roundtable Hold completely.');
      return;
    }

    Alert.alert(
      'Leave Covenant',
      `Are you sure you want to leave ${covenant.name}? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            setGameMessage(`You have left ${covenant.name}.`);
          }
        }
      ]
    );
  };

  const getReputationColor = (reputation: number, maxRep: number) => {
    const percentage = reputation / maxRep;
    if (percentage >= 0.8) return '#4CAF50';
    if (percentage >= 0.6) return '#8BC34A';
    if (percentage >= 0.4) return '#FF9800';
    if (percentage >= 0.2) return '#FF5722';
    return '#F44336';
  };

  const getReputationTitle = (reputation: number, maxRep: number) => {
    const percentage = reputation / maxRep;
    if (percentage >= 0.9) return 'Exalted';
    if (percentage >= 0.8) return 'Revered';
    if (percentage >= 0.6) return 'Honored';
    if (percentage >= 0.4) return 'Friendly';
    if (percentage >= 0.2) return 'Neutral';
    return 'Hostile';
  };

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20covenant%20banners&aspect=9:16&seed=covenants' }}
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
          <Text style={styles.title}>COVENANTS & FACTIONS</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content}>
          <Text style={styles.sectionTitle}>Your Covenants ({playerCovenants.length})</Text>
          
          {COVENANT_DATA.filter(c => playerCovenants.includes(c.covenant)).map(covenant => (
            <TouchableOpacity
              key={covenant.covenant}
              style={[styles.covenantCard, styles.memberCard]}
              onPress={() => {
                setSelectedCovenant(covenant);
                setShowDetailModal(true);
              }}
            >
              <View style={styles.covenantHeader}>
                <View style={styles.covenantInfo}>
                  <View style={styles.covenantTitleRow}>
                    <Ionicons name={covenant.icon as any} size={20} color="#D4AF37" />
                    <Text style={styles.covenantName}>{covenant.name}</Text>
                    <View style={styles.memberBadge}>
                      <Text style={styles.memberText}>MEMBER</Text>
                    </View>
                  </View>
                  <Text style={styles.covenantLeader}>Led by {covenant.leader}</Text>
                </View>
              </View>

              <View style={styles.reputationContainer}>
                <Text style={styles.reputationLabel}>
                  Reputation: {getReputationTitle(covenant.reputation, covenant.maxReputation)}
                </Text>
                <View style={styles.reputationBar}>
                  <View 
                    style={[
                      styles.reputationFill,
                      { 
                        width: `${(covenant.reputation / covenant.maxReputation) * 100}%`,
                        backgroundColor: getReputationColor(covenant.reputation, covenant.maxReputation)
                      }
                    ]}
                  />
                </View>
                <Text style={styles.reputationNumbers}>
                  {covenant.reputation}/{covenant.maxReputation}
                </Text>
              </View>

              <Text style={styles.covenantDescription} numberOfLines={2}>
                {covenant.description}
              </Text>
            </TouchableOpacity>
          ))}

          <Text style={styles.sectionTitle}>Available Covenants</Text>
          
          {COVENANT_DATA.filter(c => !playerCovenants.includes(c.covenant)).map(covenant => (
            <TouchableOpacity
              key={covenant.covenant}
              style={styles.covenantCard}
              onPress={() => {
                setSelectedCovenant(covenant);
                setShowDetailModal(true);
              }}
            >
              <View style={styles.covenantHeader}>
                <View style={styles.covenantInfo}>
                  <View style={styles.covenantTitleRow}>
                    <Ionicons name={covenant.icon as any} size={20} color="#A89968" />
                    <Text style={styles.covenantNameAvailable}>{covenant.name}</Text>
                  </View>
                  <Text style={styles.covenantLeaderAvailable}>Led by {covenant.leader}</Text>
                </View>
                <View style={styles.memberCountContainer}>
                  <Text style={styles.memberCount}>{covenant.memberCount}</Text>
                  <Text style={styles.memberCountLabel}>members</Text>
                </View>
              </View>

              <Text style={styles.covenantDescriptionAvailable} numberOfLines={2}>
                {covenant.description}
              </Text>

              <Text style={styles.requirementsText}>
                Requirements: {covenant.requirements}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Detail Modal */}
        <Modal
          visible={showDetailModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDetailModal(false)}
        >
          <View style={styles.modalOverlay}>
            <ScrollView style={styles.modalScrollView} contentContainerStyle={styles.modalContent}>
              {selectedCovenant && (
                <>
                  <View style={styles.modalHeader}>
                    <Ionicons name={selectedCovenant.icon as any} size={32} color="#D4AF37" />
                    <Text style={styles.modalTitle}>{selectedCovenant.name}</Text>
                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={() => setShowDetailModal(false)}
                    >
                      <Ionicons name="close" size={24} color="#D4AF37" />
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.modalDescription}>{selectedCovenant.description}</Text>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Leadership</Text>
                    <Text style={styles.modalText}>Leader: {selectedCovenant.leader}</Text>
                    <Text style={styles.modalText}>Headquarters: {selectedCovenant.headquarters}</Text>
                    <Text style={styles.modalText}>Members: {selectedCovenant.memberCount}</Text>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Requirements</Text>
                    <Text style={styles.modalText}>{selectedCovenant.requirements}</Text>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Benefits</Text>
                    {selectedCovenant.benefits.map((benefit, index) => (
                      <Text key={index} style={styles.modalListItem}>• {benefit}</Text>
                    ))}
                  </View>

                  {selectedCovenant.drawbacks.length > 0 && selectedCovenant.drawbacks[0] !== 'None' && (
                    <View style={styles.modalSection}>
                      <Text style={styles.modalSectionTitle}>Drawbacks</Text>
                      {selectedCovenant.drawbacks.map((drawback, index) => (
                        <Text key={index} style={styles.modalListItemNegative}>• {drawback}</Text>
                      ))}
                    </View>
                  )}

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Rewards</Text>
                    {selectedCovenant.rewards.map((reward, index) => (
                      <Text key={index} style={styles.modalListItem}>• {reward}</Text>
                    ))}
                  </View>

                  {selectedCovenant.conflictsWith.length > 0 && (
                    <View style={styles.modalSection}>
                      <Text style={styles.modalSectionTitle}>Conflicts With</Text>
                      {selectedCovenant.conflictsWith.map(conflict => {
                        const conflictCovenant = COVENANT_DATA.find(c => c.covenant === conflict);
                        return (
                          <Text key={conflict} style={styles.modalListItemWarning}>
                            • {conflictCovenant?.name || conflict}
                          </Text>
                        );
                      })}
                    </View>
                  )}

                  <View style={styles.modalButtons}>
                    {playerCovenants.includes(selectedCovenant.covenant) ? (
                      <TouchableOpacity
                        style={styles.leaveButton}
                        onPress={() => handleLeaveCovenant(selectedCovenant)}
                      >
                        <Text style={styles.leaveButtonText}>Leave Covenant</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={styles.joinButton}
                        onPress={() => {
                          setShowDetailModal(false);
                          setShowJoinModal(true);
                        }}
                      >
                        <Text style={styles.joinButtonText}>Join Covenant</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </Modal>

        {/* Join Confirmation Modal */}
        <Modal
          visible={showJoinModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowJoinModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.confirmModalContent}>
              {selectedCovenant && (
                <>
                  <Text style={styles.confirmTitle}>Join {selectedCovenant.name}?</Text>
                  <Text style={styles.confirmDescription}>
                    Are you sure you want to join this covenant? This decision will affect your relationships with other factions.
                  </Text>
                  
                  <View style={styles.confirmButtons}>
                    <TouchableOpacity
                      style={styles.confirmCancelButton}
                      onPress={() => setShowJoinModal(false)}
                    >
                      <Text style={styles.confirmCancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.confirmJoinButton}
                      onPress={() => handleJoinCovenant(selectedCovenant)}
                    >
                      <Text style={styles.confirmJoinText}>Join</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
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
  content: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
    marginTop: 8,
  },
  covenantCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  memberCard: {
    borderColor: '#D4AF37',
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
  },
  covenantHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  covenantInfo: {
    flex: 1,
  },
  covenantTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  covenantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginLeft: 8,
    flex: 1,
  },
  covenantNameAvailable: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#A89968',
    marginLeft: 8,
    flex: 1,
  },
  memberBadge: {
    backgroundColor: '#D4AF37',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  memberText: {
    fontSize: 10,
    color: '#000',
    fontWeight: 'bold',
  },
  covenantLeader: {
    fontSize: 12,
    color: '#A89968',
    marginLeft: 28,
  },
  covenantLeaderAvailable: {
    fontSize: 12,
    color: '#888',
    marginLeft: 28,
  },
  memberCountContainer: {
    alignItems: 'flex-end',
  },
  memberCount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  memberCountLabel: {
    fontSize: 10,
    color: '#A89968',
  },
  reputationContainer: {
    marginBottom: 8,
    marginLeft: 28,
  },
  reputationLabel: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 4,
  },
  reputationBar: {
    height: 6,
    backgroundColor: '#333',
    borderRadius: 3,
    marginBottom: 2,
  },
  reputationFill: {
    height: '100%',
    borderRadius: 3,
  },
  reputationNumbers: {
    fontSize: 10,
    color: '#666',
    textAlign: 'right',
  },
  covenantDescription: {
    fontSize: 14,
    color: '#CCC',
    lineHeight: 18,
  },
  covenantDescriptionAvailable: {
    fontSize: 14,
    color: '#999',
    lineHeight: 18,
    marginBottom: 8,
  },
  requirementsText: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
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
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginLeft: 12,
    flex: 1,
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
  modalListItemNegative: {
    fontSize: 14,
    color: '#FF6B6B',
    marginBottom: 4,
  },
  modalListItemWarning: {
    fontSize: 14,
    color: '#FFA726',
    marginBottom: 4,
  },
  modalButtons: {
    marginTop: 16,
  },
  joinButton: {
    backgroundColor: '#D4AF37',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  joinButtonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  leaveButton: {
    backgroundColor: '#F44336',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  leaveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  confirmModalContent: {
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderRadius: 12,
    padding: 24,
    marginHorizontal: 16,
    borderWidth: 1,
    borderColor: '#D4AF37',
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
    textAlign: 'center',
    marginBottom: 12,
  },
  confirmDescription: {
    fontSize: 14,
    color: '#CCC',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
  },
  confirmButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  confirmCancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#666',
    alignItems: 'center',
  },
  confirmCancelText: {
    color: '#999',
    fontSize: 16,
    fontWeight: 'bold',
  },
  confirmJoinButton: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 8,
    borderRadius: 6,
    backgroundColor: '#D4AF37',
    alignItems: 'center',
  },
  confirmJoinText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
