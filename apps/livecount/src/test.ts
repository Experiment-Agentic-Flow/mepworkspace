import 'jest-extended';
import 'jest-extended/all';
import 'jest-preset-angular/setup-jest';
import { ISignalRHub } from 'ngrx-signalr';
import { EMPTY, of } from 'rxjs';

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
  createReconnectEffect: jest.fn().mockImplementation((action, interval) => {
    return of({ type: '@ngrx/signalr/startHub' });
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
  findHub: jest.fn().mockImplementation(() => {
    return {} as ISignalRHub;
  }),
  mergeMapHubToAction: function () {
    return jest.fn().mockReturnValue(EMPTY);
  },
  SIGNALR_HUB_UNSTARTED: '@ngrx/signalr/hubUnstarted',
  SIGNALR_HUB_FAILED_TO_START: '@ngrx/signalr/hubFailedToStart',
  SIGNALR_CONNECTING: '@ngrx/signalr/connecting',
  SIGNALR_CONNECTED: '@ngrx/signalr/connected',
  SIGNALR_DISCONNECTED: '@ngrx/signalr/disconnected',
  SIGNALR_RECONNECTING: '@ngrx/signalr/reconnecting',
  SIGNALR_ERROR: '@ngrx/signalr/error',
}));
