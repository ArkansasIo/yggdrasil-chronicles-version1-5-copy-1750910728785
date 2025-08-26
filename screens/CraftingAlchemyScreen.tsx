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
import { Ionicons } from '@expo/vector-icons';
import { toast } from 'sonner-native';
import { useGameContext } from '../context/GameContext';

interface AlchemyIngredient {
  id: string;
  name: string;
  type: 'herb' | 'mineral' | 'creature' | 'magical';
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  quantity: number;
  description: string;
  location: string;
  icon: string;
}

interface AlchemyRecipe {
  id: string;
  name: string;
  description: string;
  effect: string;
  duration: number; // in seconds, -1 for permanent
  type: 'healing' | 'buff' | 'resist' | 'damage' | 'utility';
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  ingredients: { id: string; quantity: number }[];
  resultQuantity: number;
  craftingTime: number; // in seconds
  discovered: boolean;
  level: number;
  icon: string;
}

const ALCHEMY_INGREDIENTS: AlchemyIngredient[] = [
  {
    id: 'crimson_tear_flower',
    name: 'Crimson Tear Flower',
    type: 'herb',
    rarity: 'common',
    quantity: 18,
    description: 'A red flower that resembles a drop of blood. Restores health.',
    location: 'Limgrave fields',
    icon: 'flower',
  },
  {
    id: 'blue_glintstone',
    name: 'Blue Glintstone',
    type: 'mineral',
    rarity: 'uncommon',
    quantity: 12,
    description: 'A fragment of blue glintstone. Enhances magical properties.',
    location: 'Liurnia crystal caves',
    icon: 'diamond',
  },
  {
    id: 'arteria_leaf',
    name: 'Arteria Leaf',
    type: 'herb',
    rarity: 'rare',
    quantity: 8,
    description: 'A rare leaf that pulses with life energy. Powerful healing properties.',
    location: 'Minor Erdtrees',
    icon: 'leaf',
  },
  {
    id: 'grave_violet',
    name: 'Grave Violet',
    type: 'herb',
    rarity: 'uncommon',
    quantity: 15,
    description: 'A purple flower that grows near graves. Grants spiritual protection.',
    location: 'Catacombs',
    icon: 'flower',
  },
  {
    id: 'fulgurbloom',
    name: 'Fulgurbloom',
    type: 'herb',
    rarity: 'rare',
    quantity: 6,
    description: 'A flower charged with lightning. Grants electrical resistance.',
    location: 'Storm areas',
    icon: 'flash',
  },
  {
    id: 'dragon_heart',
    name: 'Dragon Heart',
    type: 'creature',
    rarity: 'legendary',
    quantity: 2,
    description: 'The heart of an ancient dragon. Contains immense power.',
    location: 'Dragon encounters',
    icon: 'heart',
  },
  {
    id: 'starlight_shard',
    name: 'Starlight Shard',
    type: 'magical',
    rarity: 'legendary',
    quantity: 3,
    description: 'A fragment of crystallized starlight. Enhances all magical effects.',
    location: 'Eternal Cities',
    icon: 'star',
  },
  {
    id: 'rowa_fruit',
    name: 'Rowa Fruit',
    type: 'herb',
    rarity: 'common',
    quantity: 28,
    description: 'A common red fruit. Basic crafting ingredient.',
    location: 'Throughout the Lands Between',
    icon: 'nutrition',
  },
];

const ALCHEMY_RECIPES: AlchemyRecipe[] = [
  {
    id: 'healing_draught',
    name: 'Healing Draught',
    description: 'A basic healing potion that restores moderate health.',
    effect: 'Restores 250 HP',
    duration: 0,
    type: 'healing',
    rarity: 'common',
    ingredients: [
      { id: 'crimson_tear_flower', quantity: 2 },
      { id: 'rowa_fruit', quantity: 1 },
    ],
    resultQuantity: 3,
    craftingTime: 30,
    discovered: true,
    level: 1,
    icon: 'flask',
  },
  {
    id: 'greater_healing_potion',
    name: 'Greater Healing Potion',
    description: 'An enhanced healing potion with powerful restorative properties.',
    effect: 'Restores 600 HP',
    duration: 0,
    type: 'healing',
    rarity: 'uncommon',
    ingredients: [
      { id: 'arteria_leaf', quantity: 1 },
      { id: 'crimson_tear_flower', quantity: 3 },
      { id: 'blue_glintstone', quantity: 1 },
    ],
    resultQuantity: 2,
    craftingTime: 60,
    discovered: true,
    level: 3,
    icon: 'flask',
  },
  {
    id: 'magic_resistance_elixir',
    name: 'Magic Resistance Elixir',
    description: 'Grants temporary resistance to magical damage.',
    effect: '+40% Magic Resistance',
    duration: 300,
    type: 'resist',
    rarity: 'uncommon',
    ingredients: [
      { id: 'blue_glintstone', quantity: 2 },
      { id: 'grave_violet', quantity: 2 },
    ],
    resultQuantity: 2,
    craftingTime: 45,
    discovered: true,
    level: 2,
    icon: 'shield',
  },
  {
    id: 'strength_enhancer',
    name: 'Strength Enhancer',
    description: 'Temporarily increases physical damage and strength.',
    effect: '+15 Strength, +20% Physical Damage',
    duration: 180,
    type: 'buff',
    rarity: 'rare',
    ingredients: [
      { id: 'dragon_heart', quantity: 1 },
      { id: 'rowa_fruit', quantity: 5 },
      { id: 'blue_glintstone', quantity: 2 },
    ],
    resultQuantity: 1,
    craftingTime: 120,
    discovered: false,
    level: 5,
    icon: 'fitness',
  },
  {
    id: 'lightning_ward',
    name: 'Lightning Ward',
    description: 'Provides protection against lightning damage and paralysis.',
    effect: '+60% Lightning Resistance, Paralysis Immunity',
    duration: 240,
    type: 'resist',
    rarity: 'rare',
    ingredients: [
      { id: 'fulgurbloom', quantity: 3 },
      { id: 'grave_violet', quantity: 2 },
      { id: 'blue_glintstone', quantity: 1 },
    ],
    resultQuantity: 2,
    craftingTime: 90,
    discovered: false,
    level: 4,
    icon: 'flash',
  },
  {
    id: 'elixir_of_transcendence',
    name: 'Elixir of Transcendence',
    description: 'A legendary potion that temporarily enhances all abilities.',
    effect: '+10 to all stats, +25% damage, +25% resistance',
    duration: 120,
    type: 'buff',
    rarity: 'legendary',
    ingredients: [
      { id: 'starlight_shard', quantity: 2 },
      { id: 'dragon_heart', quantity: 1 },
      { id: 'arteria_leaf', quantity: 3 },
      { id: 'fulgurbloom', quantity: 2 },
    ],
    resultQuantity: 1,
    craftingTime: 300,
    discovered: false,
    level: 10,
    icon: 'star',
  },
  {
    id: 'poison_vial',
    name: 'Poison Vial',
    description: 'A deadly poison that can be applied to weapons.',
    effect: 'Weapon applies poison (12 damage/sec for 30s)',
    duration: 600,
    type: 'damage',
    rarity: 'uncommon',
    ingredients: [
      { id: 'grave_violet', quantity: 4 },
      { id: 'rowa_fruit', quantity: 2 },
    ],
    resultQuantity: 3,
    craftingTime: 60,
    discovered: true,
    level: 2,
    icon: 'flask',
  },
  {
    id: 'mana_restoration_brew',
    name: 'Mana Restoration Brew',
    description: 'Restores FP and enhances mana regeneration.',
    effect: 'Restores 100 FP, +50% FP regen for 60s',
    duration: 60,
    type: 'utility',
    rarity: 'uncommon',
    ingredients: [
      { id: 'blue_glintstone', quantity: 3 },
      { id: 'starlight_shard', quantity: 1 },
    ],
    resultQuantity: 2,
    craftingTime: 75,
    discovered: false,
    level: 3,
    icon: 'water',
  },
];

export default function CraftingAlchemyScreen() {
  const navigation = useNavigation();
  const { player, updatePlayerResources } = useGameContext();
  const [selectedRecipe, setSelectedRecipe] = useState<AlchemyRecipe | null>(null);
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const [showIngredientsModal, setShowIngredientsModal] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'healing' | 'buff' | 'resist' | 'damage' | 'utility'>('all');
  const [filterDiscovered, setFilterDiscovered] = useState<'all' | 'discovered' | 'undiscovered'>('all');
  const [isCrafting, setIsCrafting] = useState(false);
  const [craftingProgress, setCraftingProgress] = useState(0);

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
      case 'uncommon': return '#1EFF00';
      case 'rare': return '#0070DD';
      case 'legendary': return '#FF8000';
      default: return '#9D9D9D';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'healing': return '#28c04c';
      case 'buff': return '#D4AF37';
      case 'resist': return '#2846c0';
      case 'damage': return '#c02d28';
      case 'utility': return '#a335ee';
      default: return '#A89968';
    }
  };

  const filteredRecipes = ALCHEMY_RECIPES.filter(recipe => {
    const typeMatch = filterType === 'all' || recipe.type === filterType;
    const discoveredMatch = filterDiscovered === 'all' || 
      (filterDiscovered === 'discovered' && recipe.discovered) ||
      (filterDiscovered === 'undiscovered' && !recipe.discovered);
    return typeMatch && discoveredMatch;
  });

  const canCraftRecipe = (recipe: AlchemyRecipe): boolean => {
    if (!recipe.discovered) return false;
    
    return recipe.ingredients.every(ingredient => {
      const availableIngredient = ALCHEMY_INGREDIENTS.find(ing => ing.id === ingredient.id);
      return availableIngredient && availableIngredient.quantity >= ingredient.quantity;
    });
  };

  const handleRecipePress = (recipe: AlchemyRecipe) => {
    setSelectedRecipe(recipe);
    setShowRecipeModal(true);
  };

  const handleCraftRecipe = async (recipe: AlchemyRecipe) => {
    if (!canCraftRecipe(recipe)) {
      toast.error('Cannot craft: insufficient materials or recipe not discovered');
      return;
    }

    setIsCrafting(true);
    setCraftingProgress(0);
    
    // Simulate crafting time with progress
    const totalTime = recipe.craftingTime * 10; // Convert to milliseconds / 100
    const interval = setInterval(() => {
      setCraftingProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          // Crafting complete
          toast.success(`Crafted ${recipe.resultQuantity}x ${recipe.name}!`);
          setIsCrafting(false);
          setShowRecipeModal(false);
          
          // Consume ingredients (in a real game)
          // Add crafted items to inventory (in a real game)
          
          return 100;
        }
        return prev + (100 / totalTime);
      });
    }, 10);
  };

  const formatDuration = (seconds: number): string => {
    if (seconds === 0) return 'Instant';
    if (seconds === -1) return 'Permanent';
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    return `${minutes}m`;
  };

  const renderRecipeModal = () => (
    <Modal
      visible={showRecipeModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowRecipeModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {selectedRecipe && (
            <>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: getRarityColor(selectedRecipe.rarity) }]}>
                  {selectedRecipe.name}
                </Text>
                <TouchableOpacity onPress={() => setShowRecipeModal(false)}>
                  <Ionicons name="close" size={24} color="#D4AF37" />
                </TouchableOpacity>
              </View>

              <ScrollView style={styles.modalContent}>
                <View style={styles.recipeIconContainer}>
                  <View style={[styles.recipeIconLarge, { backgroundColor: getTypeColor(selectedRecipe.type) }]}>
                    <Ionicons name={selectedRecipe.icon as any} size={40} color="#fff" />
                  </View>
                  <View style={styles.recipeBadges}>
                    <View style={[styles.badge, { backgroundColor: getRarityColor(selectedRecipe.rarity) }]}>
                      <Text style={styles.badgeText}>{selectedRecipe.rarity.toUpperCase()}</Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: getTypeColor(selectedRecipe.type) }]}>
                      <Text style={styles.badgeText}>{selectedRecipe.type.toUpperCase()}</Text>
                    </View>
                  </View>
                </View>

                <Text style={styles.recipeDescription}>{selectedRecipe.description}</Text>

                <View style={styles.recipeEffectContainer}>
                  <Text style={styles.effectTitle}>Effect</Text>
                  <Text style={styles.effectText}>{selectedRecipe.effect}</Text>
                  <Text style={styles.effectDuration}>
                    Duration: {formatDuration(selectedRecipe.duration)}
                  </Text>
                </View>

                <View style={styles.recipeInfoContainer}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Crafting Time:</Text>
                    <Text style={styles.infoValue}>{selectedRecipe.craftingTime}s</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Result Quantity:</Text>
                    <Text style={styles.infoValue}>{selectedRecipe.resultQuantity}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Required Level:</Text>
                    <Text style={styles.infoValue}>{selectedRecipe.level}</Text>
                  </View>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Status:</Text>
                    <Text style={[
                      styles.infoValue,
                      { color: selectedRecipe.discovered ? '#28c04c' : '#c02d28' }
                    ]}>
                      {selectedRecipe.discovered ? 'Discovered' : 'Unknown'}
                    </Text>
                  </View>
                </View>

                <View style={styles.ingredientsContainer}>
                  <Text style={styles.ingredientsTitle}>Required Ingredients</Text>
                  {selectedRecipe.ingredients.map((ingredient, index) => {
                    const ingredientData = ALCHEMY_INGREDIENTS.find(ing => ing.id === ingredient.id);
                    if (!ingredientData) return null;
                    
                    const hasEnough = ingredientData.quantity >= ingredient.quantity;
                    
                    return (
                      <View key={index} style={styles.ingredientItem}>
                        <View style={[styles.ingredientIcon, { backgroundColor: getRarityColor(ingredientData.rarity) }]}>
                          <Ionicons name={ingredientData.icon as any} size={20} color="#fff" />
                        </View>
                        <View style={styles.ingredientInfo}>
                          <Text style={styles.ingredientName}>{ingredientData.name}</Text>
                          <Text style={styles.ingredientLocation}>{ingredientData.location}</Text>
                        </View>
                        <Text style={[
                          styles.ingredientQuantity,
                          { color: hasEnough ? '#28c04c' : '#c02d28' }
                        ]}>
                          {ingredientData.quantity} / {ingredient.quantity}
                        </Text>
                        <Ionicons 
                          name={hasEnough ? "checkmark-circle" : "close-circle"} 
                          size={20} 
                          color={hasEnough ? "#28c04c" : "#c02d28"} 
                        />
                      </View>
                    );
                  })}
                </View>

                {isCrafting && (
                  <View style={styles.craftingProgressContainer}>
                    <Text style={styles.craftingProgressTitle}>Crafting...</Text>
                    <View style={styles.progressBar}>
                      <View style={[styles.progressFill, { width: `${craftingProgress}%` }]} />
                    </View>
                    <Text style={styles.progressText}>{Math.round(craftingProgress)}%</Text>
                  </View>
                )}

                {selectedRecipe.discovered && !isCrafting && (
                  <TouchableOpacity
                    style={[
                      styles.craftButton,
                      !canCraftRecipe(selectedRecipe) && styles.disabledButton
                    ]}
                    onPress={() => handleCraftRecipe(selectedRecipe)}
                    disabled={!canCraftRecipe(selectedRecipe)}
                  >
                    <Ionicons name="flask" size={20} color="#fff" />
                    <Text style={styles.craftButtonText}>
                      Craft {selectedRecipe.resultQuantity}x {selectedRecipe.name}
                    </Text>
                  </TouchableOpacity>
                )}

                {!selectedRecipe.discovered && (
                  <View style={styles.unknownContainer}>
                    <Ionicons name="help-circle" size={20} color="#A89968" />
                    <Text style={styles.unknownText}>Recipe not yet discovered</Text>
                  </View>
                )}
              </ScrollView>
            </>
          )}
        </View>
      </View>
    </Modal>
  );

  const renderIngredientsModal = () => (
    <Modal
      visible={showIngredientsModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowIngredientsModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Alchemy Ingredients</Text>
            <TouchableOpacity onPress={() => setShowIngredientsModal(false)}>
              <Ionicons name="close" size={24} color="#D4AF37" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {ALCHEMY_INGREDIENTS.map((ingredient) => (
              <View key={ingredient.id} style={styles.ingredientDetailItem}>
                <View style={[styles.ingredientIcon, { backgroundColor: getRarityColor(ingredient.rarity) }]}>
                  <Ionicons name={ingredient.icon as any} size={24} color="#fff" />
                </View>
                <View style={styles.ingredientDetails}>
                  <Text style={[styles.ingredientName, { color: getRarityColor(ingredient.rarity) }]}>
                    {ingredient.name}
                  </Text>
                  <Text style={styles.ingredientType}>
                    {ingredient.type.charAt(0).toUpperCase() + ingredient.type.slice(1)} • {ingredient.rarity}
                  </Text>
                  <Text style={styles.ingredientDescription}>{ingredient.description}</Text>
                  <Text style={styles.ingredientLocation}>Found in: {ingredient.location}</Text>
                  <View style={styles.ingredientQuantityContainer}>
                    <Text style={styles.ingredientQuantityLabel}>Owned: </Text>
                    <Text style={styles.ingredientQuantityValue}>{ingredient.quantity}</Text>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderRecipeItem = ({ item }: { item: AlchemyRecipe }) => (
    <TouchableOpacity
      style={[
        styles.recipeItem,
        !item.discovered && styles.unknownRecipeItem
      ]}
      onPress={() => handleRecipePress(item)}
    >
      <View style={[styles.recipeIcon, { backgroundColor: getTypeColor(item.type) }]}>
        <Ionicons 
          name={item.discovered ? item.icon as any : 'help'} 
          size={24} 
          color={item.discovered ? "#fff" : "#666"} 
        />
      </View>

      <View style={styles.recipeInfo}>
        <Text style={[styles.recipeName, { color: getRarityColor(item.rarity) }]}>
          {item.discovered ? item.name : '???'}
        </Text>
        <Text style={styles.recipeType}>
          {item.type.charAt(0).toUpperCase() + item.type.slice(1)} • Level {item.level}
        </Text>
        {item.discovered && (
          <Text style={styles.recipeEffect} numberOfLines={1}>
            {item.effect}
          </Text>
        )}
      </View>

      <View style={styles.recipeStatus}>
        {item.discovered && canCraftRecipe(item) && (
          <Ionicons name="flask" size={20} color="#28c04c" />
        )}
        {item.discovered && !canCraftRecipe(item) && (
          <Ionicons name="warning" size={20} color="#ff8c00" />
        )}
        {!item.discovered && (
          <Ionicons name="lock-closed" size={20} color="#c02d28" />
        )}
      </View>
    </TouchableOpacity>
  );

  const discoveredRecipes = ALCHEMY_RECIPES.filter(r => r.discovered).length;
  const craftableRecipes = ALCHEMY_RECIPES.filter(r => canCraftRecipe(r)).length;
  const totalIngredients = ALCHEMY_INGREDIENTS.reduce((sum, ing) => sum + ing.quantity, 0);

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20alchemy%20lab&aspect=9:16&seed=alchemy' }}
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
          <Text style={styles.title}>ALCHEMY</Text>
          <TouchableOpacity
            style={styles.ingredientsButton}
            onPress={() => setShowIngredientsModal(true)}
          >
            <Ionicons name="leaf" size={24} color="#D4AF37" />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{discoveredRecipes}</Text>
            <Text style={styles.statLabel}>Recipes</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{craftableRecipes}</Text>
            <Text style={styles.statLabel}>Craftable</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{totalIngredients}</Text>
            <Text style={styles.statLabel}>Ingredients</Text>
          </View>
        </View>

        {/* Filters */}
        <View style={styles.filtersContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            {['all', 'healing', 'buff', 'resist', 'damage', 'utility'].map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.filterButton,
                  filterType === type && styles.activeFilterButton
                ]}
                onPress={() => setFilterType(type as any)}
              >
                <Text style={[
                  styles.filterButtonText,
                  filterType === type && styles.activeFilterButtonText
                ]}>
                  {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            {['all', 'discovered', 'undiscovered'].map((status) => (
              <TouchableOpacity
                key={status}
                style={[
                  styles.filterButton,
                  filterDiscovered === status && styles.activeFilterButton
                ]}
                onPress={() => setFilterDiscovered(status as any)}
              >
                <Text style={[
                  styles.filterButtonText,
                  filterDiscovered === status && styles.activeFilterButtonText
                ]}>
                  {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Recipes List */}
        <FlatList
          data={filteredRecipes}
          renderItem={renderRecipeItem}
          keyExtractor={(item) => item.id}
          style={styles.recipesList}
          showsVerticalScrollIndicator={false}
        />

        {/* Quick Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={() => setShowIngredientsModal(true)}>
            <Ionicons name="leaf" size={20} color="#A89968" />
            <Text style={styles.actionText}>Ingredients</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="book" size={20} color="#A89968" />
            <Text style={styles.actionText}>Recipe Book</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="flask" size={20} color="#A89968" />
            <Text style={styles.actionText}>Quick Craft</Text>
          </TouchableOpacity>
        </View>

        {renderRecipeModal()}
        {renderIngredientsModal()}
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
  ingredientsButton: {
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
  filtersContainer: {
    marginBottom: 16,
  },
  filterScroll: {
    marginBottom: 8,
  },
  filterButton: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  activeFilterButton: {
    backgroundColor: '#D4AF37',
    borderColor: '#D4AF37',
  },
  filterButtonText: {
    color: '#A89968',
    fontSize: 12,
    fontWeight: '600',
  },
  activeFilterButtonText: {
    color: '#000',
  },
  recipesList: {
    flex: 1,
    marginBottom: 16,
  },
  recipeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(20, 20, 20, 0.8)',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#3A3A3A',
  },
  unknownRecipeItem: {
    opacity: 0.6,
  },
  recipeIcon: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  recipeInfo: {
    flex: 1,
  },
  recipeName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  recipeType: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 4,
  },
  recipeEffect: {
    fontSize: 12,
    color: '#28c04c',
  },
  recipeStatus: {
    alignItems: 'center',
    width: 24,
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
  recipeIconContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  recipeIconLarge: {
    width: 80,
    height: 80,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  recipeBadges: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#fff',
  },
  recipeDescription: {
    fontSize: 16,
    color: '#A89968',
    lineHeight: 22,
    marginBottom: 16,
    textAlign: 'center',
  },
  recipeEffectContainer: {
    backgroundColor: 'rgba(40, 192, 76, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#28c04c',
  },
  effectTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#28c04c',
    marginBottom: 8,
  },
  effectText: {
    fontSize: 14,
    color: '#A89968',
    marginBottom: 4,
  },
  effectDuration: {
    fontSize: 12,
    color: '#D4AF37',
  },
  recipeInfoContainer: {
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
  ingredientsContainer: {
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  ingredientsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  ingredientIcon: {
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  ingredientInfo: {
    flex: 1,
  },
  ingredientName: {
    fontSize: 14,
    color: '#D4AF37',
    fontWeight: 'bold',
  },
  ingredientLocation: {
    fontSize: 12,
    color: '#A89968',
  },
  ingredientQuantity: {
    fontSize: 12,
    fontWeight: 'bold',
    marginRight: 8,
  },
  craftingProgressContainer: {
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#D4AF37',
  },
  craftingProgressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 8,
    textAlign: 'center',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#3A3A3A',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#D4AF37',
  },
  progressText: {
    fontSize: 14,
    color: '#D4AF37',
    textAlign: 'center',
  },
  craftButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#28c04c',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  disabledButton: {
    backgroundColor: '#666',
    opacity: 0.5,
  },
  craftButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 8,
  },
  unknownContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(168, 153, 104, 0.2)',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  unknownText: {
    fontSize: 16,
    color: '#A89968',
    marginLeft: 8,
  },
  ingredientDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  ingredientDetails: {
    flex: 1,
    marginLeft: 12,
  },
  ingredientType: {
    fontSize: 12,
    color: '#A89968',
    marginVertical: 2,
  },
  ingredientDescription: {
    fontSize: 12,
    color: '#A89968',
    marginVertical: 4,
    lineHeight: 16,
  },
  ingredientQuantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ingredientQuantityLabel: {
    fontSize: 12,
    color: '#A89968',
  },
  ingredientQuantityValue: {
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
