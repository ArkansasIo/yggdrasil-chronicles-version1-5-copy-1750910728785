import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Modal,
  Pressable,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { toast } from 'sonner-native';
import { useGameContext } from '../context/GameContext';
import { EquipmentSlot, ItemRarity } from '../types/gameTypes';

export default function CharacterEquipmentScreen() {
  const navigation = useNavigation();
  const { player, updatePlayerStats } = useGameContext();
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [showEquipModal, setShowEquipModal] = useState(false);

  // Sample equipment data (in a real game, this would come from player inventory)
  const sampleEquipment = {
    [EquipmentSlot.HEAD]: {
      id: 'helm-001',
      name: 'Knight\'s Helm',
      rarity: ItemRarity.UNCOMMON,
      defense: { physical: 15, magic: 8 },
      image: 'https://api.a0.dev/assets/image?text=Knight%20helmet&aspect=1:1&seed=helm'
    },
    [EquipmentSlot.CHEST]: {
      id: 'armor-001',
      name: 'Chainmail Hauberk',
      rarity: ItemRarity.RARE,
      defense: { physical: 35, magic: 12 },
      image: 'https://api.a0.dev/assets/image?text=Chainmail%20armor&aspect=1:1&seed=chain'
    },
    [EquipmentSlot.RIGHT_HAND_1]: {
      id: 'sword-001',
      name: 'Longsword +3',
      rarity: ItemRarity.EPIC,
      damage: 150,
      scaling: { strength: 'B', dexterity: 'C' },
      image: 'https://api.a0.dev/assets/image?text=Fantasy%20longsword&aspect=1:1&seed=sword'
    },
    [EquipmentSlot.LEFT_HAND_1]: {
      id: 'shield-001',
      name: 'Iron Kite Shield',
      rarity: ItemRarity.COMMON,
      defense: { physical: 45, magic: 20 },
      image: 'https://api.a0.dev/assets/image?text=Kite%20shield&aspect=1:1&seed=shield'
    },
  };

  const equipmentSlots = [
    { slot: EquipmentSlot.HEAD, name: 'Head', position: { top: 10, left: '50%', marginLeft: -25 } },
    { slot: EquipmentSlot.CHEST, name: 'Chest', position: { top: 70, left: '50%', marginLeft: -25 } },
    { slot: EquipmentSlot.ARMS, name: 'Arms', position: { top: 70, left: '25%', marginLeft: -25 } },
    { slot: EquipmentSlot.LEGS, name: 'Legs', position: { top: 130, left: '50%', marginLeft: -25 } },
    { slot: EquipmentSlot.RIGHT_HAND_1, name: 'Right Hand', position: { top: 90, right: '10%' } },
    { slot: EquipmentSlot.LEFT_HAND_1, name: 'Left Hand', position: { top: 90, left: '10%' } },
    { slot: EquipmentSlot.TALISMAN_1, name: 'Talisman 1', position: { bottom: 100, right: '5%' } },
    { slot: EquipmentSlot.TALISMAN_2, name: 'Talisman 2', position: { bottom: 70, right: '5%' } },
    { slot: EquipmentSlot.TALISMAN_3, name: 'Talisman 3', position: { bottom: 40, right: '5%' } },
    { slot: EquipmentSlot.TALISMAN_4, name: 'Talisman 4', position: { bottom: 10, right: '5%' } },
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

  const handleSlotPress = (slot: EquipmentSlot) => {
    setSelectedSlot(slot);
    setShowEquipModal(true);
  };

  const handleEquip = (item: any) => {
    toast.success(`Equipped ${item.name}`);
    setShowEquipModal(false);
    setSelectedSlot(null);
  };

  const handleUnequip = (slot: EquipmentSlot) => {
    toast.success('Item unequipped');
  };

  const renderEquipmentSlot = (slotData: any) => {
    const equipped = sampleEquipment[slotData.slot as keyof typeof sampleEquipment];
    
    return (
      <TouchableOpacity
        key={slotData.slot}
        style={[styles.equipmentSlot, slotData.position]}
        onPress={() => handleSlotPress(slotData.slot)}
      >
        {equipped ? (
          <ImageBackground
            source={{ uri: equipped.image }}
            style={styles.equippedItem}
            imageStyle={{ borderRadius: 8 }}
          >
            <View style={[styles.rarityBorder, { borderColor: getRarityColor(equipped.rarity) }]} />
          </ImageBackground>
        ) : (
          <View style={styles.emptySlot}>
            <Ionicons name="add" size={24} color="#666" />
          </View>
        )}
        <Text style={styles.slotLabel}>{slotData.name}</Text>
      </TouchableOpacity>
    );
  };

  const renderEquipModal = () => (
    <Modal
      visible={showEquipModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowEquipModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Equipment for {selectedSlot}</Text>
            <TouchableOpacity onPress={() => setShowEquipModal(false)}>
              <Ionicons name="close" size={24} color="#D4AF37" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* Sample inventory items */}
            {[1, 2, 3].map((i) => (
              <TouchableOpacity
                key={i}
                style={styles.inventoryItem}
                onPress={() => handleEquip({ name: `Item ${i}` })}
              >
                <ImageBackground
                  source={{ uri: `https://api.a0.dev/assets/image?text=Equipment%20item%20${i}&aspect=1:1&seed=${i}` }}
                  style={styles.itemIcon}
                  imageStyle={{ borderRadius: 6 }}
                />
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>Sample Equipment {i}</Text>
                  <Text style={styles.itemStats}>+{10 + i * 5} Defense</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#D4AF37" />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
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
      source={{ uri: 'https://api.a0.dev/assets/image?text=Dark%20fantasy%20armory&aspect=9:16&seed=armory' }}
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
          <Text style={styles.title}>EQUIPMENT & ARMAMENTS</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Equipment Layout */}
        <View style={styles.equipmentContainer}>
          <View style={styles.characterModel}>
            <ImageBackground
              source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20character%20silhouette&aspect=1:2&seed=character' }}
              style={styles.characterSilhouette}
              imageStyle={{ opacity: 0.3 }}
            >
              {equipmentSlots.map(renderEquipmentSlot)}
            </ImageBackground>
          </View>
        </View>

        {/* Equipment Stats Summary */}
        <View style={styles.statsContainer}>
          <Text style={styles.statsTitle}>Equipment Stats</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Physical Defense</Text>
              <Text style={styles.statValue}>125</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Magic Defense</Text>
              <Text style={styles.statValue}>65</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Attack Power</Text>
              <Text style={styles.statValue}>180</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Equipment Load</Text>
              <Text style={styles.statValue}>24.5 / 45.0</Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="swap-horizontal" size={20} color="#A89968" />
            <Text style={styles.actionText}>Quick Swap</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="albums" size={20} color="#A89968" />
            <Text style={styles.actionText}>Loadouts</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="stats-chart" size={20} color="#A89968" />
            <Text style={styles.actionText}>Compare</Text>
          </TouchableOpacity>
        </View>

        {renderEquipModal()}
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
  equipmentContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  characterModel: {
    width: '100%',
    height: 400,
    position: 'relative',
  },
  characterSilhouette: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  equipmentSlot: {
    position: 'absolute',
    width: 50,
    height: 50,
    alignItems: 'center',
  },
  equippedItem: {
    width: 50,
    height: 50,
    borderRadius: 8,
    overflow: 'hidden',
  },
  rarityBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 2,
    borderRadius: 8,
  },
  emptySlot: {
    width: 50,
    height: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#666',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  slotLabel: {
    color: '#A89968',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 4,
  },
  statsContainer: {
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginVertical: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statItem: {
    width: '50%',
    paddingVertical: 8,
  },
  statLabel: {
    color: '#A89968',
    fontSize: 12,
  },
  statValue: {
    color: '#D4AF37',
    fontSize: 16,
    fontWeight: 'bold',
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
  inventoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginVertical: 4,
    backgroundColor: 'rgba(30, 30, 30, 0.7)',
    borderRadius: 8,
  },
  itemIcon: {
    width: 40,
    height: 40,
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    color: '#D4AF37',
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemStats: {
    color: '#A89968',
    fontSize: 12,
  },
  errorText: {
    color: '#c02d28',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
});
