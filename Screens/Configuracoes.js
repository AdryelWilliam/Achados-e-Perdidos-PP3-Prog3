import { useState } from 'react';
import { StyleSheet, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth, mensagemErro } from './firebaseConfig';
import { comLimite } from './utilitarios';

const Configuracoes = ({ navigation }) => {
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  const redefinirSenha = async () => {
    setErro("");
    setAviso("");
    try {
      await comLimite(sendPasswordResetEmail(auth, auth.currentUser.email));
      setAviso("Enviamos um link de redefinição para o seu email.");
    } catch (e) {
      setErro(e.message === 'timeout' ? 'Demorou demais. Verifique sua conexão.' : mensagemErro(e));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {erro !== "" && <Text style={styles.erro}>{erro}</Text>}
      {aviso !== "" && <Text style={styles.aviso}>{aviso}</Text>}

      <Pressable
        style={({ pressed }) => [styles.botao, pressed && styles.botaoPressionado]}
        onPress={() => navigation.navigate('EditarPerfil')}
      >
        <Ionicons name="person-outline" size={29} color="#aaa" />
        <Text style={styles.textoBotao}>Editar dados do perfil</Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [styles.botao, pressed && styles.botaoPressionado]}
        onPress={redefinirSenha}
      >
        <Ionicons name="key-outline" size={29} color="#aaa" />
        <Text style={styles.textoBotao}>Redefinir senha</Text>
      </Pressable>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', width: '100%' },
  botao: {
    width: '80%',
    height: 70,
    borderRadius: 36,
    backgroundColor: '#f7f7f7',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 27,
    marginBottom: 39,
  },
  botaoPressionado: { backgroundColor: '#eeeeee', transform: [{ scale: 0.99 }] },
  textoBotao: { fontSize: 18, color: '#111', marginLeft: 19 },
  erro: { color: '#c62828', marginBottom: 20, maxWidth: 320, textAlign: 'center' },
  aviso: { color: '#2e7d32', marginBottom: 20, maxWidth: 320, textAlign: 'center' },
});

export default Configuracoes;