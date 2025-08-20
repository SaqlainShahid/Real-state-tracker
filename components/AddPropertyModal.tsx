import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  Alert,
} from 'react-native';
import { X } from 'lucide-react-native';
import { Property } from '@/types/database';
import { Colors } from '@/constants/colors';

interface AddPropertyModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (property: Omit<Property, 'id' | 'user_id' | 'created_at'>) => Promise<void>;
  editProperty?: Property | null;
}

export default function AddPropertyModal({
  visible,
  onClose,
  onSave,
  editProperty,
}: AddPropertyModalProps) {
  const [formData, setFormData] = useState({
    property_name: '',
    location: '',
    purchase_price: '',
    rent_income: '',
    emi_amount: '',
    date_of_purchase: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editProperty) {
      setFormData({
        property_name: editProperty.property_name,
        location: editProperty.location,
        purchase_price: editProperty.purchase_price.toString(),
        rent_income: editProperty.rent_income.toString(),
        emi_amount: editProperty.emi_amount.toString(),
        date_of_purchase: editProperty.date_of_purchase,
        notes: editProperty.notes || '',
      });
    } else {
      setFormData({
        property_name: '',
        location: '',
        purchase_price: '',
        rent_income: '',
        emi_amount: '',
        date_of_purchase: new Date().toISOString().split('T')[0],
        notes: '',
      });
    }
  }, [editProperty, visible]);

  const handleSave = async () => {
    if (!formData.property_name || !formData.location || !formData.purchase_price) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      await onSave({
        property_name: formData.property_name,
        location: formData.location,
        purchase_price: parseFloat(formData.purchase_price),
        rent_income: parseFloat(formData.rent_income) || 0,
        emi_amount: parseFloat(formData.emi_amount) || 0,
        date_of_purchase: formData.date_of_purchase,
        notes: formData.notes,
      });
      onClose();
    } catch (error) {
      Alert.alert('Error', 'Failed to save property');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>
            {editProperty ? 'Edit Property' : 'Add Property'}
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <X size={24} color={Colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Property Name *</Text>
            <TextInput
              style={styles.input}
              value={formData.property_name}
              onChangeText={(text) => setFormData({ ...formData, property_name: text })}
              placeholder="Enter property name"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Location *</Text>
            <TextInput
              style={styles.input}
              value={formData.location}
              onChangeText={(text) => setFormData({ ...formData, location: text })}
              placeholder="Enter location"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Purchase Price *</Text>
            <TextInput
              style={styles.input}
              value={formData.purchase_price}
              onChangeText={(text) => setFormData({ ...formData, purchase_price: text })}
              placeholder="Enter purchase price"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Monthly Rent Income</Text>
            <TextInput
              style={styles.input}
              value={formData.rent_income}
              onChangeText={(text) => setFormData({ ...formData, rent_income: text })}
              placeholder="Enter monthly rent"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Monthly EMI Amount</Text>
            <TextInput
              style={styles.input}
              value={formData.emi_amount}
              onChangeText={(text) => setFormData({ ...formData, emi_amount: text })}
              placeholder="Enter monthly EMI"
              keyboardType="numeric"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Date of Purchase</Text>
            <TextInput
              style={styles.input}
              value={formData.date_of_purchase}
              onChangeText={(text) => setFormData({ ...formData, date_of_purchase: text })}
              placeholder="YYYY-MM-DD"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Notes</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={formData.notes}
              onChangeText={(text) => setFormData({ ...formData, notes: text })}
              placeholder="Additional notes"
              multiline
              numberOfLines={3}
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={onClose}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.saveButton, loading && styles.buttonDisabled]}
            onPress={handleSave}
            disabled={loading}
          >
            <Text style={styles.saveButtonText}>
              {loading ? 'Saving...' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: Colors.text,
  },
  closeButton: {
    padding: 4,
  },
  form: {
    flex: 1,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: Colors.surface,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  saveButton: {
    backgroundColor: Colors.primary,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.background,
  },
});