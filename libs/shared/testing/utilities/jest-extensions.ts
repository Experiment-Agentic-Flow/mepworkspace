import 'jest-extended';
import 'jest-extended/all';
import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

jest.mock('@hcworkspace/shared/utilities/logger');
jest.mock('@hcworkspace/shared/utilities/pdf');
jest.mock('pdfjs-dist', () => {});
