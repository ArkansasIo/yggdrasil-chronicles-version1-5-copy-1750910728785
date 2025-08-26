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
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { toast } from 'sonner-native';
import { useGameContext } from '../context/GameContext';

interface SmithingMaterial {
  id: string;
  name: string;
  type: 'smithing_stone' | 'somber_stone' | 'special';
  tier: number;
  quantity: number;
  maxQuantity: number;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'legendary';
}

interface UpgradeableItem {
  id: string;
  name: string;
  type: 'weapon' | 'shield' | 'armor';
  currentLevel: number;
  maxLevel: number;
  upgradePath: 'standard' | 'somber' | 'special';
  damageType?: string;
  stats: { [key: string]: number };
  requirements: { [key: string]: number };
  equipped: boolean;
  canUpgrade: boolean;
  nextUpgradeCost: SmithingMaterial[];
  affinity?: string;
  icon: string;
}

const SMITHING_MATERIALS: SmithingMaterial[] = [
  {
    id: 'smithing_stone_1',
    name: 'Smithing Stone [1]',
    type: 'smithing_stone',
    tier: 1,
    quantity: 24,
    maxQuantity: 999,
    description: 'Stone used for weapon reinforcement. Strengthens weapons to +3.',
    icon: 'diamond',
    rarity: 'common',
  },
  {
    id: 'smithing_stone_2',
    name: 'Smithing Stone [2]',
    type: 'smithing_stone',
    tier: 2,
    quantity: 18,
    maxQuantity: 999,
    description: 'Stone used for weapon reinforcement. Strengthens weapons to +6.',
    icon: 'diamond',
    rarity: 'common',
  },
  {
    id: 'smithing_stone_3',
    name: 'Smithing Stone [3]',
    type: 'smithing_stone',
    tier: 3,
    quantity: 12,
    maxQuantity: 999,
    description: 'Stone used for weapon reinforcement. Strengthens weapons to +9.',
    icon: 'diamond',
    rarity: 'common',
  },
  {
    id: 'smithing_stone_4',
    name: 'Smithing Stone [4]',
    type: 'smithing_stone',
    tier: 4,
    quantity: 8,
    maxQuantity: 999,
    description: 'Stone used for weapon reinforcement. Strengthens weapons to +12.',
    icon: 'diamond',
    rarity: 'rare',
  },
  {
    id: 'somber_stone_1',
    name: 'Somber Smithing Stone [1]',
    type: 'somber_stone',
    tier: 1,
    quantity: 6,
    maxQuantity: 999,
    description: 'Stone used for unique weapon reinforcement. For special armaments.',
    icon: 'diamond-outline',
    rarity: 'rare',
  },
  {
    id: 'somber_stone_2',
    name: 'Somber Smithing Stone [2]',
    type: 'somber_stone',
    tier: 2,
    quantity: 4,
    maxQuantity: 999,
    description: 'Stone used for unique weapon reinforcement. For special armaments.',
    icon: 'diamond-outline',
    rarity: 'rare',
  },
  {
    id: 'ancient_dragon_stone',
    name: 'Ancient Dragon Smithing Stone',
    type: 'special',
    tier: 10,
    quantity: 2,
    maxQuantity: 999,
    description: 'Stone used for highest-level weapon reinforcement. Reaches +25.',
    icon: 'diamond',
    rarity: 'legendary',
  },
];

const UPGRADEABLE_ITEMS: UpgradeableItem[] = [
  {
    id: 'uchigatana_3',
    name: 'Uchigatana +3',
    type: 'weapon',
    currentLevel: 3,
    maxLevel: 25,
    upgradePath: 'standard',
    damageType: 'Slash',
    stats: { physical: 158, critical: 110, bleed: 45 },
    requirements: { str: 11, dex: 15 },
    equipped: true,
    canUpgrade: true,
    nextUpgradeCost: [
      { id: 'smithing_stone_2', name: 'Smithing Stone [2]', type: 'smithing_stone', tier: 2, quantity: 2, maxQuantity: 999, description: '', icon: 'diamond', rarity: 'common' }
    ],
    affinity: 'Quality',
    icon: 'cut',
  },
  {
    id: 'bloodhound_fang',
    name: 'Bloodhound\'s Fang +1',
    type: 'weapon',
    currentLevel: 1,
    maxLevel: 10,
    upgradePath: 'somber',
    damageType: 'Slash',
    stats: { physical: 178, critical: 110, bleed: 55 },
    requirements: { str: 18, dex: 17 },
    equipped: false,
    canUpgrade: true,
    nextUpgradeCost: [
      { id: 'somber_stone_2', name: 'Somber Smithing Stone [2]', type: 'somber_stone', tier: 2, quantity: 1, maxQuantity: 999, description: '', icon: 'diamond-outline', rarity: 'rare' }
    ],
    icon: 'cut',
  },
  {
    id: 'knight_armor',
    name: 'Knight Armor',
    type: 'armor',
    currentLevel: 0,
    maxLevel: 10,
    upgradePath: 'standard',
    stats: { physical: 28, magic: 26, fire: 26, lightning: 24, holy: 26, poise: 45 },
    requirements: {},
    equipped: true,
    canUpgrade: true,
    nextUpgradeCost: [
      { id: 'smithing_stone_1', name: 'Smithing Stone [1]', type: 'smithing_stone', tier: 1, quantity: 1, maxQuantity: 999, description: '', icon: 'diamond', rarity: 'common' }
    ],
    icon: 'shield',
  },
  {
    id: 'brass_shield',
    name: 'Brass Shield +2',
    type: 'shield',
    currentLevel: 2,
    maxLevel: 25,
    upgradePath: 'standard',
    stats: { physical: 85, magic: 45, fire: 45, lightning: 40, holy: 45, guard: 69 },
    requirements: { str: 16 },
    equipped: false,
    canUpgrade: true,
    nextUpgradeCost: [
      { id: 'smithing_stone_2', name: 'Smithing Stone [2]', type: 'smithing_stone', tier: 2, quantity: 1, maxQuantity: 999, description: '', icon: 'diamond', rarity: 'common' }
    ],
    icon: 'shield',
  },
];

export default function CraftingSmithingScreen() {
  const navigation = useNavigation();
  const { player, updatePlayerResources } = useGameContext();
  const [selectedItem, setSelectedItem] = useState<UpgradeableItem | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'weapon' | 'armor' | 'shield'>('all');
  const [showMaterials, setShowMaterials] = useState(false);

  if (!player) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No character data available</Text>
      </View>
    );
  }

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return '#9D9D9D';
      case 'rare': return '#0070DD';
      case 'legendary': return '#FF8000';
      default: return '#9D9D9D';
    }
  };

  const getUpgradePathColor = (path: string) => {
    switch (path) {
      case 'standard': return '#D4AF37';
      case 'somber': return '#a335ee';
      case 'special': return '#FF8000';
      default: return '#A89968';
    }
  };

  const filteredItems = UPGRADEABLE_ITEMS.filter(item => 
    selectedCategory === 'all' || item.type === selectedCategory
  );

  const handleItemPress = (item: UpgradeableItem) => {
    setSelectedItem(item);
    setShowUpgradeModal(true);
  };

  const handleUpgradeItem = (item: UpgradeableItem) => {
    if (!item.canUpgrade) {
      toast.error('Item cannot be upgraded further');
      return;
    }

    // Check if player has required materials
    for (const material of item.nextUpgradeCost) {
      const playerMaterial = SMITHING_MATERIALS.find(m => m.id === material.id);
      if (!playerMaterial || playerMaterial.quantity < material.quantity) {
        toast.error(`Not enough ${material.name}`);
        return;
      }
    }

    // Simulate upgrade process
    toast.success(`${item.name} upgraded to +${item.currentLevel + 1}!`);
    setShowUpgradeModal(false);
  };

  const calculateUpgradeBonus = (item: UpgradeableItem): { [key: string]: number } => {
    const bonus: { [key: string]: number } = {};
    const baseMultiplier = item.upgradePath === 'somber' ? 0.15 : 0.08;
    
    Object.entries(item.stats).forEach(([stat, value]) => {
      bonus[stat] = Math.floor(value * baseMultiplier);
    });
    
    return bonus;
  };

  const renderUpgradeModal = () => (
    <Modal
      visible={showUpgradeModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowUpgradeModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {selectedItem && (
            <>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: getUpgradePathColor(selectedItem.upgradePath) }]}>
                  {selectedItem.name}
                </Text>
                <TouchableOpacity onPress={() => setShowUpgradeModal(false)}>
                  <Ionicons name="close" size={24} color="#D4AF37" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalContent}>
                <View style={styles.itemIconContainer}>
                  <View style={[styles.itemIconLarge, { backgroundColor: getUpgradePathColor(selectedItem.upgradePath) }]}>
                    <Ionicons name={selectedItem.icon as any} size={40} color="#fff" />
                  </View>
                  <Text style={[styles.upgradePathText, { color: getUpgradePathColor(selectedItem.upgradePath) }]}>
                    {selectedItem.upgradePath.toUpperCase()} PATH
                  </Text>
                </View>

                <View style={styles.currentStatsContainer}>
                  <Text style={styles.sectionTitle}>Current Stats</Text>
                  <View style={styles.statsGrid}>
                    {Object.entries(selectedItem.stats).map(([stat, value]) => (
                      <View key={stat} style={styles.statItem}>
                        <Text style={styles.statName}>{stat.charAt(0).toUpperCase() + stat.slice(1)}</Text>
                        <Text style={styles.statValue}>{value}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                {selectedItem.canUpgrade && (
                  <View style={styles.upgradePreviewContainer}>
                    <Text style={styles.sectionTitle}>After Upgrade (+{selectedItem.currentLevel + 1})</Text>
                    <View style={styles.statsGrid}>
                      {Object.entries(selectedItem.stats).map(([stat, value]) => {
                        const bonus = calculateUpgradeBonus(selectedItem)[stat] || 0;
                        return (
                          <View key={stat} style={styles.statItem}>
                            <Text style={styles.statName}>{stat.charAt(0).toUpperCase() + stat.slice(1)}</Text>
                            <View style={styles.statComparison}>
                              <Text style={styles.statValue}>{value + bonus}</Text>
                              <Text style={styles.statBonus}>+{bonus}</Text>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                )}

                <View style={styles.upgradeRequirementsContainer}>
                  <Text style={styles.sectionTitle}>Upgrade Requirements</Text>
                  {selectedItem.nextUpgradeCost.map((material, index) => {
                    const playerMaterial = SMITHING_MATERIALS.find(m => m.id === material.id);
                    const hasEnough = playerMaterial && playerMaterial.quantity >= material.quantity;
                    
                    return (
                      <View key={index} style={styles.materialRequirement}>
                        <View style={[styles.materialIcon, { backgroundColor: getRarityColor(material.rarity) }]}>
                          <Ionicons name={material.icon as any} size={20} color="#fff" />
                        </View>
                        <View style={styles.materialInfo}>
                          <Text style={styles.materialName}>{material.name}</Text>
                          <Text style={[
                            styles.materialQuantity,
                            { color: hasEnough ? '#28c04c' : '#c02d28' }
                          ]}>
                            {playerMaterial?.quantity || 0} / {material.quantity}
                          </Text>
                        </View>
                        <Ionicons 
                          name={hasEnough ? "checkmark-circle" : "close-circle"} 
                          size={20} 
                          color={hasEnough ? "#28c04c" : "#c02d28"} 
                        />
                      </View>
                    );
                  })}
                </View>

                {selectedItem.requirements && Object.keys(selectedItem.requirements).length > 0 && (
                  <View style={styles.statRequirementsContainer}>
                    <Text style={styles.sectionTitle}>Stat Requirements</Text>
                    <View style={styles.requirementsList}>
                      {Object.entries(selectedItem.requirements).map(([stat, value]) => {
                        const playerStat = player.stats[stat as keyof typeof player.stats] || 0;
                        const meetsRequirement = playerStat >= value;
                        
                        return (
                          <View key={stat} style={styles.requirementItem}>
                            <Text style={styles.requirementStat}>
                              {stat.charAt(0).toUpperCase() + stat.slice(1)}: {value}
                            </Text>
                            <Text style={[
                              styles.requirementPlayerStat,
                              { color: meetsRequirement ? '#28c04c' : '#c02d28' }
                            ]}>
                              ({playerStat})
                            </Text>
                          </View>
                        );
                      })}
                    </View>
                  </View>
                )}

                <View style={styles.upgradeInfo}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Current Level:</Text>
                    <Text style={styles.infoValue}>+{selectedItem.currentLevel}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Max Level:</Text>
                    <Text style={styles.infoValue}>+{selectedItem.maxLevel}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Upgrade Path:</Text>
                    <Text style={[styles.infoValue, { color: getUpgradePathColor(selectedItem.upgradePath) }]}>
                      {selectedItem.upgradePath.charAt(0).toUpperCase() + selectedItem.upgradePath.slice(1)}
                    </Text>
                  </View>
                  {selectedItem.affinity && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Affinity:</Text>
                      <Text style={styles.infoValue}>{selectedItem.affinity}</Text>
                    </View>
                  )}
                </View>

                {selectedItem.canUpgrade && selectedItem.currentLevel < selectedItem.maxLevel && (
                  <TouchableOpacity
                    style={styles.upgradeButton}
                    onPress={() => handleUpgradeItem(selectedItem)}
                  >
                    <Ionicons name="arrow-up" size={20} color="#fff" />
                    <Text style={styles.upgradeButtonText}>
                      Upgrade to +{selectedItem.currentLevel + 1}
                    </Text>
                  </TouchableOpacity>
                )}

                {selectedItem.currentLevel >= selectedItem.maxLevel && (
                  <View style={styles.maxLevelContainer}>
                    <Ionicons name="star" size={20} color="#D4AF37" />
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

  const renderMaterialsModal = () => (
    <Modal
      visible={showMaterials}
      transparent
      animationType="fade"
      onRequestClose={() => setShowMaterials(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Smithing Materials</Text>
            <TouchableOpacity onPress={() => setShowMaterials(false)}>
              <Ionicons name="close" size={24} color="#D4AF37" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {SMITHING_MATERIALS.map((material) => (
              <View key={material.id} style={styles.materialItem}>
                <View style={[styles.materialIcon, { backgroundColor: getRarityColor(material.rarity) }]}>
                  <Ionicons name={material.icon as any} size={24} color="#fff" />
                </View>
                <View style={styles.materialDetails}>
                  <Text style={[styles.materialName, { color: getRarityColor(material.rarity) }]}>
                    {material.name}
                  </Text>
                  <Text style={styles.materialDescription}>{material.description}</Text>
                  <View style={styles.materialQuantityContainer}>
                    <Text style={styles.materialQuantityLabel}>Owned: </Text>
                    <Text style={styles.materialQuantityValue}>{material.quantity}</Text>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderEquipmentItem = ({ item }: { item: UpgradeableItem }) => (
    <TouchableOpacity
      style={[
        styles.equipmentItem,
        item.equipped && styles.equippedItem
      ]}
      onPress={() => handleItemPress(item)}
    >
      <View style={[styles.itemIcon, { backgroundColor: getUpgradePathColor(item.upgradePath) }]}>
        <Ionicons name={item.icon as any} size={24} color="#fff" />
        {item.equipped && (
          <View style={styles.equippedBadge}>
            <Ionicons name="checkmark" size={12} color="#28c04c" />
          </View>
        )}
      </View>

      <View style={styles.itemInfo}>
        <Text style={[styles.itemName, { color: getUpgradePathColor(item.upgradePath) }]}>
          {item.name}
        </Text>
        <Text style={styles.itemType}>
          {item.type.charAt(0).toUpperCase() + item.type.slice(1)} • {item.upgradePath} path
        </Text>
        
        <View style={styles.itemStats}>
          {Object.entries(item.stats).slice(0, 2).map(([stat, value]) => (
            <Text key={stat} style={styles.itemStat}>
              {stat.charAt(0).toUpperCase() + stat.slice(1)}: {value}
            </Text>
          ))}
        </View>
      </View>

      <View style={styles.itemUpgrade}>
        <Text style={styles.itemLevel}>+{item.currentLevel}</Text>
        <Text style={styles.itemMaxLevel}>/{item.maxLevel}</Text>
        {item.canUpgrade && item.currentLevel < item.maxLevel && (
          <Ionicons name="arrow-up-circle" size={20} color="#28c04c" />
        )}
        {item.currentLevel >= item.maxLevel && (
          <Ionicons name="star" size={20} color="#D4AF37" />
        )}
      </View>
    </TouchableOpacity>
  );

  const totalMaterials = SMITHING_MATERIALS.reduce((sum, mat) => sum + mat.quantity, 0);
  const upgradeableCount = UPGRADEABLE_ITEMS.filter(item => item.canUpgrade && item.currentLevel < item.maxLevel).length;

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20smithing%20forge&aspect=9:16&seed=smithing' }}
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
          <Text style={styles.title}>SMITHING</Text>
          <TouchableOpacity
            style={styles.materialsButton}
            onPress={() => setShowMaterials(true)}
          >
            <Ionicons name="construct" size={24} color="#D4AF37" />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{UPGRADEABLE_ITEMS.length}</Text>
            <Text style={styles.statLabel}>Equipment</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{upgradeableCount}</Text>
            <Text style={styles.statLabel}>Upgradeable</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{totalMaterials}</Text>
            <Text style={styles.statLabel}>Materials</Text>
          </View>
        </View>

        {/* Category Filter */}
        <View style={styles.categoriesContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {['all', 'weapon', 'armor', 'shield'].map((category) => (
              <TouchableOpacity
                key={category}
                style={[
                  styles.categoryTab,
                  selectedCategory === category && styles.categoryTabActive
                ]}
                onPress={() => setSelectedCategory(category as any)}
              >
                <Text style={[
                  styles.categoryTabText,
                  selectedCategory === category && styles.categoryTabTextActive
                ]}>
                  {category === 'all' ? 'All Items' : category.charAt(0).toUpperCase() + category.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Equipment List */}
        <FlatList
          data={filteredItems}
          renderItem={renderEquipmentItem}
          keyExtractor={(item) => item.id}
          style={styles.equipmentList}
          showsVerticalScrollIndicator={false}
        />

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={() => setShowMaterials(true)}>
            <Ionicons name="construct" size={20} color="#A89968" />
            <Text style={styles.actionText}>Materials</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="hammer" size={20} color="#A89968" />
            <Text style={styles.actionText}>Repair All</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="sparkles" size={20} color="#A89968" />
            <Text style={styles.actionText}>Ashes of War</Text>
          </TouchableOpacity>
        </View>

        {renderUpgradeModal()}
        {renderMaterialsModal()}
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
  materialsButton: {
    padding: 8,
  },
  statsContainer: {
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
  categoriesContainer: {
    marginBottom: 16,
  },
  categoryTab: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    paddingHorizontal: 16,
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
  },
  categoryTabTextActive: {
    color: '#000',
  },
  equipmentList: {
    flex: 1,
    marginBottom: 16,
  },
  equipmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  equippedItem: {
    borderColor: '#28c04c',
    borderWidth: 2,
  },
  itemIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    position: 'relative',
  },
  equippedBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#28c04c',
    borderRadius: 8,
    width: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  itemType: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 8,
  },
  itemStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  itemStat: {
    fontSize: 11,
    color: '#D4AF37',
    marginRight: 12,
    marginBottom: 2,
  },
  itemUpgrade: {
    alignItems: 'center',
  },
  itemLevel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  itemMaxLevel: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 4,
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
  actionText: {
    color: '#A89968',
    fontSize: 12,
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  modalContent: {
    flex: 1,
  },
  itemIconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  itemIconLarge: {
    width: 80,
    height: 80,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  upgradePathText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  currentStatsContainer: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statItem: {
    width: '33%',
    alignItems: 'center',
    marginBottom: 12,
  },
  statName: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  upgradePreviewContainer: {
    backgroundColor: 'rgba(40, 192, 76, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#28c04c',
  },
  statComparison: {
    alignItems: 'center',
  },
  statBonus: {
    fontSize: 12,
    color: '#28c04c',
    fontWeight: 'bold',
  },
  upgradeRequirementsContainer: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  materialRequirement: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  materialIcon: {
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  materialInfo: {
    flex: 1,
  },
  materialName: {
    fontSize: 14,
    color: '#D4AF37',
    fontWeight: 'bold',
  },
  materialQuantity: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  statRequirementsContainer: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  requirementsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  requirementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  requirementStat: {
    fontSize: 14,
    color: '#A89968',
  },
  requirementPlayerStat: {
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  upgradeInfo: {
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
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#28c04c',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  upgradeButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 8,
  },
  maxLevelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  maxLevelText: {
    fontSize: 16,
    color: '#D4AF37',
    marginLeft: 8,
  },
  materialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  materialDetails: {
    flex: 1,
    marginLeft: 12,
  },
  materialDescription: {
    fontSize: 12,
    color: '#A89968',
    marginVertical: 4,
    lineHeight: 16,
  },
  materialQuantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  materialQuantityLabel: {
    fontSize: 12,
    color: '#A89968',
  },
  materialQuantityValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  errorText: {
    color: '#c02d28',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
});
