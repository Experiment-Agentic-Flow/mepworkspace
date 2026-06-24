import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

(window as any).process = { env: { DEBUG: undefined } };
