import * as ImagePicker from 'expo-image-picker';

/**
 * Elegir una foto de la galería. En modo demo se guarda la ruta local; con
 * servidor se subirá a Supabase Storage y se compartirá la URL.
 */
export async function pickPhoto(): Promise<string | null | 'denied'> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) return 'denied';
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7, allowsEditing: true, aspect: [1, 1] });
  if (res.canceled || !res.assets?.[0]) return null;
  return res.assets[0].uri;
}
