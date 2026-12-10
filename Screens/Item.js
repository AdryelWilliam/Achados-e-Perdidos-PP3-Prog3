import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Image, ScrollView, Pressable, TextInput } from 'react-native';
import { Ionicons } from "@expo/vector-icons";
import { doc, onSnapshot, updateDoc, deleteDoc, deleteField, collection, query, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebaseConfig';
import { comLimite, rotuloStatus } from './utilitarios';

//https://reactnative.dev/docs/tutorial
//banco de dados => https://firebase.google.com/docs/firestore?hl=pt-br

//atualizar versao do node pra v24.22.21 pro firebase rodar normalmente
//https://nodejs.org/pt-br/download

const Avatar = ({ uid }) => {
  const [foto, setFoto] = useState(null);

  useEffect(() => {
    if (!uid) return;
    return onSnapshot(doc(db, 'usuarios', uid), (s) => setFoto(s.data()?.foto || null), () => { });
  }, [uid]);

  return foto ? (
    <Image source={{ uri: foto }} style={styles.avatar} />
  ) : (
    <Ionicons name="person-circle-outline" size={36} color="#aaa" />
  );
};

const Item = ({ route, navigation }) => {
  const [item, setItem] = useState(route.params?.item);
  const [erro, setErro] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const itemId = route.params?.item?.id;
  const [comentarios, setComentarios] = useState([]);
  const [texto, setTexto] = useState("");
  const [erroComentario, setErroComentario] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [textoEdicao, setTextoEdicao] = useState("");
  const [apagandoId, setApagandoId] = useState(null);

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

  useEffect(() => {
    if (!itemId) return;
    return onSnapshot(
      query(collection(db, 'itens', itemId, 'comentarios'), orderBy('criadoEm', 'asc')),
      (s) => setComentarios(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => setErroComentario('Não foi possível carregar os comentários.')
    );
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
      { recuperacaoSolicitadaPor: { id: usuario.uid, nome: usuario.displayName || usuario.email, email: usuario.email, status: 'pendente' } },
      'Não foi possível solicitar a recuperação.'
    );
  const cancelar = () => atualizar({ recuperacaoSolicitadaPor: deleteField() }, 'Não foi possível cancelar o pedido.');
  const aceitar = () => atualizar({ 'recuperacaoSolicitadaPor.status': 'aceito' }, 'Não foi possível aceitar o pedido.');
  const recusar = () => atualizar({ recuperacaoSolicitadaPor: deleteField() }, 'Não foi possível recusar o pedido.');
  const devolver = () => atualizar({ devolvido: true }, 'Não foi possível marcar como devolvido.');

  const comentar = async () => {
    if (!texto.trim()) return;
    setErroComentario("");
    try {
      await comLimite(addDoc(collection(db, 'itens', item.id, 'comentarios'), {
        texto: texto.trim(),
        autorId: usuario.uid,
        autorNome: usuario.displayName || usuario.email,
        criadoEm: serverTimestamp(),
      }));
      setTexto("");
    } catch (e) {
      setErroComentario('Não foi possível enviar o comentário.');
    }
  };

  const salvarEdicao = async () => {
    if (!textoEdicao.trim()) return;
    setErroComentario("");
    try {
      await comLimite(updateDoc(doc(db, 'itens', item.id, 'comentarios', editandoId), { texto: textoEdicao.trim(), editado: true }));
      setEditandoId(null);
    } catch (e) {
      setErroComentario('Não foi possível editar o comentário.');
    }
  };

  const apagarComentario = async (id) => {
    setErroComentario("");
    try {
      await comLimite(deleteDoc(doc(db, 'itens', item.id, 'comentarios', id)));
      setApagandoId(null);
    } catch (e) {
      setErroComentario('Não foi possível apagar o comentário.');
    }
  };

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

<<<<<<< HEAD
      {status && <Text style={styles.status}>{status}</Text>}

      <Text style={styles.rotulo}>Local</Text>
=======
      <Text style={styles.rotulo}>Onde foi Achado</Text>
>>>>>>> upstream/branch-eduarda
      <Text style={styles.valor}>{item.local || 'Não informado'}</Text>

      <Text style={styles.rotulo}>Quando foi Achado</Text>
      <Text style={styles.valor}>{item.data || 'Não informado'}</Text>

      <Text style={styles.rotulo}>Descrição do Item</Text>
      <Text style={styles.valor}>{item.descricao || 'Sem descrição'}</Text>

      <Text style={styles.rotulo}>Registrado por</Text>
      <Text style={styles.valor}>{item.donoNome || item.donoEmail || 'Não informado'}</Text>

      {solicitante && (
        <>
          <Text style={styles.rotulo}>Pedido para recuperação de</Text>
          <Text style={styles.valor}>{solicitante.nome}</Text>
        </>
      )}

      {ehDono && solicitante?.email && (
        <>
          <Text style={styles.rotulo}>Contato do solicitante</Text>
          <Text style={styles.valor}>{solicitante.email}</Text>
        </>
      )}

      {euSolicitei && aceito && !!item.donoEmail && (
        <>
          <Text style={styles.rotulo}>Contato de quem registrou</Text>
          <Text style={styles.valor}>{item.donoEmail}</Text>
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

      <Text style={styles.rotulo}>Comentários</Text>
      {comentarios.length === 0 && <Text style={styles.valor}>Nenhum comentário ainda.</Text>}
      {comentarios.map((c) => (
        <View key={c.id} style={styles.comentario}>
          <Avatar uid={c.autorId} />
          <View style={styles.comentarioTexto}>
            <Text style={styles.autor}>{c.autorNome}{c.autorId === item.donoId ? ' (dono)' : ''}{c.editado ? ' · editado' : ''}</Text>
            {editandoId === c.id ? (
              <>
                <TextInput style={styles.input} value={textoEdicao} onChangeText={setTextoEdicao} multiline />
                <View style={styles.acoes}>
                  <Pressable onPress={salvarEdicao}><Text style={styles.acao}>Salvar</Text></Pressable>
                  <Pressable onPress={() => setEditandoId(null)}><Text style={styles.acao}>Cancelar</Text></Pressable>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.valor}>{c.texto}</Text>
                {c.autorId === usuario?.uid && (
                  <View style={styles.acoes}>
                    {apagandoId === c.id ? (
                      <>
                        <Text style={styles.acaoPerigo}>Apagar?</Text>
                        <Pressable onPress={() => apagarComentario(c.id)}><Text style={styles.acaoPerigo}>Confirmar</Text></Pressable>
                        <Pressable onPress={() => setApagandoId(null)}><Text style={styles.acao}>Cancelar</Text></Pressable>
                      </>
                    ) : (
                      <>
                        <Pressable onPress={() => { setEditandoId(c.id); setTextoEdicao(c.texto); setApagandoId(null); }}><Text style={styles.acao}>Editar</Text></Pressable>
                        <Pressable onPress={() => setApagandoId(c.id)}><Text style={styles.acaoPerigo}>Apagar</Text></Pressable>
                      </>
                    )}
                  </View>
                )}
              </>
            )}
          </View>
        </View>
      ))}
      <TextInput style={styles.input} value={texto} onChangeText={setTexto} placeholder="Escreva um comentário" multiline />
      {erroComentario !== "" && <Text style={styles.erro}>{erroComentario}</Text>}
      <Pressable style={styles.botao} onPress={comentar}>
        <Text style={styles.text_botao}>Comentar</Text>
      </Pressable>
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
    width: 120,
    padding: 10,
    margin: 12,
    backgroundColor: '#b7afff',
    alignSelf: 'center',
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
  comentario: { backgroundColor: '#fafafa', borderRadius: 12, padding: 10, marginTop: 8, width: '100%', flexDirection: 'row', alignItems: 'flex-start' },
  comentarioTexto: { flex: 1, marginLeft: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  acoes: { flexDirection: 'row', marginTop: 6 },
  acao: { fontSize: 13, color: '#6241ba', marginRight: 16 },
  acaoPerigo: { fontSize: 13, color: '#c62828', marginRight: 16 },
  autor: { fontSize: 13, color: '#666' },
  input: { borderWidth: 1, borderRadius: 12, minHeight: 40, width: '100%', padding: 10, marginTop: 12, backgroundColor: '#fffefe' },
});

export default Item;