// Importa a barra de status do Expo
import { StatusBar } from 'expo-status-bar';

// Hooks do React para estado, efeitos e otimização de funções
import { useState, useEffect, useCallback } from 'react';

// Componentes visuais do React Native
import { StyleSheet, Text, View, TouchableOpacity, FlatList, Alert } from 'react-native';

// Navegação entre telas
import { useNavigation, useFocusEffect } from '@react-navigation/native';

import api from '../../api/api';

export default function CategoriaScreen() {
  // Hook para navegação entre telas
  const navigation = useNavigation();

  // Estado que armazena a lista de categorias
  const [categorias, setCategorias] = useState([]);

  // Executa uma vez ao montar o componente
  useEffect(() => {//carrega a tela e o useeffect é carregado
    try {
      const setup = async () => {
        await loadData(); //carregar os dados
      }
      setup();
    } catch (error) {
      console.log(error);
      Alert.alert('Ocorreu um erro');
    }
  }, []);

  // Executa sempre que a tela ganha foco
  useFocusEffect(
    useCallback(() => {
      async function load() {
        await loadData(); // Recarrega os dados ao voltar para a tela
      }
      load();
    }, [])
  );

  // Função para buscar todas as categorias
  async function loadData() {
    try {
      const response = await api.get('/categorias')
      // Garante o mapeamento caso o array retorne direto ou encapsulado em .result
      const dados = response.data.result ? response.data.result : response.data;
      setCategorias(dados); // Atualiza o estado com os dados
    } catch (error) {
      console.log(error);
      Alert.alert('Erro', 'Não foi possível carregar os dados da API.');
    }
  }

  // Função para deletar uma categoria específica
  async function deletarCategoria(id) {
    Alert.alert('Confirmação', 'Deseja realmente excluir esta categoria?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            // Executa a chamada DELETE na API externa passando o ID
            await api.delete(`/categorias/${id}`);
            Alert.alert('Sucesso', 'Categoria excluída com sucesso.');
            await loadData(); // Recarrega e atualiza a listagem em tempo real
          } catch (error) {
            console.log(error);
            Alert.alert('Erro', 'Não foi possível deletar. Verifique dependências de produtos.');
          }
        }
      }
    ]);
  }

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <View style={styles.header}>
        <Text style={styles.titleScreen}>Gestão de Categorias</Text>
        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('CategoriaScreenIncluir')}>
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={categorias}
        keyExtractor={(item) => String(item.Id || item.id)}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.sideBar} />
            <View style={styles.conteudo}>
              <View style={styles.cardInner}>
                <Text style={styles.title}>ID: {item.Id || item.id}</Text>
                <Text style={styles.title}>Nome: {item.Nome || item.nome || item.NomeCategoria}</Text>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity 
                  style={[styles.iconButton, { backgroundColor: "#E3F2FD" }]} 
                  onPress={() => navigation.navigate('CategoriaScreenEditar', item)}
                >
                  <Text style={{color: '#0D47A1'}}>✏️ Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.iconButton, { backgroundColor: "#FFEBEE" }]} 
                  onPress={() => deletarCategoria(item.Id || item.id)}
                >
                  <Text style={{color: '#D32F2F'}}>🗑️ Excluir</Text>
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
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  // Barra lateral laranja decorativa
  sideBar: {
    width: 6,
    backgroundColor: "#FF9800",
  },

  conteudo: {
    flex: 1,
    padding: 5,
    flexDirection: 'column',
  },

  cardInner: {
    flex: 1,
    padding: 16,
  },

  // Cabeçalho da tela
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 20,
  },

  titleScreen: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
  },

  // Botão de adicionar
  addButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 25,
  },

  addButtonText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 20,
  },

  // Card de cada item da lista
  card: {
    flexDirection: 'row',
    width: '95%',
    backgroundColor: "#ffffff",
    borderRadius: 6,
    marginTop: 12,
    marginHorizontal: 10,
    overflow: 'hidden',

    // Sombra iOS
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  actions: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: '#f1f1f1'
  },
  iconButton: {
    flex: 1,
    paddingVertical: 12,
    justifyContent: "center",
    alignItems: "center",
  }
});