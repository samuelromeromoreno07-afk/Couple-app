import { View } from 'react-native';

import { PetView } from './pet';

/** Escena del nido con el huevo: bienvenida e invitación. */
export function NestScene({ height = 420 }: { height?: number }) {
  const line = { borderWidth: 1, borderColor: 'rgba(42,15,31,0.12)' };
  return (
    <View style={{ height, alignItems: 'center', justifyContent: 'flex-end' }}>
      {/* Nubes y sol */}
      <View style={{ position: 'absolute', left: 30, top: height * 0.12, width: 64, height: 64, borderRadius: 32, backgroundColor: '#FFF6F0', ...line }} />
      <View style={{ position: 'absolute', right: 36, top: height * 0.22, width: 92, height: 32, borderRadius: 18, backgroundColor: '#FFF6F0', ...line }} />
      <View style={{ position: 'absolute', right: 80, top: height * 0.22 - 18, width: 48, height: 38, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#FFF6F0', ...line, borderBottomWidth: 0 }} />
      {/* Huevo */}
      <View style={{ marginBottom: -40, zIndex: 1 }}>
        <PetView pet={null} egg size={190} />
      </View>
      {/* Nido */}
      <View style={{ width: 290, height: 28, borderRadius: 14, backgroundColor: '#F2C9A0', ...line, zIndex: 2 }} />
      <View style={{ width: 268, height: 80, marginTop: -6, borderBottomLeftRadius: 134, borderBottomRightRadius: 134, backgroundColor: '#DDA97A', ...line, borderTopWidth: 0, marginBottom: 24 }} />
    </View>
  );
}
