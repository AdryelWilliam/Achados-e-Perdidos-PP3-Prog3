import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

const LIMITE_IMAGEM = 700000;

export const normalizar = (t) =>
  (t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export const comLimite = (promessa, ms = 15000) =>
  Promise.race([
    promessa,
    new Promise((_, rejeitar) => setTimeout(() => rejeitar(new Error('timeout')), ms)),
  ]);

export const processar = async (asset) => {
  let dataUri;
  try {
    const reduzida = await ImageManipulator.manipulateAsync(
      asset.uri,
      [{ resize: { width: 800 } }],
      { compress: 0.5, format: ImageManipulator.SaveFormat.JPEG, base64: true }
    );
    dataUri = `data:image/jpeg;base64,${reduzida.base64}`;
  } catch (e) {
    throw new Error('Não foi possível processar a imagem.');
  }

  if (dataUri.length > LIMITE_IMAGEM) {
    throw new Error('A imagem ficou grande demais. Escolha outra foto.');
  }
  return dataUri;
};

export const escolherDaGaleria = async () => {
  const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permissao.granted) {
    throw new Error('Permissão para acessar a biblioteca de imagens é necessária');
  }

  const resultado = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.7,
  });

  if (resultado.canceled) return null;
  return processar(resultado.assets[0]);
};

export const tirarFotoCamera = async () => {
  const permissao = await ImagePicker.requestCameraPermissionsAsync();
  if (!permissao.granted) {
    throw new Error('Permissão para acessar a câmera é necessária');
  }

  const resultado = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.7,
  });

  if (resultado.canceled) return null;
  return processar(resultado.assets[0]);
};

export const rotuloStatus = (item) =>
  item.devolvido ? 'Devolvido' : item.recuperacaoSolicitadaPor?.status === 'aceito' ? 'Pedido aceito' : item.recuperacaoSolicitadaPor ? 'Pedido pendente' : null;