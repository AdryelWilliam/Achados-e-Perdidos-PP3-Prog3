import { useState, useEffect } from 'react';
import { StyleSheet, Text, FlatList, ActivityIndicator } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { auth, db } from './firebaseConfig';
import CartaoItem from './CartaoItem';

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
            contentContainerStyle={{ padding: 16 }}
            data={itens}
            numColumns={2}
            columnWrapperStyle={{ gap: 12 }}
            keyExtractor={(item) => item.id}
            ListEmptyComponent={
                <Text style={styles.vazio}>
                    {tipo === 'meus'
                        ? 'Você ainda não registrou nenhum item.'
                        : 'Você ainda não solicitou a recuperação de nenhum item.'}
                </Text>
            }
            renderItem={({ item }) => (
                <CartaoItem
                    item={item}
                    mostrarSolicitante={tipo === 'meus'}
                    onPress={() => navigation.navigate('Item', { item })}
                />
            )}
        />
    );
};

const styles = StyleSheet.create({
    vazio: {
        marginTop: 40,
        fontSize: 16,
        color: '#555',
        textAlign: 'center',
    },
});

export default ListaItens;