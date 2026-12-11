import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Modal,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { toast } from 'sonner-native';
import { useGameContext } from '../context/GameContext';
import { DungeonType, ItemRarity } from '../types/gameTypes';

export default function DungeonDetailScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { dungeonId } = route.params as { dungeonId: string };
  const { player, availableDungeons, enterDungeon, party } = useGameContext();
  const [showRewardsModal, setShowRewardsModal] = useState(false);
  const [showRequirementsModal, setShowRequirementsModal] = useState(false);

  // Find the dungeon data
  const dungeon = availableDungeons.find(d => d.id === dungeonId);

  // Sample additional dungeon data
  const dungeonDetails = {
    description: "Ancient burial grounds filled with undead creatures and forgotten treasures. Navigate through winding passages while avoiding deadly traps.",
    lore: "Once a sacred burial site for the nobles of Limgrave, these catacombs were corrupted during the Shattering. The dead no longer rest in peace.",
    mechanics: [
      "Poisonous gas in certain chambers",
      "Pressure plate traps",
      "Rotating blade corridors",
      "Spectral enemies immune to physical damage"
    ],
    enemies: [
      { name: "Skeleton Warrior", level: 12, type: "Undead" },
      { name: "Poisonous Crawler", level: 14, type: "Beast" },
      { name: "Spectral Knight", level: 16, type: "Spirit" },
      { name: "Cemetery Shade", level: 18, type: "Boss" }
    ],
    layout: {
      rooms: 15,
      secrets: 3,
      shortcuts: 2,
      estimatedTime: "45-60 minutes"
    }
  };

  if (!dungeon) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Dungeon not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getDifficultyColor = (level: number) => {
    if (level <= 15) return '#28c04c';
    if (level <= 25) return '#D4AF37';
    if (level <= 35) return '#ff6b00';
    return '#c02d28';
  };

  const getRarityColor = (rarity: ItemRarity) => {
    switch (rarity) {
      case ItemRarity.COMMON: return '#9D9D9D';
      case ItemRarity.UNCOMMON: return '#1EFF00';
      case ItemRarity.RARE: return '#0070DD';
      case ItemRarity.EPIC: return '#A335EE';
      case ItemRarity.LEGENDARY: return '#FF8000';
      default: return '#9D9D9D';
    }
  };

  const handleEnterDungeon = () => {
    if (!player) {
      toast.error('No character selected');
      return;
    }

    if (player.progress.level < dungeon.minLevel) {
      toast.error(`Requires level ${dungeon.minLevel} to enter`);
      return;
    }

    if (dungeon.playerLimit.min > 1 && (!party || party.members.length < dungeon.playerLimit.min)) {
      Alert.alert(
        'Party Required',
        `This dungeon requires at least ${dungeon.playerLimit.min} players. Would you like to find a group?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Find Group', onPress: () => navigation.navigate('MultiplayerGroupFinder' as never) }
        ]
      );
      return;
    }

    enterDungeon(dungeonId);
    toast.success(`Entering ${dungeon.name}...`);
    // In a real game, this would transition to the dungeon instance
  };

  const renderRewardsModal = () => (
    <Modal
      visible={showRewardsModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowRewardsModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Dungeon Rewards</Text>
            <TouchableOpacity onPress={() => setShowRewardsModal(false)}>
              <Ionicons name="close" size={24} color="#D4AF37" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <Text style={styles.sectionTitle}>Guaranteed Rewards</Text>
            {dungeon.rewards.guaranteed.map((reward, index) => (
              <View key={index} style={styles.rewardItem}>
                <FontAwesome5 name="gift" size={16} color="#D4AF37" />
                <Text style={styles.rewardText}>
                  {reward.quantity}x {reward.itemId}
                </Text>
              </View>
            ))}

            <Text style={styles.sectionTitle}>Possible Rewards</Text>
            {dungeon.rewards.possible.map((reward, index) => (
              <View key={index} style={styles.rewardItem}>
                <FontAwesome5 name="dice" size={16} color="#A89968" />
                <Text style={styles.rewardText}>
                  {reward.quantity}x {reward.itemId}
                </Text>
                <Text style={styles.dropChance}>
                  ({(reward.dropChance * 100).toFixed(1)}%)
                </Text>
              </View>
            ))}

            <View style={styles.runesReward}>
              <FontAwesome5 name="coins" size={16} color="#D4AF37" />
              <Text style={styles.rewardText}>
                {dungeon.rewards.runes.min.toLocaleString()} - {dungeon.rewards.runes.max.toLocaleString()} Runes
              </Text>
            </View>

            <View style={styles.expReward}>
              <Ionicons name="trending-up" size={16} color="#2846c0" />
              <Text style={styles.rewardText}>
                {dungeon.rewards.experience.toLocaleString()} Experience
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderRequirementsModal = () => (
    <Modal
      visible={showRequirementsModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowRequirementsModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Entry Requirements</Text>
            <TouchableOpacity onPress={() => setShowRequirementsModal(false)}>
              <Ionicons name="close" size={24} color="#D4AF37" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.requirementItem}>
              <Ionicons name="person" size={16} color="#D4AF37" />
              <Text style={styles.requirementText}>
                Level {dungeon.minLevel} (Recommended: {dungeon.recommendedLevel})
              </Text>
              {player && player.progress.level >= dungeon.minLevel ? (
                <Ionicons name="checkmark-circle" size={16} color="#28c04c" />
              ) : (
                <Ionicons name="close-circle" size={16} color="#c02d28" />
              )}
            </View>

            <View style={styles.requirementItem}>
              <Ionicons name="people" size={16} color="#D4AF37" />
              <Text style={styles.requirementText}>
                {dungeon.playerLimit.min}-{dungeon.playerLimit.max} Players
              </Text>
              {party && party.members.length >= dungeon.playerLimit.min ? (
                <Ionicons name="checkmark-circle" size={16} color="#28c04c" />
              ) : (
                <Ionicons name="close-circle" size={16} color="#c02d28" />
              )}
            </View>

            {dungeon.unlockRequirements.quests && (
              <View style={styles.requirementItem}>
                <Ionicons name="book" size={16} color="#D4AF37" />
                <Text style={styles.requirementText}>
                  Complete required quests
                </Text>
                <Ionicons name="information-circle" size={16} color="#A89968" />
              </View>
            )}

            {dungeon.unlockRequirements.items && (
              <View style={styles.requirementItem}>
                <Ionicons name="key" size={16} color="#D4AF37" />
                <Text style={styles.requirementText}>
                  Required key items
                </Text>
                <Ionicons name="information-circle" size={16} color="#A89968" />
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <ImageBackground
      source={{ uri: `https://api.a0.dev/assets/image?text=${dungeon.type}%20dungeon%20entrance&aspect=9:16&seed=${dungeonId}` }}
      style={styles.container}
    >
      <LinearGradient
        colors={['rgba(0,0,0,0.8)', 'rgba(0,0,0,0.4)', 'rgba(0,0,0,0.9)']}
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
          <Text style={styles.title}>{dungeon.name}</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content}>
          {/* Dungeon Info */}
          <View style={styles.infoContainer}>
            <View style={styles.dungeonHeader}>
              <View style={styles.dungeonTypeContainer}>
                <Text style={styles.dungeonType}>{dungeon.type}</Text>
                <Text style={styles.dungeonRegion}>{dungeon.region}</Text>
              </View>
              
              <View style={styles.difficultyContainer}>
                <Text style={[styles.difficultyText, { color: getDifficultyColor(dungeon.recommendedLevel) }]}>
                  Level {dungeon.recommendedLevel}
                </Text>
              </View>
            </View>

            <Text style={styles.description}>{dungeonDetails.description}</Text>
            
            <View style={styles.loreContainer}>
              <Text style={styles.loreTitle}>Lore</Text>
              <Text style={styles.loreText}>{dungeonDetails.lore}</Text>
            </View>
          </View>

          {/* Layout Info */}
          <View style={styles.layoutContainer}>
            <Text style={styles.sectionTitle}>Dungeon Layout</Text>
            <View style={styles.layoutGrid}>
              <View style={styles.layoutItem}>
                <Ionicons name="home" size={20} color="#D4AF37" />
                <Text style={styles.layoutLabel}>Rooms</Text>
                <Text style={styles.layoutValue}>{dungeonDetails.layout.rooms}</Text>
              </View>
              <View style={styles.layoutItem}>
                <Ionicons name="eye" size={20} color="#D4AF37" />
                <Text style={styles.layoutLabel}>Secrets</Text>
                <Text style={styles.layoutValue}>{dungeonDetails.layout.secrets}</Text>
              </View>
              <View style={styles.layoutItem}>
                <Ionicons name="fast-food" size={20} color="#D4AF37" />
                <Text style={styles.layoutLabel}>Shortcuts</Text>
                <Text style={styles.layoutValue}>{dungeonDetails.layout.shortcuts}</Text>
              </View>
              <View style={styles.layoutItem}>
                <Ionicons name="time" size={20} color="#D4AF37" />
                <Text style={styles.layoutLabel}>Duration</Text>
                <Text style={styles.layoutValue}>{dungeonDetails.layout.estimatedTime}</Text>
              </View>
            </View>
          </View>

          {/* Enemies */}
          <View style={styles.enemiesContainer}>
            <Text style={styles.sectionTitle}>Enemies & Bosses</Text>
            {dungeonDetails.enemies.map((enemy, index) => (
              <View key={index} style={styles.enemyItem}>
                <View style={styles.enemyInfo}>
                  <Text style={styles.enemyName}>{enemy.name}</Text>
                  <Text style={styles.enemyType}>{enemy.type}</Text>
                </View>
                <Text style={[styles.enemyLevel, { color: getDifficultyColor(enemy.level) }]}>
                  Lv. {enemy.level}
                </Text>
              </View>
            ))}
          </View>

          {/* Mechanics */}
          <View style={styles.mechanicsContainer}>
            <Text style={styles.sectionTitle}>Dungeon Mechanics</Text>
            {dungeonDetails.mechanics.map((mechanic, index) => (
              <View key={index} style={styles.mechanicItem}>
                <Ionicons name="warning" size={16} color="#ff6b00" />
                <Text style={styles.mechanicText}>{mechanic}</Text>
              </View>
            ))}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => setShowRequirementsModal(true)}
            >
              <Ionicons name="list" size={20} color="#A89968" />
              <Text style={styles.actionText}>Requirements</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => setShowRewardsModal(true)}
            >
              <Ionicons name="gift" size={20} color="#A89968" />
              <Text style={styles.actionText}>Rewards</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Enter Dungeon Button */}
        <View style={styles.enterContainer}>
          <TouchableOpacity
            style={[
              styles.enterButton,
              (!player || player.progress.level < dungeon.minLevel) && styles.enterButtonDisabled
            ]}
            onPress={handleEnterDungeon}
            disabled={!player || player.progress.level < dungeon.minLevel}
          >
            <Ionicons 
              name="arrow-forward" 
              size={24} 
              color={(!player || player.progress.level < dungeon.minLevel) ? "#666" : "#000"} 
            />
            <Text style={[
              styles.enterButtonText,
              (!player || player.progress.level < dungeon.minLevel) && styles.enterButtonTextDisabled
            ]}>
              ENTER DUNGEON
            </Text>
          </TouchableOpacity>
        </View>

        {renderRewardsModal()}
        {renderRequirementsModal()}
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
  backButtonText: {
    color: '#D4AF37',
    fontSize: 14,
    fontWeight: 'bold',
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
  infoContainer: {
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  dungeonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dungeonTypeContainer: {
    flex: 1,
  },
  dungeonType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  dungeonRegion: {
    fontSize: 14,
    color: '#A89968',
  },
  difficultyContainer: {
    backgroundColor: 'rgba(40, 35, 20, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  difficultyText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  description: {
    fontSize: 14,
    color: '#A89968',
    lineHeight: 20,
    marginBottom: 12,
  },
  loreContainer: {
    marginTop: 8,
  },
  loreTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 8,
  },
  loreText: {
    fontSize: 12,
    color: '#A89968',
    lineHeight: 18,
    fontStyle: 'italic',
  },
  layoutContainer: {
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  layoutGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  layoutItem: {
    width: '50%',
    alignItems: 'center',
    marginBottom: 16,
  },
  layoutLabel: {
    fontSize: 12,
    color: '#A89968',
    marginTop: 4,
  },
  layoutValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginTop: 2,
  },
  enemiesContainer: {
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  enemyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#3A3A3A',
  },
  enemyInfo: {
    flex: 1,
  },
  enemyName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  enemyType: {
    fontSize: 12,
    color: '#A89968',
  },
  enemyLevel: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  mechanicsContainer: {
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  mechanicItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  mechanicText: {
    fontSize: 14,
    color: '#A89968',
    marginLeft: 10,
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#3A3A3A',
    paddingBottom: 8,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  actionText: {
    color: '#A89968',
    fontSize: 14,
    marginLeft: 8,
  },
  enterContainer: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#3A3A3A',
  },
  enterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D4AF37',
    paddingVertical: 16,
    borderRadius: 10,
  },
  enterButtonDisabled: {
    backgroundColor: '#666',
  },
  enterButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginLeft: 12,
    letterSpacing: 1,
  },
  enterButtonTextDisabled: {
    color: '#999',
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
    maxHeight: '70%',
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
    color: '#D4AF37',
  },
  modalContent: {
    flex: 1,
  },
  rewardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#3A3A3A',
  },
  rewardText: {
    fontSize: 14,
    color: '#A89968',
    marginLeft: 12,
    flex: 1,
  },
  dropChance: {
    fontSize: 12,
    color: '#666',
  },
  runesReward: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: 'rgba(40, 35, 20, 0.8)',
    borderRadius: 6,
    paddingHorizontal: 12,
    marginVertical: 8,
  },
  expReward: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: 'rgba(20, 35, 40, 0.8)',
    borderRadius: 6,
    paddingHorizontal: 12,
    marginVertical: 8,
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#3A3A3A',
  },
  requirementText: {
    fontSize: 14,
    color: '#A89968',
    marginLeft: 12,
    flex: 1,
  },
  errorText: {
    color: '#c02d28',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
});
