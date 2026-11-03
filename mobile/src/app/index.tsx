import { Redirect } from 'expo-router';

import { useCouple } from '@/data/hooks';
import { PHASE_HOME, phaseOf } from '@/data/phase';
import { useApp } from '@/data/store';

/** Punto de entrada: manda a cada uno a su sitio según en qué punto esté la pareja. */
export default function Index() {
  const coupleId = useApp((s) => s.coupleId);
  const hatchSeen = useApp((s) => s.hatchSeen);
  const { paired } = useCouple();
  return <Redirect href={PHASE_HOME[phaseOf(coupleId, paired, hatchSeen)]} />;
}
