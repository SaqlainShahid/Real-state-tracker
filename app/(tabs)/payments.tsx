import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, TrendingUp, TrendingDown, Calendar } from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { usePayments } from '@/hooks/usePayments';
import { useProperties } from '@/hooks/useProperties';
import AuthScreen from '@/components/AuthScreen';
import AddPaymentModal from '@/components/AddPaymentModal';
import { Colors } from '@/constants/colors';

export default function PaymentsScreen() {
  const { user, loading: authLoading } = useAuth();
  const { payments, loading, addPayment, deletePayment, refetch } = usePayments();
  const { properties } = useProperties();
  const [modalVisible, setModalVisible] = useState(false);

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

  const handleAddPayment = async (paymentData: any) => {
    await addPayment(paymentData);
  };

  const handleDeletePayment = (id: string) => {
    Alert.alert(
      'Delete Payment',
      'Are you sure you want to delete this payment?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deletePayment(id) },
      ]
    );
  };

  const totalRentReceived = payments
    .filter(p => p.type === 'rent')
    .reduce((sum, p) => sum + p.amount, 0);

  const totalEMIPaid = payments
    .filter(p => p.type === 'emi')
    .reduce((sum, p) => sum + p.amount, 0);

  const renderPaymentItem = ({ item }: { item: any }) => (
    <View style={styles.paymentCard}>
      <View style={styles.paymentHeader}>
        <View style={styles.paymentInfo}>
          <View style={styles.paymentTypeContainer}>
            {item.type === 'rent' ? (
              <TrendingUp size={16} color={Colors.success} />
            ) : (
              <TrendingDown size={16} color={Colors.error} />
            )}
            <Text style={[
              styles.paymentType,
              { color: item.type === 'rent' ? Colors.success : Colors.error }
            ]}>
              {item.type === 'rent' ? 'Rent Received' : 'EMI Paid'}
            </Text>
          </View>
          <Text style={styles.propertyName}>
            {item.properties?.property_name || 'Unknown Property'}
          </Text>
          <Text style={styles.propertyLocation}>
            {item.properties?.location || ''}
          </Text>
        </View>
        <View style={styles.paymentAmount}>
          <Text style={[
            styles.amount,
            { color: item.type === 'rent' ? Colors.success : Colors.error }
          ]}>
            {item.type === 'rent' ? '+' : '-'}₹{item.amount.toLocaleString()}
          </Text>
          <View style={styles.dateContainer}>
            <Calendar size={12} color={Colors.textSecondary} />
            <Text style={styles.date}>
              {new Date(item.date).toLocaleDateString()}
            </Text>
          </View>
        </View>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeletePayment(item.id)}
      >
        <Text style={styles.deleteText}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Payments</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Plus size={24} color={Colors.background} />
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: Colors.success }]}>
            ₹{totalRentReceived.toLocaleString()}
          </Text>
          <Text style={styles.statLabel}>Total Rent Received</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: Colors.error }]}>
            ₹{totalEMIPaid.toLocaleString()}
          </Text>
          <Text style={styles.statLabel}>Total EMI Paid</Text>
        </View>
      </View>

      <View style={styles.netProfitCard}>
        <Text style={[
          styles.netProfitValue,
          { color: (totalRentReceived - totalEMIPaid) >= 0 ? Colors.success : Colors.error }
        ]}>
          ₹{(totalRentReceived - totalEMIPaid).toLocaleString()}
        </Text>
        <Text style={styles.netProfitLabel}>Net Profit/Loss</Text>
      </View>

      {payments.length === 0 ? (
        <View style={styles.emptyContainer}>
          <TrendingUp size={64} color={Colors.textSecondary} />
          <Text style={styles.emptyTitle}>No Payments Yet</Text>
          <Text style={styles.emptyText}>
            Start tracking your rent and EMI payments
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.emptyButtonText}>Add Payment</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={payments}
          keyExtractor={(item) => item.id}
          renderItem={renderPaymentItem}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={refetch} />
          }
        />
      )}

      <AddPaymentModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSave={handleAddPayment}
        properties={properties}
      />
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  addButton: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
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
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  netProfitCard: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    margin: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  netProfitValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  netProfitLabel: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  listContainer: {
    padding: 20,
  },
  paymentCard: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  paymentType: {
    fontSize: 14,
    fontWeight: '600',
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
  },
  paymentAmount: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  date: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
  deleteButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: Colors.error,
  },
  deleteText: {
    fontSize: 12,
    color: Colors.background,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: Colors.background,
    fontSize: 16,
    fontWeight: '600',
  },
});