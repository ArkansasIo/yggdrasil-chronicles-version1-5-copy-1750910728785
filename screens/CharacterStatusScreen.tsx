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

interface StatusEffect {
  id: string;
  name: string;
  type: 'buff' | 'debuff' | 'neutral';
  category: 'attribute' | 'resistance' | 'damage' | 'regeneration' | 'special';
  description: string;
  effect: string;
  duration: number; // in seconds, -1 for permanent
  stacks: number;
  maxStacks: number;
  icon: string;
  source: string;
  removable: boolean;
}

const SAMPLE_STATUS_EFFECTS: StatusEffect[] = [
  {
    id: 'great_rune_godrick',
    name: "Godrick's Great Rune",
    type: 'buff',
    category: 'attribute',
    description: 'The Great Rune of Godrick the Grafted. Raises all attributes.',
    effect: '+5 to all attributes',
    duration: -1,
    stacks: 1,
    maxStacks: 1,
    icon: 'star',
    source: 'Great Rune',
    removable: false,
  },
  {
    id: 'flask_physick_str',
    name: 'Strength-knot Crystal Tear',
    type: 'buff',
    category: 'attribute',
    description: 'Temporarily boosts strength attribute.',
    effect: '+10 Strength',
    duration: 180,
    stacks: 1,
    maxStacks: 1,
    icon: 'fitness',
    source: 'Flask of Wondrous Physick',
    removable: false,
  },
  {
    id: 'crimsonburst_tear',
    name: 'Crimsonburst Crystal Tear',
    type: 'buff',
    category: 'regeneration',
    description: 'Restores HP over time.',
    effect: '+8 HP/sec for 3 minutes',
    duration: 180,
    stacks: 1,
    maxStacks: 1,
    icon: 'heart',
    source: 'Flask of Wondrous Physick',
    removable: false,
  },
  {
    id: 'bleed_buildup',
    name: 'Blood Loss',
    type: 'debuff',
    category: 'damage',
    description: 'Hemorrhaging blood. Movement may cause additional blood loss.',
    effect: 'Next hit causes blood loss',
    duration: 30,
    stacks: 87,
    maxStacks: 100,
    icon: 'water',
    source: 'Enemy Attack',
    removable: true,
  },
  {
    id: 'scarlet_rot',
    name: 'Scarlet Rot',
    type: 'debuff',
    category: 'damage',
    description: 'Infected with scarlet rot. Continuously reduces HP.',
    effect: '-12 HP/sec',
    duration: 90,
    stacks: 1,
    maxStacks: 1,
    icon: 'skull',
    source: 'Environmental',
    removable: true,
  },
  {
    id: 'flame_grant_me_strength',
    name: 'Flame, Grant Me Strength',
    type: 'buff',
    category: 'damage',
    description: 'Incantation that boosts physical and fire damage.',
    effect: '+20% Physical & Fire Damage',
    duration: 30,
    stacks: 1,
    maxStacks: 1,
    icon: 'flame',
    source: 'Incantation',
    removable: false,
  },
  {
    id: 'golden_vow',
    name: 'Golden Vow',
    type: 'buff',
    category: 'damage',
    description: 'Incantation that increases attack power and damage negation.',
    effect: '+15% Attack Power, +10% Damage Negation',
    duration: 80,
    stacks: 1,
    maxStacks: 1,
    icon: 'shield-checkmark',
    source: 'Incantation',
    removable: false,
  },
  {
    id: 'poison',
    name: 'Poison',
    type: 'debuff',
    category: 'damage',
    description: 'Poisoned. Slowly reduces HP over time.',
    effect: '-3 HP/sec',
    duration: 60,
    stacks: 1,
    maxStacks: 1,
    icon: 'flask',
    source: 'Enemy Attack',
    removable: true,
  },
  {
    id: 'frostbite',
    name: 'Frostbite',
    type: 'debuff',
    category: 'damage',
    description: 'Frostbitten. Reduces stamina recovery and increases damage taken.',
    effect: '-30% Stamina Recovery, +20% Damage Taken',
    duration: 45,
    stacks: 1,
    maxStacks: 1,
    icon: 'snow',
    source: 'Enemy Attack',
    removable: true,
  },
];

const STATUS_CATEGORIES = [
  { id: 'all', name: 'All Effects', icon: 'list' },
  { id: 'buff', name: 'Buffs', icon: 'arrow-up' },
  { id: 'debuff', name: 'Debuffs', icon: 'arrow-down' },
  { id: 'attribute', name: 'Attributes', icon: 'person' },
  { id: 'damage', name: 'Damage', icon: 'flash' },
  { id: 'regeneration', name: 'Regeneration', icon: 'refresh' },
];

export default function CharacterStatusScreen() {
  const navigation = useNavigation();
  const { player, restoreResources } = useGameContext();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedEffect, setSelectedEffect] = useState<StatusEffect | null>(null);
  const [showEffectModal, setShowEffectModal] = useState(false);

  if (!player) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No character data available</Text>
      </View>
    );
  }

  const getEffectTypeColor = (type: string) => {
    switch (type) {
      case 'buff': return '#28c04c';
      case 'debuff': return '#c02d28';
      case 'neutral': return '#A89968';
      default: return '#A89968';
    }
  };

  const filteredEffects = SAMPLE_STATUS_EFFECTS.filter(effect => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'buff' || selectedCategory === 'debuff') {
      return effect.type === selectedCategory;
    }
    return effect.category === selectedCategory;
  });

  const formatDuration = (seconds: number): string => {
    if (seconds === -1) return 'Permanent';
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
  };

  const handleRemoveEffect = (effect: StatusEffect) => {
    if (!effect.removable) {
      toast.error('This effect cannot be removed');
      return;
    }

    // In a real game, this would remove the effect from the player's status
    toast.success(`Removed ${effect.name}`);
    setShowEffectModal(false);
  };

  const handleCureDebuffs = () => {
    const debuffCount = SAMPLE_STATUS_EFFECTS.filter(e => e.type === 'debuff' && e.removable).length;
    if (debuffCount === 0) {
      toast.error('No removable debuffs found');
      return;
    }
    
    // In a real game, this would remove all removable debuffs
    toast.success(`Cured ${debuffCount} debuff${debuffCount > 1 ? 's' : ''}`);
  };

  const renderEffectModal = () => (
    <Modal
      visible={showEffectModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowEffectModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {selectedEffect && (
            <>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: getEffectTypeColor(selectedEffect.type) }]}>
                  {selectedEffect.name}
                </Text>
                <TouchableOpacity onPress={() => setShowEffectModal(false)}>
                  <Ionicons name="close" size={24} color="#D4AF37" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalContent}>
                <View style={styles.effectIconContainer}>
                  <View style={[styles.effectIconLarge, { backgroundColor: getEffectTypeColor(selectedEffect.type) }]}>
                    <Ionicons name={selectedEffect.icon as any} size={40} color="#fff" />
                  </View>
                  <Text style={[styles.effectType, { color: getEffectTypeColor(selectedEffect.type) }]}>
                    {selectedEffect.type.toUpperCase()}
                  </Text>
                </View>

                <Text style={styles.effectDescription}>{selectedEffect.description}</Text>

                <View style={styles.effectStats}>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Effect</Text>
                    <Text style={styles.statValue}>{selectedEffect.effect}</Text>
                  </View>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Duration</Text>
                    <Text style={styles.statValue}>{formatDuration(selectedEffect.duration)}</Text>
                  </View>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Source</Text>
                    <Text style={styles.statValue}>{selectedEffect.source}</Text>
                  </View>
                  {selectedEffect.maxStacks > 1 && (
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>Stacks</Text>
                      <Text style={styles.statValue}>
                        {selectedEffect.stacks} / {selectedEffect.maxStacks}
                      </Text>
                    </View>
                  )}
                </View>

                {selectedEffect.removable && (
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: '#c02d28' }]}
                    onPress={() => handleRemoveEffect(selectedEffect)}
                  >
                    <Ionicons name="close-circle" size={20} color="#fff" />
                    <Text style={[styles.actionButtonText, { color: '#fff' }]}>Remove Effect</Text>
                  </TouchableOpacity>
                )}

                {!selectedEffect.removable && (
                  <View style={styles.permanentContainer}>
                    <Ionicons name="lock-closed" size={20} color="#A89968" />
                    <Text style={styles.permanentText}>This effect cannot be removed</Text>
                  </View>
                )}
              </ScrollView>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  const renderStatusEffect = (effect: StatusEffect) => (
    <TouchableOpacity
      key={effect.id}
      style={[
        styles.effectItem,
        { borderLeftColor: getEffectTypeColor(effect.type) }
      ]}
      onPress={() => {
        setSelectedEffect(effect);
        setShowEffectModal(true);
      }}
    >
      <View style={[styles.effectIcon, { backgroundColor: getEffectTypeColor(effect.type) }]}>
        <Ionicons name={effect.icon as any} size={24} color="#fff" />
        {effect.maxStacks > 1 && (
          <View style={styles.stacksBadge}>
            <Text style={styles.stacksText}>{effect.stacks}</Text>
          </View>
        )}
      </View>

      <View style={styles.effectInfo}>
        <Text style={[styles.effectName, { color: getEffectTypeColor(effect.type) }]}>
          {effect.name}
        </Text>
        <Text style={styles.effectEffect}>{effect.effect}</Text>
        <Text style={styles.effectSource}>Source: {effect.source}</Text>
      </View>

      <View style={styles.effectDuration}>
        <Text style={styles.durationText}>{formatDuration(effect.duration)}</Text>
        {effect.removable && (
          <Ionicons name="close-circle" size={16} color="#c02d28" />
        )}
      </View>
    </TouchableOpacity>
  );

  const buffs = SAMPLE_STATUS_EFFECTS.filter(e => e.type === 'buff');
  const debuffs = SAMPLE_STATUS_EFFECTS.filter(e => e.type === 'debuff');

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20character%20with%20magical%20aura&aspect=9:16&seed=status' }}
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
          <Text style={styles.title}>STATUS EFFECTS</Text>
          <TouchableOpacity style={styles.cureButton} onPress={handleCureDebuffs}>
            <Ionicons name="medical" size={24} color="#28c04c" />
          </TouchableOpacity>
        </View>

        {/* Status Summary */}
        <View style={styles.statusSummary}>
          <View style={styles.summaryItem}>
            <View style={[styles.summaryIcon, { backgroundColor: '#28c04c' }]}>
              <Ionicons name="arrow-up" size={16} color="#fff" />
            </View>
            <Text style={styles.summaryLabel}>Buffs</Text>
            <Text style={styles.summaryValue}>{buffs.length}</Text>
          </View>
          
          <View style={styles.summaryItem}>
            <View style={[styles.summaryIcon, { backgroundColor: '#c02d28' }]}>
              <Ionicons name="arrow-down" size={16} color="#fff" />
            </View>
            <Text style={styles.summaryLabel}>Debuffs</Text>
            <Text style={styles.summaryValue}>{debuffs.length}</Text>
          </View>
          
          <View style={styles.summaryItem}>
            <View style={[styles.summaryIcon, { backgroundColor: '#A89968' }]}>
              <Ionicons name="time" size={16} color="#fff" />
            </View>
            <Text style={styles.summaryLabel}>Temporary</Text>
            <Text style={styles.summaryValue}>
              {SAMPLE_STATUS_EFFECTS.filter(e => e.duration !== -1).length}
            </Text>
          </View>
        </View>

        {/* Category Tabs */}
        <View style={styles.categoriesContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {STATUS_CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryTab,
                  selectedCategory === category.id && styles.categoryTabActive
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Ionicons
                  name={category.icon as any}
                  size={16}
                  color={selectedCategory === category.id ? "#000" : "#A89968"}
                />
                <Text style={[
                  styles.categoryTabText,
                  selectedCategory === category.id && styles.categoryTabTextActive
                ]}>
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Status Effects List */}
        <ScrollView style={styles.effectsList}>
          {filteredEffects.length > 0 ? (
            filteredEffects.map(renderStatusEffect)
          ) : (
            <View style={styles.noEffectsContainer}>
              <Ionicons name="checkmark-circle" size={64} color="#28c04c" />
              <Text style={styles.noEffectsTitle}>No Effects</Text>
              <Text style={styles.noEffectsText}>
                No {selectedCategory === 'all' ? 'status effects' : selectedCategory} are currently active.
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => restoreResources(100)}
          >
            <Ionicons name="heart" size={20} color="#c02d28" />
            <Text style={styles.actionButtonText}>Full Heal</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={handleCureDebuffs}>
            <Ionicons name="medical" size={20} color="#28c04c" />
            <Text style={styles.actionButtonText}>Cure All</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="refresh" size={20} color="#A89968" />
            <Text style={styles.actionButtonText}>Refresh</Text>
          </TouchableOpacity>
        </View>

        {renderEffectModal()}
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
  cureButton: {
    padding: 8,
  },
  statusSummary: {
    flexDirection: 'row',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  categoriesContainer: {
    marginBottom: 16,
  },
  categoryTab: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  categoryTabActive: {
    backgroundColor: '#D4AF37',
    borderColor: '#D4AF37',
  },
  categoryTabText: {
    color: '#A89968',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  categoryTabTextActive: {
    color: '#000',
  },
  effectsList: {
    flex: 1,
    marginBottom: 16,
  },
  effectItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
    borderLeftWidth: 4,
  },
  effectIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    position: 'relative',
  },
  stacksBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#D4AF37',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stacksText: {
    color: '#000',
    fontSize: 10,
    fontWeight: 'bold',
  },
  effectInfo: {
    flex: 1,
  },
  effectName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  effectEffect: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 2,
  },
  effectSource: {
    fontSize: 10,
    color: '#666',
  },
  effectDuration: {
    alignItems: 'flex-end',
  },
  durationText: {
    fontSize: 12,
    color: '#D4AF37',
    marginBottom: 4,
  },
  noEffectsContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  noEffectsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#28c04c',
    marginTop: 16,
    marginBottom: 8,
  },
  noEffectsText: {
    fontSize: 14,
    color: '#A89968',
    textAlign: 'center',
    lineHeight: 20,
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  actionButtonText: {
    color: '#A89968',
    fontSize: 14,
    marginLeft: 8,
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
  },
  modalContent: {
    flex: 1,
  },
  effectIconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  effectIconLarge: {
    width: 80,
    height: 80,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  effectType: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  effectDescription: {
    fontSize: 14,
    color: '#A89968',
    lineHeight: 20,
    marginBottom: 16,
    textAlign: 'center',
  },
  effectStats: {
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
  permanentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(168, 153, 104, 0.2)',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  permanentText: {
    fontSize: 16,
    color: '#A89968',
    marginLeft: 8,
  },
  errorText: {
    color: '#c02d28',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
});
