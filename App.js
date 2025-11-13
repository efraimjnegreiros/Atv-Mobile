import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
} from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';

export default function MyBidsScreen() {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [filterVisible, setFilterVisible] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState(null);

  useEffect(() => {
    axios
      .get('https://economia.awesomeapi.com.br/json/all')
      .then((res) => {
        const entries = Object.entries(res.data);
        setData(entries);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
      });
  }, []);

  const filteredData = data.filter(([key]) => {
    const matchesSearch = key.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = selectedFilter ? key === selectedFilter : true;
    return matchesSearch && matchesFilter;
  });

  const mockDates = [
    { date: '21 July', sell: 'AOA', buy: 'USD', sellValue: 'KZ 600,000', buyValue: '$1,000' },
    { date: '19 July', sell: 'AOA', buy: 'USD', sellValue: 'KZ 500,000', buyValue: '$900' },
    { date: '17 July', sell: 'EUR', buy: 'USD', sellValue: '€1,000', buyValue: '$1,200' },
  ];

  const filters = ['USD', 'EUR', 'GBP', 'ARS', 'CAD', 'BRL'];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>My Bids</Text>
        <TouchableOpacity>
          <Text style={styles.viewAll}>View all</Text>
        </TouchableOpacity>
      </View>

      {/* 🔹 Área fixa da horizontal */}
      <View style={styles.fixedHorizontalArea}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingLeft: 10,
            paddingRight: 40,
            alignItems: 'center',
          }}
        >
          {mockDates.map((item, index) => (
            <View key={index} style={styles.smallCard}>
              <Text style={styles.dateText}>{item.date}</Text>
              <View style={styles.row}>
                <Text style={styles.label}>Sell</Text>
                <Text style={styles.label}>Buy</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.currency}>{item.sell}</Text>
                <Ionicons name="arrow-forward-outline" size={18} color="#000" />
                <Text style={styles.currency}>{item.buy}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.value}>{item.sellValue}</Text>
                <Text style={styles.value}>{item.buyValue}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Barra de pesquisa + Filtro */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color="#aaa" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-outline" size={22} color="#aaa" />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => setFilterVisible(true)}>
          <Ionicons name="options-outline" size={22} color="#7a5cf5" />
        </TouchableOpacity>
      </View>

      {/* Scroll vertical - lista da API */}
      {loading ? (
        <ActivityIndicator size="large" color="#7a5cf5" style={{ marginTop: 30 }} />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {filteredData.map(([code, item]) => (
            <View key={code} style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.label}>Sell</Text>
                <Text style={styles.label}>Buy</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.currency}>{item.code}</Text>
                <Ionicons name="arrow-forward-outline" size={18} color="#000" />
                <Text style={styles.currency}>{item.codein}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.value}>R$ {item.bid}</Text>
                <Text style={styles.value}>R$ {item.ask}</Text>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      {/* Modal de filtros */}
      <Modal
        transparent
        visible={filterVisible}
        animationType="fade"
        onRequestClose={() => setFilterVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Filter by currency</Text>
            {filters.map((f) => (
              <TouchableOpacity
                key={f}
                style={[
                  styles.filterOption,
                  selectedFilter === f && styles.filterOptionSelected,
                ]}
                onPress={() => {
                  setSelectedFilter(selectedFilter === f ? null : f);
                  setFilterVisible(false);
                }}
              >
                <Text
                  style={[
                    styles.filterText,
                    selectedFilter === f && styles.filterTextSelected,
                  ]}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            ))}

            {/* 🔹 Botão para remover filtro */}
            {selectedFilter && (
              <TouchableOpacity
                style={styles.clearFilterButton}
                onPress={() => {
                  setSelectedFilter(null);
                  setFilterVisible(false);
                }}
              >
                <Ionicons name="close-circle-outline" size={18} color="#7a5cf5" />
                <Text style={styles.clearFilterText}>Remover filtro</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() => setFilterVisible(false)}
              style={styles.closeButton}
            >
              <Text style={styles.closeButtonText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f7f5ff',
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#000',
  },
  viewAll: {
    fontSize: 16,
    color: '#7a5cf5',
    fontWeight: '600',
  },
  fixedHorizontalArea: {
    height: 220,
    marginBottom: 20,
    backgroundColor: '#f1efff',
    borderRadius: 20,
    justifyContent: 'center',
  },
  smallCard: {
    backgroundColor: '#fff',
    borderRadius: 22,
    padding: 20,
    marginRight: 18,
    width: 260,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  dateText: {
    color: '#777',
    fontWeight: '600',
    marginBottom: 10,
    fontSize: 15,
    textTransform: 'capitalize',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    color: '#888',
    fontSize: 14,
    fontWeight: '500',
  },
  currency: {
    fontSize: 26,
    fontWeight: '700',
  },
  value: {
    fontSize: 18,
    color: '#000',
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    backgroundColor: '#f1eefc',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    marginHorizontal: 8,
    fontSize: 16,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: 280,
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  filterOption: {
    paddingVertical: 8,
    width: '100%',
    alignItems: 'center',
    borderRadius: 10,
    marginVertical: 4,
  },
  filterOptionSelected: {
    backgroundColor: '#7a5cf520',
  },
  filterText: {
    fontSize: 16,
    color: '#333',
  },
  filterTextSelected: {
    color: '#7a5cf5',
    fontWeight: '700',
  },
  clearFilterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#f1efff',
  },
  clearFilterText: {
    color: '#7a5cf5',
    fontWeight: '600',
    marginLeft: 6,
    fontSize: 15,
  },
  closeButton: {
    marginTop: 10,
  },
  closeButtonText: {
    color: '#7a5cf5',
    fontWeight: '600',
  },
});
