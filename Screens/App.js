import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, View, Modal, StyleSheet, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { Ionicons } from '@expo/vector-icons';
import { useFonts, Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { auth } from './firebaseConfig';
import Inicial from './Inicial';
import RegistrarItem from './RegistrarItem';
import Item from './Item';
import EditarItem from './EditarItem';
import Login from './Login';
import Cadastrar from './Cadastrar';
import Perfil from './Perfil';
import ListaItens from './ListaItens';
import Configuracoes from './Configuracoes';
import EditarPerfil from './EditarPerfil';

const Stack = createNativeStackNavigator();

const MenuCabecalho = ({ navigation }) => {
  const [aberto, setAberto] = useState(false);
  const insets = useSafeAreaInsets();

  const ir = (tela) => { setAberto(false); navigation.navigate(tela); };
  const sair = async () => { setAberto(false); try { await signOut(auth); } catch (e) { } };

  const opcoes = [
    { icone: 'list-outline', rotulo: 'Registrados por mim', acao: () => ir('MeusItens') },
    { icone: 'hand-left-outline', rotulo: 'Solicitados por mim', acao: () => ir('ItensSolicitados') },
    { icone: 'settings-outline', rotulo: 'Configurações', acao: () => ir('Configuracoes') },
    { icone: 'log-out-outline', rotulo: 'Sair', acao: sair },
  ];

  return (
    <>
      <Pressable onPress={() => setAberto(true)} hitSlop={10}>
        <Ionicons name="menu" size={30} color="#fff" />
      </Pressable>
      <Modal transparent visible={aberto} animationType="fade" onRequestClose={() => setAberto(false)}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setAberto(false)}>
          <View style={[estilos.menu, { top: insets.top + 56 }]}>
            {opcoes.map((o) => (
              <Pressable key={o.rotulo} style={estilos.opcao} onPress={o.acao}>
                <Ionicons name={o.icone} size={22} color="#555" />
                <Text style={estilos.opcaoTexto}>{o.rotulo}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
};

const estilos = StyleSheet.create({
  menu: {
    position: 'absolute', right: 12, backgroundColor: '#fff', borderRadius: 12,
    paddingVertical: 6, minWidth: 220, elevation: 8,
    boxShadow: '0px 4px 12px rgba(0,0,0,0.25)',
  },
  opcao: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16 },
  opcaoTexto: { marginLeft: 12, fontSize: 16, color: '#111' },
});

function App() {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [fontesOk] = useFonts({ Poppins_600SemiBold });

  useEffect(() => {
    const cancelar = onAuthStateChanged(auth, (user) => {
      setUsuario(user);
      setCarregando(false);
    });
    return cancelar;
  }, []);

  if (carregando || !fontesOk) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: true,
          title: 'Achados e Perdidos',
          headerTitleAlign: 'center',
          headerStyle: { backgroundColor: '#6241ba' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontFamily: 'Poppins_600SemiBold', fontSize: 20 },
        }}
      >
        {usuario ? (
          <>
            <Stack.Screen
              name="Inicial"
              component={Inicial}
              options={({ navigation }) => ({
                headerRight: () => <MenuCabecalho navigation={navigation} />,
              })}
            />
            <Stack.Screen name="RegistrarItem" component={RegistrarItem} />
            <Stack.Screen name="Item" component={Item} />
            <Stack.Screen name="EditarItem" component={EditarItem} />
            <Stack.Screen name="Perfil" component={Perfil} />
            <Stack.Screen name="Configuracoes" component={Configuracoes} options={{ title: 'Configurações' }} />
            <Stack.Screen name="EditarPerfil" component={EditarPerfil} options={{ title: 'Editar perfil' }} />
            <Stack.Screen
              name="MeusItens"
              component={ListaItens}
              initialParams={{ tipo: 'meus' }}
              options={{ title: 'Meus itens' }}
            />
            <Stack.Screen
              name="ItensSolicitados"
              component={ListaItens}
              initialParams={{ tipo: 'solicitados' }}
              options={{ title: 'Itens solicitados' }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Cadastrar" component={Cadastrar} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default App;