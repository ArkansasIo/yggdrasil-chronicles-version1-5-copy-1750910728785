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

interface Faction {
  id: string;
  name: string;
  description: string;
  type: 'Major' | 'Minor' | 'Merchant' | 'Religious' | 'Military' | 'Criminal';
  region: WorldRegion;
  headquarters: string;
  leader: string;
  reputation: number;
  maxReputation: number;
  standing: 'Hostile' | 'Unfriendly' | 'Neutral' | 'Friendly' | 'Allied' | 'Exalted';
  benefits: FactionBenefit[];
  conflicts: string[];
  allies: string[];
  questlines: FactionQuest[];
  merchants: FactionMerchant[];
  rewards: FactionReward[];
  lore: string;
  requirements: string;
  joinable: boolean;
  icon: string;
}

interface FactionBenefit {
  name: string;
  description: string;
  requiredStanding: string;
  type: 'Discount' | 'Access' | 'Service' | 'Ability' | 'Item';
  value?: number;
}

interface FactionQuest {
  id: string;
  name: string;
  description: string;
  completed: boolean;
  reputationReward: number;
  requirements: string;
}

interface FactionMerchant {
  name: string;
  location: string;
  specialties: string[];
  discountPercent: number;
  uniqueItems: string[];
}

interface FactionReward {
  item: string;
  type: 'Weapon' | 'Armor' | 'Talisman' | 'Spell' | 'Title' | 'Consumable';
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Unique';
  requiredStanding: string;
  obtained: boolean;
}

const FACTIONS: Faction[] = [
  {
    id: 'roundtable_hold',
    name: 'Roundtable Hold',
    description: 'The sacred gathering place of Tarnished warriors seeking to become Elden Lord.',
    type: 'Major',
    region: WorldRegion.LANDS_BETWEEN,
    headquarters: 'Roundtable Hold',
    leader: 'Gideon Ofnir, the All-Knowing',
    reputation: 750,
    maxReputation: 1000,
    standing: 'Allied',
    benefits: [
      {
        name: 'Spirit Tuning',
        description: 'Access to Roderika\'s spirit ash upgrade services',
        requiredStanding: 'Neutral',
        type: 'Service',
      },
      {
        name: 'Weapon Enhancement',
        description: 'Master Hewg\'s weapon smithing services',
        requiredStanding: 'Neutral',
        type: 'Service',
      },
      {
        name: 'Safe Harbor',
        description: 'Complete protection and rest at Roundtable Hold',
        requiredStanding: 'Friendly',
        type: 'Access',
      },
      {
        name: 'Tarnished Brotherhood',
        description: '+10% experience gain from all sources',
        requiredStanding: 'Allied',
        type: 'Ability',
        value: 10,
      },
    ],
    conflicts: ['Volcano Manor'],
    allies: ['Golden Order Fundamentalists', 'Carian Royal Family'],
    questlines: [
      {
        id: 'finger_reader',
        name: 'Guidance of Grace',
        description: 'Follow the guidance of the Two Fingers',
        completed: true,
        reputationReward: 100,
        requirements: 'Reach Roundtable Hold',
      },
      {
        id: 'elden_lord_path',
        name: 'Path to Elden Lord',
        description: 'Gather Great Runes and seek the Elden Ring',
        completed: false,
        reputationReward: 500,
        requirements: 'Defeat demigods',
      },
    ],
    merchants: [
      {
        name: 'Twin Maiden Husks',
        location: 'Roundtable Hold',
        specialties: ['General Goods', 'Consumables'],
        discountPercent: 5,
        uniqueItems: ['Stonesword Key', 'Lantern'],
      },
    ],
    rewards: [
      {
        item: 'Roundtable Knight Armor',
        type: 'Armor',
        rarity: 'Epic',
        requiredStanding: 'Allied',
        obtained: false,
      },
      {
        item: 'Tarnished Champion',
        type: 'Title',
        rarity: 'Legendary',
        requiredStanding: 'Exalted',
        obtained: false,
      },
    ],
    lore: 'A mystical realm that serves as a safe haven for Tarnished warriors on their journey to become Elden Lord.',
    requirements: 'Become Tarnished',
    joinable: true,
    icon: 'shield-checkmark',
  },
  {
    id: 'volcano_manor',
    name: 'Volcano Manor',
    description: 'A secretive organization of assassins led by Lady Tanith, serving Lord Rykard.',
    type: 'Criminal',
    region: WorldRegion.ALTUS_PLATEAU,
    headquarters: 'Volcano Manor',
    leader: 'Lady Tanith',
    reputation: 250,
    maxReputation: 1000,
    standing: 'Friendly',
    benefits: [
      {
        name: 'Assassination Contracts',
        description: 'Access to lucrative assassination missions',
        requiredStanding: 'Neutral',
        type: 'Service',
      },
      {
        name: 'Serpent\'s Bounty',
        description: '15% bonus runes from assassinations',
        requiredStanding: 'Friendly',
        type: 'Ability',
        value: 15,
      },
      {
        name: 'Manor Privileges',
        description: 'Free rest and services at Volcano Manor',
        requiredStanding: 'Allied',
        type: 'Access',
      },
    ],
    conflicts: ['Roundtable Hold', 'Golden Order Fundamentalists'],
    allies: ['Recusants'],
    questlines: [
      {
        id: 'tanith_invitation',
        name: 'Lady Tanith\'s Invitation',
        description: 'Accept Lady Tanith\'s invitation to the manor',
        completed: true,
        reputationReward: 50,
        requirements: 'Reach Volcano Manor',
      },
      {
        id: 'assassination_contracts',
        name: 'Recusant Contracts',
        description: 'Complete assassination contracts for the manor',
        completed: false,
        reputationReward: 200,
        requirements: 'Join Volcano Manor',
      },
    ],
    merchants: [
      {
        name: 'Patches',
        location: 'Volcano Manor',
        specialties: ['Rare Items', 'Information'],
        discountPercent: 10,
        uniqueItems: ['Margit\'s Shackle', 'Stonesword Key'],
      },
    ],
    rewards: [
      {
        item: 'Serpent-Hunter',
        type: 'Weapon',
        rarity: 'Legendary',
        requiredStanding: 'Allied',
        obtained: false,
      },
      {
        item: 'Recusant',
        type: 'Title',
        rarity: 'Epic',
        requiredStanding: 'Friendly',
        obtained: true,
      },
    ],
    lore: 'A family of assassins operating from the heart of Mt. Gelmir, seeking to devour the gods themselves.',
    requirements: 'Receive invitation from Lady Tanith',
    joinable: true,
    icon: 'flame',
  },
  {
    id: 'academy_lucaria',
    name: 'Raya Lucaria Academy',
    description: 'The premier institution of glintstone sorcery in the Lands Between.',
    type: 'Religious',
    region: WorldRegion.LIURNIA,
    headquarters: 'Raya Lucaria Academy',
    leader: 'Rennala, Queen of the Full Moon',
    reputation: 300,
    maxReputation: 1000,
    standing: 'Friendly',
    benefits: [
      {
        name: 'Academy Library',
        description: 'Access to advanced sorcery research and spells',
        requiredStanding: 'Neutral',
        type: 'Access',
      },
      {
        name: 'Glintstone Mastery',
        description: '+20% magic damage and -10% FP costs',
        requiredStanding: 'Allied',
        type: 'Ability',
        value: 20,
      },
      {
        name: 'Scholar\'s Privilege',
        description: '25% discount on all sorceries and catalysts',
        requiredStanding: 'Friendly',
        type: 'Discount',
        value: 25,
      },
    ],
    conflicts: ['Golden Order Fundamentalists'],
    allies: ['Carian Royal Family'],
    questlines: [
      {
        id: 'academy_gate_key',
        name: 'Academy Admission',
        description: 'Obtain an Academy Glintstone Key',
        completed: true,
        reputationReward: 100,
        requirements: 'Find Academy Glintstone Key',
      },
      {
        id: 'rennala_rebirth',
        name: 'Rennala\'s Rebirth',
        description: 'Assist Rennala with her rebirth studies',
        completed: false,
        reputationReward: 300,
        requirements: 'Defeat Rennala',
      },
    ],
    merchants: [
      {
        name: 'Sorceress Sellen',
        location: 'Academy of Raya Lucaria',
        specialties: ['Glintstone Sorceries', 'Catalysts'],
        discountPercent: 15,
        uniqueItems: ['Glintstone Pebble', 'Scholar\'s Shield'],
      },
    ],
    rewards: [
      {
        item: 'Raya Lucaria Uniform',
        type: 'Armor',
        rarity: 'Rare',
        requiredStanding: 'Friendly',
        obtained: true,
      },
      {
        item: 'Academy Scholar',
        type: 'Title',
        rarity: 'Epic',
        requiredStanding: 'Allied',
        obtained: false,
      },
    ],
    lore: 'Once the most prestigious magical institution, now isolated and led by the grief-stricken Queen Rennala.',
    requirements: 'Academy Glintstone Key',
    joinable: true,
    icon: 'library',
  },
  {
    id: 'golden_order',
    name: 'Golden Order Fundamentalists',
    description: 'Orthodox followers of the Erdtree and the Golden Order\'s teachings.',
    type: 'Religious',
    region: WorldRegion.LEYNDELL,
    headquarters: 'Erdtree Sanctuary',
    leader: 'Brother Corhyn',
    reputation: 400,
    maxReputation: 1000,
    standing: 'Friendly',
    benefits: [
      {
        name: 'Holy Sanctuary',
        description: 'Enhanced healing and protection in churches',
        requiredStanding: 'Neutral',
        type: 'Ability',
      },
      {
        name: 'Divine Blessing',
        description: '+15% holy damage and resistance to death effects',
        requiredStanding: 'Allied',
        type: 'Ability',
        value: 15,
      },
      {
        name: 'Erdtree\'s Grace',
        description: '20% discount on incantations and sacred seals',
        requiredStanding: 'Friendly',
        type: 'Discount',
        value: 20,
      },
    ],
    conflicts: ['Academy of Raya Lucaria', 'Three Fingers'],
    allies: ['Roundtable Hold'],
    questlines: [
      {
        id: 'corhyn_teachings',
        name: 'Brother Corhyn\'s Teachings',
        description: 'Learn the fundamentals of the Golden Order',
        completed: true,
        reputationReward: 150,
        requirements: 'Find Brother Corhyn',
      },
      {
        id: 'perfect_order',
        name: 'The Perfect Order',
        description: 'Discover the true nature of the Golden Order',
        completed: false,
        reputationReward: 400,
        requirements: 'Complete Corhyn\'s questline',
      },
    ],
    merchants: [
      {
        name: 'Brother Corhyn',
        location: 'Various Churches',
        specialties: ['Incantations', 'Sacred Seals'],
        discountPercent: 10,
        uniqueItems: ['Heal', 'Cure Poison'],
      },
    ],
    rewards: [
      {
        item: 'Fundamentalist Robes',
        type: 'Armor',
        rarity: 'Epic',
        requiredStanding: 'Allied',
        obtained: false,
      },
      {
        item: 'True Believer',
        type: 'Title',
        rarity: 'Legendary',
        requiredStanding: 'Exalted',
        obtained: false,
      },
    ],
    lore: 'Devoted scholars who seek to understand and preserve the orthodox teachings of the Golden Order.',
    requirements: 'Faith 15+',
    joinable: true,
    icon: 'sunny',
  },
  {
    id: 'merchants_guild',
    name: 'Merchant\'s Guild',
    description: 'A network of traveling merchants and traders throughout the Lands Between.',
    type: 'Merchant',
    region: WorldRegion.LANDS_BETWEEN,
    headquarters: 'Traveling Caravans',
    leader: 'Merchant Kalé',
    reputation: 600,
    maxReputation: 1000,
    standing: 'Allied',
    benefits: [
      {
        name: 'Trade Network',
        description: 'Access to rare items from distant lands',
        requiredStanding: 'Neutral',
        type: 'Access',
      },
      {
        name: 'Merchant\'s Discount',
        description: '15% discount on all merchant goods',
        requiredStanding: 'Friendly',
        type: 'Discount',
        value: 15,
      },
      {
        name: 'Bulk Pricing',
        description: '25% discount when buying 10+ of the same item',
        requiredStanding: 'Allied',
        type: 'Discount',
        value: 25,
      },
    ],
    conflicts: [],
    allies: ['All Major Factions'],
    questlines: [
      {
        id: 'trade_routes',
        name: 'Establishing Trade Routes',
        description: 'Help merchants establish safe trade routes',
        completed: true,
        reputationReward: 200,
        requirements: 'Purchase from 5 different merchants',
      },
      {
        id: 'rare_goods',
        name: 'Rare Goods Exchange',
        description: 'Facilitate trade in rare and exotic goods',
        completed: false,
        reputationReward: 300,
        requirements: 'Trade 100 rare items',
      },
    ],
    merchants: [
      {
        name: 'Merchant Kalé',
        location: 'Church of Elleh',
        specialties: ['Basic Goods', 'Crafting Materials'],
        discountPercent: 20,
        uniqueItems: ['Crafting Kit', 'Torch'],
      },
      {
        name: 'Isolated Merchant',
        location: 'Various Locations',
        specialties: ['Rare Materials', 'Unique Items'],
        discountPercent: 15,
        uniqueItems: ['Stonesword Key', 'Rainbow Stone'],
      },
    ],
    rewards: [
      {
        item: 'Merchant\'s Travel Pack',
        type: 'Armor',
        rarity: 'Rare',
        requiredStanding: 'Friendly',
        obtained: true,
      },
      {
        item: 'Master Trader',
        type: 'Title',
        rarity: 'Epic',
        requiredStanding: 'Allied',
        obtained: true,
      },
    ],
    lore: 'Nomadic merchants who brave the dangerous roads to bring goods and services to all corners of the realm.',
    requirements: 'Purchase items from merchants',
    joinable: true,
    icon: 'bag',
  },
  {
    id: 'cleanrot_knights',
    name: 'Cleanrot Knights',
    description: 'Elite knights who served Malenia and fight against the Scarlet Rot.',
    type: 'Military',
    region: WorldRegion.CAELID,
    headquarters: 'Elphael, Brace of the Haligtree',
    leader: 'Commander O\'Neil',
    reputation: 0,
    maxReputation: 1000,
    standing: 'Neutral',
    benefits: [
      {
        name: 'Rot Resistance',
        description: '+50% resistance to Scarlet Rot and poison',
        requiredStanding: 'Friendly',
        type: 'Ability',
        value: 50,
      },
      {
        name: 'Cleanrot Equipment',
        description: 'Access to specialized anti-rot equipment',
        requiredStanding: 'Allied',
        type: 'Access',
      },
    ],
    conflicts: ['Scarlet Rot Infected'],
    allies: ['Miquella\'s Followers'],
    questlines: [
      {
        id: 'rot_cleansing',
        name: 'Cleansing the Rot',
        description: 'Help purify areas affected by Scarlet Rot',
        completed: false,
        reputationReward: 300,
        requirements: 'Survive in Caelid for 1 hour',
      },
    ],
    merchants: [],
    rewards: [
      {
        item: 'Cleanrot Armor Set',
        type: 'Armor',
        rarity: 'Legendary',
        requiredStanding: 'Exalted',
        obtained: false,
      },
    ],
    lore: 'Noble knights who sacrificed themselves to contain the spread of Scarlet Rot, maintaining their duty even in death.',
    requirements: 'Prove resistance to Scarlet Rot',
    joinable: false,
    icon: 'shield',
  },
];

export default function WorldFactionsScreen() {
  const navigation = useNavigation();
  const { player } = useGameContext();

  const [selectedFaction, setSelectedFaction] = useState<Faction | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [filterType, setFilterType] = useState<string>('All');
  const [filterStanding, setFilterStanding] = useState<string>('All');

  const getStandingColor = (standing: string) => {
    switch (standing) {
      case 'Hostile': return '#F44336';
      case 'Unfriendly': return '#FF5722';
      case 'Neutral': return '#FF9800';
      case 'Friendly': return '#4CAF50';
      case 'Allied': return '#2196F3';
      case 'Exalted': return '#9C27B0';
      default: return '#666';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Major': return '#FFD700';
      case 'Minor': return '#C0C0C0';
      case 'Merchant': return '#66BB6A';
      case 'Religious': return '#FFA726';
      case 'Military': return '#F44336';
      case 'Criminal': return '#9C27B0';
      default: return '#666';
    }
  };

  const getReputationPercentage = (reputation: number, maxRep: number) => {
    return Math.round((reputation / maxRep) * 100);
  };

  const getBenefitIcon = (type: string) => {
    switch (type) {
      case 'Discount': return 'pricetag';
      case 'Access': return 'key';
      case 'Service': return 'hammer';
      case 'Ability': return 'flash';
      case 'Item': return 'gift';
      default: return 'help';
    }
  };

  const filteredFactions = FACTIONS.filter(faction => {
    const typeMatch = filterType === 'All' || faction.type === filterType;
    const standingMatch = filterStanding === 'All' || faction.standing === filterStanding;
    return typeMatch && standingMatch;
  });

  const handleDonateFaction = (faction: Faction) => {
    if (!player) return;

    Alert.alert(
      'Donate to Faction',
      `Donate runes to improve standing with ${faction.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Donate 1000', onPress: () => Alert.alert('Donated!', 'Reputation increased.') },
        { text: 'Donate 5000', onPress: () => Alert.alert('Donated!', 'Reputation significantly increased.') },
      ]
    );
  };

  const FactionCard = ({ faction }: { faction: Faction }) => (
    <TouchableOpacity
      style={styles.factionCard}
      onPress={() => {
        setSelectedFaction(faction);
        setShowDetailModal(true);
      }}
    >
      <View style={styles.factionHeader}>
        <View style={styles.factionInfo}>
          <View style={styles.factionTitleRow}>
            <Ionicons name={faction.icon as any} size={20} color="#D4AF37" />
            <Text style={styles.factionName}>{faction.name}</Text>
          </View>
          <Text style={styles.factionLeader}>Leader: {faction.leader}</Text>
          <Text style={styles.factionRegion}>{faction.headquarters}, {faction.region}</Text>
        </View>
        <View style={styles.factionBadges}>
          <View style={[styles.typeBadge, { backgroundColor: getTypeColor(faction.type) }]}>
            <Text style={styles.badgeText}>{faction.type}</Text>
          </View>
          <View style={[styles.standingBadge, { backgroundColor: getStandingColor(faction.standing) }]}>
            <Text style={styles.badgeText}>{faction.standing}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.factionDescription} numberOfLines={2}>
        {faction.description}
      </Text>

      <View style={styles.reputationContainer}>
        <View style={styles.reputationHeader}>
          <Text style={styles.reputationLabel}>Reputation</Text>
          <Text style={styles.reputationNumbers}>
            {faction.reputation}/{faction.maxReputation} ({getReputationPercentage(faction.reputation, faction.maxReputation)}%)
          </Text>
        </View>
        <View style={styles.reputationBar}>
          <View 
            style={[
              styles.reputationFill,
              { 
                width: `${getReputationPercentage(faction.reputation, faction.maxReputation)}%`,
                backgroundColor: getStandingColor(faction.standing)
              }
            ]}
          />
        </View>
      </View>

      <View style={styles.benefitsPreview}>
        <Text style={styles.benefitsLabel}>Benefits:</Text>
        {faction.benefits.slice(0, 2).map((benefit, index) => (
          <View key={index} style={styles.benefitItem}>
            <Ionicons name={getBenefitIcon(benefit.type) as any} size={12} color="#4CAF50" />
            <Text style={styles.benefitText}>{benefit.name}</Text>
          </View>
        ))}
        {faction.benefits.length > 2 && (
          <Text style={styles.moreBenefits}>+{faction.benefits.length - 2} more benefits</Text>
        )}
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.relationshipsContainer}>
          {faction.allies.length > 0 && (
            <View style={styles.relationshipGroup}>
              <Ionicons name="people" size={12} color="#4CAF50" />
              <Text style={styles.alliesText}>{faction.allies.length} allies</Text>
            </View>
          )}
          {faction.conflicts.length > 0 && (
            <View style={styles.relationshipGroup}>
              <Ionicons name="warning" size={12} color="#F44336" />
              <Text style={styles.conflictsText}>{faction.conflicts.length} conflicts</Text>
            </View>
          )}
        </View>
        
        {faction.joinable && (
          <TouchableOpacity
            style={styles.donateButton}
            onPress={() => handleDonateFaction(faction)}
          >
            <Text style={styles.donateButtonText}>Donate</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20faction%20standings&aspect=9:16&seed=factions' }}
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
          <Text style={styles.title}>FACTION STANDINGS</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              style={[styles.filterButton, filterType === 'All' && styles.activeFilter]}
              onPress={() => setFilterType('All')}
            >
              <Text style={[styles.filterText, filterType === 'All' && styles.activeFilterText]}>
                All Types
              </Text>
            </TouchableOpacity>
            {['Major', 'Minor', 'Merchant', 'Religious', 'Military', 'Criminal'].map(type => (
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
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.standingFilters}>
            <TouchableOpacity
              style={[styles.filterButton, filterStanding === 'All' && styles.activeFilter]}
              onPress={() => setFilterStanding('All')}
            >
              <Text style={[styles.filterText, filterStanding === 'All' && styles.activeFilterText]}>
                All Standings
              </Text>
            </TouchableOpacity>
            {['Hostile', 'Neutral', 'Friendly', 'Allied', 'Exalted'].map(standing => (
              <TouchableOpacity
                key={standing}
                style={[styles.filterButton, filterStanding === standing && styles.activeFilter]}
                onPress={() => setFilterStanding(standing)}
              >
                <Text style={[styles.filterText, filterStanding === standing && styles.activeFilterText]}>
                  {standing}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <ScrollView style={styles.factionsContainer}>
          <Text style={styles.sectionTitle}>
            {filteredFactions.length} Faction{filteredFactions.length !== 1 ? 's' : ''} Found
          </Text>
          
          {filteredFactions.map(faction => (
            <FactionCard key={faction.id} faction={faction} />
          ))}
        </ScrollView>

        {/* Faction Detail Modal */}
        <Modal
          visible={showDetailModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDetailModal(false)}
        >
          <View style={styles.modalOverlay}>
            <ScrollView style={styles.modalScrollView} contentContainerStyle={styles.modalContent}>
              {selectedFaction && (
                <>
                  <View style={styles.modalHeader}>
                    <View style={styles.modalTitleContainer}>
                      <View style={styles.modalTitleRow}>
                        <Ionicons name={selectedFaction.icon as any} size={24} color="#D4AF37" />
                        <Text style={styles.modalTitle}>{selectedFaction.name}</Text>
                      </View>
                      <Text style={styles.modalSubtitle}>{selectedFaction.type} Faction</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={() => setShowDetailModal(false)}
                    >
                      <Ionicons name="close" size={24} color="#D4AF37" />
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.modalDescription}>{selectedFaction.description}</Text>

                  <View style={styles.modalInfoSection}>
                    <View style={styles.modalInfoRow}>
                      <Text style={styles.modalInfoLabel}>Leader:</Text>
                      <Text style={styles.modalInfoValue}>{selectedFaction.leader}</Text>
                    </View>
                    <View style={styles.modalInfoRow}>
                      <Text style={styles.modalInfoLabel}>Headquarters:</Text>
                      <Text style={styles.modalInfoValue}>{selectedFaction.headquarters}</Text>
                    </View>
                    <View style={styles.modalInfoRow}>
                      <Text style={styles.modalInfoLabel}>Standing:</Text>
                      <Text style={[styles.modalInfoValue, { color: getStandingColor(selectedFaction.standing) }]}>
                        {selectedFaction.standing}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Reputation Progress</Text>
                    <View style={styles.modalReputationContainer}>
                      <View style={styles.modalReputationHeader}>
                        <Text style={styles.modalReputationText}>
                          {selectedFaction.reputation}/{selectedFaction.maxReputation}
                        </Text>
                        <Text style={styles.modalReputationPercent}>
                          {getReputationPercentage(selectedFaction.reputation, selectedFaction.maxReputation)}%
                        </Text>
                      </View>
                      <View style={styles.modalReputationBar}>
                        <View 
                          style={[
                            styles.modalReputationFill,
                            { 
                              width: `${getReputationPercentage(selectedFaction.reputation, selectedFaction.maxReputation)}%`,
                              backgroundColor: getStandingColor(selectedFaction.standing)
                            }
                          ]}
                        />
                      </View>
                    </View>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Benefits</Text>
                    {selectedFaction.benefits.map((benefit, index) => (
                      <View key={index} style={styles.modalBenefitItem}>
                        <View style={styles.modalBenefitHeader}>
                          <Ionicons name={getBenefitIcon(benefit.type) as any} size={16} color="#4CAF50" />
                          <Text style={styles.modalBenefitName}>{benefit.name}</Text>
                          <Text style={styles.modalRequiredStanding}>({benefit.requiredStanding})</Text>
                        </View>
                        <Text style={styles.modalBenefitDescription}>{benefit.description}</Text>
                        {benefit.value && (
                          <Text style={styles.modalBenefitValue}>Value: {benefit.value}%</Text>
                        )}
                      </View>
                    ))}
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Questlines</Text>
                    {selectedFaction.questlines.map(quest => (
                      <View key={quest.id} style={styles.modalQuestItem}>
                        <View style={styles.modalQuestHeader}>
                          <Ionicons 
                            name={quest.completed ? "checkmark-circle" : "radio-button-off"} 
                            size={16} 
                            color={quest.completed ? "#4CAF50" : "#666"} 
                          />
                          <Text style={[styles.modalQuestName, quest.completed && styles.completedQuest]}>
                            {quest.name}
                          </Text>
                        </View>
                        <Text style={styles.modalQuestDescription}>{quest.description}</Text>
                        <Text style={styles.modalQuestReward}>
                          Reputation Reward: +{quest.reputationReward}
                        </Text>
                      </View>
                    ))}
                  </View>

                  {selectedFaction.merchants.length > 0 && (
                    <View style={styles.modalSection}>
                      <Text style={styles.modalSectionTitle}>Merchants</Text>
                      {selectedFaction.merchants.map((merchant, index) => (
                        <View key={index} style={styles.modalMerchantItem}>
                          <Text style={styles.modalMerchantName}>{merchant.name}</Text>
                          <Text style={styles.modalMerchantLocation}>{merchant.location}</Text>
                          <Text style={styles.modalMerchantDiscount}>
                            Discount: {merchant.discountPercent}%
                          </Text>
                          <Text style={styles.modalMerchantSpecialties}>
                            Specialties: {merchant.specialties.join(', ')}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Relationships</Text>
                    {selectedFaction.allies.length > 0 && (
                      <View style={styles.modalRelationshipGroup}>
                        <Text style={styles.modalRelationshipTitle}>Allies:</Text>
                        {selectedFaction.allies.map((ally, index) => (
                          <Text key={index} style={styles.modalAlly}>• {ally}</Text>
                        ))}
                      </View>
                    )}
                    {selectedFaction.conflicts.length > 0 && (
                      <View style={styles.modalRelationshipGroup}>
                        <Text style={styles.modalRelationshipTitle}>Conflicts:</Text>
                        {selectedFaction.conflicts.map((conflict, index) => (
                          <Text key={index} style={styles.modalConflict}>• {conflict}</Text>
                        ))}
                      </View>
                    )}
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Lore</Text>
                    <Text style={styles.modalLore}>{selectedFaction.lore}</Text>
                  </View>

                  {selectedFaction.joinable && (
                    <TouchableOpacity
                      style={styles.modalDonateButton}
                      onPress={() => {
                        setShowDetailModal(false);
                        handleDonateFaction(selectedFaction);
                      }}
                    >
                      <Text style={styles.modalDonateText}>Donate to Faction</Text>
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
  standingFilters: {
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
  factionsContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
  },
  factionCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  factionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  factionInfo: {
    flex: 1,
  },
  factionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  factionName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginLeft: 8,
  },
  factionLeader: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 2,
  },
  factionRegion: {
    fontSize: 11,
    color: '#666',
  },
  factionBadges: {
    alignItems: 'flex-end',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginBottom: 4,
  },
  standingBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  factionDescription: {
    fontSize: 13,
    color: '#CCC',
    lineHeight: 16,
    marginBottom: 12,
  },
  reputationContainer: {
    marginBottom: 12,
  },
  reputationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  reputationLabel: {
    fontSize: 12,
    color: '#A89968',
    fontWeight: 'bold',
  },
  reputationNumbers: {
    fontSize: 11,
    color: '#666',
  },
  reputationBar: {
    height: 6,
    backgroundColor: '#333',
    borderRadius: 3,
  },
  reputationFill: {
    height: '100%',
    borderRadius: 3,
  },
  benefitsPreview: {
    marginBottom: 12,
  },
  benefitsLabel: {
    fontSize: 12,
    color: '#D4AF37',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  benefitText: {
    fontSize: 11,
    color: '#4CAF50',
    marginLeft: 6,
  },
  moreBenefits: {
    fontSize: 10,
    color: '#666',
    fontStyle: 'italic',
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  relationshipsContainer: {
    flexDirection: 'row',
    flex: 1,
  },
  relationshipGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  alliesText: {
    fontSize: 10,
    color: '#4CAF50',
    marginLeft: 4,
  },
  conflictsText: {
    fontSize: 10,
    color: '#F44336',
    marginLeft: 4,
  },
  donateButton: {
    backgroundColor: '#D4AF37',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  donateButtonText: {
    color: '#000',
    fontSize: 12,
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
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginLeft: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#A89968',
    marginLeft: 32,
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
  modalInfoSection: {
    marginBottom: 16,
  },
  modalInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  modalInfoLabel: {
    fontSize: 14,
    color: '#A89968',
  },
  modalInfoValue: {
    fontSize: 14,
    color: '#CCC',
    fontWeight: '500',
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
  modalReputationContainer: {
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderRadius: 6,
    padding: 8,
  },
  modalReputationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  modalReputationText: {
    fontSize: 14,
    color: '#D4AF37',
    fontWeight: 'bold',
  },
  modalReputationPercent: {
    fontSize: 14,
    color: '#A89968',
  },
  modalReputationBar: {
    height: 8,
    backgroundColor: '#333',
    borderRadius: 4,
  },
  modalReputationFill: {
    height: '100%',
    borderRadius: 4,
  },
  modalBenefitItem: {
    backgroundColor: 'rgba(212, 175, 55, 0.05)',
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  modalBenefitHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalBenefitName: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: 'bold',
    marginLeft: 6,
    flex: 1,
  },
  modalRequiredStanding: {
    fontSize: 11,
    color: '#A89968',
  },
  modalBenefitDescription: {
    fontSize: 12,
    color: '#CCC',
    marginBottom: 4,
  },
  modalBenefitValue: {
    fontSize: 11,
    color: '#66BB6A',
    fontWeight: 'bold',
  },
  modalQuestItem: {
    backgroundColor: 'rgba(212, 175, 55, 0.05)',
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  modalQuestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalQuestName: {
    fontSize: 14,
    color: '#D4AF37',
    fontWeight: 'bold',
    marginLeft: 6,
  },
  completedQuest: {
    color: '#4CAF50',
    textDecorationLine: 'line-through',
  },
  modalQuestDescription: {
    fontSize: 12,
    color: '#CCC',
    marginBottom: 4,
  },
  modalQuestReward: {
    fontSize: 11,
    color: '#66BB6A',
    fontWeight: 'bold',
  },
  modalMerchantItem: {
    backgroundColor: 'rgba(212, 175, 55, 0.05)',
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  modalMerchantName: {
    fontSize: 14,
    color: '#D4AF37',
    fontWeight: 'bold',
    marginBottom: 2,
  },
  modalMerchantLocation: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 2,
  },
  modalMerchantDiscount: {
    fontSize: 12,
    color: '#66BB6A',
    marginBottom: 2,
  },
  modalMerchantSpecialties: {
    fontSize: 11,
    color: '#CCC',
  },
  modalRelationshipGroup: {
    marginBottom: 8,
  },
  modalRelationshipTitle: {
    fontSize: 14,
    color: '#A89968',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  modalAlly: {
    fontSize: 12,
    color: '#4CAF50',
    marginBottom: 2,
  },
  modalConflict: {
    fontSize: 12,
    color: '#F44336',
    marginBottom: 2,
  },
  modalLore: {
    fontSize: 14,
    color: '#CCC',
    lineHeight: 18,
    fontStyle: 'italic',
  },
  modalDonateButton: {
    backgroundColor: '#D4AF37',
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 8,
  },
  modalDonateText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
