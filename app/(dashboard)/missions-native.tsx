import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { Colors } from '@/constants/Colors';
import { useLanguage } from '@/contexts/LanguageContext';

interface Mission {
  id: string;
  title: string;
  description: string;
  shortDescription?: string;
  type: 'daily' | 'weekly' | 'one_time' | 'special';
  category: string;
  difficulty?: string;
  pointsReward: number;
  bonusReward?: number;
  requirements: any;
  imageUrl?: string;
  iconName?: string;
  isFeatured: boolean;
  maxCompletions?: number;
  partnerName?: string;
  partnerLogoUrl?: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progress: any;
  currentStep: number;
  totalSteps: number;
  completionCount: number;
  isAvailable: boolean;
  canComplete: boolean;
}

interface MissionStats {
  total: number;
  completed: number;
  inProgress: number;
}

interface MissionsResponse {
  missions: {
    featured: Mission[];
    daily: Mission[];
    weekly: Mission[];
    special: Mission[];
    all: Mission[];
  };
  stats: MissionStats;
}

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://bonus-galaxy-demo.vercel.app/api';

export default function MissionsNativeScreen() {
  const { t } = useLanguage();
  const [allMissions, setAllMissions] = useState<Mission[]>([]);
  const [stats, setStats] = useState<MissionStats>({ total: 0, completed: 0, inProgress: 0 });
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMissions = async () => {
    try {
      console.log('Fetching missions from:', `${API_URL}/mobile/missions`);
      const response = await fetch(`${API_URL}/mobile/missions`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('API returned non-JSON response (likely HTML error page)');
      }
      
      const data: MissionsResponse = await response.json();
      
      if (data.missions && data.stats) {
        setAllMissions(data.missions.all);
        setStats(data.stats);
        setError(false);
      } else {
        throw new Error('Invalid API response structure');
      }
    } catch (err) {
      console.error('Failed to fetch missions:', err);
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMissions();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchMissions();
  };

  const filteredMissions = allMissions.filter(mission => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'featured') return mission.isFeatured;
    return mission.type === selectedCategory;
  });

  const getDifficultyColor = (difficulty?: string) => {
    if (!difficulty) return Colors.primary;
    switch (difficulty.toLowerCase()) {
      case 'easy': return Colors.success;
      case 'medium': return '#f59e0b';
      case 'hard': return Colors.destructive;
      default: return Colors.primary;
    }
  };

  const getCategoryIcon = (type: string) => {
    switch (type) {
      case 'daily': return 'time-outline';
      case 'weekly': return 'calendar-outline';
      case 'special': return 'star-outline';
      case 'one_time': return 'rocket-outline';
      default: return 'star-outline';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Lade Missionen...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="warning-outline" size={64} color={Colors.destructive} />
        <Text style={styles.errorTitle}>Fehler beim Laden</Text>
        <Text style={styles.errorSubtitle}>
          Konnte Missionen nicht laden. Überprüfe deine Internetverbindung.
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => {
          setLoading(true);
          setError(false);
          fetchMissions();
        }}>
          <Ionicons name="refresh-outline" size={20} color={Colors.background} />
          <Text style={styles.retryButtonText}>Erneut versuchen</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    >
      {/* Header */}
      <LinearGradient
        colors={[Colors.primary + '20', Colors.secondary + '20']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.iconContainer}>
            <Ionicons name="rocket" size={24} color={Colors.primary} />
          </View>
          <Text style={styles.headerTitle}>Galaktische Missionen</Text>
          <Text style={styles.headerSubtitle}>
            Erfülle Missionen und sammle Nequada für die Crew
          </Text>
        </View>
      </LinearGradient>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="list-outline" size={20} color={Colors.primary} />
          <Text style={styles.statValue}>{stats.total}</Text>
          <Text style={styles.statLabel}>Missionen</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="trophy-outline" size={20} color={Colors.success} />
          <Text style={styles.statValue}>{stats.completed}</Text>
          <Text style={styles.statLabel}>Abgeschlossen</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="sync-outline" size={20} color="#f59e0b" />
          <Text style={styles.statValue}>{stats.inProgress}</Text>
          <Text style={styles.statLabel}>In Bearbeitung</Text>
        </View>
      </View>

      {/* Category Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryContainer}>
        {[
          { key: 'all', label: 'Alle', icon: 'star-outline' },
          { key: 'featured', label: 'Empfohlen', icon: 'flame-outline' },
          { key: 'daily', label: 'Täglich', icon: 'time-outline' },
          { key: 'weekly', label: 'Wöchentlich', icon: 'calendar-outline' },
          { key: 'special', label: 'Spezial', icon: 'gift-outline' }
        ].map((category) => (
          <TouchableOpacity
            key={category.key}
            onPress={() => setSelectedCategory(category.key)}
            style={[
              styles.categoryButton,
              selectedCategory === category.key && styles.categoryButtonActive
            ]}
          >
            <Ionicons 
              name={category.icon as any} 
              size={16} 
              color={selectedCategory === category.key ? Colors.background : Colors.foreground} 
            />
            <Text style={[
              styles.categoryButtonText,
              selectedCategory === category.key && styles.categoryButtonTextActive
            ]}>
              {category.label}
            </Text>
          </TouchableOpacity>
        ))}length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="planet-outline" size={64} color={Colors.muted} />
            <Text style={styles.emptyStateText}>Keine Missionen gefunden</Text>
          </View>
        ) : (
          filteredMissions.map((mission) => (
            <View key={mission.id} style={[
              styles.missionCard,
              mission.status === 'completed' && styles.missionCardCompleted,
              !mission.canComplete && styles.missionCardLocked
            ]}>
              {/* Status Icon */}
              <View style={styles.missionHeader}>
                <View style={styles.missionMeta}>
                  <View style={styles.categoryBadge}>
                    <Ionicons name={getCategoryIcon(mission.type) as any} size={12} color={Colors.foreground} />
                    <Text style={styles.categoryText}>{mission.type}</Text>
                  </View>
                  {mission.difficulty && (
                    <View style={[styles.difficultyBadge, { borderColor: getDifficultyColor(mission.difficulty) }]}>
                      <Text style={[styles.difficultyText, { color: getDifficultyColor(mission.difficulty) }]}>
                        {mission.difficulty.toUpperCase()}
                      </Text>
                    </View>
                  )}
                  {mission.isFeatured && (
                    <View style={styles.featuredBadge}>
                      <Ionicons name="flame" size={12} color="#f59e0b" />
                    </View>
                  )}
                </View>
                <View style={styles.statusIcon}>
                  {mission.status === 'completed' ? (
                    <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
                  ) : mission.status === 'in_progress' ? (
                    <Ionicons name="sync-circle" size={24} color="#f59e0b" />
                  ) : !mission.canComplete ? (
                    <Ionicons name="lock-closed" size={24} color={Colors.muted} />
                  ) : null}
                </View>
              </View>

              {/* Mission Content */}
              <Text style={styles.missionTitle}>{mission.title}</Text>
              <Text style={styles.missionDescription}>
                {mission.shortDescription || mission.description}
              </Text>

              {/* Progress Bar */}
              {mission.status === 'in_progress' && mission.totalSteps > 1 && (
                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { 
                      width: `${(mission.currentStep / mission.totalSteps) * 100}%` 
                    }]} />
                  </View>
                  <Text style={styles.progressText}>
                    {mission.currentStep}/{mission.totalSteps}
                  </Text>
                </View>
              )}

              {/* Reward */}
              <View style={styles.missionFooter}>
                <View style={styles.reward}>
                  <Ionicons name="flash" size={16} color="#f59e0b" />
                  <Text style={styles.rewardText}>
                    {mission.pointsReward.toLocaleString()} Punkte
                  </Text>
                  {mission.bonusReward && mission.bonusReward > 0 && (
                    <Text style={styles.bonusText}>+{mission.bonusReward} Bonus</Text>
                  )}
                </View>
                {mission.status !== 'completed' && mission.canComplete && mission.isAvailable && (
                  <TouchableOpacity style={styles.startButton}>
                    <Text style={styles.startButtonText}>
                      {mission.status === 'in_progress' ? 'Fortsetzen' : 'Starten'}
                    </Text>
                  </TouchableOpacity>
                )}
                {!mission.isAvailable && (
                  <Text style={styles.unavailableText}>Nicht verfügbar</Text>
                )}
              </View>

              {/* Completion count */}
              {mission.completionCount > 0 && (
                <View style={styles.completionBadge}>
                  <Text style={styles.completionText}>
                    {mission.completionCount}x abgeschlossen
                  </Text>
                </View>
              )}
            </View>
          ))
                 <Text style={styles.startButtonText}>Starten</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <LinearGradient
          colors={[Colors.primary + '20', Colors.secondary + '20']}
          style={styles.footerCard}
        >
          <Ionicons name="rocket-outline" size={20} color={Colors.primary} />
          <Text style={styles.footerText}>
            Neue Missionen werden regelmäßig hinzugefügt. Bleib dran, Commander!
          </Text>
        </LinearGradient>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: Colors.foreground,
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: Colors.background,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: Colors.foreground,
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  errorSubtitle: {
    fontSize: 16,
    color: Colors.muted,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  retryButtonText: {
    color: Colors.background,
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + '40',
  },
  headerContent: {
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.foreground,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: Colors.muted,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: Colors.card + '60',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border + '40',
    gap: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.foreground,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.muted,
  },
  categoryContainer: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 6,
    backgroundColor: Colors.card + '60',
    borderWidth: 1,
    borderColor: Colors.border + '40',
    gap: 6,
  },
  categoryButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  categoryButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.foreground,
  },
  categoryButtonTextActive: {
    color: Colors.background,
  },
  missionsContainer: {
    padding: 16,
    gap: 16,
  },
  missionCard: {
    padding: 16,
    backgroundColor: Colors.card + '60',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border + '40',
  },
  missionCardCompleted: {
    backgroundColor: Colors.success + '20',
    borderColor: Colors.success + '40',
  },
  missionCardLocked: {
    opacity: 0.6,
  },
  missionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  missionMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: Colors.background + '60',
    borderRadius: 4,
    gap: 4,
  },
  categoryText: {
    fontSize: 10,
    color: Colors.foreground,
    textTransform: 'capitalize',
  },
  difficultyBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '600',
  },
  featuredBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: '#f59e0b20',
    borderRadius: 4,
  },
  statusIcon: {
    width: 24,
    height: 24,
  },
  missionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.foreground,
    marginBottom: 8,
  },
  missionDescription: {
    fontSize: 14,
    color: Colors.muted,
    lineHeight: 20,
    marginBottom: 12,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.border + '40',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  progressText: {
    fontSize: 12,
    color: Colors.muted,
    fontWeight: '600',
  },
  timeLimit: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 6,
  },
  timeLimitText: {
    fontSize: 12,
    color: '#f59e0b',
  },
  missionFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rewardText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.foreground,
  },
  bonusText: {
    fontSize: 12,
    color: '#f59e0b',
    fontWeight: '600',
  },
  unavailableText: {
    fontSize: 12,
    color: Colors.muted,
    fontStyle: 'italic',
  },
  completionBadge: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: Colors.border + '20',
  },
  completionText: {
    fontSize: 11,
    color: Colors.muted,
    fontStyle: 'italic',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
    gap: 16,
  },
  emptyStateText: {
    fontSize: 16,
    color: Colors.muted,
  },
  startButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: Colors.primary,
    borderRadius: 6,
  },
  startButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.background,
  },
  footer: {
    padding: 16,
    paddingBottom: 32,
  },
  footerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  footerText: {
    flex: 1,
    fontSize: 14,
    color: Colors.foreground,
    lineHeight: 20,
  },
});