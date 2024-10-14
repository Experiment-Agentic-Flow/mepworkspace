import 'jest-extended';
import 'jest-preset-angular/setup-jest';

jest.mock('jspdf', () => ({}));
jest.mock('svg2pdf.js', () => ({}));
