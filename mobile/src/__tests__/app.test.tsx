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
    useApp.setState({ hydrated: true });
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
});
