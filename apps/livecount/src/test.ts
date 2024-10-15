import 'jest-extended';
import 'jest-extended/all';
import 'jest-preset-angular/setup-jest';

jest.mock('jspdf', () => ({}));
jest.mock('pdfjs-dist', () => ({}));
jest.mock('svg2pdf.js', () => ({}));
jest.mock('ngrx-signalr', () => ({
  createSignalRHub: jest.fn().mockImplementation((hub) => {
    return {
      ...hub,
      type: '@ngrx/signalr/createHub',
    };
  }),
  createReconnectEffect: jest.fn().mockImplementation((hub) => {
    return {
      ...hub,
    };
  }),
  hubNotFound: jest.fn().mockImplementation((hub) => {
    return {
      ...hub,
      type: '@ngrx/signalr/hubNotFound',
    };
  }),
  startSignalRHub: jest.fn().mockImplementation((hub) => {
    return {
      ...hub,
      type: '@ngrx/signalr/startHub',
    };
  }),
  findHub: jest.fn(),
  mergeMapHubToAction: jest.fn().mockImplementation((func) => func),
}));
