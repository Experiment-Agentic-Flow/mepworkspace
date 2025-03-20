import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

jest.mock('jspdf', () => ({}));

jest.mock('svg2pdf.js', () => ({}));
