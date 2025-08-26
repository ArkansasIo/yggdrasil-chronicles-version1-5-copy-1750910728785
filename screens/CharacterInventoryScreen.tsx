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
import { ItemRarity, WeaponType, ArmorType } from '../types/gameTypes';

interface InventoryItem {
  id: string;
  name: string;
  type: 'weapon' | 'armor' | 'consumable' | 'material' | 'key';
  rarity: ItemRarity;
  quantity: number;
  description: string;
  value: number;
  weight: number;
  icon: string;
}

export default function CharacterInventoryScreen() {
  const navigation = useNavigation();
  const { player, updatePlayerResources } = useGameContext();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [showItemModal, setShowItemModal] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'rarity' | 'type' | 'value'>('name');

  // Sample inventory data - in a real game, this would come from player.inventory
  const sampleInventory: InventoryItem[] = [
    {
      id: 'longsword-1',
      name: 'Longsword +3',
      type: 'weapon',
      rarity: ItemRarity.RARE,
      quantity: 1,
      description: 'A well-balanced sword. Enhanced to +3 with smithing stones.',
      value: 500,
      weight: 3.5,
      icon: 'sword',
    },
    {
      id: 'knight-helm',
      name: 'Knight Helm',
      type: 'armor',
      rarity: ItemRarity.UNCOMMON,
      quantity: 1,
      description: 'Standard issue helm for knights. Provides good protection.',
      value: 200,
      weight: 2.1,
      icon: 'shield',
    },
    {
      id: 'crimson-tears',
      name: 'Flask of Crimson Tears',
      type: 'consumable',
      rarity: ItemRarity.COMMON,
      quantity: 14,
      description: 'Sacred flask that restores HP. Cannot be dropped.',
      value: 0,
      weight: 0.1,
      icon: 'flask',
    },
    {
      id: 'rune-arc',
      name: 'Rune Arc',
      type: 'consumable',
      rarity: ItemRarity.EPIC,
      quantity: 3,
      description: 'Grants the blessing of an equipped Great Rune.',
      value: 1000,
      weight: 0.0,
      icon: 'star',
    },
    {
      id: 'smithing-stone-1',
      name: 'Smithing Stone [1]',
      type: 'material',
      rarity: ItemRarity.COMMON,
      quantity: 12,
      description: 'Stone used for weapon reinforcement. Strengthens weapons to +3.',
      value: 50,
      weight: 0.1,
      icon: 'diamond',
    },
    {
      id: 'grave-glovewort-1',
      name: 'Grave Glovewort [1]',
      type: 'material',
      rarity: ItemRarity.COMMON,
      quantity: 8,
      description: 'Spirit tuning material. Strengthens spirit ashes.',
      value: 25,
      weight: 0.1,
      icon: 'leaf',
    },
    {
      id: 'lantern',
      name: 'Lantern',
      type: 'key',
      rarity: ItemRarity.COMMON,
      quantity: 1,
      description: 'Provides light in dark places. Essential for exploration.',
      value: 100,
      weight: 0.5,
      icon: 'bulb',
    },
  ];

  const categories = [
    { id: 'all', name: 'All Items', icon: 'grid' },
    { id: 'weapon', name: 'Weapons', icon: 'sword' },
    { id: 'armor', name: 'Armor', icon: 'shield' },
    { id: 'consumable', name: 'Consumables', icon: 'flask' },
    { id: 'material', name: 'Materials', icon: 'construct' },
    { id: 'key', name: 'Key Items', icon: 'key' },
  ];

  const getRarityColor = (rarity: ItemRarity) => {
    switch (rarity) {
      case ItemRarity.COMMON: return '#9D9D9D';
      case ItemRarity.UNCOMMON: return '#1EFF00';
      case ItemRarity.RARE: return '#0070DD';
      case ItemRarity.EPIC: return '#A335EE';
      case ItemRarity.LEGENDARY: return '#FF8000';
      case ItemRarity.MYTHIC: return '#E6CC80';
      case ItemRarity.ARTIFACT: return '#E5CC80';
      default: return '#9D9D9D';
    }
  };

  const filteredItems = sampleInventory
    .filter(item => selectedCategory === 'all' || item.type === selectedCategory)
    .sort((a, b) => {
      switch (sortBy) {
        case 'name': return a.name.localeCompare(b.name);
        case 'rarity': 
          const rarityOrder = [ItemRarity.COMMON, ItemRarity.UNCOMMON, ItemRarity.RARE, ItemRarity.EPIC, ItemRarity.LEGENDARY, ItemRarity.MYTHIC, ItemRarity.ARTIFACT];
          return rarityOrder.indexOf(b.rarity) - rarityOrder.indexOf(a.rarity);
        case 'type': return a.type.localeCompare(b.type);
        case 'value': return b.value - a.value;
        default: return 0;
      }
    });

  const totalWeight = sampleInventory.reduce((sum, item) => sum + (item.weight * item.quantity), 0);
  const totalValue = sampleInventory.reduce((sum, item) => sum + (item.value * item.quantity), 0);

  const handleItemPress = (item: InventoryItem) => {
    setSelectedItem(item);
    setShowItemModal(true);
  };

  const handleUseItem = (item: InventoryItem) => {
    if (!player) return;

    if (item.type === 'consumable') {
      switch (item.id) {
        case 'crimson-tears':
          if (player.resources.health >= player.resources.maxHealth) {
            toast.error('HP is already full');
            return;
          }
          // Restore health
          const healAmount = Math.floor(player.resources.maxHealth * 0.6);
          const newHealth = Math.min(player.resources.health + healAmount, player.resources.maxHealth);
          updatePlayerResources({ health: newHealth });
          toast.success(`Restored ${newHealth - player.resources.health} HP`);
          break;
        case 'rune-arc':
          toast.success('Great Rune activated! Blessing received.');
          break;
        default:
          toast.success(`Used ${item.name}`);
      }
    } else {
      toast.error('This item cannot be used');
    }
    setShowItemModal(false);
  };

  const handleSellItem = (item: InventoryItem) => {
    if (!player) return;

    if (item.type === 'key' || item.id === 'crimson-tears') {
      toast.error('This item cannot be sold');
      return;
    }

    const sellValue = Math.floor(item.value * 0.5);
    updatePlayerResources({ runes: player.resources.runes + sellValue });
    toast.success(`Sold ${item.name} for ${sellValue} runes`);
    setShowItemModal(false);
  };

  const renderItemModal = () => (
    <Modal
      visible={showItemModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowItemModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {selectedItem && (
            <>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: getRarityColor(selectedItem.rarity) }]}>
                  {selectedItem.name}
                </Text>
                <TouchableOpacity onPress={() => setShowItemModal(false)}>
                  <Ionicons name="close" size={24} color="#D4AF37" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalContent}>
                <View style={styles.itemIconContainer}>
                  <View style={[styles.itemIconLarge, { backgroundColor: getRarityColor(selectedItem.rarity) }]}>
                    <Ionicons name={selectedItem.icon as any} size={40} color="#fff" />
                  </View>
                  <Text style={[styles.itemRarity, { color: getRarityColor(selectedItem.rarity) }]}>
                    {selectedItem.rarity}
                  </Text>
                </View>

                <Text style={styles.itemDescription}>{selectedItem.description}</Text>

                <View style={styles.itemStats}>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Type</Text>
                    <Text style={styles.statValue}>{selectedItem.type.charAt(0).toUpperCase() + selectedItem.type.slice(1)}</Text>
                  </View>
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Quantity</Text>
                    <Text style={styles.statValue}>{selectedItem.quantity}</Text>
                  </View>
                  {selectedItem.value > 0 && (
                    <View style={styles.statRow}>
                      <Text style={styles.statLabel}>Value</Text>
                      <Text style={styles.statValue}>{selectedItem.value} runes</Text>
                    </View>
                  )}
                  <View style={styles.statRow}>
                    <Text style={styles.statLabel}>Weight</Text>
                    <Text style={styles.statValue}>{selectedItem.weight}</Text>
                  </View>
                </View>

                <View style={styles.itemActions}>
                  {selectedItem.type === 'consumable' && (
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleUseItem(selectedItem)}
                    >
                      <Ionicons name="medical" size={20} color="#000" />
                      <Text style={styles.actionButtonText}>Use</Text>
                    </TouchableOpacity>
                  )}
                  
                  {selectedItem.type !== 'key' && selectedItem.id !== 'crimson-tears' && (
                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: '#c02d28' }]}
                      onPress={() => handleSellItem(selectedItem)}
                    >
                      <FontAwesome5 name="coins" size={16} color="#fff" />
                      <Text style={[styles.actionButtonText, { color: '#fff' }]}>
                        Sell ({Math.floor(selectedItem.value * 0.5)})
                      </Text>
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

  const renderInventoryItem = ({ item }: { item: InventoryItem }) => (
    <TouchableOpacity
      style={styles.inventoryItem}
      onPress={() => handleItemPress(item)}
    >
      <View style={[styles.itemIcon, { backgroundColor: getRarityColor(item.rarity) }]}>
        <Ionicons name={item.icon as any} size={24} color="#fff" />
        {item.quantity > 1 && (
          <View style={styles.quantityBadge}>
            <Text style={styles.quantityText}>{item.quantity}</Text>
          </View>
        )}
      </View>

      <View style={styles.itemInfo}>
        <Text style={[styles.itemName, { color: getRarityColor(item.rarity) }]}>
          {item.name}
        </Text>
        <Text style={styles.itemType}>
          {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
        </Text>
        {item.value > 0 && (
          <Text style={styles.itemValue}>{item.value} runes</Text>
        )}
      </View>

      <View style={styles.itemWeight}>
        <Text style={styles.weightText}>{(item.weight * item.quantity).toFixed(1)}</Text>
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
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20treasure%20room&aspect=9:16&seed=inventory' }}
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
          <Text style={styles.title}>INVENTORY</Text>
          <TouchableOpacity style={styles.sortButton}>
            <Ionicons name="filter" size={24} color="#D4AF37" />
          </TouchableOpacity>
        </View>

        {/* Inventory Stats */}
        <View style={styles.inventoryStats}>
          <View style={styles.statContainer}>
            <Text style={styles.statLabel}>Items</Text>
            <Text style={styles.statValue}>{sampleInventory.length}</Text>
          </View>
          <View style={styles.statContainer}>
            <Text style={styles.statLabel}>Weight</Text>
            <Text style={styles.statValue}>{totalWeight.toFixed(1)}</Text>
          </View>
          <View style={styles.statContainer}>
            <Text style={styles.statLabel}>Value</Text>
            <Text style={styles.statValue}>{totalValue.toLocaleString()}</Text>
          </View>
        </View>

        {/* Category Tabs */}
        <View style={styles.categoriesContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {categories.map((category) => (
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

        {/* Sort Options */}
        <View style={styles.sortContainer}>
          <Text style={styles.sortLabel}>Sort by:</Text>
          {['name', 'rarity', 'type', 'value'].map((sort) => (
            <TouchableOpacity
              key={sort}
              style={[
                styles.sortOption,
                sortBy === sort && styles.sortOptionActive
              ]}
              onPress={() => setSortBy(sort as any)}
            >
              <Text style={[
                styles.sortOptionText,
                sortBy === sort && styles.sortOptionTextActive
              ]}>
                {sort.charAt(0).toUpperCase() + sort.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Inventory List */}
        <FlatList
          data={filteredItems}
          renderItem={renderInventoryItem}
          keyExtractor={(item) => item.id}
          style={styles.inventoryList}
          showsVerticalScrollIndicator={false}
        />

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="trash" size={20} color="#c02d28" />
            <Text style={[styles.actionButtonText, { color: '#c02d28' }]}>Discard</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <FontAwesome5 name="coins" size={16} color="#D4AF37" />
            <Text style={styles.actionButtonText}>Sell All</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="organize" size={20} color="#A89968" />
            <Text style={styles.actionButtonText}>Auto-Sort</Text>
          </TouchableOpacity>
        </View>

        {renderItemModal()}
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
  sortButton: {
    padding: 8,
  },
  inventoryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  statContainer: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 4,
  },
  statValue: {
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
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sortLabel: {
    color: '#A89968',
    fontSize: 12,
    marginRight: 8,
  },
  sortOption: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
  },
  sortOptionActive: {
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
  },
  sortOptionText: {
    color: '#A89968',
    fontSize: 10,
  },
  sortOptionTextActive: {
    color: '#D4AF37',
  },
  inventoryList: {
    flex: 1,
    marginBottom: 16,
  },
  inventoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  itemIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    position: 'relative',
  },
  quantityBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#c02d28',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  itemType: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 2,
  },
  itemValue: {
    fontSize: 12,
    color: '#D4AF37',
  },
  itemWeight: {
    alignItems: 'flex-end',
  },
  weightText: {
    fontSize: 12,
    color: '#A89968',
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
  itemRarity: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemDescription: {
    fontSize: 14,
    color: '#A89968',
    lineHeight: 20,
    marginBottom: 16,
    textAlign: 'center',
  },
  itemStats: {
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
  itemActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  errorText: {
    color: '#c02d28',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
});
