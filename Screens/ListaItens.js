import { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, Pressable, Image, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebaseConfig';
import { rotuloStatus } from './utilitarios';

const ListaItens = ({ route, navigation }) => {
    const tipo = route.params?.tipo; // 'meus' ou 'solicitados'
    const [itens, setItens] = useState([]);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        let cancelarConsulta = () => { };

        const cancelarAuth = onAuthStateChanged(auth, (user) => {
            cancelarConsulta();
            if (!user) {
                setCarregando(false);
                return;
            }

            const campo = tipo === 'meus' ? 'donoId' : 'recuperacaoSolicitadaPor.id';
            const consulta = query(collection(db, 'itens'), where(campo, '==', user.uid));

            cancelarConsulta = onSnapshot(
                consulta,
                (snapshot) => {
                    const lista = snapshot.docs.map((d) => {
                        const { criadoEm, ...dados } = d.data();
                        return { id: d.id, ...dados, _ordem: criadoEm?.toMillis?.() || 0 };
                    });
                    lista.sort((a, b) => b._ordem - a._ordem);
                    setItens(lista);
                    setCarregando(false);
                },
                (erro) => {
                    console.log('Erro ao carregar lista:', erro);
                    setCarregando(false);
                }
            );
        });

        return () => {
            cancelarAuth();
            cancelarConsulta();
        };
    }, [tipo]);

    if (carregando) return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;

    return (
        <FlatList
            style={{ backgroundColor: '#ececec' }}
            contentContainerStyle={{ padding: 20,}}
            data={itens}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={
                <Text style={styles.vazio}>
                    {tipo === 'meus'
                        ? 'Você ainda não registrou nenhum item.'
                        : 'Você ainda não solicitou a recuperação de nenhum item.'}
                </Text>
            }
            renderItem={({ item }) => (
                <Pressable style={styles.card} onPress={() => navigation.navigate('Item', { item })}>
                    {item.imagem ? (
                        <Image source={{ uri: item.imagem }} style={styles.imagem} />
                    ) : (
                        <View style={[styles.imagem, styles.semImagem]}>
                            <Ionicons name="image-outline" size={30} color="#aaa" />
                        </View>
                    )}
                    <View style={{ flex: 1 }}>
                        <Text style={styles.titulo_item}>{item.titulo}</Text>
                        <Text style={styles.sub}>{item.local} - {item.data}</Text>
                        {rotuloStatus(item) && (
                            <Text style={styles.aviso}>
                                {rotuloStatus(item)}{tipo === 'meus' ? ` - ${item.recuperacaoSolicitadaPor.nome}` : ''}
                            </Text>
                        )}
                    </View>
                </Pressable>
            )}
        />
    );
};

const styles = StyleSheet.create({
    card: {
        flex: 1,
        flexDirection: 'column',
        height: 230,
        width: 180,
        borderWidth: 0.5,
        borderRadius: 10,
        borderColor: '#e2dcdc',
        boxShadow: '0px 2px 4px rgba(59, 59, 59, 0.21)',
        backgroundColor: '#ededed',
        alignSelf: 'flex-start',
        marginBottom: 15,
        marginHorizontal: 10,
    },
    imagem: { 
        height: 150,
        width: 175,
        alignSelf: 'center',
        borderRadius: 8,
    },
    semImagem: { 
        backgroundColor: '#dcdcdc', 
        alignItems: 'center', 
        justifyContent: 'center' 
    },
    titulo_item: {
        fontSize: 15,
        margin: 5,
    },
    sub: { 
        fontSize: 12, 
        color: '#555',
        marginBottom: 3,
        marginLeft: 10,
        width: 200,
    },
    aviso: { 
        fontSize: 12, 
        color: '#2e7d32', 
        marginTop: 4 
    },
    vazio: { 
        marginTop: 40, 
        fontSize: 16, 
        color: '#555', 
        textAlign: 'center' 
    },
});

export default ListaItens;