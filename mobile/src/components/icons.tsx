import Svg, { Circle, Path, Rect } from 'react-native-svg';

/** Iconos de trazo redondeado, a juego con el contorno de tinta del resto de la app. */
export type IconName =
  | 'home'
  | 'play'
  | 'heart'
  | 'users'
  | 'gift'
  | 'settings'
  | 'sparkle'
  | 'flame'
  | 'chat'
  | 'lock'
  | 'clock'
  | 'back'
  | 'close'
  | 'send'
  | 'pencil'
  | 'food'
  | 'bath'
  | 'ball'
  | 'moon'
  | 'sun'
  | 'pin'
  | 'list'
  | 'phone'
  | 'check'
  | 'plus'
  | 'hanger'
  | 'calendar';

export function Icon({
  name,
  size = 22,
  color = '#2A0F1F',
  fill = 'none',
  strokeWidth = 2.3,
}: {
  name: IconName;
  size?: number;
  color?: string;
  /** Relleno para iconos que lo admiten (corazón, chispa, llama, luna). */
  fill?: string;
  strokeWidth?: number;
}) {
  const p = { stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const f = { ...p, fill };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' && <Path {...p} d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />}
      {name === 'play' && (
        <>
          <Rect {...p} x={3} y={7} width={18} height={11} rx={5.5} />
          <Path {...p} d="M8 10.5v4M6 12.5h4" />
          <Circle {...p} cx={15.5} cy={11.5} r={0.8} />
          <Circle {...p} cx={17.5} cy={13.5} r={0.8} />
        </>
      )}
      {name === 'heart' && <Path {...f} d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z" />}
      {name === 'users' && (
        <>
          <Circle {...p} cx={9} cy={9} r={3.5} />
          <Circle {...p} cx={16.5} cy={10} r={3} />
          <Path {...p} d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c3 0 6 2 6 5.5" />
        </>
      )}
      {name === 'gift' && (
        <>
          <Rect {...p} x={3.5} y={9} width={17} height={11} rx={2} />
          <Path {...p} d="M2.5 9h19V6h-19zM12 6v14M12 6c-1-3-5-4-5-1.5S12 6 12 6zm0 0c1-3 5-4 5-1.5S12 6 12 6z" />
        </>
      )}
      {name === 'settings' && (
        <>
          <Path {...p} d="M4 7h10M18 7h2M4 17h4M12 17h8" />
          <Circle {...p} cx={16} cy={7} r={2.5} />
          <Circle {...p} cx={10} cy={17} r={2.5} />
        </>
      )}
      {name === 'sparkle' && <Path {...f} d="M12 2l2.6 6.4L21 11l-6.4 2.6L12 20l-2.6-6.4L3 11l6.4-2.6z" />}
      {name === 'flame' && <Path {...f} d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 3s2-3 1-8z" />}
      {name === 'chat' && <Path {...f} d="M4 5h16v11H9l-5 4z" />}
      {name === 'lock' && (
        <>
          <Rect {...p} x={5} y={11} width={14} height={10} rx={2.5} />
          <Path {...p} d="M8 11V8a4 4 0 0 1 8 0v3" />
        </>
      )}
      {name === 'clock' && (
        <>
          <Circle {...p} cx={12} cy={12} r={9} />
          <Path {...p} d="M12 7v5l3 2" />
        </>
      )}
      {name === 'back' && <Path {...p} d="M15 5l-7 7 7 7" />}
      {name === 'close' && <Path {...p} d="M6 6l12 12M18 6L6 18" />}
      {name === 'send' && <Path {...p} d="M4 12l16-8-6 17-3-7z" />}
      {name === 'pencil' && <Path {...p} d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3" />}
      {name === 'food' && <Path {...f} d="M12 7c-3-2-7 0-7 5s3 9 5 9c1 0 1.5-.6 2-.6s1 .6 2 .6c2 0 5-4 5-9s-4-7-7-5zM12 7c0-2 1-3.5 3-4" />}
      {name === 'bath' && (
        <>
          <Path {...p} d="M3 12h18v2a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM6 12V6a2 2 0 0 1 4 0" />
          <Circle {...p} cx={15} cy={7} r={1.5} />
          <Circle {...p} cx={18} cy={4} r={1} />
        </>
      )}
      {name === 'ball' && (
        <>
          <Circle {...f} cx={12} cy={12} r={8.5} />
          <Path {...p} d="M5 7c4 2 4 8 0 10M19 7c-4 2-4 8 0 10" />
        </>
      )}
      {name === 'moon' && <Path {...f} d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z" />}
      {name === 'sun' && (
        <>
          <Circle {...f} cx={12} cy={12} r={4.5} />
          <Path {...p} d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
      )}
      {name === 'pin' && (
        <>
          <Path {...f} d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z" />
          <Circle {...p} cx={12} cy={10} r={2.5} />
        </>
      )}
      {name === 'list' && <Path {...p} d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />}
      {name === 'phone' && (
        <>
          <Rect {...p} x={6} y={2.5} width={12} height={19} rx={3} />
          <Rect {...p} x={8.5} y={6} width={3} height={3} rx={0.8} />
          <Rect {...p} x={12.5} y={6} width={3} height={3} rx={0.8} />
        </>
      )}
      {name === 'check' && <Path {...p} d="M5 12.5l4.5 4.5L19 7" />}
      {name === 'plus' && <Path {...p} d="M12 5v14M5 12h14" />}
      {name === 'hanger' && <Path {...p} d="M12 7a2 2 0 1 1 2-2c0 1.2-2 1.6-2 3l9 7.5a1 1 0 0 1-.6 1.8H3.6a1 1 0 0 1-.6-1.8L12 8" />}
      {name === 'calendar' && (
        <>
          <Rect {...p} x={3.5} y={5} width={17} height={15} rx={3} />
          <Path {...p} d="M3.5 10h17M8 3v4M16 3v4" />
        </>
      )}
    </Svg>
  );
}
