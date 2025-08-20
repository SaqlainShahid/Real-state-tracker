import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TrendingUp, TrendingDown, DollarSign, Building2 } from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { useProperties } from '@/hooks/useProperties';
import { usePayments } from '@/hooks/usePayments';
import AuthScreen from '@/components/AuthScreen';
import { Colors } from '@/constants/colors';

const { width } = Dimensions.get('window');

export default function AnalyticsScreen() {
  const { user, loading: authLoading } = useAuth();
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

  // Calculate analytics
  const totalInvestment = properties.reduce((sum, p) => sum + p.purchase_price, 0);
  const monthlyRentIncome = properties.reduce((sum, p) => sum + p.rent_income, 0);
  const monthlyEMI = properties.reduce((sum, p) => sum + p.emi_amount, 0);
  const monthlyProfit = monthlyRentIncome - monthlyEMI;

  const totalRentReceived = payments
    .filter(p => p.type === 'rent')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalEMIPaid = payments
    .filter(p => p.type === 'emi')
    .reduce((sum, p) => sum + p.amount, 0);

  const netProfit = totalRentReceived - totalEMIPaid;

  // Calculate ROI
  const annualProfit = monthlyProfit * 12;
  const roi = totalInvestment > 0 ? (annualProfit / totalInvestment) * 100 : 0;

  // Monthly breakdown for last 6 months
  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    return {
      month: date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      rent: payments
        .filter(p => p.type === 'rent' && new Date(p.date).getMonth() === date.getMonth())
        .reduce((sum, p) => sum + p.amount, 0),
      emi: payments
        .filter(p => p.type === 'emi' && new Date(p.date).getMonth() === date.getMonth())
        .reduce((sum, p) => sum + p.amount, 0),
    };
  }).reverse();

  const StatCard = ({ title, value, icon: Icon, color, subtitle }: any) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statHeader}>
        <View>
          <Text style={styles.statTitle}>{title}</Text>
          <Text style={[styles.statValue, { color }]}>{value}</Text>
          {subtitle && <Text style={styles.statSubtitle}>{subtitle}</Text>}
        </View>
        <Icon size={32} color={color} />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              title="Total Properties"
              value={properties.length}
              icon={Building2}
              color={Colors.primary}
            />
            <StatCard
              title="Total Investment"
              value={`₹${totalInvestment.toLocaleString()}`}
              icon={DollarSign}
              color={Colors.secondary}
            />
            <StatCard
              title="Monthly Profit"
              value={`₹${monthlyProfit.toLocaleString()}`}
              icon={monthlyProfit >= 0 ? TrendingUp : TrendingDown}
              color={monthlyProfit >= 0 ? Colors.success : Colors.error}
              subtitle={`${roi.toFixed(1)}% ROI annually`}
            />
            <StatCard
              title="Net Profit"
              value={`₹${netProfit.toLocaleString()}`}
              icon={netProfit >= 0 ? TrendingUp : TrendingDown}
              color={netProfit >= 0 ? Colors.success : Colors.error}
              subtitle="All time"
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Monthly Breakdown</Text>
          <View style={styles.chartContainer}>
            {last6Months.map((month, index) => {
              const profit = month.rent - month.emi;
              return (
                <View key={index} style={styles.monthBar}>
                  <View style={styles.barContainer}>
                    <View
                      style={[
                        styles.rentBar,
                        { height: Math.max((month.rent / 50000) * 100, 5) }
                      ]}
                    />
                    <View
                      style={[
                        styles.emiBar,
                        { height: Math.max((month.emi / 50000) * 100, 5) }
                      ]}
                    />
                  </View>
                  <Text style={styles.monthLabel}>{month.month}</Text>
                  <Text style={[
                    styles.profitLabel,
                    { color: profit >= 0 ? Colors.success : Colors.error }
                  ]}>
                    ₹{profit.toLocaleString()}
                  </Text>
                </View>
              );
            })}
          </View>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: Colors.success }]} />
              <Text style={styles.legendText}>Rent Received</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: Colors.error }]} />
              <Text style={styles.legendText}>EMI Paid</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Property Performance</Text>
          {properties.map((property) => {
            const propertyPayments = payments.filter(p => p.property_id === property.id);
            const propertyRent = propertyPayments
              .filter(p => p.type === 'rent')
              .reduce((sum, p) => sum + p.amount, 0);
            const propertyEMI = propertyPayments
              .filter(p => p.type === 'emi')
              .reduce((sum, p) => sum + p.amount, 0);
            const propertyProfit = propertyRent - propertyEMI;

            return (
              <View key={property.id} style={styles.propertyCard}>
                <Text style={styles.propertyName}>{property.property_name}</Text>
                <Text style={styles.propertyLocation}>{property.location}</Text>
                <View style={styles.propertyStats}>
                  <View style={styles.propertyStat}>
                    <Text style={styles.propertyStatLabel}>Rent Collected</Text>
                    <Text style={[styles.propertyStatValue, { color: Colors.success }]}>
                      ₹{propertyRent.toLocaleString()}
                    </Text>
                  </View>
                  <View style={styles.propertyStat}>
                    <Text style={styles.propertyStatLabel}>EMI Paid</Text>
                    <Text style={[styles.propertyStatValue, { color: Colors.error }]}>
                      ₹{propertyEMI.toLocaleString()}
                    </Text>
                  </View>
                  <View style={styles.propertyStat}>
                    <Text style={styles.propertyStatLabel}>Net Profit</Text>
                    <Text style={[
                      styles.propertyStatValue,
                      { color: propertyProfit >= 0 ? Colors.success : Colors.error }
                    ]}>
                      ₹{propertyProfit.toLocaleString()}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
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
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 16,
  },
  statsGrid: {
    gap: 12,
  },
  statCard: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statTitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  monthBar: {
    alignItems: 'center',
    flex: 1,
  },
  barContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 100,
    gap: 2,
  },
  rentBar: {
    width: 8,
    backgroundColor: Colors.success,
    borderRadius: 4,
  },
  emiBar: {
    width: 8,
    backgroundColor: Colors.error,
    borderRadius: 4,
  },
  monthLabel: {
    fontSize: 10,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  profitLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  legendText: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  propertyCard: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  propertyName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 2,
  },
  propertyLocation: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginBottom: 12,
  },
  propertyStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  propertyStat: {
    alignItems: 'center',
  },
  propertyStatLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  propertyStatValue: {
    fontSize: 14,
    fontWeight: '600',
  },
});