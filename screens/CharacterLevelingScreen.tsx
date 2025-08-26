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

interface BuildPreset {
  id: string;
  name: string;
  description: string;
  stats: { [key: string]: number };
  focus: string;
  icon: string;
  color: string;
}

const BUILD_PRESETS: BuildPreset[] = [
  {
    id: 'warrior',
    name: 'Strength Warrior',
    description: 'High damage melee build focused on strength weapons',
    stats: { vigor: 40, mind: 15, endurance: 30, strength: 60, dexterity: 12, intelligence: 10, faith: 8, arcane: 10 },
    focus: 'High STR for colossal weapons, solid VIG/END',
    icon: 'hammer',
    color: '#c02d28',
  },
  {
    id: 'dex',
    name: 'Dexterity Fighter',
    description: 'Fast, agile build with quick weapons and high mobility',
    stats: { vigor: 35, mind: 20, endurance: 35, strength: 12, dexterity: 60, intelligence: 10, faith: 8, arcane: 10 },
    focus: 'High DEX for katanas/curved swords, good mobility',
    icon: 'flash',
    color: '#28c04c',
  },
  {
    id: 'mage',
    name: 'Pure Sorcerer',
    description: 'Intelligence-focused build for powerful sorceries',
    stats: { vigor: 30, mind: 50, endurance: 20, strength: 8, dexterity: 14, intelligence: 60, faith: 7, arcane: 11 },
    focus: 'High INT/MIND for powerful sorceries and FP',
    icon: 'sparkles',
    color: '#2846c0',
  },
  {
    id: 'faith',
    name: 'Faith Caster',
    description: 'Faith-based build for incantations and holy damage',
    stats: { vigor: 35, mind: 40, endurance: 25, strength: 16, dexterity: 12, intelligence: 8, faith: 60, arcane: 14 },
    focus: 'High FTH for incantations, good survivability',
    icon: 'flame',
    color: '#D4AF37',
  },
  {
    id: 'hybrid',
    name: 'Quality Build',
    description: 'Balanced STR/DEX for weapon variety and versatility',
    stats: { vigor: 40, mind: 20, endurance: 30, strength: 40, dexterity: 40, intelligence: 12, faith: 12, arcane: 11 },
    focus: 'Balanced STR/DEX for most weapon types',
    icon: 'sync',
    color: '#a335ee',
  },
  {
    id: 'arcane',
    name: 'Arcane Blood',
    description: 'Status effect build with bleed and occult scaling',
    stats: { vigor: 35, mind: 25, endurance: 25, strength: 20, dexterity: 45, intelligence: 9, faith: 15, arcane: 45 },
    focus: 'High ARC for bleed/occult, status effects',
    icon: 'water',
    color: '#8b0000',
  },
];

export default function CharacterLevelingScreen() {
  const navigation = useNavigation();
  const { player, levelUpAttribute, calculateAttributeCost, updatePlayerStats } = useGameContext();
  const [selectedPreset, setSelectedPreset] = useState<BuildPreset | null>(null);
  const [showPresetModal, setShowPresetModal] = useState(false);
  const [plannedStats, setPlannedStats] = useState<{ [key: string]: number }>({});
  const [planMode, setPlanMode] = useState(false);

  if (!player) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No character data available</Text>
      </View>
    );
  }

  const currentLevel = player.progress.level;
  const availablePoints = player.progress.attributePoints;
  const totalRunes = player.resources.runes;

  // Calculate total cost for planned build
  const calculatePlanCost = () => {
    if (!planMode) return 0;
    let totalCost = 0;
    Object.entries(plannedStats).forEach(([stat, targetLevel]) => {
      const currentLevel = player.stats[stat as keyof typeof player.stats];
      for (let level = currentLevel; level < targetLevel; level++) {
        totalCost += calculateAttributeCost(level);
      }
    });
    return totalCost;
  };

  const handleAttributeIncrease = (attribute: string) => {
    if (!player) return;
    
    const currentLevel = player.stats[attribute as keyof typeof player.stats];
    const cost = calculateAttributeCost(currentLevel);
    
    if (planMode) {
      // Planning mode - just update planned stats
      setPlannedStats(prev => ({
        ...prev,
        [attribute]: Math.min((prev[attribute] || currentLevel) + 1, 99)
      }));
    } else {
      // Real leveling mode
      if (availablePoints <= 0) {
        toast.error('No attribute points available');
        return;
      }
      levelUpAttribute(attribute as keyof typeof player.stats, cost);
    }
  };

  const handleAttributeDecrease = (attribute: string) => {
    if (!player) return;
    
    const currentLevel = player.stats[attribute as keyof typeof player.stats];
    
    if (planMode) {
      setPlannedStats(prev => ({
        ...prev,
        [attribute]: Math.max((prev[attribute] || currentLevel) - 1, currentLevel)
      }));
    }
  };

  const applyPreset = (preset: BuildPreset) => {
    if (!player) return;
    setPlannedStats(preset.stats);
    setPlanMode(true);
    setShowPresetModal(false);
    toast.success(`Applied ${preset.name} build plan`);
  };

  const clearPlan = () => {
    setPlannedStats({});
    setPlanMode(false);
  };

  const getDisplayLevel = (attribute: string): number => {
    if (planMode && plannedStats[attribute]) {
      return plannedStats[attribute];
    }
    return player.stats[attribute as keyof typeof player.stats];
  };

  const getAttributeColor = (attribute: string): string => {
    if (!planMode) return '#D4AF37';
    
    const current = player.stats[attribute as keyof typeof player.stats];
    const planned = plannedStats[attribute] || current;
    
    if (planned > current) return '#28c04c';
    if (planned < current) return '#c02d28';
    return '#D4AF37';
  };

  const renderPresetModal = () => (
    <Modal
      visible={showPresetModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowPresetModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Build Presets</Text>
            <TouchableOpacity onPress={() => setShowPresetModal(false)}>
              <Ionicons name="close" size={24} color="#D4AF37" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {BUILD_PRESETS.map((preset) => (
              <TouchableOpacity
                key={preset.id}
                style={styles.presetItem}
                onPress={() => applyPreset(preset)}
              >
                <View style={[styles.presetIcon, { backgroundColor: preset.color }]}>
                  <Ionicons name={preset.icon as any} size={24} color="#fff" />
                </View>
                
                <View style={styles.presetInfo}>
                  <Text style={styles.presetName}>{preset.name}</Text>
                  <Text style={styles.presetDescription}>{preset.description}</Text>
                  <Text style={styles.presetFocus}>{preset.focus}</Text>
                  
                  <View style={styles.presetStats}>
                    {Object.entries(preset.stats).map(([stat, level]) => (
                      <Text key={stat} style={styles.presetStat}>
                        {stat.charAt(0).toUpperCase()}: {level}
                      </Text>
                    ))}
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderAttributeRow = (attribute: string, label: string) => {
    const currentLevel = player.stats[attribute as keyof typeof player.stats];
    const displayLevel = getDisplayLevel(attribute);
    const cost = calculateAttributeCost(currentLevel);
    const color = getAttributeColor(attribute);
    
    return (
      <View key={attribute} style={styles.attributeRow}>
        <View style={styles.attributeInfo}>
          <Text style={styles.attributeName}>{label}</Text>
          <Text style={styles.attributeCost}>Cost: {cost}</Text>
        </View>
        
        <View style={styles.attributeControls}>
          {planMode && (
            <TouchableOpacity
              style={styles.attributeButton}
              onPress={() => handleAttributeDecrease(attribute)}
            >
              <Ionicons name="remove" size={16} color="#c02d28" />
            </TouchableOpacity>
          )}
          
          <Text style={[styles.attributeLevel, { color }]}>
            {displayLevel}
          </Text>
          
          <TouchableOpacity
            style={[
              styles.attributeButton,
              (!planMode && availablePoints <= 0) && styles.disabledButton
            ]}
            onPress={() => handleAttributeIncrease(attribute)}
            disabled={!planMode && availablePoints <= 0}
          >
            <Ionicons name="add" size={16} color="#28c04c" />
          </TouchableOpacity>
          
          {planMode && displayLevel > currentLevel && (
            <Text style={styles.attributeIncrease}>
              +{displayLevel - currentLevel}
            </Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20character%20training%20ground&aspect=9:16&seed=leveling' }}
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
          <Text style={styles.title}>LEVELING & PROGRESSION</Text>
          <TouchableOpacity
            style={styles.presetButton}
            onPress={() => setShowPresetModal(true)}
          >
            <Ionicons name="library" size={24} color="#D4AF37" />
          </TouchableOpacity>
        </View>

        {/* Character Info */}
        <View style={styles.characterInfo}>
          <View style={styles.levelContainer}>
            <Text style={styles.levelLabel}>Level</Text>
            <Text style={styles.levelValue}>{currentLevel}</Text>
          </View>
          
          <View style={styles.pointsContainer}>
            <Text style={styles.pointsLabel}>Available Points</Text>
            <Text style={styles.pointsValue}>{availablePoints}</Text>
          </View>
          
          <View style={styles.runesContainer}>
            <FontAwesome5 name="coins" size={16} color="#D4AF37" />
            <Text style={styles.runesValue}>{totalRunes.toLocaleString()}</Text>
          </View>
        </View>

        {/* Plan Mode Toggle */}
        <View style={styles.modeContainer}>
          <TouchableOpacity
            style={[styles.modeButton, !planMode && styles.activeModeButton]}
            onPress={() => setPlanMode(false)}
          >
            <Text style={[styles.modeButtonText, !planMode && styles.activeModeButtonText]}>
              Level Up
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeButton, planMode && styles.activeModeButton]}
            onPress={() => setPlanMode(true)}
          >
            <Text style={[styles.modeButtonText, planMode && styles.activeModeButtonText]}>
              Plan Build
            </Text>
          </TouchableOpacity>
        </View>

        {planMode && (
          <View style={styles.planInfo}>
            <Text style={styles.planInfoText}>
              Plan Cost: {calculatePlanCost().toLocaleString()} runes
            </Text>
            <TouchableOpacity style={styles.clearPlanButton} onPress={clearPlan}>
              <Ionicons name="refresh" size={16} color="#c02d28" />
              <Text style={styles.clearPlanText}>Clear Plan</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Attributes */}
        <ScrollView style={styles.attributesContainer}>
          <Text style={styles.sectionTitle}>Attributes</Text>
          
          {renderAttributeRow('vigor', 'Vigor')}
          {renderAttributeRow('mind', 'Mind')}
          {renderAttributeRow('endurance', 'Endurance')}
          {renderAttributeRow('strength', 'Strength')}
          {renderAttributeRow('dexterity', 'Dexterity')}
          {renderAttributeRow('intelligence', 'Intelligence')}
          {renderAttributeRow('faith', 'Faith')}
          {renderAttributeRow('arcane', 'Arcane')}
          
          <View style={styles.attributeTips}>
            <Text style={styles.tipsTitle}>Tips:</Text>
            <Text style={styles.tipText}>• Vigor increases HP and physical defense</Text>
            <Text style={styles.tipText}>• Mind increases FP and focus for casting</Text>
            <Text style={styles.tipText}>• Endurance increases stamina and equip load</Text>
            <Text style={styles.tipText}>• Strength enables heavy weapons and shields</Text>
            <Text style={styles.tipText}>• Dexterity improves casting speed and fall damage</Text>
            <Text style={styles.tipText}>• Intelligence is required for sorceries</Text>
            <Text style={styles.tipText}>• Faith is required for incantations</Text>
            <Text style={styles.tipText}>• Arcane affects item discovery and status effects</Text>
          </View>
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="save" size={20} color="#A89968" />
            <Text style={styles.actionText}>Save Build</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="share" size={20} color="#A89968" />
            <Text style={styles.actionText}>Share Build</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="calculator" size={20} color="#A89968" />
            <Text style={styles.actionText}>Calculator</Text>
          </TouchableOpacity>
        </View>

        {renderPresetModal()}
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
  presetButton: {
    padding: 8,
  },
  characterInfo: {
    flexDirection: 'row',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  levelContainer: {
    flex: 1,
    alignItems: 'center',
  },
  levelLabel: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 4,
  },
  levelValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  pointsContainer: {
    flex: 1,
    alignItems: 'center',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#3A3A3A',
  },
  pointsLabel: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 4,
  },
  pointsValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#28c04c',
  },
  runesContainer: {
    flex: 1,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  runesValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginLeft: 8,
  },
  modeContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 8,
    padding: 4,
    marginBottom: 16,
  },
  modeButton: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeModeButton: {
    backgroundColor: 'rgba(212, 175, 55, 0.3)',
  },
  modeButtonText: {
    color: '#A89968',
    fontSize: 14,
    fontWeight: '600',
  },
  activeModeButtonText: {
    color: '#D4AF37',
  },
  planInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(40, 192, 76, 0.1)',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#28c04c',
  },
  planInfoText: {
    color: '#28c04c',
    fontSize: 14,
    fontWeight: 'bold',
  },
  clearPlanButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  clearPlanText: {
    color: '#c02d28',
    fontSize: 14,
    marginLeft: 4,
  },
  attributesContainer: {
    flex: 1,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 16,
    textAlign: 'center',
  },
  attributeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20, 20, 20, 0.6)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  attributeInfo: {
    flex: 1,
  },
  attributeName: {
    fontSize: 16,
    color: '#A89968',
    fontWeight: '600',
  },
  attributeCost: {
    fontSize: 12,
    color: '#666',
  },
  attributeControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  attributeButton: {
    backgroundColor: 'rgba(40, 35, 20, 0.9)',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  disabledButton: {
    opacity: 0.5,
  },
  attributeLevel: {
    fontSize: 20,
    fontWeight: 'bold',
    width: 40,
    textAlign: 'center',
  },
  attributeIncrease: {
    color: '#28c04c',
    fontSize: 14,
    marginLeft: 8,
    fontWeight: 'bold',
  },
  attributeTips: {
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 4,
    lineHeight: 16,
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
  presetItem: {
    flexDirection: 'row',
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  presetIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  presetInfo: {
    flex: 1,
  },
  presetName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 4,
  },
  presetDescription: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 4,
  },
  presetFocus: {
    fontSize: 12,
    color: '#28c04c',
    marginBottom: 8,
  },
  presetStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  presetStat: {
    fontSize: 10,
    color: '#A89968',
    marginRight: 12,
    marginBottom: 2,
  },
  errorText: {
    color: '#c02d28',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
});
