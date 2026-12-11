import { useState, useEffect } from "react";
import { StyleSheet, Text, View, Pressable, FlatList, TextInput, ActivityIndicator } from 'react-native';
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebaseConfig';
import { normalizar } from './utilitarios';
import CartaoItem from './CartaoItem';

const FILTROS = [
  { chave: 'todos', rotulo: 'Todos' },
  { chave: 'meus', rotulo: 'Registrados por mim' },
  { chave: 'solicitados', rotulo: 'Solicitados por mim' },
];

const MENSAGEM_VAZIA = {
  todos: 'Nenhum item encontrado.',
  meus: 'Você ainda não registrou nenhum item.',
  solicitados: 'Você ainda não solicitou a recuperação de nenhum item.',
};

const Inicial = () => {
  const navigation = useNavigation();
  const [pesquisa, onChangePesquisa] = useState("");
  const [filtro, setFiltro] = useState('todos');
  const [filtroAberto, setFiltroAberto] = useState(false);
  const [itensBanco, setItensBanco] = useState([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const consulta = query(collection(db, 'itens'), orderBy('criadoEm', 'desc'));
    return onSnapshot(
      consulta,
      (snapshot) => {
        setItensBanco(snapshot.docs.map((d) => {
          const { criadoEm, ...dados } = d.data();
          return { id: d.id, ...dados };
        }));
        setCarregando(false);
      },
      (erro) => { console.log('Erro ao carregar itens:', erro); setCarregando(false); }
    );
  }, []);

  const uid = auth.currentUser?.uid;
  const porFiltro =
    filtro === 'meus' ? itensBanco.filter((i) => i.donoId === uid)
    : filtro === 'solicitados' ? itensBanco.filter((i) => i.recuperacaoSolicitadaPor?.id === uid)
    : itensBanco;

  const termo = normalizar(pesquisa.trim());
  const itensFiltrados = porFiltro.filter((item) =>
    !termo || [item.titulo, item.local, item.data].some((c) => normalizar(c).includes(termo))
  );

  const filtroAtual = FILTROS.find((f) => f.chave === filtro);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#ececec' }} edges={['bottom', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.barra_pesquisa}>
          <Ionicons name="search" size={20} color="#777" />
          <TextInput
            style={styles.campoPesquisa}
            inputMode="search"
            placeholder="Pesquisar por título, local ou data..."
            onChangeText={onChangePesquisa}
            value={pesquisa}
          />
          {pesquisa.length > 0 && (
            <Pressable onPress={() => onChangePesquisa("")} hitSlop={10}>
              <Ionicons name="close-circle" size={20} color="#777" />
            </Pressable>
          )}
        </View>

        <View style={styles.dropdown}>
          <Pressable style={styles.dropdownBotao} onPress={() => setFiltroAberto((v) => !v)}>
            <Ionicons name="filter-outline" size={18} color="#6241ba" />
            <Text style={styles.dropdownTexto}>{filtroAtual.rotulo}</Text>
            <Ionicons name={filtroAberto ? 'chevron-up' : 'chevron-down'} size={18} color="#555" />
          </Pressable>

          {filtroAberto && (
            <View style={styles.dropdownLista}>
              {FILTROS.map((f) => (
                <Pressable
                  key={f.chave}
                  style={[styles.dropdownOpcao, filtro === f.chave && styles.dropdownOpcaoAtiva]}
                  onPress={() => { setFiltro(f.chave); setFiltroAberto(false); }}
                >
                  <Text style={[styles.dropdownOpcaoTexto, filtro === f.chave && styles.dropdownOpcaoTextoAtivo]}>
                    {f.rotulo}
                  </Text>
                  {filtro === f.chave && <Ionicons name="checkmark" size={18} color="#6241ba" />}
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {carregando ? (
          <ActivityIndicator size="large" style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            style={{ width: '100%' }}
            contentContainerStyle={{ padding: 16 }}
            data={itensFiltrados}
            numColumns={2}
            columnWrapperStyle={{ gap: 12 }}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <CartaoItem item={item} onPress={() => navigation.navigate('Item', { item })} />
            )}
            ListEmptyComponent={<Text style={styles.vazio}>{MENSAGEM_VAZIA[filtro]}</Text>}
            keyboardShouldPersistTaps="handled"
            onScrollBeginDrag={() => setFiltroAberto(false)}
          />
        )}
      </View>

      <View style={styles.barra}>
        <Pressable style={styles.barraItem}>
          <Ionicons name="home" size={28} color="#6241ba" />
        </Pressable>
        <View style={styles.barraItem}>
          <Pressable style={styles.barraMais} onPress={() => navigation.navigate('RegistrarItem')}>
            <Ionicons name="add" size={32} color="#fff" />
          </Pressable>
        </View>
        <Pressable style={styles.barraItem} onPress={() => navigation.navigate('Perfil')}>
          <Ionicons name="person-outline" size={28} color="#555" />
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ececec', alignItems: 'center' },
  barra_pesquisa: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderWidth: 1, borderRadius: 100, height: 40, width: '90%',
    marginTop: 10, marginBottom: 8, paddingHorizontal: 14, backgroundColor: '#e3e2e2',
  },
  campoPesquisa: { flex: 1, height: 40 },
  dropdown: { width: '90%', zIndex: 10, marginBottom: 4 },
  dropdownBotao: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    height: 40, paddingHorizontal: 14, borderRadius: 12,
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#d0d0d0',
  },
  dropdownTexto: { flex: 1, fontSize: 15, color: '#111' },
  dropdownLista: {
    position: 'absolute', top: 44, left: 0, right: 0, zIndex: 20,
    backgroundColor: '#fff', borderRadius: 12, paddingVertical: 4,
    borderWidth: 1, borderColor: '#d0d0d0', elevation: 10,
    boxShadow: '0px 4px 12px rgba(0,0,0,0.2)',
  },
  dropdownOpcao: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 12, paddingHorizontal: 14,
  },
  dropdownOpcaoAtiva: { backgroundColor: '#efedff' },
  dropdownOpcaoTexto: { fontSize: 15, color: '#333' },
  dropdownOpcaoTextoAtivo: { color: '#6241ba', fontWeight: '600' },
  barra: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderTopWidth: 1, borderTopColor: '#ddd', height: 60, width: '100%',
  },
  barraItem: { flex: 1, height: 60, alignItems: 'center', justifyContent: 'center' },
  barraMais: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#6241ba', alignItems: 'center', justifyContent: 'center' },
  vazio: { marginTop: 40, fontSize: 16, color: '#555', textAlign: 'center' },
});

export default Inicial;