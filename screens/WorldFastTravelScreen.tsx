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

interface SiteOfGrace {
  id: string;
  name: string;
  region: WorldRegion;
  discovered: boolean;
  level: number;
  description: string;
  danger: 'Safe' | 'Moderate' | 'High' | 'Extreme';
  bonfireLevel: number;
  fastTravelCost: number;
}

const SITES_OF_GRACE: SiteOfGrace[] = [
  {
    id: 'limgrave_gate',
    name: 'The First Step',
    region: WorldRegion.LIMGRAVE,
    discovered: true,
    level: 1,
    description: 'The first Site of Grace, where Tarnished begin their journey.',
    danger: 'Safe',
    bonfireLevel: 1,
    fastTravelCost: 0,
  },
  {
    id: 'stormgate',
    name: 'Stormgate',
    region: WorldRegion.LIMGRAVE,
    discovered: true,
    level: 5,
    description: 'A fortified checkpoint guarding the path to Stormveil.',
    danger: 'Moderate',
    bonfireLevel: 2,
    fastTravelCost: 10,
  },
  {
    id: 'stormveil_main',
    name: 'Stormveil Main Gate',
    region: WorldRegion.STORMVEIL,
    discovered: false,
    level: 15,
    description: 'The imposing entrance to Godrick\'s stronghold.',
    danger: 'High',
    bonfireLevel: 3,
    fastTravelCost: 25,
  },
  {
    id: 'academy_gate',
    name: 'Academy Gate Town',
    region: WorldRegion.LIURNIA,
    discovered: false,
    level: 20,
    description: 'A town built around the academy\'s entrance.',
    danger: 'Moderate',
    bonfireLevel: 2,
    fastTravelCost: 30,
  },
  {
    id: 'raya_lucaria',
    name: 'Raya Lucaria Academy',
    region: WorldRegion.LIURNIA,
    discovered: false,
    level: 30,
    description: 'The grand academy of glintstone sorcery.',
    danger: 'High',
    bonfireLevel: 4,
    fastTravelCost: 50,
  },
  {
    id: 'caelid_border',
    name: 'Caelid Border',
    region: WorldRegion.CAELID,
    discovered: false,
    level: 40,
    description: 'The corrupted borderlands of Caelid.',
    danger: 'Extreme',
    bonfireLevel: 1,
    fastTravelCost: 75,
  },
  {
    id: 'redmane_castle',
    name: 'Redmane Castle',
    region: WorldRegion.CAELID,
    discovered: false,
    level: 50,
    description: 'General Radahn\'s mighty fortress.',
    danger: 'Extreme',
    bonfireLevel: 5,
    fastTravelCost: 100,
  },
  {
    id: 'leyndell_outskirts',
    name: 'Leyndell Outskirts',
    region: WorldRegion.LEYNDELL,
    discovered: false,
    level: 60,
    description: 'The outer walls of the Royal Capital.',
    danger: 'High',
    bonfireLevel: 3,
    fastTravelCost: 125,
  },
];

export default function WorldFastTravelScreen() {
  const navigation = useNavigation();
  const { 
    player, 
    activeRegion, 
    setActiveRegion, 
    updatePlayerResources,
    gameMessage,
    setGameMessage 
  } = useGameContext();

  const [selectedSite, setSelectedSite] = useState<SiteOfGrace | null>(null);
  const [showTravelModal, setShowTravelModal] = useState(false);
  const [filteredRegion, setFilteredRegion] = useState<WorldRegion | null>(null);

  const availableSites = SITES_OF_GRACE.filter(site => 
    site.discovered && (player?.progress?.level || 1) >= site.level
  );

  const filteredSites = filteredRegion 
    ? availableSites.filter(site => site.region === filteredRegion)
    : availableSites;

  const handleTravelToSite = () => {
    if (!selectedSite || !player) return;

    if (player.resources.runes < selectedSite.fastTravelCost) {
      Alert.alert('Insufficient Runes', 'You need more runes to travel to this location.');
      return;
    }

    updatePlayerResources({
      runes: player.resources.runes - selectedSite.fastTravelCost,
    });

    setActiveRegion(selectedSite.region);
    setGameMessage(`Traveled to ${selectedSite.name}. ${selectedSite.description}`);
    setShowTravelModal(false);
    setSelectedSite(null);

    // Navigate back to world map
    navigation.navigate('WorldMap' as never);
  };

  const getDangerColor = (danger: string) => {
    switch (danger) {
      case 'Safe': return '#4CAF50';
      case 'Moderate': return '#FF9800';
      case 'High': return '#F44336';
      case 'Extreme': return '#9C27B0';
      default: return '#666';
    }
  };

  const getRegionIcon = (region: WorldRegion) => {
    switch (region) {
      case WorldRegion.LIMGRAVE: return 'leaf-outline';
      case WorldRegion.STORMVEIL: return 'thunderstorm-outline';
      case WorldRegion.LIURNIA: return 'water-outline';
      case WorldRegion.CAELID: return 'flame-outline';
      case WorldRegion.LEYNDELL: return 'diamond-outline';
      case WorldRegion.ALTUS_PLATEAU: return 'mountain-outline';
      case WorldRegion.DEEPROOT_DEPTHS: return 'earth-outline';
      case WorldRegion.LANDS_BETWEEN: return 'globe-outline';
      default: return 'location-outline';
    }
  };

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20fast%20travel%20portal&aspect=9:16&seed=fasttravel' }}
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
          <Text style={styles.title}>FAST TRAVEL</Text>
          <View style={styles.placeholder} />
        </View>

        {player && (
          <View style={styles.resourcesContainer}>
            <View style={styles.runeDisplay}>
              <Ionicons name="diamond" size={16} color="#D4AF37" />
              <Text style={styles.runeText}>{player.resources.runes.toLocaleString()}</Text>
            </View>
            <Text style={styles.currentLocation}>
              Current: {activeRegion || 'Unknown'}
            </Text>
          </View>
        )}

        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity
              style={[styles.filterButton, !filteredRegion && styles.filterButtonActive]}
              onPress={() => setFilteredRegion(null)}
            >
              <Text style={[styles.filterText, !filteredRegion && styles.filterTextActive]}>
                All Regions
              </Text>
            </TouchableOpacity>
            {Object.values(WorldRegion).map(region => (
              <TouchableOpacity
                key={region}
                style={[styles.filterButton, filteredRegion === region && styles.filterButtonActive]}
                onPress={() => setFilteredRegion(region)}
              >
                <Ionicons name={getRegionIcon(region) as any} size={16} color="#D4AF37" />
                <Text style={[styles.filterText, filteredRegion === region && styles.filterTextActive]}>
                  {region}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <ScrollView style={styles.sitesContainer}>
          <Text style={styles.sectionTitle}>Sites of Grace ({filteredSites.length})</Text>
          
          {filteredSites.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="location-outline" size={48} color="#666" />
              <Text style={styles.emptyText}>No Sites of Grace discovered</Text>
              <Text style={styles.emptySubtext}>
                Explore the world to discover fast travel points
              </Text>
            </View>
          ) : (
            filteredSites.map(site => (
              <TouchableOpacity
                key={site.id}
                style={styles.siteCard}
                onPress={() => {
                  setSelectedSite(site);
                  setShowTravelModal(true);
                }}
              >
                <View style={styles.siteHeader}>
                  <View style={styles.siteInfo}>
                    <Text style={styles.siteName}>{site.name}</Text>
                    <Text style={styles.siteRegion}>{site.region}</Text>
                  </View>
                  <View style={styles.siteDetails}>
                    <View style={[styles.dangerBadge, { backgroundColor: getDangerColor(site.danger) }]}>
                      <Text style={styles.dangerText}>{site.danger}</Text>
                    </View>
                    <Text style={styles.levelText}>Lv.{site.level}</Text>
                  </View>
                </View>
                
                <Text style={styles.siteDescription}>{site.description}</Text>
                
                <View style={styles.siteFooter}>
                  <View style={styles.bonfireLevel}>
                    {[...Array(5)].map((_, i) => (
                      <Ionicons
                        key={i}
                        name="flame"
                        size={12}
                        color={i < site.bonfireLevel ? "#FF6B35" : "#333"}
                      />
                    ))}
                  </View>
                  <View style={styles.travelCost}>
                    <Ionicons name="diamond" size={12} color="#D4AF37" />
                    <Text style={styles.costText}>{site.fastTravelCost}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>

        <Modal
          visible={showTravelModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowTravelModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {selectedSite && (
                <>
                  <Text style={styles.modalTitle}>Travel to {selectedSite.name}?</Text>
                  <Text style={styles.modalDescription}>{selectedSite.description}</Text>
                  
                  <View style={styles.modalInfo}>
                    <Text style={styles.modalInfoText}>
                      Region: {selectedSite.region}
                    </Text>
                    <Text style={styles.modalInfoText}>
                      Danger Level: {selectedSite.danger}
                    </Text>
                    <Text style={styles.modalInfoText}>
                      Travel Cost: {selectedSite.fastTravelCost} runes
                    </Text>
                  </View>

                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      style={styles.modalCancelButton}
                      onPress={() => setShowTravelModal(false)}
                    >
                      <Text style={styles.modalCancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.modalTravelButton,
                        (!player || player.resources.runes < selectedSite.fastTravelCost) && styles.disabledButton
                      ]}
                      onPress={handleTravelToSite}
                      disabled={!player || player.resources.runes < selectedSite.fastTravelCost}
                    >
                      <Text style={styles.modalTravelText}>Travel</Text>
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
  resourcesContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  runeDisplay: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  runeText: {
    color: '#D4AF37',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  currentLocation: {
    color: '#A89968',
    fontSize: 14,
  },
  filterContainer: {
    marginBottom: 16,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginHorizontal: 4,
    borderRadius: 16,
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  filterButtonActive: {
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    borderColor: '#D4AF37',
  },
  filterText: {
    color: '#A89968',
    fontSize: 12,
    marginLeft: 4,
  },
  filterTextActive: {
    color: '#D4AF37',
    fontWeight: 'bold',
  },
  sitesContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
  },
  siteCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  siteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  siteInfo: {
    flex: 1,
  },
  siteName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 2,
  },
  siteRegion: {
    fontSize: 12,
    color: '#A89968',
  },
  siteDetails: {
    alignItems: 'flex-end',
  },
  dangerBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginBottom: 4,
  },
  dangerText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  levelText: {
    fontSize: 12,
    color: '#D4AF37',
    fontWeight: 'bold',
  },
  siteDescription: {
    fontSize: 14,
    color: '#CCC',
    marginBottom: 12,
    lineHeight: 18,
  },
  siteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bonfireLevel: {
    flexDirection: 'row',
  },
  travelCost: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  costText: {
    color: '#D4AF37',
    fontSize: 12,
    marginLeft: 4,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: {
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderRadius: 12,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    borderWidth: 1,
    borderColor: '#D4AF37',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D4AF37',
    textAlign: 'center',
    marginBottom: 12,
  },
  modalDescription: {
    fontSize: 14,
    color: '#CCC',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 18,
  },
  modalInfo: {
    marginBottom: 24,
  },
  modalInfoText: {
    fontSize: 14,
    color: '#A89968',
    marginBottom: 4,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 12,
    marginRight: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#666',
    alignItems: 'center',
  },
  modalCancelText: {
    color: '#999',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalTravelButton: {
    flex: 1,
    paddingVertical: 12,
    marginLeft: 8,
    borderRadius: 6,
    backgroundColor: '#D4AF37',
    alignItems: 'center',
  },
  modalTravelText: {
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#666',
  },
});
