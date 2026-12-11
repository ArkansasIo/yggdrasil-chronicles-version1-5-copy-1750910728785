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
import { CharacterClass, CharacterSubclass } from '../types/gameTypes';

interface ClassInfo {
  id: CharacterClass;
  name: string;
  description: string;
  primaryStats: string[];
  secondaryStats: string[];
  playstyle: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  startingLevel: number;
  startingStats: { [key: string]: number };
  startingEquipment: string[];
  icon: string;
  color: string;
  subclasses: CharacterSubclass[];
}

const CLASS_DATA: ClassInfo[] = [
  {
    id: CharacterClass.SAMURAI,
    name: 'Samurai',
    description: 'A warrior from the distant Land of Reeds. Handy with katana and longbows.',
    primaryStats: ['Dexterity', 'Vigor'],
    secondaryStats: ['Endurance', 'Strength'],
    playstyle: 'Balanced melee fighter with good mobility and versatility',
    difficulty: 'Beginner',
    startingLevel: 9,
    startingStats: { vigor: 12, mind: 11, endurance: 13, strength: 12, dexterity: 15, intelligence: 9, faith: 8, arcane: 8 },
    startingEquipment: ['Uchigatana', 'Longbow', 'Land of Reeds Armor Set'],
    icon: 'cut',
    color: '#8b0000',
    subclasses: [CharacterSubclass.DEMON_SLAYER, CharacterSubclass.SHADOW_WARRIOR],
  },
  {
    id: CharacterClass.PRISONER,
    name: 'Prisoner',
    description: 'A prisoner bound in an iron mask. Studied glintstone sorcery.',
    primaryStats: ['Intelligence', 'Dexterity'],
    secondaryStats: ['Mind', 'Vigor'],
    playstyle: 'Hybrid spellsword combining magic and agile combat',
    difficulty: 'Intermediate',
    startingLevel: 9,
    startingStats: { vigor: 11, mind: 12, endurance: 11, strength: 11, dexterity: 14, intelligence: 14, faith: 6, arcane: 9 },
    startingEquipment: ['Estoc', 'Glintstone Staff', 'Prisoner Hood'],
    icon: 'person',
    color: '#4a0e4e',
    subclasses: [CharacterSubclass.SPELLSWORD, CharacterSubclass.BATTLE_MAGE],
  },
  {
    id: CharacterClass.CONFESSOR,
    name: 'Confessor',
    description: 'A church spy adept at covert operations. Equally adept with blade and incantation.',
    primaryStats: ['Faith', 'Dexterity'],
    secondaryStats: ['Vigor', 'Mind'],
    playstyle: 'Versatile faith caster with decent melee capabilities',
    difficulty: 'Intermediate',
    startingLevel: 10,
    startingStats: { vigor: 10, mind: 13, endurance: 10, strength: 12, dexterity: 12, intelligence: 9, faith: 14, arcane: 9 },
    startingEquipment: ['Broadsword', 'Finger Seal', 'Confessor Armor'],
    icon: 'book',
    color: '#d4af37',
    subclasses: [CharacterSubclass.DIVINE_KNIGHT, CharacterSubclass.INQUISITOR],
  },
  {
    id: CharacterClass.WRETCH,
    name: 'Wretch',
    description: 'A poor, purposeless sod, naked as the day they were born. A nice club is all they have.',
    primaryStats: ['All Stats Equal'],
    secondaryStats: [],
    playstyle: 'Complete freedom to develop in any direction',
    difficulty: 'Expert',
    startingLevel: 1,
    startingStats: { vigor: 10, mind: 10, endurance: 10, strength: 10, dexterity: 10, intelligence: 10, faith: 10, arcane: 10 },
    startingEquipment: ['Club'],
    icon: 'hammer',
    color: '#8b4513',
    subclasses: [CharacterSubclass.WILD_WARRIOR, CharacterSubclass.ASCETIC],
  },
  {
    id: CharacterClass.VAGABOND,
    name: 'Vagabond',
    description: 'A knight exiled from their homeland to wander. A solid, armor-clad origin.',
    primaryStats: ['Vigor', 'Strength'],
    secondaryStats: ['Dexterity', 'Endurance'],
    playstyle: 'Well-rounded warrior excellent for quality builds',
    difficulty: 'Beginner',
    startingLevel: 9,
    startingStats: { vigor: 15, mind: 10, endurance: 11, strength: 14, dexterity: 13, intelligence: 9, faith: 9, arcane: 7 },
    startingEquipment: ['Longsword', 'Heater Shield', 'Knight Armor'],
    icon: 'shield',
    color: '#2f4f4f',
    subclasses: [CharacterSubclass.GUARDIAN, CharacterSubclass.CHAMPION],
  },
  {
    id: CharacterClass.WARRIOR,
    name: 'Warrior',
    description: 'A nomad warrior who fights wielding two blades at once. An origin of exceptional technique.',
    primaryStats: ['Strength', 'Dexterity'],
    secondaryStats: ['Vigor', 'Endurance'],
    playstyle: 'Dual-wielding specialist with high damage output',
    difficulty: 'Intermediate',
    startingLevel: 8,
    startingStats: { vigor: 11, mind: 12, endurance: 11, strength: 16, dexterity: 10, intelligence: 10, faith: 8, arcane: 9 },
    startingEquipment: ['Scimitar x2', 'Riveted Wooden Shield', 'Blue Cloth Vest'],
    icon: 'flash',
    color: '#dc143c',
    subclasses: [CharacterSubclass.BERSERKER, CharacterSubclass.WEAPONMASTER],
  },
  {
    id: CharacterClass.HERO,
    name: 'Hero',
    description: 'A stalwart hero, at home with a battleaxe. Also commands elementary beast incantations.',
    primaryStats: ['Strength', 'Vigor'],
    secondaryStats: ['Faith', 'Endurance'],
    playstyle: 'Heavy-hitting warrior with basic beast magic',
    difficulty: 'Beginner',
    startingLevel: 7,
    startingStats: { vigor: 14, mind: 9, endurance: 12, strength: 16, dexterity: 9, intelligence: 7, faith: 8, arcane: 11 },
    startingEquipment: ['Battle Axe', 'Leather Shield', 'Hero Armor'],
    icon: 'hammer',
    color: '#8b4513',
    subclasses: [CharacterSubclass.BEAST_WARRIOR, CharacterSubclass.TRIBAL_CHIEF],
  },
  {
    id: CharacterClass.BANDIT,
    name: 'Bandit',
    description: 'A dangerous bandit who strikes for weak points. Excels at ranged combat with bows.',
    primaryStats: ['Dexterity', 'Arcane'],
    secondaryStats: ['Strength', 'Vigor'],
    playstyle: 'Stealth and critical strikes with ranged focus',
    difficulty: 'Advanced',
    startingLevel: 5,
    startingStats: { vigor: 10, mind: 11, endurance: 10, strength: 9, dexterity: 13, intelligence: 9, faith: 8, arcane: 14 },
    startingEquipment: ['Knife', 'Shortbow', 'Bandit Mask'],
    icon: 'eye',
    color: '#2e2e2e',
    subclasses: [CharacterSubclass.ASSASSIN, CharacterSubclass.HUNTER],
  },
  {
    id: CharacterClass.ASTROLOGER,
    name: 'Astrologer',
    description: 'A scholar who reads fate in the stars. Heir to the school of glintstone sorcery.',
    primaryStats: ['Intelligence', 'Mind'],
    secondaryStats: ['Dexterity', 'Vigor'],
    playstyle: 'Powerful sorcerer with high magical damage',
    difficulty: 'Advanced',
    startingLevel: 6,
    startingStats: { vigor: 9, mind: 15, endurance: 9, strength: 8, dexterity: 12, intelligence: 16, faith: 7, arcane: 9 },
    startingEquipment: ['Astrologer\'s Staff', 'Short Sword', 'Astrologer Robe'],
    icon: 'sparkles',
    color: '#4169e1',
    subclasses: [CharacterSubclass.SCHOLAR, CharacterSubclass.COSMIC_SORCERER],
  },
  {
    id: CharacterClass.PROPHET,
    name: 'Prophet',
    description: 'A seer ostracized for inauspicious prophecies. Well-versed in healing incantations.',
    primaryStats: ['Faith', 'Mind'],
    secondaryStats: ['Vigor', 'Strength'],
    playstyle: 'Support caster specializing in healing and holy magic',
    difficulty: 'Advanced',
    startingLevel: 7,
    startingStats: { vigor: 10, mind: 14, endurance: 8, strength: 11, dexterity: 10, intelligence: 7, faith: 16, arcane: 10 },
    startingEquipment: ['Finger Seal', 'Rickety Shield', 'Prophet Blindfold'],
    icon: 'flame',
    color: '#ffd700',
    subclasses: [CharacterSubclass.ORACLE, CharacterSubclass.DIVINE_HERALD],
  },
];

const SUBCLASS_DESCRIPTIONS = {
  [CharacterSubclass.DEMON_SLAYER]: 'Specialized in hunting demonic entities and undead creatures.',
  [CharacterSubclass.SHADOW_WARRIOR]: 'Master of stealth and darkness-based combat techniques.',
  [CharacterSubclass.SPELLSWORD]: 'Perfect fusion of swordplay and magical arts.',
  [CharacterSubclass.BATTLE_MAGE]: 'Aggressive caster who excels in combat situations.',
  [CharacterSubclass.DIVINE_KNIGHT]: 'Holy warrior blessed with divine protection.',
  [CharacterSubclass.INQUISITOR]: 'Zealous hunter of heretics and dark magic users.',
  [CharacterSubclass.WILD_WARRIOR]: 'Feral fighter who embraces primitive combat.',
  [CharacterSubclass.ASCETIC]: 'Monk-like warrior who has transcended worldly needs.',
  [CharacterSubclass.GUARDIAN]: 'Protector specializing in defensive tactics.',
  [CharacterSubclass.CHAMPION]: 'Elite warrior representing the pinnacle of martial prowess.',
  [CharacterSubclass.BERSERKER]: 'Frenzied fighter who sacrifices defense for overwhelming offense.',
  [CharacterSubclass.WEAPONMASTER]: 'Expert in all forms of weaponry and combat styles.',
  [CharacterSubclass.BEAST_WARRIOR]: 'Primal fighter who channels the power of wild creatures.',
  [CharacterSubclass.TRIBAL_CHIEF]: 'Leader who commands both warriors and spirits.',
  [CharacterSubclass.ASSASSIN]: 'Silent killer specializing in stealth and poison.',
  [CharacterSubclass.HUNTER]: 'Expert tracker and ranged combat specialist.',
  [CharacterSubclass.SCHOLAR]: 'Academic mage focused on research and knowledge.',
  [CharacterSubclass.COSMIC_SORCERER]: 'Mage who draws power from celestial bodies.',
  [CharacterSubclass.ORACLE]: 'Prophet who can glimpse into possible futures.',
  [CharacterSubclass.DIVINE_HERALD]: 'Messenger of the gods with powerful holy magic.',
};

export default function CharacterClassesScreen() {
  const navigation = useNavigation();
  const { player, createCharacter } = useGameContext();
  const [selectedClass, setSelectedClass] = useState<ClassInfo | null>(null);
  const [showClassModal, setShowClassModal] = useState(false);
  const [selectedSubclass, setSelectedSubclass] = useState<CharacterSubclass | null>(null);
  const [viewMode, setViewMode] = useState<'classes' | 'subclasses'>('classes');

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return '#28c04c';
      case 'Intermediate': return '#D4AF37';
      case 'Advanced': return '#ff8c00';
      case 'Expert': return '#c02d28';
      default: return '#A89968';
    }
  };

  const handleClassSelect = (classInfo: ClassInfo) => {
    setSelectedClass(classInfo);
    setShowClassModal(true);
  };

  const handleCreateCharacter = () => {
    if (!selectedClass) return;
    
    // In a real game, this would start character creation process
    toast.success(`Creating ${selectedClass.name} character...`);
    setShowClassModal(false);
    
    // Navigate to character creation or home
    navigation.navigate('Home' as never);
  };

  const renderClassModal = () => (
    <Modal
      visible={showClassModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowClassModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {selectedClass && (
            <>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: selectedClass.color }]}>
                  {selectedClass.name}
                </Text>
                <TouchableOpacity onPress={() => setShowClassModal(false)}>
                  <Ionicons name="close" size={24} color="#D4AF37" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalContent}>
                <View style={styles.classIconContainer}>
                  <View style={[styles.classIconLarge, { backgroundColor: selectedClass.color }]}>
                    <Ionicons name={selectedClass.icon as any} size={40} color="#fff" />
                  </View>
                  <Text style={[styles.classDifficulty, { color: getDifficultyColor(selectedClass.difficulty) }]}>
                    {selectedClass.difficulty}
                  </Text>
                </View>

                <Text style={styles.classDescription}>{selectedClass.description}</Text>

                <View style={styles.classDetails}>
                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>Starting Level</Text>
                    <Text style={styles.sectionValue}>{selectedClass.startingLevel}</Text>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>Playstyle</Text>
                    <Text style={styles.sectionValue}>{selectedClass.playstyle}</Text>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>Primary Stats</Text>
                    <View style={styles.statsList}>
                      {selectedClass.primaryStats.map((stat, index) => (
                        <Text key={index} style={styles.primaryStat}>{stat}</Text>
                      ))}
                    </View>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>Secondary Stats</Text>
                    <View style={styles.statsList}>
                      {selectedClass.secondaryStats.map((stat, index) => (
                        <Text key={index} style={styles.secondaryStat}>{stat}</Text>
                      ))}
                    </View>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>Starting Stats</Text>
                    <View style={styles.startingStatsGrid}>
                      {Object.entries(selectedClass.startingStats).map(([stat, value]) => (
                        <View key={stat} style={styles.statItem}>
                          <Text style={styles.statName}>{stat.charAt(0).toUpperCase() + stat.slice(1)}</Text>
                          <Text style={styles.statValue}>{value}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>Starting Equipment</Text>
                    <View style={styles.equipmentList}>
                      {selectedClass.startingEquipment.map((equipment, index) => (
                        <View key={index} style={styles.equipmentItem}>
                          <Ionicons name="checkmark-circle" size={16} color="#28c04c" />
                          <Text style={styles.equipmentText}>{equipment}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  <View style={styles.detailSection}>
                    <Text style={styles.sectionTitle}>Available Subclasses</Text>
                    <View style={styles.subclassList}>
                      {selectedClass.subclasses.map((subclass, index) => (
                        <TouchableOpacity
                          key={index}
                          style={styles.subclassItem}
                          onPress={() => setSelectedSubclass(subclass)}
                        >
                          <Text style={styles.subclassName}>{subclass}</Text>
                          <Text style={styles.subclassDescription}>
                            {SUBCLASS_DESCRIPTIONS[subclass]}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </View>

                <TouchableOpacity
                  style={[styles.createButton, { backgroundColor: selectedClass.color }]}
                  onPress={handleCreateCharacter}
                >
                  <Ionicons name="person-add" size={20} color="#fff" />
                  <Text style={styles.createButtonText}>Create {selectedClass.name}</Text>
                </TouchableOpacity>
              </ScrollView>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  const renderClassItem = (classInfo: ClassInfo) => (
    <TouchableOpacity
      key={classInfo.id}
      style={styles.classItem}
      onPress={() => handleClassSelect(classInfo)}
    >
      <View style={[styles.classIcon, { backgroundColor: classInfo.color }]}>
        <Ionicons name={classInfo.icon as any} size={24} color="#fff" />
      </View>

      <View style={styles.classInfo}>
        <View style={styles.classHeader}>
          <Text style={[styles.className, { color: classInfo.color }]}>
            {classInfo.name}
          </Text>
          <Text style={[styles.classDifficultyBadge, { color: getDifficultyColor(classInfo.difficulty) }]}>
            {classInfo.difficulty}
          </Text>
        </View>
        
        <Text style={styles.classDescriptionShort} numberOfLines={2}>
          {classInfo.description}
        </Text>
        
        <View style={styles.classStatsPreview}>
          <Text style={styles.statsLabel}>Primary: </Text>
          <Text style={styles.statsText}>{classInfo.primaryStats.join(', ')}</Text>
        </View>
        
        <View style={styles.classLevel}>
          <Text style={styles.levelLabel}>Starting Level: </Text>
          <Text style={styles.levelValue}>{classInfo.startingLevel}</Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={20} color="#A89968" />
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
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20class%20selection&aspect=9:16&seed=classes' }}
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
          <Text style={styles.title}>CLASSES & SPECIALIZATIONS</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Current Character Info */}
        <View style={styles.currentCharacterInfo}>
          <Text style={styles.currentCharacterTitle}>Current Character</Text>
          <View style={styles.currentCharacterDetails}>
            <Text style={styles.currentCharacterName}>{player.name}</Text>
            <Text style={styles.currentCharacterClass}>
              {player.class} • Level {player.progress.level}
            </Text>
            {player.subclass && (
              <Text style={styles.currentCharacterSubclass}>
                Subclass: {player.subclass}
              </Text>
            )}
          </View>
        </View>

        {/* Mode Toggle */}
        <View style={styles.modeContainer}>
          <TouchableOpacity
            style={[styles.modeButton, viewMode === 'classes' && styles.activeModeButton]}
            onPress={() => setViewMode('classes')}
          >
            <Text style={[styles.modeButtonText, viewMode === 'classes' && styles.activeModeButtonText]}>
              Classes
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeButton, viewMode === 'subclasses' && styles.activeModeButton]}
            onPress={() => setViewMode('subclasses')}
          >
            <Text style={[styles.modeButtonText, viewMode === 'subclasses' && styles.activeModeButtonText]}>
              Subclasses
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <ScrollView style={styles.contentContainer}>
          {viewMode === 'classes' ? (
            <>
              <Text style={styles.sectionDescription}>
                Each class offers a unique starting build and playstyle. Choose carefully, as this will shape your character's early progression.
              </Text>
              {CLASS_DATA.map(renderClassItem)}
            </>
          ) : (
            <View style={styles.subclassContainer}>
              <Text style={styles.sectionDescription}>
                Subclasses are advanced specializations that can be unlocked as you progress. Each offers unique abilities and focuses.
              </Text>
              
              {Object.entries(SUBCLASS_DESCRIPTIONS).map(([subclass, description]) => (
                <View key={subclass} style={styles.subclassDetailItem}>
                  <Text style={styles.subclassDetailName}>{subclass}</Text>
                  <Text style={styles.subclassDetailDescription}>{description}</Text>
                  <View style={styles.subclassUnlockInfo}>
                    <Ionicons 
                      name={player.subclass === subclass ? "checkmark-circle" : "lock-closed"} 
                      size={16} 
                      color={player.subclass === subclass ? "#28c04c" : "#c02d28"} 
                    />
                    <Text style={styles.subclassUnlockText}>
                      {player.subclass === subclass ? 'Unlocked' : 'Requires progression'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        {renderClassModal()}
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
  placeholder: {
    width: 40,
  },
  currentCharacterInfo: {
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  currentCharacterTitle: {
    fontSize: 14,
    color: '#A89968',
    marginBottom: 8,
  },
  currentCharacterDetails: {
    alignItems: 'center',
  },
  currentCharacterName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 4,
  },
  currentCharacterClass: {
    fontSize: 14,
    color: '#A89968',
    marginBottom: 2,
  },
  currentCharacterSubclass: {
    fontSize: 12,
    color: '#28c04c',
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
  contentContainer: {
    flex: 1,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#A89968',
    lineHeight: 20,
    marginBottom: 16,
    textAlign: 'center',
  },
  classItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  classIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  classInfo: {
    flex: 1,
  },
  classHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  className: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  classDifficultyBadge: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  classDescriptionShort: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 8,
    lineHeight: 16,
  },
  classStatsPreview: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  statsLabel: {
    fontSize: 12,
    color: '#A89968',
  },
  statsText: {
    fontSize: 12,
    color: '#D4AF37',
    flex: 1,
  },
  classLevel: {
    flexDirection: 'row',
  },
  levelLabel: {
    fontSize: 12,
    color: '#A89968',
  },
  levelValue: {
    fontSize: 12,
    color: '#28c04c',
    fontWeight: 'bold',
  },
  subclassContainer: {
    flex: 1,
  },
  subclassDetailItem: {
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  subclassDetailName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 8,
  },
  subclassDetailDescription: {
    fontSize: 14,
    color: '#A89968',
    lineHeight: 20,
    marginBottom: 12,
  },
  subclassUnlockInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  subclassUnlockText: {
    fontSize: 12,
    color: '#A89968',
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
    fontSize: 24,
    fontWeight: 'bold',
  },
  modalContent: {
    flex: 1,
  },
  classIconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  classIconLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  classDifficulty: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  classDescription: {
    fontSize: 16,
    color: '#A89968',
    lineHeight: 22,
    marginBottom: 20,
    textAlign: 'center',
  },
  classDetails: {
    marginBottom: 20,
  },
  detailSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 8,
  },
  sectionValue: {
    fontSize: 14,
    color: '#A89968',
    lineHeight: 20,
  },
  statsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  primaryStat: {
    fontSize: 14,
    color: '#28c04c',
    marginRight: 16,
    marginBottom: 4,
  },
  secondaryStat: {
    fontSize: 14,
    color: '#A89968',
    marginRight: 16,
    marginBottom: 4,
  },
  startingStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statItem: {
    width: '25%',
    alignItems: 'center',
    marginBottom: 8,
  },
  statName: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  equipmentList: {
    marginLeft: 8,
  },
  equipmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  equipmentText: {
    fontSize: 14,
    color: '#A89968',
    marginLeft: 8,
  },
  subclassList: {
    marginLeft: 8,
  },
  subclassItem: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  subclassName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 4,
  },
  subclassDescription: {
    fontSize: 12,
    color: '#A89968',
    lineHeight: 16,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 8,
    marginTop: 16,
  },
  createButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 8,
  },
  errorText: {
    color: '#c02d28',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 100,
  },
});
