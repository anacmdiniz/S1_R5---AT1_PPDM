import { StatusBar } from 'expo-status-bar';
import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, FlatList, Alert } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import api from '../../api/api';

export default function ProdutoScreen() {
  const navigation = useNavigation();
  const [produtos, setProdutos] = useState([]);

  // Disparado ao carregar
  useEffect(() => {
    loadData();
  }, []);

  // Disparado ao focar na tela novamente (voto de outra tela)
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  // Carrega lista de produtos vinda da API externa via GET
  async function loadData() {
    try {
      const response = await api.get('/produtos');
      const dados = response.data.result ? response.data.result : response.data;
      console.log(dados);
      
      setProdutos(dados);
    } catch (error) {
      console.log(error);
      Alert.alert('Erro', 'Não foi possível buscar a lista de produtos na API.');
    }
  }

  // Deleta o produto de acordo com o ID (DELETE)
  async function deletarProduto(id) {
    Alert.alert('Confirmar Exclusão', 'Deseja apagar este produto de forma definitiva?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/produtos/${id}`);
            Alert.alert('Sucesso', 'Produto removido com êxito!');
            loadData(); // Atualiza em tempo real
          } catch (error) {
            console.log(error);
            Alert.alert('Erro', 'Falha ao deletar o produto selecionado.');
          }
        }
      }
    ]);
  }

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <View style={styles.header}>
        <Text style={styles.titleScreen}>Gestão de Produtos</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('ProdutoScreenIncluir')}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={produtos}
        keyExtractor={(item) => String(item.Id || item.id)}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={[styles.sideBar, { backgroundColor: '#4CAF50' }]} />
            <View style={styles.conteudo}>
              <View style={styles.cardInner}>
                <Text style={styles.title}>Produto: {item.Nome || item.nome}</Text>
                <Text style={styles.subtitle}>Preço: R$ {parseFloat(item.Preco || item.preco || 0).toFixed(2)}</Text>
                <Text style={styles.subtext}>ID da Categoria: {item.CategoriaId || item.categoria_id}</Text>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity
                  style={[styles.iconButton, { backgroundColor: "#E3F2FD" }]}
                  onPress={() => navigation.navigate('ProdutoScreenEditar', item)}
                >
                  <Text style={{ color: '#0D47A1' }}>✏️ Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.iconButton, { backgroundColor: "#FFEBEE" }]}
                  onPress={() => deletarProduto(item.IdProduto)}
                >
                  <Text style={{ color: '#D32F2F' }}>🗑️ Deletar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  sideBar: { width: 6 },
  conteudo: { flex: 1, padding: 5, flexDirection: 'column' },
  cardInner: { flex: 1, padding: 16 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingTop: 20 },
  titleScreen: { fontSize: 18, fontWeight: "bold", color: "#1E293B" },
  addButton: { backgroundColor: "#4CAF50", paddingVertical: 6, paddingHorizontal: 12, borderRadius: 25 },
  addButtonText: { color: "#fff", fontWeight: "800", fontSize: 20 },
  card: { flexDirection: 'row', width: '95%', backgroundColor: "#ffffff", borderRadius: 6, marginTop: 12, marginHorizontal: 10, overflow: 'hidden', elevation: 2 },
  title: { fontSize: 15, fontWeight: "bold", color: "#333" },
  subtitle: { fontSize: 14, color: "#4CAF50", fontWeight: '600', marginTop: 2 },
  subtext: { fontSize: 12, color: "#666", marginTop: 2 },
  actions: { flexDirection: "row", borderTopWidth: 1, borderTopColor: '#f1f1f1' },
  iconButton: { flex: 1, paddingVertical: 12, justifyContent: "center", alignItems: "center" },
});