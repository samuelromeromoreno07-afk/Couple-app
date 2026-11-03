import type { CoupleEvent, StoredEvent } from '@/game/types';

/**
 * Lo único que la app necesita del servidor. Hay dos implementaciones:
 * - demo: todo en el móvil y una pareja simulada, para probar sin backend.
 * - live: Supabase (auth anónima, RPC de emparejamiento y eventos en tiempo real).
 */
export interface Transport {
  mode: 'demo' | 'live';
  ensureUser(): Promise<string>;
  createCouple(): Promise<{ coupleId: string; code: string }>;
  joinCouple(code: string): Promise<{ coupleId: string; code: string }>;
  fetchEvents(coupleId: string, afterSeq: number): Promise<StoredEvent[]>;
  subscribe(coupleId: string, onEvents: (events: StoredEvent[]) => void): () => void;
  publish(coupleId: string, event: CoupleEvent): Promise<void>;
  shareLocation(lat: number, lng: number): Promise<void>;
  isPremium(coupleId: string): Promise<boolean>;
  /** null si la pareja ya no existe (p. ej. el otro se ha desemparejado). */
  currentCoupleId(): Promise<string | null>;
  unpair(): Promise<void>;
}

export class TransportError extends Error {
  constructor(
    public code: 'invalid_code' | 'already_in_couple' | 'network' | 'unknown',
    message?: string,
  ) {
    super(message ?? code);
  }
}
