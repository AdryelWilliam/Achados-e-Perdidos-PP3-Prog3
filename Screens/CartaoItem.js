import { StyleSheet, Text, View, Image, Pressable, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { rotuloStatus } from './utilitarios';

const CartaoItem = ({ item, onPress, mostrarSolicitante = true }) => {
  const { width } = useWindowDimensions();
  const largura = (width - 16 * 2 - 12) / 2;
  const status = rotuloStatus(item);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, { width: largura }, pressed && { opacity: 0.7 }]}
    >
      {item.imagem ? (
        <Image source={{ uri: item.imagem }} style={[styles.imagem, { height: largura * 0.75 }]} />
      ) : (
        <View style={[styles.imagem, styles.semImagem, { height: largura * 0.75 }]}>
          <Ionicons name="image-outline" size={40} color="#aaa" />
        </View>
      )}
      <View style={styles.detalhes}>
        <Text style={styles.titulo} numberOfLines={1}>{item.titulo}</Text>
        <Text style={styles.sub} numberOfLines={1}>{item.local} - {item.data}</Text>
        {status && (
          <Text style={styles.status} numberOfLines={1}>
            {status}{mostrarSolicitante && item.recuperacaoSolicitadaPor?.nome ? ` - ${item.recuperacaoSolicitadaPor.nome}` : ''}
          </Text>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 0.5, borderRadius: 10, borderColor: '#e2dcdc',
    backgroundColor: '#ededed', marginBottom: 12, overflow: 'hidden',
    boxShadow: '0px 2px 4px rgba(59, 59, 59, 0.21)',
  },
  imagem: { width: '100%' },
  semImagem: { backgroundColor: '#dcdcdc', alignItems: 'center', justifyContent: 'center' },
  detalhes: { padding: 8 },
  titulo: { fontSize: 15 },
  sub: { fontSize: 12, color: '#555', marginTop: 2 },
  status: { fontSize: 12, color: '#2e7d32', marginTop: 2 },
});

export default CartaoItem;