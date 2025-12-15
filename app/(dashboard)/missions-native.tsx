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
  reward: number;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit?: string;
  completed: boolean;
  locked: boolean;
  category: 'daily' | 'weekly' | 'special' | 'story';
}

interface MissionStats {
  totalNequada: number;
  completedCount: number;
  totalCount: number;
}

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'https://bonus-galaxy-demo.vercel.app/api';

export default function MissionsNativeScreen() {
  const { t } = useLanguage();
  const [missions, setMissions] = useState<Mission[]>([]);
  const [stats, setStats] = useState<MissionStats>({ totalNequada: 0, completedCount: 0, totalCount: 0 });
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMissions = async () => {
    try {
      console.log('Fetching missions from:', `${API_URL}/public-missions`);
      const response = await fetch(`${API_URL}/public-missions`);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('API returned non-JSON response (likely HTML error page)');
      }
      
      const data = await response.json();
      
      if (data.success) {
        setMissions(data.data.missions);
        setStats(data.data.stats);
        setError(false);
      } else {
        throw new Error(data.error || 'API returned error response');
      }
    } catch (err) {
      console.error('Failed to fetch missions:', err);
      
      // Use fallback mock data for development
      console.log('Using fallback mock data...');
      const mockMissions: Mission[] = [
        {
          id: '1',
          title: 'Erste Rechnung scannen',
          description: 'Scanne deine erste Rechnung und sammle Nequada für die Crew',
          reward: 500,
          difficulty: 'easy',
          completed: false,
          locked: false,
          category: 'story'
        },
        {
          id: '2',
          title: 'Täglicher Scanner',
          description: 'Scanne heute 3 Rechnungen',
          reward: 300,
          difficulty: 'medium',
          timeLimit: '23:59',
          completed: false,
          locked: false,
          category: 'daily'
        },
        {
          id: '3',
          title: 'Nequada Sammler',
          description: 'Sammle insgesamt 1000 Nequada Punkte',
          reward: 1000,
          difficulty: 'hard',
          completed: true,
          locked: false,
          category: 'weekly'
        },
        {
          id: '4',
          title: 'Crew Unterstützer',
          description: 'Kaufe deinen ersten Gutschein im Shop',
          reward: 750,
          difficulty: 'medium',
          completed: false,
          locked: true,
          category: 'story'
        },
        {
          id: '5',
          title: 'Galaktischer Explorer',
          description: 'Besuche alle Bereiche der App mindestens einmal',
          reward: 2000,
          difficulty: 'hard',
          completed: false,
          locked: false,
          category: 'special'
        }
      ];
      
      const mockStats = {
        totalNequada: mockMissions.filter(m => m.completed).reduce((sum, m) => sum + m.reward, 0),
        completedCount: mockMissions.filter(m => m.completed).length,
        totalCount: mockMissions.length
      };
      
      setMissions(mockMissions);
      setStats(mockStats);
      setError(false); // Don't show error when using fallback data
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

  const filteredMissions = missions.filter(mission => 
    selectedCategory === 'all' || mission.category === selectedCategory
  );

  const getDifficultyColor = (difficulty: Mission['difficulty']) => {
    switch (difficulty) {
      case 'easy': return Colors.success;
      case 'medium': return '#f59e0b';
      case 'hard': return Colors.destructive;
    }
  };

  const getCategoryIcon = (category: Mission['category']) => {
    switch (category) {
      case 'daily': return 'time-outline';
      case 'weekly': return 'calendar-outline';
      case 'special': return 'star-outline';
      case 'story': return 'rocket-outline';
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
          <Ionicons name="diamond-outline" size={20} color="#f59e0b" />
          <Text style={styles.statValue}>{stats.totalNequada.toLocaleString()}</Text>
          <Text style={styles.statLabel}>Nequada</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="trophy-outline" size={20} color={Colors.primary} />
          <Text style={styles.statValue}>{stats.completedCount}/{stats.totalCount}</Text>
          <Text style={styles.statLabel}>Abgeschlossen</Text>
        </View>
      </View>

      {/* Category Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryContainer}>
        {[
          { key: 'all', label: 'Alle', icon: 'star-outline' },
          { key: 'daily', label: 'Täglich', icon: 'time-outline' },
          { key: 'weekly', label: 'Wöchentlich', icon: 'calendar-outline' },
          { key: 'story', label: 'Story', icon: 'rocket-outline' },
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
        ))}
      </ScrollView>

      {/* Missions List */}
      <View style={styles.missionsContainer}>
        {filteredMissions.map((mission) => (
          <View key={mission.id} style={[
            styles.missionCard,
            mission.completed && styles.missionCardCompleted,
            mission.locked && styles.missionCardLocked
          ]}>
            {/* Status Icon */}
            <View style={styles.missionHeader}>
              <View style={styles.missionMeta}>
                <View style={styles.categoryBadge}>
                  <Ionicons name={getCategoryIcon(mission.category) as any} size={12} color={Colors.foreground} />
                  <Text style={styles.categoryText}>{mission.category}</Text>
                </View>
                <View style={[styles.difficultyBadge, { borderColor: getDifficultyColor(mission.difficulty) }]}>
                  <Text style={[styles.difficultyText, { color: getDifficultyColor(mission.difficulty) }]}>
                    {mission.difficulty.toUpperCase()}
                  </Text>
                </View>
              </View>
              <View style={styles.statusIcon}>
                {mission.completed ? (
                  <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
                ) : mission.locked ? (
                  <Ionicons name="lock-closed" size={24} color={Colors.muted} />
                ) : null}
              </View>
            </View>

            {/* Mission Content */}
            <Text style={styles.missionTitle}>{mission.title}</Text>
            <Text style={styles.missionDescription}>{mission.description}</Text>

            {/* Time Limit */}
            {mission.timeLimit && (
              <View style={styles.timeLimit}>
                <Ionicons name="time-outline" size={16} color="#f59e0b" />
                <Text style={styles.timeLimitText}>Endet um {mission.timeLimit}</Text>
              </View>
            )}

            {/* Reward */}
            <View style={styles.missionFooter}>
              <View style={styles.reward}>
                <Ionicons name="flash" size={16} color="#f59e0b" />
                <Text style={styles.rewardText}>{mission.reward.toLocaleString()} Nequada</Text>
              </View>
              {!mission.completed && !mission.locked && (
                <TouchableOpacity style={styles.startButton}>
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