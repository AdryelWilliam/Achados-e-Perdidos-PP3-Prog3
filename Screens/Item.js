import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, ScrollView, Pressable } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import { doc, onSnapshot, updateDoc, deleteDoc, deleteField } from 'firebase/firestore';
import { auth, db } from './firebaseConfig';
import { comLimite, rotuloStatus } from './utilitarios';

//https://reactnative.dev/docs/tutorial
//banco de dados => https://firebase.google.com/docs/firestore?hl=pt-br

//atualizar versao do node pra v24.22.21 pro firebase rodar normalmente
//https://nodejs.org/pt-br/download

const Item = ({ route, navigation }) => {
  const [item, setItem] = useState(route.params?.item);
  const [erro, setErro] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const itemId = route.params?.item?.id;

  useEffect(() => {
    if (!itemId) return;
    const cancelar = onSnapshot(
      doc(db, 'itens', itemId),
      (snapshot) => {
        if (snapshot.exists()) {
          const { criadoEm, ...dados } = snapshot.data();
          setItem({ id: snapshot.id, ...dados });
        } else {
          setItem(null);
        }
      },
      (erro) => console.log('Erro ao carregar item:', erro)
    );
    return cancelar;
  }, [itemId]);

  if (!item) {
    return (
      <View style={styles.container}>
        <Text>Item não encontrado</Text>
      </View>
    );
  }

  const usuario = auth.currentUser;
  const ehDono = !!item.donoId && item.donoId === usuario?.uid;
  const solicitante = item.recuperacaoSolicitadaPor;
  const euSolicitei = solicitante?.id === usuario?.uid;
  const aceito = solicitante?.status === 'aceito';
  const status = rotuloStatus(item);

  const atualizar = async (dados, mensagem) => {
    setErro("");
    try {
      await comLimite(updateDoc(doc(db, 'itens', item.id), dados));
    } catch (e) {
      setErro(mensagem);
    }
  };

  const solicitar = () =>
    atualizar(
      { recuperacaoSolicitadaPor: { id: usuario.uid, nome: usuario.displayName || usuario.email, status: 'pendente' } },
      'Não foi possível solicitar a recuperação.'
    );
  const cancelar = () => atualizar({ recuperacaoSolicitadaPor: deleteField() }, 'Não foi possível cancelar o pedido.');
  const aceitar = () => atualizar({ 'recuperacaoSolicitadaPor.status': 'aceito' }, 'Não foi possível aceitar o pedido.');
  const recusar = () => atualizar({ recuperacaoSolicitadaPor: deleteField() }, 'Não foi possível recusar o pedido.');
  const devolver = () => atualizar({ devolvido: true }, 'Não foi possível marcar como devolvido.');

  const apagar = async () => {
    setErro("");
    try {
      await comLimite(deleteDoc(doc(db, 'itens', item.id)));
      navigation.goBack();
    } catch (e) {
      console.log('Erro ao apagar:', e);
      setErro('Não foi possível apagar o item.');
      setConfirmando(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {item.imagem ? (
        <Image source={{ uri: item.imagem }} style={styles.imagem} />
      ) : (
        <View style={[styles.imagem, styles.semImagem]}>
          <Ionicons name="image-outline" size={80} color="#aaa" />
        </View>
      )}

      <Text style={styles.titulo}>{item.titulo}</Text>

      {status && <Text style={styles.status}>{status}</Text>}

      <Text style={styles.rotulo}>Local</Text>
      <Text style={styles.valor}>{item.local || 'Não informado'}</Text>

      <Text style={styles.rotulo}>Data</Text>
      <Text style={styles.valor}>{item.data || 'Não informado'}</Text>

      <Text style={styles.rotulo}>Descrição</Text>
      <Text style={styles.valor}>{item.descricao || 'Sem descrição'}</Text>

      <Text style={styles.rotulo}>Registrado por</Text>
      <Text style={styles.valor}>{item.donoNome || item.donoEmail || 'Não informado'}</Text>

      {solicitante && (
        <>
          <Text style={styles.rotulo}>Pedido para recuperação de</Text>
          <Text style={styles.valor}>{solicitante.nome}</Text>
        </>
      )}

      {erro !== "" && <Text style={styles.erro}>{erro}</Text>}

      {!ehDono && !solicitante && !item.devolvido && (
        <Pressable style={styles.botao} onPress={solicitar}>
          <Text style={styles.text_botao}>Recuperar item</Text>
        </Pressable>
      )}

      {euSolicitei && !aceito && (
        <Pressable style={styles.botao} onPress={cancelar}>
          <Text style={styles.text_botao}>Cancelar pedido</Text>
        </Pressable>
      )}

      {ehDono && solicitante && !aceito && (
        <>
          <Pressable style={styles.botao} onPress={aceitar}>
            <Text style={styles.text_botao}>Aceitar pedido</Text>
          </Pressable>
          <Pressable style={[styles.botao, styles.perigo]} onPress={recusar}>
            <Text style={styles.text_botao}>Recusar pedido</Text>
          </Pressable>
        </>
      )}

      {ehDono && aceito && !item.devolvido && (
        <Pressable style={styles.botao} onPress={devolver}>
          <Text style={styles.text_botao}>Marcar como devolvido</Text>
        </Pressable>
      )}

      {ehDono && (
        <>
          {!item.devolvido && (
            <Pressable
              style={styles.botao}
              onPress={() => navigation.navigate('EditarItem', { item })}
            >
              <Text style={styles.text_botao}>Editar Item</Text>
            </Pressable>
          )}

          {(!solicitante || item.devolvido) &&
            (confirmando ? (
              <>
                <Text style={styles.erro}>Tem certeza que deseja apagar este item?</Text>
                <Pressable style={[styles.botao, styles.perigo]} onPress={apagar}>
                  <Text style={styles.text_botao}>Confirmar exclusão</Text>
                </Pressable>
                <Pressable style={styles.botao} onPress={() => setConfirmando(false)}>
                  <Text style={styles.text_botao}>Cancelar</Text>
                </Pressable>
              </>
            ) : (
              <Pressable style={[styles.botao, styles.perigo]} onPress={() => setConfirmando(true)}>
                <Text style={styles.text_botao}>Apagar Item</Text>
              </Pressable>
            ))}
        </>
      )}

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ececec',
    alignItems: 'flex-start',
    padding: 24,
    flexGrow: 1,
  },
  imagem: {
    height: 220,
    width: 220,
    alignSelf: 'center',
    marginBottom: 20,
  },
  semImagem: {
    backgroundColor: '#dcdcdc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titulo: {
    fontSize: 24,
    marginBottom: 16,
  },
  status: {
    fontSize: 14,
    color: '#2e7d32',
    marginBottom: 4,
  },
  erro: {
    color: '#c62828',
    marginTop: 12,
    maxWidth: 320,
  },
  botao: {
    borderRadius: 100,
    height: 40,
    width: 200,
    padding: 10,
    margin: 12,
    backgroundColor: '#b7afff',
    alignSelf: 'flex-start',
  },
  perigo: {
    backgroundColor: '#f4a6a6',
  },
  text_botao: {
    color: '#121212',
    alignSelf: 'center',
  },
  rotulo: {
    fontSize: 13,
    color: '#666',
    marginTop: 12,
  },
  valor: {
    fontSize: 17,
  },
});

export default Item;