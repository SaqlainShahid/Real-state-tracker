import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Plus, Building2 } from 'lucide-react-native';
import { useAuth } from '@/hooks/useAuth';
import { useProperties } from '@/hooks/useProperties';
import AuthScreen from '@/components/AuthScreen';
import PropertyCard from '@/components/PropertyCard';
import AddPropertyModal from '@/components/AddPropertyModal';
import { Property } from '@/types/database';
import { Colors } from '@/constants/colors';

export default function PropertiesScreen() {
  const { user, loading: authLoading } = useAuth();
  const { properties, loading, addProperty, updateProperty, deleteProperty, refetch } = useProperties();
  const [modalVisible, setModalVisible] = useState(false);
  const [editProperty, setEditProperty] = useState<Property | null>(null);
  const [testMode, setTestMode] = useState(false);

  console.log('PropertiesScreen render:', { user: !!user, authLoading, propertiesCount: properties.length, loading });

  // Test mode - bypass auth for debugging
  if (testMode) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Test Mode - Properties</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setTestMode(false)}
          >
            <Text style={{ color: Colors.background, fontSize: 12 }}>Exit</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.emptyContainer}>
          <Building2 size={64} color={Colors.textSecondary} />
          <Text style={styles.emptyTitle}>App is Working!</Text>
          <Text style={styles.emptyText}>
            The basic app structure is functional. Authentication and database features are being loaded.
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => setTestMode(false)}
          >
            <Text style={styles.emptyButtonText}>Continue to App</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (authLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text style={{ fontSize: 18, color: Colors.text }}>Loading Authentication...</Text>
        <Text style={{ fontSize: 14, color: Colors.textSecondary, marginTop: 8 }}>Please wait</Text>
      </SafeAreaView>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const handleAddProperty = async (propertyData: Omit<Property, 'id' | 'user_id' | 'created_at'>) => {
    if (editProperty) {
      await updateProperty(editProperty.id, propertyData);
      setEditProperty(null);
    } else {
      await addProperty(propertyData);
    }
  };

  const handleEditProperty = (property: Property) => {
    setEditProperty(property);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setEditProperty(null);
  };

  const totalValue = properties.reduce((sum, p) => sum + p.purchase_price, 0);
  const monthlyRent = properties.reduce((sum, p) => sum + p.rent_income, 0);
  const monthlyEMI = properties.reduce((sum, p) => sum + p.emi_amount, 0);
  const monthlyProfit = monthlyRent - monthlyEMI;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Properties</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Plus size={24} color={Colors.background} />
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>₹{totalValue.toLocaleString()}</Text>
          <Text style={styles.statLabel}>Total Investment</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: monthlyProfit >= 0 ? Colors.success : Colors.error }]}>
            ₹{monthlyProfit.toLocaleString()}
          </Text>
          <Text style={styles.statLabel}>Monthly Profit</Text>
        </View>
      </View>

      {properties.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Building2 size={64} color={Colors.textSecondary} />
          <Text style={styles.emptyTitle}>No Properties Yet</Text>
          <Text style={styles.emptyText}>
            Add your first property to start tracking your investments
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={styles.emptyButtonText}>Add Property</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={properties}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PropertyCard
              property={item}
              onEdit={handleEditProperty}
              onDelete={deleteProperty}
            />
          )}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={refetch} />
          }
        />
      )}

      <AddPropertyModal
        visible={modalVisible}
        onClose={handleCloseModal}
        onSave={handleAddProperty}
        editProperty={editProperty}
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
    paddingVertical: 16,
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
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  listContainer: {
    padding: 20,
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