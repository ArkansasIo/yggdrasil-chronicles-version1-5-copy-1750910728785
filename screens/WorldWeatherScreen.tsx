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

interface WeatherCondition {
  type: 'Clear' | 'Cloudy' | 'Rainy' | 'Stormy' | 'Foggy' | 'Snowy' | 'Ash' | 'Corrupted';
  intensity: 'Light' | 'Moderate' | 'Heavy' | 'Extreme';
  temperature: number; // in Celsius
  humidity: number; // percentage
  windSpeed: number; // km/h
  visibility: number; // percentage
  icon: string;
  effects: WeatherEffect[];
  description: string;
}

interface WeatherEffect {
  name: string;
  type: 'Positive' | 'Negative' | 'Neutral';
  description: string;
  statModifiers: { [key: string]: number };
  icon: string;
}

interface RegionWeather {
  region: WorldRegion;
  current: WeatherCondition;
  forecast: WeatherCondition[];
  timeOfDay: 'Dawn' | 'Morning' | 'Noon' | 'Afternoon' | 'Dusk' | 'Night' | 'Midnight';
  temperature: number;
  season: 'Spring' | 'Summer' | 'Autumn' | 'Winter';
  specialConditions: string[];
}

interface TimeOfDayEffect {
  timeOfDay: string;
  effects: string[];
  statModifiers: { [key: string]: number };
  spawnChanges: string[];
  description: string;
  icon: string;
}

const WEATHER_CONDITIONS: { [key: string]: WeatherCondition } = {
  clear: {
    type: 'Clear',
    intensity: 'Light',
    temperature: 22,
    humidity: 45,
    windSpeed: 8,
    visibility: 100,
    icon: 'sunny',
    effects: [
      {
        name: 'Clear Skies',
        type: 'Positive',
        description: 'Perfect visibility and comfortable conditions',
        statModifiers: { stamina_regen: 10, movement_speed: 5 },
        icon: 'eye',
      }
    ],
    description: 'Clear skies with excellent visibility',
  },
  rainy: {
    type: 'Rainy',
    intensity: 'Moderate',
    temperature: 15,
    humidity: 85,
    windSpeed: 15,
    visibility: 70,
    icon: 'rainy',
    effects: [
      {
        name: 'Wet Conditions',
        type: 'Negative',
        description: 'Reduced fire damage, increased lightning vulnerability',
        statModifiers: { fire_resistance: -20, lightning_resistance: -15, movement_speed: -10 },
        icon: 'water',
      },
      {
        name: 'Sound Masking',
        type: 'Positive',
        description: 'Rain masks movement sounds',
        statModifiers: { stealth: 15 },
        icon: 'ear-outline',
      }
    ],
    description: 'Steady rainfall reduces visibility and affects combat',
  },
  stormy: {
    type: 'Stormy',
    intensity: 'Heavy',
    temperature: 12,
    humidity: 90,
    windSpeed: 45,
    visibility: 50,
    icon: 'thunderstorm',
    effects: [
      {
        name: 'Lightning Storm',
        type: 'Negative',
        description: 'Random lightning strikes, increased lightning damage',
        statModifiers: { lightning_damage: 25, fire_resistance: -30, movement_speed: -20 },
        icon: 'flash',
      },
      {
        name: 'High Winds',
        type: 'Negative',
        description: 'Strong winds affect projectile accuracy',
        statModifiers: { ranged_accuracy: -25 },
        icon: 'leaf',
      }
    ],
    description: 'Dangerous thunderstorm with lightning and high winds',
  },
  foggy: {
    type: 'Foggy',
    intensity: 'Heavy',
    temperature: 8,
    humidity: 95,
    windSpeed: 5,
    visibility: 30,
    icon: 'cloudy',
    effects: [
      {
        name: 'Dense Fog',
        type: 'Negative',
        description: 'Severely reduced visibility',
        statModifiers: { visibility_range: -70, ranged_accuracy: -40 },
        icon: 'eye-off',
      },
      {
        name: 'Stealth Enhancement',
        type: 'Positive',
        description: 'Fog provides excellent cover',
        statModifiers: { stealth: 30 },
        icon: 'eye-off-outline',
      }
    ],
    description: 'Thick fog severely limits visibility but aids stealth',
  },
  ash: {
    type: 'Ash',
    intensity: 'Moderate',
    temperature: 35,
    humidity: 20,
    windSpeed: 20,
    visibility: 60,
    icon: 'cloud',
    effects: [
      {
        name: 'Ash Fall',
        type: 'Negative',
        description: 'Volcanic ash affects breathing and visibility',
        statModifiers: { stamina_regen: -15, fire_resistance: 10, visibility_range: -30 },
        icon: 'cloud-outline',
      }
    ],
    description: 'Volcanic ash falls from darkened skies',
  },
  corrupted: {
    type: 'Corrupted',
    intensity: 'Extreme',
    temperature: 45,
    humidity: 60,
    windSpeed: 25,
    visibility: 40,
    icon: 'skull',
    effects: [
      {
        name: 'Scarlet Rot',
        type: 'Negative',
        description: 'Corrupted atmosphere causes gradual rot buildup',
        statModifiers: { rot_buildup: 5, health_regen: -50 },
        icon: 'warning',
      },
      {
        name: 'Corruption Resistance',
        type: 'Positive',
        description: 'Extended exposure builds resistance',
        statModifiers: { rot_resistance: 10 },
        icon: 'shield',
      }
    ],
    description: 'Corrupted atmosphere filled with Scarlet Rot',
  }
};

const TIME_EFFECTS: TimeOfDayEffect[] = [
  {
    timeOfDay: 'Dawn',
    effects: ['Peaceful atmosphere', 'Enhanced mana regeneration', 'Undead weakness'],
    statModifiers: { mana_regen: 15, holy_damage: 10 },
    spawnChanges: ['Reduced undead spawns', 'Increased wildlife activity'],
    description: 'The first light of dawn brings hope and renewed energy',
    icon: 'partly-sunny',
  },
  {
    timeOfDay: 'Morning',
    effects: ['Optimal visibility', 'Increased movement speed', 'Clear thinking'],
    statModifiers: { movement_speed: 10, visibility_range: 20, exp_gain: 5 },
    spawnChanges: ['Normal enemy spawns', 'Active merchant NPCs'],
    description: 'The bright morning sun illuminates the path ahead',
    icon: 'sunny',
  },
  {
    timeOfDay: 'Noon',
    effects: ['Maximum visibility', 'Hot temperatures', 'Stamina drain'],
    statModifiers: { visibility_range: 30, stamina_drain: 10, fire_resistance: -10 },
    spawnChanges: ['Some enemies seek shade', 'Reduced activity'],
    description: 'The scorching midday sun beats down mercilessly',
    icon: 'sunny-outline',
  },
  {
    timeOfDay: 'Afternoon',
    effects: ['Pleasant conditions', 'Balanced attributes', 'Social activity'],
    statModifiers: { all_stats: 5 },
    spawnChanges: ['Normal activity levels', 'NPCs more talkative'],
    description: 'The comfortable afternoon provides ideal conditions',
    icon: 'partly-sunny-outline',
  },
  {
    timeOfDay: 'Dusk',
    effects: ['Beautiful lighting', 'Magic enhancement', 'Transitional period'],
    statModifiers: { magic_damage: 15, stealth: 10 },
    spawnChanges: ['Nocturnal creatures begin to stir', 'Day creatures retreat'],
    description: 'The golden hour casts magical light across the land',
    icon: 'moon',
  },
  {
    timeOfDay: 'Night',
    effects: ['Darkness concealment', 'Undead activity', 'Cold temperatures'],
    statModifiers: { stealth: 20, cold_resistance: -15, undead_damage: 15 },
    spawnChanges: ['Increased undead spawns', 'Nocturnal predators active'],
    description: 'The darkness of night brings danger and opportunity',
    icon: 'moon-outline',
  },
  {
    timeOfDay: 'Midnight',
    effects: ['Peak darkness', 'Maximum undead power', 'Extreme conditions'],
    statModifiers: { stealth: 30, undead_damage: 25, stamina_regen: -20 },
    spawnChanges: ['Maximum undead activity', 'Rare night creatures'],
    description: 'The witching hour when the veil between worlds is thinnest',
    icon: 'moon-sharp',
  },
];

const REGION_WEATHER: RegionWeather[] = [
  {
    region: WorldRegion.LIMGRAVE,
    current: WEATHER_CONDITIONS.clear,
    forecast: [WEATHER_CONDITIONS.clear, WEATHER_CONDITIONS.cloudy, WEATHER_CONDITIONS.rainy],
    timeOfDay: 'Afternoon',
    temperature: 22,
    season: 'Spring',
    specialConditions: ['Grace Light', 'Erdtree Influence'],
  },
  {
    region: WorldRegion.STORMVEIL,
    current: WEATHER_CONDITIONS.stormy,
    forecast: [WEATHER_CONDITIONS.stormy, WEATHER_CONDITIONS.stormy, WEATHER_CONDITIONS.cloudy],
    timeOfDay: 'Dusk',
    temperature: 15,
    season: 'Autumn',
    specialConditions: ['Perpetual Storm', 'High Winds'],
  },
  {
    region: WorldRegion.LIURNIA,
    current: WEATHER_CONDITIONS.foggy,
    forecast: [WEATHER_CONDITIONS.foggy, WEATHER_CONDITIONS.rainy, WEATHER_CONDITIONS.clear],
    timeOfDay: 'Morning',
    temperature: 12,
    season: 'Winter',
    specialConditions: ['Lake Mists', 'Glintstone Influence'],
  },
  {
    region: WorldRegion.CAELID,
    current: WEATHER_CONDITIONS.corrupted,
    forecast: [WEATHER_CONDITIONS.corrupted, WEATHER_CONDITIONS.ash, WEATHER_CONDITIONS.corrupted],
    timeOfDay: 'Night',
    temperature: 45,
    season: 'Summer',
    specialConditions: ['Scarlet Rot', 'Permanent Corruption', 'Red Sky'],
  },
  {
    region: WorldRegion.LEYNDELL,
    current: WEATHER_CONDITIONS.ash,
    forecast: [WEATHER_CONDITIONS.ash, WEATHER_CONDITIONS.stormy, WEATHER_CONDITIONS.clear],
    timeOfDay: 'Noon',
    temperature: 28,
    season: 'Summer',
    specialConditions: ['Erdtree Ash', 'Golden Light'],
  },
];

export default function WorldWeatherScreen() {
  const navigation = useNavigation();
  const { player, activeRegion } = useGameContext();

  const [selectedRegion, setSelectedRegion] = useState<RegionWeather | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedTab, setSelectedTab] = useState<'current' | 'forecast' | 'effects'>('current');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  const getWeatherIcon = (condition: WeatherCondition) => {
    return condition.icon as any;
  };

  const getEffectColor = (type: string) => {
    switch (type) {
      case 'Positive': return '#4CAF50';
      case 'Negative': return '#F44336';
      case 'Neutral': return '#FF9800';
      default: return '#666';
    }
  };

  const getTemperatureColor = (temp: number) => {
    if (temp < 0) return '#81D4FA';
    if (temp < 10) return '#4FC3F7';
    if (temp < 20) return '#66BB6A';
    if (temp < 30) return '#FFB74D';
    if (temp < 40) return '#FF8A65';
    return '#F44336';
  };

  const getTimeIcon = (timeOfDay: string) => {
    const timeData = TIME_EFFECTS.find(t => t.timeOfDay === timeOfDay);
    return timeData?.icon as any || 'time';
  };

  const formatStatModifier = (key: string, value: number) => {
    const prefix = value > 0 ? '+' : '';
    const formattedKey = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    return `${formattedKey}: ${prefix}${value}${key.includes('resistance') || key.includes('damage') || key.includes('speed') ? '%' : ''}`;
  };

  const RegionWeatherCard = ({ regionWeather }: { regionWeather: RegionWeather }) => {
    const timeEffect = TIME_EFFECTS.find(t => t.timeOfDay === regionWeather.timeOfDay);
    
    return (
      <TouchableOpacity
        style={[
          styles.weatherCard,
          activeRegion === regionWeather.region && styles.activeRegionCard
        ]}
        onPress={() => {
          setSelectedRegion(regionWeather);
          setShowDetailModal(true);
        }}
      >
        <View style={styles.weatherHeader}>
          <View style={styles.regionInfo}>
            <Text style={styles.regionName}>{regionWeather.region}</Text>
            <Text style={styles.timeOfDay}>{regionWeather.timeOfDay}</Text>
          </View>
          <View style={styles.weatherIcons}>
            <Ionicons 
              name={getTimeIcon(regionWeather.timeOfDay)} 
              size={20} 
              color="#D4AF37" 
            />
            <Ionicons 
              name={getWeatherIcon(regionWeather.current)} 
              size={24} 
              color="#A89968" 
            />
          </View>
        </View>

        <View style={styles.weatherStats}>
          <View style={styles.statGroup}>
            <Text style={[styles.temperature, { color: getTemperatureColor(regionWeather.temperature) }]}>
              {regionWeather.temperature}°C
            </Text>
            <Text style={styles.weatherType}>{regionWeather.current.type}</Text>
          </View>
          <View style={styles.statGroup}>
            <Text style={styles.statLabel}>Visibility</Text>
            <Text style={styles.statValue}>{regionWeather.current.visibility}%</Text>
          </View>
          <View style={styles.statGroup}>
            <Text style={styles.statLabel}>Wind</Text>
            <Text style={styles.statValue}>{regionWeather.current.windSpeed} km/h</Text>
          </View>
        </View>

        <Text style={styles.weatherDescription} numberOfLines={2}>
          {regionWeather.current.description}
        </Text>

        <View style={styles.effectsPreview}>
          <Text style={styles.effectsLabel}>Active Effects:</Text>
          <View style={styles.effectsList}>
            {regionWeather.current.effects.slice(0, 2).map((effect, index) => (
              <View key={index} style={[styles.effectBadge, { backgroundColor: getEffectColor(effect.type) }]}>
                <Text style={styles.effectBadgeText}>{effect.name}</Text>
              </View>
            ))}
            {regionWeather.current.effects.length > 2 && (
              <Text style={styles.moreEffects}>+{regionWeather.current.effects.length - 2} more</Text>
            )}
          </View>
        </View>

        {regionWeather.specialConditions.length > 0 && (
          <View style={styles.specialConditions}>
            <Text style={styles.specialLabel}>Special:</Text>
            <Text style={styles.specialText} numberOfLines={1}>
              {regionWeather.specialConditions.join(', ')}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ImageBackground
      source={{ uri: 'https://api.a0.dev/assets/image?text=Fantasy%20weather%20system&aspect=9:16&seed=weather' }}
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
          <Text style={styles.title}>WEATHER & TIME</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.globalTimeContainer}>
          <Text style={styles.globalTimeTitle}>Current Game Time</Text>
          <View style={styles.globalTimeInfo}>
            <Ionicons name="time" size={20} color="#D4AF37" />
            <Text style={styles.globalTime}>
              {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
            <Text style={styles.globalDate}>
              {currentTime.toLocaleDateString()}
            </Text>
          </View>
        </View>

        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'current' && styles.activeTab]}
            onPress={() => setSelectedTab('current')}
          >
            <Text style={[styles.tabText, selectedTab === 'current' && styles.activeTabText]}>
              Current
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'forecast' && styles.activeTab]}
            onPress={() => setSelectedTab('forecast')}
          >
            <Text style={[styles.tabText, selectedTab === 'forecast' && styles.activeTabText]}>
              Forecast
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'effects' && styles.activeTab]}
            onPress={() => setSelectedTab('effects')}
          >
            <Text style={[styles.tabText, selectedTab === 'effects' && styles.activeTabText]}>
              Time Effects
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {selectedTab === 'current' && (
            <>
              <Text style={styles.sectionTitle}>Regional Weather</Text>
              {REGION_WEATHER.map(regionWeather => (
                <RegionWeatherCard key={regionWeather.region} regionWeather={regionWeather} />
              ))}
            </>
          )}

          {selectedTab === 'forecast' && (
            <>
              <Text style={styles.sectionTitle}>24-Hour Forecast</Text>
              {REGION_WEATHER.map(regionWeather => (
                <View key={regionWeather.region} style={styles.forecastCard}>
                  <Text style={styles.forecastRegion}>{regionWeather.region}</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {regionWeather.forecast.map((weather, index) => (
                      <View key={index} style={styles.forecastItem}>
                        <Text style={styles.forecastTime}>+{(index + 1) * 8}h</Text>
                        <Ionicons name={getWeatherIcon(weather)} size={20} color="#A89968" />
                        <Text style={styles.forecastType}>{weather.type}</Text>
                        <Text style={[styles.forecastTemp, { color: getTemperatureColor(weather.temperature) }]}>
                          {weather.temperature}°
                        </Text>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              ))}
            </>
          )}

          {selectedTab === 'effects' && (
            <>
              <Text style={styles.sectionTitle}>Time of Day Effects</Text>
              {TIME_EFFECTS.map(timeEffect => (
                <View key={timeEffect.timeOfDay} style={styles.timeEffectCard}>
                  <View style={styles.timeEffectHeader}>
                    <Ionicons name={timeEffect.icon as any} size={24} color="#D4AF37" />
                    <Text style={styles.timeEffectName}>{timeEffect.timeOfDay}</Text>
                  </View>
                  
                  <Text style={styles.timeEffectDescription}>{timeEffect.description}</Text>
                  
                  <View style={styles.timeEffectDetails}>
                    <Text style={styles.effectSubtitle}>Effects:</Text>
                    {timeEffect.effects.map((effect, index) => (
                      <Text key={index} style={styles.effectItem}>• {effect}</Text>
                    ))}
                    
                    <Text style={styles.effectSubtitle}>Stat Modifiers:</Text>
                    {Object.entries(timeEffect.statModifiers).map(([key, value]) => (
                      <Text key={key} style={[styles.modifierItem, { color: value > 0 ? '#4CAF50' : '#F44336' }]}>
                        • {formatStatModifier(key, value)}
                      </Text>
                    ))}
                    
                    <Text style={styles.effectSubtitle}>Spawn Changes:</Text>
                    {timeEffect.spawnChanges.map((change, index) => (
                      <Text key={index} style={styles.spawnItem}>• {change}</Text>
                    ))}
                  </View>
                </View>
              ))}
            </>
          )}
        </ScrollView>

        {/* Weather Detail Modal */}
        <Modal
          visible={showDetailModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDetailModal(false)}
        >
          <View style={styles.modalOverlay}>
            <ScrollView style={styles.modalScrollView} contentContainerStyle={styles.modalContent}>
              {selectedRegion && (
                <>
                  <View style={styles.modalHeader}>
                    <Text style={styles.modalTitle}>{selectedRegion.region}</Text>
                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={() => setShowDetailModal(false)}
                    >
                      <Ionicons name="close" size={24} color="#D4AF37" />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.modalWeatherOverview}>
                    <View style={styles.modalWeatherHeader}>
                      <Ionicons name={getWeatherIcon(selectedRegion.current)} size={32} color="#D4AF37" />
                      <View style={styles.modalWeatherInfo}>
                        <Text style={styles.modalWeatherType}>{selectedRegion.current.type}</Text>
                        <Text style={styles.modalWeatherIntensity}>{selectedRegion.current.intensity}</Text>
                      </View>
                      <Text style={[styles.modalTemperature, { color: getTemperatureColor(selectedRegion.temperature) }]}>
                        {selectedRegion.temperature}°C
                      </Text>
                    </View>
                    <Text style={styles.modalWeatherDescription}>{selectedRegion.current.description}</Text>
                  </View>

                  <View style={styles.modalStatsGrid}>
                    <View style={styles.modalStatItem}>
                      <Text style={styles.modalStatLabel}>Humidity</Text>
                      <Text style={styles.modalStatValue}>{selectedRegion.current.humidity}%</Text>
                    </View>
                    <View style={styles.modalStatItem}>
                      <Text style={styles.modalStatLabel}>Wind Speed</Text>
                      <Text style={styles.modalStatValue}>{selectedRegion.current.windSpeed} km/h</Text>
                    </View>
                    <View style={styles.modalStatItem}>
                      <Text style={styles.modalStatLabel}>Visibility</Text>
                      <Text style={styles.modalStatValue}>{selectedRegion.current.visibility}%</Text>
                    </View>
                    <View style={styles.modalStatItem}>
                      <Text style={styles.modalStatLabel}>Season</Text>
                      <Text style={styles.modalStatValue}>{selectedRegion.season}</Text>
                    </View>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Current Effects</Text>
                    {selectedRegion.current.effects.map((effect, index) => (
                      <View key={index} style={styles.modalEffectItem}>
                        <View style={styles.modalEffectHeader}>
                          <Ionicons name={effect.icon as any} size={16} color={getEffectColor(effect.type)} />
                          <Text style={[styles.modalEffectName, { color: getEffectColor(effect.type) }]}>
                            {effect.name}
                          </Text>
                        </View>
                        <Text style={styles.modalEffectDescription}>{effect.description}</Text>
                        <View style={styles.modalEffectModifiers}>
                          {Object.entries(effect.statModifiers).map(([key, value]) => (
                            <Text key={key} style={[styles.modalModifier, { color: value > 0 ? '#4CAF50' : '#F44336' }]}>
                              {formatStatModifier(key, value)}
                            </Text>
                          ))}
                        </View>
                      </View>
                    ))}
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>Time of Day: {selectedRegion.timeOfDay}</Text>
                    {TIME_EFFECTS.filter(t => t.timeOfDay === selectedRegion.timeOfDay).map(timeEffect => (
                      <View key={timeEffect.timeOfDay} style={styles.modalTimeEffect}>
                        <Text style={styles.modalTimeDescription}>{timeEffect.description}</Text>
                        <Text style={styles.modalEffectSubtitle}>Time Effects:</Text>
                        {timeEffect.effects.map((effect, index) => (
                          <Text key={index} style={styles.modalTimeEffectItem}>• {effect}</Text>
                        ))}
                      </View>
                    ))}
                  </View>

                  {selectedRegion.specialConditions.length > 0 && (
                    <View style={styles.modalSection}>
                      <Text style={styles.modalSectionTitle}>Special Conditions</Text>
                      {selectedRegion.specialConditions.map((condition, index) => (
                        <Text key={index} style={styles.modalSpecialCondition}>• {condition}</Text>
                      ))}
                    </View>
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
  globalTimeContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  globalTimeTitle: {
    fontSize: 14,
    color: '#A89968',
    marginBottom: 8,
    textAlign: 'center',
  },
  globalTimeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  globalTime: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginLeft: 8,
    marginRight: 16,
  },
  globalDate: {
    fontSize: 14,
    color: '#A89968',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 8,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
  },
  tabText: {
    fontSize: 14,
    color: '#A89968',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#D4AF37',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
  },
  weatherCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  activeRegionCard: {
    borderColor: '#D4AF37',
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
  },
  weatherHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  regionInfo: {
    flex: 1,
  },
  regionName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 2,
  },
  timeOfDay: {
    fontSize: 12,
    color: '#A89968',
  },
  weatherIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weatherStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statGroup: {
    alignItems: 'center',
  },
  temperature: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  weatherType: {
    fontSize: 12,
    color: '#A89968',
  },
  statLabel: {
    fontSize: 10,
    color: '#666',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 12,
    color: '#A89968',
    fontWeight: 'bold',
  },
  weatherDescription: {
    fontSize: 13,
    color: '#CCC',
    lineHeight: 16,
    marginBottom: 12,
  },
  effectsPreview: {
    marginBottom: 8,
  },
  effectsLabel: {
    fontSize: 12,
    color: '#D4AF37',
    fontWeight: 'bold',
    marginBottom: 6,
  },
  effectsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  effectBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginRight: 6,
    marginBottom: 4,
  },
  effectBadgeText: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
  },
  moreEffects: {
    fontSize: 10,
    color: '#666',
    fontStyle: 'italic',
  },
  specialConditions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  specialLabel: {
    fontSize: 11,
    color: '#FF9800',
    fontWeight: 'bold',
    marginRight: 6,
  },
  specialText: {
    fontSize: 11,
    color: '#FFB74D',
    flex: 1,
  },
  forecastCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  forecastRegion: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 12,
  },
  forecastItem: {
    alignItems: 'center',
    marginRight: 16,
    minWidth: 60,
  },
  forecastTime: {
    fontSize: 10,
    color: '#A89968',
    marginBottom: 4,
  },
  forecastType: {
    fontSize: 10,
    color: '#CCC',
    marginTop: 4,
    marginBottom: 2,
    textAlign: 'center',
  },
  forecastTemp: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  timeEffectCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
  },
  timeEffectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeEffectName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginLeft: 8,
  },
  timeEffectDescription: {
    fontSize: 14,
    color: '#CCC',
    lineHeight: 18,
    marginBottom: 12,
  },
  timeEffectDetails: {
    marginTop: 8,
  },
  effectSubtitle: {
    fontSize: 13,
    color: '#D4AF37',
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  effectItem: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 2,
  },
  modifierItem: {
    fontSize: 12,
    marginBottom: 2,
    fontWeight: '500',
  },
  spawnItem: {
    fontSize: 12,
    color: '#FFB74D',
    marginBottom: 2,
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
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  closeButton: {
    padding: 4,
  },
  modalWeatherOverview: {
    marginBottom: 16,
  },
  modalWeatherHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  modalWeatherInfo: {
    flex: 1,
    marginLeft: 12,
  },
  modalWeatherType: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  modalWeatherIntensity: {
    fontSize: 14,
    color: '#A89968',
  },
  modalTemperature: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  modalWeatherDescription: {
    fontSize: 14,
    color: '#CCC',
    lineHeight: 18,
  },
  modalStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalStatItem: {
    width: '48%',
    backgroundColor: 'rgba(212, 175, 55, 0.1)',
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
    alignItems: 'center',
  },
  modalStatLabel: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 2,
  },
  modalStatValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#D4AF37',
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
  modalEffectItem: {
    backgroundColor: 'rgba(212, 175, 55, 0.05)',
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  modalEffectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalEffectName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  modalEffectDescription: {
    fontSize: 12,
    color: '#CCC',
    marginBottom: 6,
  },
  modalEffectModifiers: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  modalModifier: {
    fontSize: 11,
    marginRight: 12,
    marginBottom: 2,
    fontWeight: '500',
  },
  modalTimeEffect: {
    backgroundColor: 'rgba(212, 175, 55, 0.05)',
    borderRadius: 6,
    padding: 8,
  },
  modalTimeDescription: {
    fontSize: 14,
    color: '#CCC',
    marginBottom: 8,
  },
  modalEffectSubtitle: {
    fontSize: 13,
    color: '#D4AF37',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  modalTimeEffectItem: {
    fontSize: 12,
    color: '#A89968',
    marginBottom: 2,
  },
  modalSpecialCondition: {
    fontSize: 14,
    color: '#FFB74D',
    marginBottom: 4,
  },
});
