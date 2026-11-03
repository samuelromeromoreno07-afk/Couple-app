/// <reference types="jest" />
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import { useApp } from '@/data/store';

/**
 * Recorrido completo en modo demo con el router real y el motor de React Native:
 * crear la pareja, que entre la pareja simulada, nacimiento, pregunta del día,
 * cuidados, toques, Nosotros y un juego.
 */
jest.setTimeout(90_000);

const press = (text: string | RegExp) => fireEvent.press(screen.getAllByText(text).at(-1)!);
// renderRouter activa temporizadores falsos: avanzamos el reloj simulado.
const wait = (ms: number) => act(async () => {
  await jest.advanceTimersByTimeAsync(ms);
});

describe('Nido en React Native', () => {
  beforeEach(() => {
    useApp.setState({ hydrated: true, locale: null, premium: false });
    useApp.getState().resetLocal();
  });

  it('recorre el onboarding y las pestañas principales', async () => {
    await renderRouter('src/app', { initialUrl: '/' });

    // Bienvenida
    await waitFor(() => expect(screen.getByText('Crear nuestro nido')).toBeVisible());
    await press('Crear nuestro nido');

    // Perfil (mayor de 18 y fecha en que empezasteis)
    await waitFor(() => expect(screen.getByText('Primero, tú')).toBeVisible());
    await fireEvent.changeText(screen.getByPlaceholderText('Tu nombre'), 'Samuel');
    const dates = screen.getAllByPlaceholderText('DD/MM/AAAA');
    await fireEvent.changeText(dates[0], '15032000');
    await fireEvent.changeText(dates[1], '14022025');
    await press('Continuar');

    // Mascota
    await waitFor(() => expect(screen.getByText('Elegid mascota')).toBeVisible());
    await press('Zorro');
    await press('Continuar');

    // Invitación: código de 6 caracteres
    await waitFor(() => expect(screen.getByText('Invita a tu pareja')).toBeVisible());
    const code = useApp.getState().code!;
    expect(code).toMatch(/^[A-Z2-9]{6}$/);
    expect(screen.getByText(code)).toBeVisible();
    await press('Simular que entra mi pareja (demo)');
    await wait(700);

    // Nacimiento
    await waitFor(() => expect(screen.getByText('¡Ha nacido!')).toBeVisible(), { timeout: 5000 });
    expect(screen.getByText('Samuel y Alex, vuestra mascota ya está aquí.')).toBeVisible();
    await fireEvent.changeText(screen.getByPlaceholderText('Nombre de la mascota'), 'Canela');
    await press('Ir a la primera pregunta');
    await wait(200);

    // Oferta de prueba justo después de emparejarse
    await waitFor(() => expect(screen.getByText('Nido Premium')).toBeVisible(), { timeout: 5000 });
    await press('Ahora no');

    // Pregunta del día: la respuesta de Alex llega a los 4 s y se desbloquea
    await waitFor(() => expect(screen.getByPlaceholderText('Escribe tu respuesta…')).toBeVisible());
    await fireEvent.changeText(screen.getByPlaceholderText('Escribe tu respuesta…'), 'Tu cara de sueño');
    await press('Contestar y ver la de Alex');
    await waitFor(() => expect(screen.getByText('Tu cara de sueño')).toBeVisible());
    await wait(4500);
    await waitFor(() => expect(screen.getByText('Reacciona:')).toBeVisible(), { timeout: 5000 });

    // Inicio: la mascota tiene nombre, se la cuida y se manda un toque
    await fireEvent.press(screen.getByRole('tab', { name: 'Nido' }));
    await waitFor(() => expect(screen.getByText('Canela')).toBeVisible());
    const count = () => useApp.getState().pending.length + useApp.getState().events.length;
    const before = count();
    await fireEvent.press(screen.getByLabelText('Comer'));
    await fireEvent.press(screen.getByLabelText('Te echo de menos'));
    expect(count()).toBe(before + 2);
    expect(screen.getByText('¡Hoy ya cumplís! 🔥')).toBeVisible();

    // Nosotros
    await fireEvent.press(screen.getByRole('tab', { name: 'Nosotros' }));
    await waitFor(() => expect(screen.getByText('días juntos')).toBeVisible());
    await press('Feliz');
    await waitFor(() => expect(screen.getAllByText('Feliz').length).toBeGreaterThan(1)); // selector + tu tarjeta

    // Jugar: abrir un juego y contestar una ronda
    await fireEvent.press(screen.getByRole('tab', { name: 'Jugar' }));
    await press('¿Qué prefieres?');
    await waitFor(() => expect(screen.getByText('¿Playa o montaña?')).toBeVisible());
    await press('Playa');
    await waitFor(() => expect(screen.getByText('Tú elegiste: Playa')).toBeVisible());
  });

  it('se une con el código de la pareja y cambia a inglés', async () => {
    await renderRouter('src/app', { initialUrl: '/' });
    await waitFor(() => expect(screen.getByText('Tengo un código de mi pareja')).toBeVisible());
    await press('Tengo un código de mi pareja');

    await waitFor(() => expect(screen.getByText('Primero, tú')).toBeVisible());
    // Quien se une no indica la fecha en que empezasteis (la puso su pareja)
    expect(screen.getAllByPlaceholderText('DD/MM/AAAA')).toHaveLength(1);
    await fireEvent.changeText(screen.getByPlaceholderText('Tu nombre'), 'Lucía');
    await fireEvent.changeText(screen.getByPlaceholderText('DD/MM/AAAA'), '02071999');
    await press('Continuar');

    await waitFor(() => expect(screen.getByText('Únete a tu pareja')).toBeVisible());
    await fireEvent.changeText(screen.getByPlaceholderText('ABC123'), 'ab12cd');
    await press('Unirme');
    await wait(300);

    // En demo la pareja (Alex) ya tenía el nido creado: nace la mascota al momento
    await waitFor(() => expect(screen.getByText('¡Ha nacido!')).toBeVisible(), { timeout: 5000 });
    expect(screen.getByText('Lucía y Alex, vuestra mascota ya está aquí.')).toBeVisible();
    await press('Ir a la primera pregunta');
    await wait(200);
    await waitFor(() => expect(screen.getByText('Nido Premium')).toBeVisible(), { timeout: 5000 });
    await press('Ahora no');

    // Ajustes → English
    await fireEvent.press(screen.getByRole('tab', { name: 'Nido' }));
    await fireEvent.press(screen.getByLabelText('Ajustes'));
    await waitFor(() => expect(screen.getByText('English')).toBeVisible());
    await press('English');
    await waitFor(() => expect(screen.getByText('Settings')).toBeVisible());
    await press('Close');
    await waitFor(() => expect(screen.getByRole('tab', { name: 'Nest' })).toBeVisible());
    expect(screen.getByText('Daily gift')).toBeVisible();
    expect(screen.getByLabelText('Feed')).toBeVisible();
  });

  it('regalos: enviar una carta, que la abra, recibir vales y canjearlos', async () => {
    await renderRouter('src/app', { initialUrl: '/' });
    await waitFor(() => expect(screen.getByText('Tengo un código de mi pareja')).toBeVisible());
    await press('Tengo un código de mi pareja');
    await fireEvent.changeText(screen.getByPlaceholderText('Tu nombre'), 'Lucía');
    await fireEvent.changeText(screen.getByPlaceholderText('DD/MM/AAAA'), '02071999');
    await press('Continuar');
    await fireEvent.changeText(screen.getByPlaceholderText('ABC123'), 'ab12cd');
    await press('Unirme');
    await wait(300);
    await waitFor(() => expect(screen.getByText('¡Ha nacido!')).toBeVisible(), { timeout: 5000 });
    await press('Ir a la primera pregunta');
    await wait(200);
    await press('Ahora no');

    // Carta (gratis)
    await fireEvent.press(screen.getByRole('tab', { name: 'Regalos' }));
    await fireEvent.press(screen.getByLabelText('Carta que se abre'));
    await waitFor(() => expect(screen.getByPlaceholderText('Escribe tu carta…')).toBeVisible());
    await fireEvent.changeText(screen.getByPlaceholderText('Escribe tu carta…'), 'Gracias por este año');
    await press('Vista previa');
    await waitFor(() => expect(screen.getAllByLabelText('Mantén pulsado el sello').length).toBeGreaterThan(0));
    await press('Enviar a Alex');
    // Al enviarlo se abre el panel para compartirlo por enlace o QR
    await waitFor(() => expect(screen.getByText('Enviar por WhatsApp')).toBeVisible());
    await press('Ver código QR');
    await waitFor(() => expect(screen.getByText('Imprímelo o enséñalo: al escanearlo se abre el regalo.')).toBeVisible());
    await fireEvent.press(screen.getAllByLabelText('Cerrar').at(-1)!); // cierra el panel
    await fireEvent.press(screen.getAllByLabelText('Cerrar').at(-1)!); // cierra el regalo
    await waitFor(() => expect(screen.getByText('Sin abrir todavía')).toBeVisible());

    // Alex la abre a los 3 s y devuelve unos vales a los 7 s
    await wait(7500);
    await waitFor(() => expect(screen.getByText('✓ Lo ha abierto 1 vez')).toBeVisible());
    await waitFor(() => expect(screen.getByText('De Alex para ti')).toBeVisible());
    await press('De Alex para ti');
    // La escena muestra «DE → PARA» como en Ethos
    await waitFor(() => expect(screen.getByText('ALEX → LUCÍA')).toBeVisible());
    await waitFor(() => expect(screen.getByText('Desayuno en la cama')).toBeVisible());
    const before = screen.getAllByText('Canjear').length;
    await fireEvent.press(screen.getAllByText('Canjear')[0]);
    await waitFor(() => expect(screen.getAllByText('Canjear')).toHaveLength(before - 1));
    expect(screen.getByText('CANJEADO')).toBeVisible();
    const gift = useApp.getState().events.find((e) => e.type === 'gift_send' && e.by !== useApp.getState().userId);
    expect(gift).toBeTruthy();
  });

  it('preguntas extra con Premium: la respuesta de la pareja se ve al contestar', async () => {
    await renderRouter('src/app', { initialUrl: '/' });
    await press('Tengo un código de mi pareja');
    await fireEvent.changeText(screen.getByPlaceholderText('Tu nombre'), 'Lucía');
    await fireEvent.changeText(screen.getByPlaceholderText('DD/MM/AAAA'), '02071999');
    await press('Continuar');
    await fireEvent.changeText(screen.getByPlaceholderText('ABC123'), 'ab12cd');
    await press('Unirme');
    await wait(300);
    await waitFor(() => expect(screen.getByText('¡Ha nacido!')).toBeVisible(), { timeout: 5000 });
    await press('Ir a la primera pregunta');
    await wait(200);
    await press('Activar Premium (demo)');
    await press('Ahora no');

    await waitFor(() => expect(screen.getByText('Futuro')).toBeVisible());
    await press('Futuro');
    await waitFor(() => expect(screen.getByText('¿Dónde te imaginas que viviremos dentro de cinco años?')).toBeVisible());
    // La pestaña Jugar sigue montada debajo: las 12 últimas cajas son las de esta categoría
    const boxes = screen.getAllByPlaceholderText('Escribe tu respuesta…');
    await fireEvent.changeText(boxes[boxes.length - 12], 'En una casa con jardín');
    await fireEvent.press(screen.getAllByText('Contestar')[0]);
    // Se muestra como «Tú: …» dentro del mismo texto
    await waitFor(() => expect(screen.getByText(/En una casa con jardín/)).toBeVisible());
    await wait(3500);
    expect(screen.queryByText(/aún no ha contestado/)).toBeNull();
  });
});

describe('recordatorios', () => {
  const { nextNight } = jest.requireActual<typeof import('@/data/reminders')>('@/data/reminders');
  it('el aviso de la noche se salta el día si ya habéis cumplido', () => {
    const tarde = new Date(2026, 10, 3, 18, 0);
    expect(nextNight(tarde, false).getDate()).toBe(3);
    expect(nextNight(tarde, true).getDate()).toBe(4);
    expect(nextNight(new Date(2026, 10, 3, 22, 0), false).getDate()).toBe(4);
    expect(nextNight(tarde, false).getHours()).toBe(21);
  });
});

describe('regalo abierto desde un enlace', () => {
  it('se abre sin cuenta y muestra la escena', async () => {
    const { encodeGiftLink } = jest.requireActual<typeof import('@/data/gift-link')>('@/data/gift-link');
    useApp.getState().resetLocal();
    useApp.setState({ hydrated: true, locale: null });
    const url = encodeGiftLink({ v: 1, from: 'Samuel', to: 'Lucía', data: { template: 'galleta', message: 'Este año viajaremos a Japón' } }, 'https://nido.app/r');
    await renderRouter('src/app', { initialUrl: `/r?g=${new URL(url).searchParams.get('g')}` });
    await waitFor(() => expect(screen.getByText('SAMUEL → LUCÍA')).toBeVisible());
    for (let i = 0; i < 3; i++) await fireEvent.press(screen.getByLabelText('Toca la galleta para romperla'));
    await waitFor(() => expect(screen.getByText('Este año viajaremos a Japón')).toBeVisible());
    await press('Responder 💌');
    await waitFor(() => expect(screen.getByText('Descargar Nido gratis')).toBeVisible());
  });

  it('un enlace roto muestra un aviso claro', async () => {
    await renderRouter('src/app', { initialUrl: '/r?g=roto' });
    await waitFor(() => expect(screen.getByText('Este enlace no funciona')).toBeVisible());
  });
});
