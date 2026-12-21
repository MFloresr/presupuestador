import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { registrarServiceWorker, vigilarInstalacion } from './app/pwa/instalacion';

vigilarInstalacion(); // antes de arrancar: el aviso de instalación puede llegar muy pronto
registrarServiceWorker();

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
