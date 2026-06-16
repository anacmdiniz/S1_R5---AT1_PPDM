// Importa a barra de status do Expo
import { StatusBar } from 'expo-status-bar';

// Hook para navegação entre telas
import { useNavigation } from '@react-navigation/native';

// Hooks de estado e ciclo de vida
import { useState, useEffect } from 'react';

// Componentes de interface do React Native
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert } from 'react-native';

// Componente de seleção (dropdown)
import { Picker } from '@react-native-picker/picker';

import api from '../../api/api';

export default function ProdutoScreenIncluir() {
  // Hook de navegação
  const navigation = useNavigation();

  // Estados do formulário (Garantindo inicialização correta)
  const [nomeProduto, setNomeProduto] = useState(''); 
  const [valorProduto, setValorProduto] = useState(''); 
  const [categorias, setCategorias] = useState([]); // Começa como array vazio [] obrigatoriamente
  const [categoriaId, setCategoriaId] = useState(null); 

  // Executa ao montar a tela
  useEffect(() => {
    try {
      const setup = async () => {
        // Busca todas as categorias do banco através do Axios
        const response = await api.get('/categorias');
        const result = response.data.result ? response.data.result : response.data;

        // PROTEÇÃO: Só atualiza o estado se o retorno for um Array válido do SQLite
        if (Array.isArray(result)) {
          setCategorias(result);
        } else {
          setCategorias([]); // Evita que fique 'undefined'
        }
      }
      setup();
    } catch (error) {
      console.log(error);
      Alert.alert('Ocorreu um erro ao carregar categorias.');
    }
  }, []);

  // Função responsável por salvar o produto
  async function salvar() {
    // Validações básicas obrigatórias
    if (!nomeProduto || nomeProduto.trim().length < 3) {
      Alert.alert('Atenção', 'Informe o nome do produto adequadamente.');
      return;
    }
    if (!valorProduto || Number(valorProduto) <= 0) {
      Alert.alert('Atenção', 'Informe um preço válido para o produto.');
      return;
    }
    if (!categoriaId) {
      Alert.alert('Atenção', 'Selecione uma categoria correspondente.');
      return;
    }

    try {
      // Dispara requisição HTTP POST para armazenar o produto na API
      await api.post('/produtos', {
        nome: nomeProduto.trim(),
        valor: Number(valorProduto),
        id: Number(categoriaId)
      });

      Alert.alert('Sucesso', 'Produto incluído com sucesso!');
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert('Erro', 'Não foi possível cadastrar o produto na API.');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Incluir Produto</Text>
      <StatusBar style="auto" />

      {/* Input Nome do Produto */}
      <TextInput
        placeholder="Digite o nome do produto"
        value={nomeProduto}
        onChangeText={setNomeProduto}
        style={styles.input}
      />

      {/* Input Preço do Produto */}
      <TextInput
        placeholder="Preço (Ex: 19.90)"
        value={valorProduto}
        onChangeText={setValorProduto}
        keyboardType="numeric"
        style={styles.input}
      />

      {/* Dropdown dinâmico protegido com checagem de Array */}
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={categoriaId}
          onValueChange={(itemValue) => setCategoriaId(itemValue)}
        >
          <Picker.Item label='Selecione uma categoria...' value={null} />
          {Array.isArray(categorias) && categorias.map((cat) => (
            <Picker.Item
              key={String(cat.Id || cat.id)}
              label={cat.Nome || cat.nome || cat.NomeCategoria}
              value={cat.Id || cat.id}
            />
          ))}
        </Picker>
      </View>

      {/* Botão de cancelar */}
      <TouchableOpacity
        style={[styles.button, styles.cancelButton]}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.textButton}>Cancelar</Text>
      </TouchableOpacity>

      {/* Botão de salvar */}
      <TouchableOpacity
        style={[styles.button, styles.saveButton]}
        onPress={salvar}
      >
        <Text style={[styles.textButton, { color: '#fff' }]}>Salvar</Text>
      </TouchableOpacity>
    </View>
  );
}

// Estilos da tela
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', alignItems: 'center' },
  titulo: { marginTop: 25, marginBottom: 25, fontSize: 16, fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 10, marginBottom: 16, width: '95%', height: 50 },
  button: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8, marginLeft: 8, width: '95%', height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  cancelButton: { backgroundColor: '#eee' },
  saveButton: { backgroundColor: '#4CAF50' },
  pickerContainer: { width: '95%', borderWidth: 1, borderColor: '#ddd', borderRadius: 10, marginBottom: 16 },
  textButton: { fontSize: 15, fontWeight: '600' }
});