import { useState } from 'react';
import { StyleSheet, Text, Pressable, TextInput, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { updateProfile, verifyBeforeUpdateEmail } from 'firebase/auth';
import { collection, doc, getDocs, query, setDoc, where, writeBatch } from 'firebase/firestore';
import { auth, db, mensagemErro } from './firebaseConfig';
import { comLimite } from './utilitarios';

const EditarPerfil = ({ navigation }) => {
  const usuario = auth.currentUser;
  const [nome, onChangeNome] = useState(usuario?.displayName || "");
  const [email, onChangeEmail] = useState(usuario?.email || "");
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");
  const [salvando, setSalvando] = useState(false);

  const salvar = async () => {
    setErro("");
    setAviso("");

    if (!nome.trim() || !email.trim()) {
      setErro("Preencha nome e email.");
      return;
    }

    setSalvando(true);
    try {
      if (nome.trim() !== usuario.displayName) {
        await comLimite(updateProfile(usuario, { displayName: nome.trim() }));
        await comLimite(setDoc(doc(db, 'usuarios', usuario.uid), { nome: nome.trim() }, { merge: true }));
        const itens = await comLimite(getDocs(query(collection(db, 'itens'), where('donoId', '==', usuario.uid))));
        const lote = writeBatch(db);
        itens.forEach((d) => lote.update(d.ref, { donoNome: nome.trim() }));
        await comLimite(lote.commit());
      }

      if (email.trim() !== usuario.email) {
        await comLimite(verifyBeforeUpdateEmail(usuario, email.trim()));
        setAviso("Enviamos um link de confirmação para o novo email. A troca vale após confirmar.");
        setSalvando(false);
        return;
      }

      navigation.goBack();
    } catch (e) {
      setErro(e.message === 'timeout' ? "Demorou demais para salvar. Verifique sua conexão." : mensagemErro(e));
      setSalvando(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1, width: '100%' }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          <Text style={styles.text}>Nome</Text>
          <TextInput style={styles.input} onChangeText={onChangeNome} value={nome} placeholder="Digite seu nome" />

          <Text style={styles.text}>Email</Text>
          <TextInput
            style={styles.input}
            onChangeText={onChangeEmail}
            value={email}
            placeholder="Digite seu email"
            autoCapitalize="none"
            keyboardType="email-address"
          />

          {erro !== "" && <Text style={styles.erro}>{erro}</Text>}
          {aviso !== "" && <Text style={styles.aviso}>{aviso}</Text>}

          <Pressable style={styles.pressable} onPress={salvar} disabled={salvando}>
            {salvando ? <ActivityIndicator color="#121212" /> : <Text style={{ color: '#121212' }}>Salvar</Text>}
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', alignItems: 'center' },
  input: {
    borderWidth: 2,
    borderRadius: 100,
    height: 40,
    width: 320,
    padding: 10,
    margin: 10,
    paddingLeft: 20,
    backgroundColor: '#D9D9D9',
  },
  text: { marginTop: 20, marginHorizontal: 30, fontSize: 17 },
  erro: { color: '#c62828', marginHorizontal: 30, marginVertical: 8, maxWidth: 320 },
  aviso: { color: '#2e7d32', marginHorizontal: 30, marginVertical: 8, maxWidth: 320 },
  pressable: {
    backgroundColor: '#AFA9FF',
    width: 220,
    height: 40,
    borderRadius: 35,
    marginTop: 40,
    alignItems: 'center',
    alignSelf: 'center',
    justifyContent: 'center',
  },
});

export default EditarPerfil;