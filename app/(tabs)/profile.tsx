import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User, LogOut, Building2, TrendingUp, DollarSign } from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { useProperties } from '@/hooks/useProperties';
import { usePayments } from '@/hooks/usePayments';
import AuthScreen from '@/components/AuthScreen';
import { Colors } from '@/constants/colors';

export default function ProfileScreen() {
  const { user, loading: authLoading, signOut } = useAuth();
  const { properties } = useProperties();
  const { payments } = usePayments();

  if (authLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: signOut },
      ]
    );
  };

  const totalInvestment = properties.reduce((sum, p) => sum + p.purchase_price, 0);
  const totalRentReceived = payments
    .filter(p => p.type === 'rent')
    .reduce((sum, p) => sum + p.amount, 0);
  const totalEMIPaid = payments
    .filter(p => p.type === 'emi')
    .reduce((sum, p) => sum + p.amount, 0);
  const netProfit = totalRentReceived - totalEMIPaid;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <User size={40} color={Colors.background} />
          </View>
          <Text style={styles.userName}>
            {user.user_metadata?.name || user.email?.split('@')[0] || 'User'}
          </Text>
          <Text style={styles.userEmail}>{user.email}</Text>
        </View>

        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Your Portfolio</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Building2 size={24} color={Colors.primary} />
              <Text style={styles.statValue}>{properties.length}</Text>
              <Text style={styles.statLabel}>Properties</Text>
            </View>
            <View style={styles.statCard}>
              <DollarSign size={24} color={Colors.secondary} />
              <Text style={styles.statValue}>₹{totalInvestment.toLocaleString()}</Text>
              <Text style={styles.statLabel}>Total Investment</Text>
            </View>
            <View style={styles.statCard}>
              <TrendingUp size={24} color={netProfit >= 0 ? Colors.success : Colors.error} />
              <Text style={[
                styles.statValue,
                { color: netProfit >= 0 ? Colors.success : Colors.error }
              ]}>
                ₹{netProfit.toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>Net Profit</Text>
            </View>
          </View>
        </View>

        <View style={styles.actionsSection}>
          <TouchableOpacity style={styles.actionButton} onPress={handleSignOut}>
            <LogOut size={20} color={Colors.error} />
            <Text style={[styles.actionText, { color: Colors.error }]}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Real Estate Tracker v1.0</Text>
          <Text style={styles.footerSubtext}>
            Manage your property investments with ease
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  userName: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  statsSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  actionsSection: {
    marginBottom: 32,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    marginTop: 'auto',
  },
  footerText: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});