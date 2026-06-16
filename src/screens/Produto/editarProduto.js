import { StatusBar } from 'expo-status-bar';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import api from '../../api/api';

export default function ProdutoScreenEditar() {
  const route = useRoute();
  const navigation = useNavigation();

  // Estados locais do produto (Garantindo inicialização correta)
  const [idProduto, setIdProduto] = useState('');
  const [nomeProduto, setNomeProduto] = useState('');
  const [valorProduto, setValorProduto] = useState('');
  const [categorias, setCategorias] = useState([]); // Começa como array vazio [] obrigatoriamente
  const [categoriaId, setCategoriaId] = useState(0);

  // Inicializa buscando as categorias e preenchendo os campos
  useEffect(() => {
    async function inicializar() {
      try {
        // Carrega categorias mapeadas na API
        const responseCat = await api.get('/categorias');
        const dadosCat = responseCat.data.result ? responseCat.data.result : responseCat.data;

        // PROTEÇÃO: Garante que salve um array válido no estado
        if (Array.isArray(dadosCat)) {
          setCategorias(dadosCat);
        } else {
          setCategorias([]);
        }

        // Atribui os valores atuais recebidos da tela de listagem
        if (route.params) {
          console.log('ggggggg: ', route.params);

          const prod = route.params;
          setIdProduto(prod.IdProduto);
          setNomeProduto(prod.Nome);
          setValorProduto(String(prod.Valor || ''));
          setCategoriaId(prod.Id);
          console.log('gggghhggg: ', route.params.IdProduto);
        }
      } catch (err) {
        console.log(err);
      }
    }
    inicializar();
  }, [route.params]);

  // Função responsável por salvar as alterações (PUT)
  async function salvar() {
    if (!nomeProduto || nomeProduto.trim().length < 3 || Number(valorProduto) <= 0) {
      Alert.alert('Atenção', 'Insira valores e parâmetros válidos.');
      return;
    }

    try {

      console.log('hgjj: ',idProduto);

      // Dispara a atualização utilizando o ID dinâmico na URL da API
      await api.put(`/produtos/${idProduto}`, {
        nome: nomeProduto.trim(),
        valor: Number(valorProduto),
        id: Number(categoriaId)
      });
      Alert.alert('Sucesso', 'Produto updated de forma correta!');
      navigation.goBack();
    } catch (error) {
      console.log(error);
      Alert.alert('Erro', 'Não foi possível salvar alterações do produto na API.');
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Editar Produto</Text>
      <StatusBar style="auto" />

      {/* Input identificador desabilitado */}
      <TextInput
        value={String(idProduto)}
        // editable={false}
        style={[styles.input, { backgroundColor: '#f5f5f5', color: '#666' }]}
      />


      <TextInput placeholder="Nome do produto" value={nomeProduto} onChangeText={setNomeProduto} style={styles.input} />
      <TextInput placeholder="Preço" value={valorProduto} style={styles.input} keyboardType="numeric" onChangeText={setValorProduto} />

      {/* Dropdown dinâmico protegido com checagem de Array */}
      <View style={styles.pickerContainer}>
        <Picker selectedValue={categoriaId} onValueChange={(val) => setCategoriaId(val)}>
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

      <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={salvar}>
        <Text style={{ color: '#fff', fontWeight: 'bold' }}>Salvar Alterações</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', alignItems: 'center', padding: 16 },
  titulo: { marginTop: 15, marginBottom: 15, fontSize: 16, fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 12, marginBottom: 16, width: '95%' },
  pickerContainer: { width: '95%', borderWidth: 1, borderColor: '#ddd', borderRadius: 10, marginBottom: 20 },
  button: { width: '95%', paddingVertical: 14, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  saveButton: { backgroundColor: "#FF9800" }
});