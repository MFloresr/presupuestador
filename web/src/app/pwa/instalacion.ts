import { computed, signal } from '@angular/core';

/**
 * Instalación del Presupuestador como aplicación. Chrome, Edge y Android avisan con «beforeinstallprompt»
 * (se guarda para lanzarlo desde nuestro botón). Si el navegador no avisa (iPhone, iPad, Chrome a veces, o dentro de otra app)
 * el botón sigue a la vista y enseña los pasos según el dispositivo.
 */
interface EventoInstalacion extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const evento = signal<EventoInstalacion | null>(null);
const instalada = signal(false);
export const esIos = signal(false);
export const esAndroid = signal(false);
/** Enseñar el cuadro con los pasos para iPhone/iPad. */
export const ayudaIos = signal(false);
/** El botón está siempre a la vista, salvo que la app ya esté instalada. */
export const puedeInstalar = computed(() => !instalada());

let vigilando = false;

/** Se llama una vez, ANTES de montar la aplicación: el navegador avisa muy pronto y solo una vez. */
export function vigilarInstalacion(): void {
  if (vigilando) return;
  vigilando = true;
  instalada.set(matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
  esIos.set(/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
  esAndroid.set(/android/i.test(navigator.userAgent));
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // sin la barrita del navegador: la decisión es de la persona, en nuestro botón
    evento.set(e as EventoInstalacion);
  });
  addEventListener('appinstalled', () => {
    instalada.set(true);
    evento.set(null);
  });
}

/** Lanza el cuadro de instalación del navegador o explica cómo hacerlo en este dispositivo. */
export async function instalar(): Promise<void> {
  const e = evento();
  if (!e) {
    ayudaIos.set(true);
    return;
  }
  evento.set(null); // el aviso solo se puede usar una vez
  await e.prompt();
  await e.userChoice;
}

/** Registra el service worker (solo en la versión publicada: en desarrollo estorbaría). */
export function registrarServiceWorker(): void {
  if (location.hostname !== 'localhost' && location.hostname !== '127.0.0.1' && 'serviceWorker' in navigator) {
    addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        /* sin service worker la web funciona igual, solo que no abre sin conexión */
      });
    });
  }
}
