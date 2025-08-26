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
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { toast } from 'sonner-native';
import { useGameContext } from '../context/GameContext';

interface Skill {
  id: string;
  name: string;
  description: string;
  type: 'Sorcery' | 'Incantation' | 'Ash of War' | 'Passive';
  level: number;
  maxLevel: number;
  cost: number;
  requirements: {
    intelligence?: number;
    faith?: number;
    arcane?: number;
  };
  icon: string;
  unlocked: boolean;
}

export default function CharacterSkillsScreen() {
  const navigation = useNavigation();
  const { player, updatePlayerStats } = useGameContext();
  const [selectedCategory, setSelectedCategory] = useState<string>('Sorcery');
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [showSkillModal, setShowSkillModal] = useState(false);

  // Sample skills data
  const skillCategories = {
    Sorcery: [
      {
        id: 'glintstone-pebble',
        name: 'Glintstone Pebble',
        description: 'Fires a magic projectile. The most basic of all sorceries.',
        type: 'Sorcery',
        level: 3,
        maxLevel: 5,
        cost: 7,
        requirements: { intelligence: 10 },
        icon: 'sparkles',
        unlocked: true,
      },
      {
        id: 'great-glintstone-shard',
        name: 'Great Glintstone Shard',
        description: 'Fires a large magic projectile. More powerful than Glintstone Pebble.',
        type: 'Sorcery',
        level: 1,
        maxLevel: 3,
        cost: 16,
        requirements: { intelligence: 16 },
        icon: 'diamond',
        unlocked: true,
      },
      {
        id: 'comet-azur',
        name: 'Comet Azur',
        description: 'Legendary sorcery. Fires a tremendous comet.',
        type: 'Sorcery',
        level: 0,
        maxLevel: 1,
        cost: 40,
        requirements: { intelligence: 60 },
        icon: 'rocket',
        unlocked: false,
      },
    ] as Skill[],
    Incantation: [
      {
        id: 'heal',
        name: 'Heal',
        description: 'Restores HP. The most basic of all incantations.',
        type: 'Incantation',
        level: 2,
        maxLevel: 3,
        cost: 8,
        requirements: { faith: 8 },
        icon: 'heart',
        unlocked: true,
      },
      {
        id: 'lightning-spear',
        name: 'Lightning Spear',
        description: 'Hurls a lightning spear at foes.',
        type: 'Incantation',
        level: 1,
        maxLevel: 4,
        cost: 18,
        requirements: { faith: 17 },
        icon: 'flash',
        unlocked: true,
      },
      {
        id: 'black-flame',
        name: 'Black Flame',
        description: 'Forbidden flame that burns HP over time.',
        type: 'Incantation',
        level: 0,
        maxLevel: 2,
        cost: 26,
        requirements: { faith: 20, arcane: 10 },
        icon: 'flame',
        unlocked: false,
      },
    ] as Skill[],
    'Ash of War': [
      {
        id: 'wild-strikes',
        name: 'Wild Strikes',
        description: 'Perform a series of wild strikes.',
        type: 'Ash of War',
        level: 2,
        maxLevel: 3,
        cost: 0,
        requirements: {},
        icon: 'flash-outline',
        unlocked: true,
      },
      {
        id: 'bloody-slash',
        name: 'Bloody Slash',
        description: 'Draw the blade and coat it in blood.',
        type: 'Ash of War',
        level: 1,
        maxLevel: 2,
        cost: 0,
        requirements: { arcane: 12 },
        icon: 'cut',
        unlocked: true,
      },
    ] as Skill[],
    Passive: [
      {
        id: 'vigor-boost',
        name: 'Vigor Boost',
        description: 'Increases maximum HP.',
        type: 'Passive',
        level: 3,
        maxLevel: 5,
        cost: 0,
        requirements: {},
        icon: 'fitness',
        unlocked: true,
      },
      {
        id: 'mana-efficiency',
        name: 'Mana Efficiency',
        description: 'Reduces FP consumption of spells.',
        type: 'Passive',
        level: 2,
        maxLevel: 4,
        cost: 0,
        requirements: { intelligence: 15 },
        icon: 'water',
        unlocked: true,
      },
    ] as Skill[],
  };

  const categories = Object.keys(skillCategories);

  const handleUpgradeSkill = (skill: Skill) => {
    if (!player) return;

    if (skill.level >= skill.maxLevel) {
      toast.error('Skill already at maximum level');
      return;
    }

    const skillPointCost = skill.level + 1;
    if (player.progress.skillPoints < skillPointCost) {
      toast.error(`Requires ${skillPointCost} skill points`);
      return;
    }

    // Check requirements
    const meetsRequirements = Object.entries(skill.requirements).every(([stat, value]) => {
      return player.stats[stat as keyof typeof player.stats] >= value;
    });

    if (!meetsRequirements) {
      toast.error('Does not meet stat requirements');
      return;
    }

    toast.success(`${skill.name} upgraded to level ${skill.level + 1}`);
    setShowSkillModal(false);
  };

  const getSkillTypeColor = (type: string) => {
    switch (type) {
      case 'Sorcery': return '#2846c0';
      case 'Incantation': return '#D4AF37';
      case 'Ash of War': return '#c02d28';
      case 'Passive': return '#28c04c';
      default: return '#A89968';
    }
  };

  const renderSkillModal = () => (
    <Modal
      visible={showSkillModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowSkillModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {selectedSkill && (
            <>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{selectedSkill.name}</Text>
                <TouchableOpacity onPress={() => setShowSkillModal(false)}>
                  <Ionicons name="close" size={24} color="#D4AF37" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalContent}>
                <View style={styles.skillIconContainer}>
                  <View style={[styles.skillIconLarge, { backgroundColor: getSkillTypeColor(selectedSkill.type) }]}>
                    <Ionicons name={selectedSkill.icon as any} size={40} color="#fff" />
                  </View>
                  <Text style={[styles.skillType, { color: getSkillTypeColor(selectedSkill.type) }]}>
                    {selectedSkill.type}
                  </Text>
                </View>

                <Text style={styles.skillDescription}>{selectedSkill.description}</Text>

                <View style={styles.skillStats}>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Level</Text>
                    <Text style={styles.statValue}>
                      {selectedSkill.level} / {selectedSkill.maxLevel}
                    </Text>
                  </View>

                  {selectedSkill.cost > 0 && (
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>FP Cost</Text>
                      <Text style={styles.statValue}>{selectedSkill.cost}</Text>
                    </View>
                  )}

                  {Object.entries(selectedSkill.requirements).length > 0 && (
                    <View style={styles.requirementsContainer}>
                      <Text style={styles.requirementsTitle}>Requirements</Text>
                      {Object.entries(selectedSkill.requirements).map(([stat, value]) => (
                        <View key={stat} style={styles.statRow}>
                          <Text style={styles.statLabel}>
                            {stat.charAt(0).toUpperCase() + stat.slice(1)}
                          </Text>
                          <Text style={[
                            styles.statValue,
                            player && player.stats[stat as keyof typeof player.stats] >= value 
                              ? { color: '#28c04c' } 
                              : { color: '#c02d28' }
                          ]}>
                            {value} {player && `(${player.stats[stat as keyof typeof player.stats]})`}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>

                {selectedSkill.unlocked && selectedSkill.level < selectedSkill.maxLevel && (
                  <TouchableOpacity
                    style={styles.upgradeButton}
                    onPress={() => handleUpgradeSkill(selectedSkill)}
                  >
                    <Ionicons name="arrow-up" size={20} color="#000" />
                    <Text style={styles.upgradeButtonText}>
                      Upgrade (Cost: {selectedSkill.level + 1} SP)
                    </Text>
                  </TouchableOpacity>
                )}

                {!selectedSkill.unlocked && (
                  <View style={styles.lockedContainer}>
                    <Ionicons name="lock-closed" size={20} color="#c02d28" />
                    <Text style={styles.lockedText}>Skill not yet unlocked</Text>
                  </View>
                )}

                {selectedSkill.level >= selectedSkill.maxLevel && (
                  <View style={styles.maxLevelContainer}>
                    <Ionicons name="checkmark-circle" size={20} color="#28c04c" />
                    <Text style={styles.maxLevelText}>Maximum Level Reached</Text>
                  </View>
                )}
              </ScrollView>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  const renderSkillItem = (skill: Skill) => (
    <TouchableOpacity
      key={skill.id}
      style={[
        styles.skillItem,
        !skill.unlocked && styles.skillItemLocked,
        skill.level >= skill.maxLevel && styles.skillItemMaxed
      ]}
      onPress={() => {
        setSelectedSkill(skill);
        setShowSkillModal(true);
      }}
    >
      <View style={[styles.skillIcon, { backgroundColor: getSkillTypeColor(skill.type) }]}>
        <Ionicons
          name={skill.icon as any}
          size={24}
          color={skill.unlocked ? "#fff" : "#666"}
        />
      </View>

      <View style={styles.skillInfo}>
        <Text style={[styles.skillName, !skill.unlocked && styles.skillNameLocked]}>
          {skill.name}
        </Text>
        <Text style={styles.skillLevel}>
          Level {skill.level} / {skill.maxLevel}
        </Text>
        {skill.cost > 0 && (
          <Text style={styles.skillCost}>FP: {skill.cost}</Text>
        )}
      </View>

      <View style={styles.skillProgress}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${(skill.level / skill.maxLevel) * 100}%` }
            ]}
          />
        </View>
        {skill.level >= skill.maxLevel && (
          <Ionicons name="checkmark-circle" size={16} color="#28c04c" />
        )}
        {!skill.unlocked && (
          <Ionicons name="lock-closed" size={16} color="#c02d28" />
        )}
      </View>
    </TouchableOpacity>
  );

  if (!player) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No character data available</Text>
      </View>
    );
  }

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Magic%20academy%20library&aspect=9:16&seed=skills' }}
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
          <Text style={styles.title}>SKILLS & INCANTATIONS</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Skill Points */}
        <View style={styles.skillPointsContainer}>
          <FontAwesome5 name="star" size={16} color="#D4AF37" />
          <Text style={styles.skillPointsText}>
            Skill Points: {player.progress.skillPoints}
          </Text>
        </View>

        {/* Category Tabs */}
        <View style={styles.categoriesContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryTab,
                  selectedCategory === category && styles.categoryTabActive
                ]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text style={[
                  styles.categoryTabText,
                  selectedCategory === category && styles.categoryTabTextActive
                ]}>
                  {category}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Skills List */}
        <ScrollView style={styles.skillsList}>
          {skillCategories[selectedCategory as keyof typeof skillCategories].map(renderSkillItem)}
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="refresh" size={20} color="#A89968" />
            <Text style={styles.actionText}>Reset Skills</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="save" size={20} color="#A89968" />
            <Text style={styles.actionText}>Save Build</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="share" size={20} color="#A89968" />
            <Text style={styles.actionText}>Share Build</Text>
          </TouchableOpacity>
        </View>

        {renderSkillModal()}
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
  },
  placeholder: {
    width: 40,
  },
  skillPointsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  skillPointsText: {
    color: '#D4AF37',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  categoriesContainer: {
    marginBottom: 16,
  },
  categoryTab: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  categoryTabActive: {
    backgroundColor: 'rgba(40, 35, 20, 0.9)',
    borderColor: '#D4AF37',
  },
  categoryTabText: {
    color: '#A89968',
    fontSize: 14,
    fontWeight: '600',
  },
  categoryTabTextActive: {
    color: '#D4AF37',
  },
  skillsList: {
    flex: 1,
    marginBottom: 16,
  },
  skillItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  skillItemLocked: {
    opacity: 0.6,
  },
  skillItemMaxed: {
    borderColor: '#28c04c',
  },
  skillIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  skillInfo: {
    flex: 1,
  },
  skillName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 2,
  },
  skillNameLocked: {
    color: '#666',
  },
  skillLevel: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 2,
  },
  skillCost: {
    fontSize: 12,
    color: '#2846c0',
  },
  skillProgress: {
    alignItems: 'center',
    width: 60,
  },
  progressBar: {
    width: 50,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2,
    marginBottom: 4,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#D4AF37',
    borderRadius: 2,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  actionText: {
    color: '#A89968',
    fontSize: 12,
    marginLeft: 6,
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
    maxHeight: '80%',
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
    color: '#D4AF37',
  },
  modalContent: {
    flex: 1,
  },
  skillIconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  skillIconLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  skillType: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  skillDescription: {
    fontSize: 14,
    color: '#A89968',
    lineHeight: 20,
    marginBottom: 16,
    textAlign: 'center',
  },
  skillStats: {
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
    marginTop: 16,
  },
  requirementsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 8,
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D4AF37',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  upgradeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginLeft: 8,
  },
  lockedContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(192, 45, 40, 0.2)',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  lockedText: {
    fontSize: 16,
    color: '#c02d28',
    marginLeft: 8,
  },
  maxLevelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(40, 192, 76, 0.2)',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  maxLevelText: {
    fontSize: 16,
    color: '#28c04c',
    marginLeft: 8,
  },
  errorText: {
    color: '#c02d28',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
});
