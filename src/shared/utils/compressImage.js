import * as ImageManipulator from 'expo-image-manipulator';

/**
 * Redimensiona e comprime uma imagem de evidência antes do upload para /uploads.
 * Reduz o tamanho mantendo boa legibilidade para relatórios e laudos.
 */
export async function compressEvidenceImage(uri, options = {}) {
  const { maxWidth = 1280, compress = 0.72 } = options;

  if (!uri) return uri;

  try {
    const result = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: maxWidth } }],
      {
        compress,
        format: ImageManipulator.SaveFormat.JPEG,
      }
    );

    return result?.uri || uri;
  } catch (err) {
    console.warn('Falha ao comprimir imagem, usando original:', err?.message);
    return uri;
  }
}