import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { toast } from 'sonner-native';
import { useGameContext } from '../context/GameContext';
import { Covenant } from '../types/gameTypes';

interface GuildData {
  id: string;
  name: string;
  tag: string;
  level: number;
  memberCount: number;
  maxMembers: number;
  covenant?: Covenant;
  description: string;
  isPublic: boolean;
  requirements: {
    minLevel: number;
    covenant?: Covenant;
  };
  activities: string[];
  banner?: string;
}

export default function MultiplayerGuildsScreen() {
  const navigation = useNavigation();
  const { player, guild, createGuild, joinGuild, leaveGuild } = useGameContext();
  const [activeTab, setActiveTab] = useState<'my-guild' | 'browse' | 'create'>('my-guild');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showGuildModal, setShowGuildModal] = useState(false);
  const [selectedGuild, setSelectedGuild] = useState<GuildData | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  
  // Create guild form state
  const [guildForm, setGuildForm] = useState({
    name: '',
    tag: '',
    description: '',
    isPublic: true,
    minLevel: 1,
    covenant: undefined as Covenant | undefined,
  });

  // Sample guilds data
  const sampleGuilds: GuildData[] = [
    {
      id: 'guild-1',
      name: 'Order of the Golden Tree',
      tag: 'TREE',
      level: 15,
      memberCount: 47,
      maxMembers: 50,
      covenant: Covenant.GOLDEN_ORDER,
      description: 'Elite guild focused on PvE content and exploration. We help each other progress through the hardest content.',
      isPublic: true,
      requirements: { minLevel: 25, covenant: Covenant.GOLDEN_ORDER },
      activities: ['Raids', 'Dungeons', 'World Bosses', 'Exploration'],
      banner: 'https://api.a0.dev/assets/image?text=Golden%20tree%20banner&aspect=3:1&seed=golden'
    },
    {
      id: 'guild-2',
      name: 'Raya Lucaria Scholars',
      tag: 'MAGE',
      level: 12,
      memberCount: 32,
      maxMembers: 40,
      covenant: Covenant.ACADEMY_OF_RAYA_LUCARIA,
      description: 'A guild for sorcerers and scholars. We focus on magical knowledge and arcane mysteries.',
      isPublic: true,
      requirements: { minLevel: 15, covenant: Covenant.ACADEMY_OF_RAYA_LUCARIA },
      activities: ['PvP', 'Sorcery Training', 'Research', 'Dueling'],
      banner: 'https://api.a0.dev/assets/image?text=Magic%20academy%20banner&aspect=3:1&seed=academy'
    },
    {
      id: 'guild-3',
      name: 'Blood Hunters',
      tag: 'HUNT',
      level: 8,
      memberCount: 28,
      maxMembers: 35,
      covenant: Covenant.MOHGWYN_DYNASTY,
      description: 'Aggressive PvP guild that specializes in invasions and blood magic.',
      isPublic: true,
      requirements: { minLevel: 30 },
      activities: ['PvP', 'Invasions', 'Trials', 'Blood Magic'],
      banner: 'https://api.a0.dev/assets/image?text=Blood%20red%20banner&aspect=3:1&seed=blood'
    },
    {
      id: 'guild-4',
      name: 'Casual Tarnished',
      tag: 'CSUL',
      level: 5,
      memberCount: 65,
      maxMembers: 100,
      description: 'Friendly casual guild for players of all levels. We focus on fun and helping each other.',
      isPublic: true,
      requirements: { minLevel: 1 },
      activities: ['Casual Play', 'Helping', 'Social', 'Dungeons'],
      banner: 'https://api.a0.dev/assets/image?text=Friendly%20guild%20banner&aspect=3:1&seed=casual'
    },
  ];

  const filteredGuilds = sampleGuilds.filter(guild =>
    guild.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    guild.tag.toLowerCase().includes(searchFilter.toLowerCase()) ||
    guild.activities.some(activity => activity.toLowerCase().includes(searchFilter.toLowerCase()))
  );

  const handleCreateGuild = () => {
    if (!guildForm.name.trim() || !guildForm.tag.trim()) {
      toast.error('Guild name and tag are required');
      return;
    }

    if (guildForm.tag.length > 4) {
      toast.error('Guild tag must be 4 characters or less');
      return;
    }

    createGuild(guildForm.name, guildForm.tag, guildForm.description);
    setShowCreateModal(false);
    setGuildForm({
      name: '',
      tag: '',
      description: '',
      isPublic: true,
      minLevel: 1,
      covenant: undefined,
    });
    setActiveTab('my-guild');
  };

  const handleJoinGuild = (guildData: GuildData) => {
    if (!player) {
      toast.error('No character selected');
      return;
    }

    if (player.progress.level < guildData.requirements.minLevel) {
      toast.error(`Requires level ${guildData.requirements.minLevel} to join`);
      return;
    }

    if (guildData.requirements.covenant && player.covenant !== guildData.requirements.covenant) {
      toast.error(`Requires ${guildData.requirements.covenant} covenant`);
      return;
    }

    joinGuild(guildData.id);
    setShowGuildModal(false);
  };

  const handleLeaveGuild = () => {
    Alert.alert(
      'Leave Guild',
      'Are you sure you want to leave your current guild?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Leave',
          style: 'destructive',
          onPress: () => {
            leaveGuild();
            toast.success('Left guild');
          }
        }
      ]
    );
  };

  const renderCreateGuildModal = () => (
    <Modal
      visible={showCreateModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowCreateModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Create Guild</Text>
            <TouchableOpacity onPress={() => setShowCreateModal(false)}>
              <Ionicons name="close" size={24} color="#D4AF37" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Guild Name</Text>
              <TextInput
                style={styles.formInput}
                value={guildForm.name}
                onChangeText={(text) => setGuildForm({...guildForm, name: text})}
                placeholder="Enter guild name"
                placeholderTextColor="#666"
                maxLength={30}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Guild Tag (Max 4 chars)</Text>
              <TextInput
                style={styles.formInput}
                value={guildForm.tag}
                onChangeText={(text) => setGuildForm({...guildForm, tag: text.toUpperCase()})}
                placeholder="TAG"
                placeholderTextColor="#666"
                maxLength={4}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Description</Text>
              <TextInput
                style={[styles.formInput, styles.formTextArea]}
                value={guildForm.description}
                onChangeText={(text) => setGuildForm({...guildForm, description: text})}
                placeholder="Describe your guild..."
                placeholderTextColor="#666"
                multiline
                numberOfLines={4}
                maxLength={200}
              />
            </View>

            <TouchableOpacity
              style={styles.createButton}
              onPress={handleCreateGuild}
            >
              <Ionicons name="add-circle" size={20} color="#000" />
              <Text style={styles.createButtonText}>Create Guild</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderGuildDetailsModal = () => (
    <Modal
      visible={showGuildModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowGuildModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {selectedGuild && (
            <>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{selectedGuild.name}</Text>
                <TouchableOpacity onPress={() => setShowGuildModal(false)}>
                  <Ionicons name="close" size={24} color="#D4AF37" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalContent}>
                {selectedGuild.banner && (
                  <ImageBackground
                    source={{ uri: selectedGuild.banner }}
                    style={styles.guildBanner}
                    imageStyle={{ borderRadius: 8 }}
                  >
                    <View style={styles.guildBannerOverlay}>
                      <Text style={styles.guildTag}>[{selectedGuild.tag}]</Text>
                    </View>
                  </ImageBackground>
                )}

                <View style={styles.guildInfoGrid}>
                  <View style={styles.guildInfoItem}>
                    <Text style={styles.guildInfoLabel}>Level</Text>
                    <Text style={styles.guildInfoValue}>{selectedGuild.level}</Text>
                  </View>
                  <View style={styles.guildInfoItem}>
                    <Text style={styles.guildInfoLabel}>Members</Text>
                    <Text style={styles.guildInfoValue}>
                      {selectedGuild.memberCount}/{selectedGuild.maxMembers}
                    </Text>
                  </View>
                  <View style={styles.guildInfoItem}>
                    <Text style={styles.guildInfoLabel}>Type</Text>
                    <Text style={styles.guildInfoValue}>
                      {selectedGuild.isPublic ? 'Public' : 'Private'}
                    </Text>
                  </View>
                  <View style={styles.guildInfoItem}>
                    <Text style={styles.guildInfoLabel}>Min Level</Text>
                    <Text style={styles.guildInfoValue}>{selectedGuild.requirements.minLevel}</Text>
                  </View>
                </View>

                {selectedGuild.covenant && (
                  <View style={styles.covenantContainer}>
                    <Ionicons name="people" size={16} color="#D4AF37" />
                    <Text style={styles.covenantText}>{selectedGuild.covenant}</Text>
                  </View>
                )}

                <Text style={styles.guildDescription}>{selectedGuild.description}</Text>

                <View style={styles.activitiesContainer}>
                  <Text style={styles.activitiesTitle}>Activities</Text>
                  <View style={styles.activitiesList}>
                    {selectedGuild.activities.map((activity, index) => (
                      <View key={index} style={styles.activityTag}>
                        <Text style={styles.activityText}>{activity}</Text>
                      </View>
                    ))}
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.joinButton}
                  onPress={() => handleJoinGuild(selectedGuild)}
                >
                  <Ionicons name="person-add" size={20} color="#000" />
                  <Text style={styles.joinButtonText}>Join Guild</Text>
                </TouchableOpacity>
              </ScrollView>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  const renderMyGuild = () => {
    if (!guild) {
      return (
        <View style={styles.noGuildContainer}>
          <Ionicons name="people-outline" size={64} color="#666" />
          <Text style={styles.noGuildTitle}>No Guild</Text>
          <Text style={styles.noGuildText}>
            You're not a member of any guild. Join one or create your own!
          </Text>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setActiveTab('browse')}
          >
            <Text style={styles.actionButtonText}>Browse Guilds</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Text style={styles.actionButtonText}>Create Guild</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.myGuildContainer}>
        <View style={styles.guildCard}>
          <Text style={styles.guildName}>{guild.name}</Text>
          <Text style={styles.guildTag}>[{guild.tag}]</Text>
          <Text style={styles.guildDescription}>{guild.description}</Text>
          
          <View style={styles.guildStats}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Level</Text>
              <Text style={styles.statValue}>{guild.level}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Members</Text>
              <Text style={styles.statValue}>{guild.members.length}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Treasury</Text>
              <Text style={styles.statValue}>{guild.treasury.runes.toLocaleString()}</Text>
            </View>
          </View>

          <View style={styles.guildActions}>
            <TouchableOpacity style={styles.guildActionButton}>
              <Ionicons name="people" size={16} color="#A89968" />
              <Text style={styles.guildActionText}>Members</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.guildActionButton}>
              <Ionicons name="trophy" size={16} color="#A89968" />
              <Text style={styles.guildActionText}>Achievements</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.guildActionButton}
              onPress={handleLeaveGuild}
            >
              <Ionicons name="exit" size={16} color="#c02d28" />
              <Text style={[styles.guildActionText, { color: '#c02d28' }]}>Leave</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderBrowseGuilds = () => (
    <View style={styles.browseContainer}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" />
        <TextInput
          style={styles.searchInput}
          value={searchFilter}
          onChangeText={setSearchFilter}
          placeholder="Search guilds..."
          placeholderTextColor="#666"
        />
      </View>

      <ScrollView style={styles.guildsList}>
        {filteredGuilds.map((guildData) => (
          <TouchableOpacity
            key={guildData.id}
            style={styles.guildListItem}
            onPress={() => {
              setSelectedGuild(guildData);
              setShowGuildModal(true);
            }}
          >
            <View style={styles.guildItemHeader}>
              <View style={styles.guildItemInfo}>
                <Text style={styles.guildItemName}>{guildData.name}</Text>
                <Text style={styles.guildItemTag}>[{guildData.tag}]</Text>
              </View>
              <Text style={styles.guildItemLevel}>Lv. {guildData.level}</Text>
            </View>

            <Text style={styles.guildItemDescription} numberOfLines={2}>
              {guildData.description}
            </Text>

            <View style={styles.guildItemFooter}>
              <View style={styles.guildItemMembers}>
                <Ionicons name="people" size={14} color="#A89968" />
                <Text style={styles.guildItemMembersText}>
                  {guildData.memberCount}/{guildData.maxMembers}
                </Text>
              </View>
              <View style={styles.guildItemRequirement}>
                <Ionicons name="person" size={14} color="#A89968" />
                <Text style={styles.guildItemRequirementText}>
                  Lv. {guildData.requirements.minLevel}+
                </Text>
              </View>
            </View>

            <View style={styles.guildItemActivities}>
              {guildData.activities.slice(0, 3).map((activity, index) => (
                <View key={index} style={styles.activityTagSmall}>
                  <Text style={styles.activityTextSmall}>{activity}</Text>
                </View>
              ))}
              {guildData.activities.length > 3 && (
                <Text style={styles.moreActivities}>+{guildData.activities.length - 3}</Text>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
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
      source={{ uri: 'https://api.a0.dev/assets/image?text=Guild%20hall%20fantasy&aspect=9:16&seed=guild' }}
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
          <Text style={styles.title}>GUILDS & CLANS</Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Ionicons name="add" size={24} color="#D4AF37" />
          </TouchableOpacity>
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'my-guild' && styles.tabActive]}
            onPress={() => setActiveTab('my-guild')}
          >
            <Text style={[styles.tabText, activeTab === 'my-guild' && styles.tabTextActive]}>
              My Guild
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'browse' && styles.tabActive]}
            onPress={() => setActiveTab('browse')}
          >
            <Text style={[styles.tabText, activeTab === 'browse' && styles.tabTextActive]}>
              Browse
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {activeTab === 'my-guild' && renderMyGuild()}
          {activeTab === 'browse' && renderBrowseGuilds()}
        </View>

        {renderCreateGuildModal()}
        {renderGuildDetailsModal()}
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
  createButton: {
    padding: 8,
  },
  tabsContainer: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#D4AF37',
    backgroundColor: 'rgba(40, 35, 20, 0.8)',
  },
  tabText: {
    fontSize: 16,
    color: '#A89968',
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#D4AF37',
  },
  content: {
    flex: 1,
  },
  noGuildContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noGuildTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginTop: 16,
    marginBottom: 8,
  },
  noGuildText: {
    fontSize: 16,
    color: '#A89968',
    textAlign: 'center',
    marginBottom: 32,
    paddingHorizontal: 32,
  },
  actionButton: {
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D4AF37',
    marginVertical: 8,
  },
  actionButtonText: {
    color: '#D4AF37',
    fontSize: 16,
    fontWeight: 'bold',
  },
  myGuildContainer: {
    flex: 1,
  },
  guildCard: {
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D4AF37',
  },
  guildName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 4,
  },
  guildTag: {
    fontSize: 16,
    color: '#A89968',
    marginBottom: 12,
  },
  guildDescription: {
    fontSize: 14,
    color: '#A89968',
    lineHeight: 20,
    marginBottom: 16,
  },
  guildStats: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  guildActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  guildActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  guildActionText: {
    color: '#A89968',
    fontSize: 12,
    marginLeft: 4,
  },
  browseContainer: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  guildsList: {
    flex: 1,
  },
  guildListItem: {
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  guildItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  guildItemInfo: {
    flex: 1,
  },
  guildItemName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  guildItemTag: {
    fontSize: 14,
    color: '#A89968',
  },
  guildItemLevel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  guildItemDescription: {
    fontSize: 14,
    color: '#A89968',
    marginBottom: 12,
  },
  guildItemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  guildItemMembers: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  guildItemMembersText: {
    fontSize: 12,
    color: '#A89968',
    marginLeft: 4,
  },
  guildItemRequirement: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  guildItemRequirementText: {
    fontSize: 12,
    color: '#A89968',
    marginLeft: 4,
  },
  guildItemActivities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  activityTagSmall: {
    backgroundColor: 'rgba(40, 35, 20, 0.8)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 4,
    marginBottom: 4,
  },
  activityTextSmall: {
    fontSize: 10,
    color: '#D4AF37',
  },
  moreActivities: {
    fontSize: 10,
    color: '#666',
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
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    color: '#D4AF37',
    marginBottom: 8,
    fontWeight: 'bold',
  },
  formInput: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#fff',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  formTextArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D4AF37',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginLeft: 8,
  },
  guildBanner: {
    height: 100,
    marginBottom: 16,
    justifyContent: 'flex-end',
  },
  guildBannerOverlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 8,
    borderRadius: 8,
  },
  guildInfoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  guildInfoItem: {
    width: '50%',
    paddingVertical: 8,
    alignItems: 'center',
  },
  guildInfoLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  guildInfoValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  covenantContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(40, 35, 20, 0.8)',
    padding: 8,
    borderRadius: 6,
    marginBottom: 16,
  },
  covenantText: {
    color: '#D4AF37',
    fontSize: 14,
    marginLeft: 8,
  },
  activitiesContainer: {
    marginBottom: 16,
  },
  activitiesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 8,
  },
  activitiesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  activityTag: {
    backgroundColor: 'rgba(40, 35, 20, 0.8)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 8,
    marginBottom: 8,
  },
  activityText: {
    fontSize: 12,
    color: '#D4AF37',
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#D4AF37',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  joinButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginLeft: 8,
  },
  errorText: {
    color: '#c02d28',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
});
