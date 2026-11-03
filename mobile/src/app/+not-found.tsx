import { Redirect } from 'expo-router';

import { useCouple } from '@/data/hooks';
import { PHASE_HOME, phaseOf } from '@/data/phase';
import { useApp } from '@/data/store';

/** Cualquier ruta desconocida (p. ej. al abrir la versión web desde otra URL) vuelve a su sitio. */
export default function NotFound() {
  const coupleId = useApp((s) => s.coupleId);
  const hatchSeen = useApp((s) => s.hatchSeen);
  const { paired } = useCouple();
  return <Redirect href={PHASE_HOME[phaseOf(coupleId, paired, hatchSeen)]} />;
}
