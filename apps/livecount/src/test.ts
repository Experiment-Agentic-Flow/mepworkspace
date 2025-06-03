import { ISignalRHub } from '@hcworkspace/livecount/signalr/data-access';
import '@hcworkspace/shared/testing/utilities/jest-extensions';
import { EMPTY, of } from 'rxjs';

jest.mock('jspdf', () => ({}));
jest.mock('pdfjs-dist', () => ({}));
jest.mock('svg2pdf.js', () => ({}));
jest.mock('@hcworkspace/livecount/signalr/data-access', () => ({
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
