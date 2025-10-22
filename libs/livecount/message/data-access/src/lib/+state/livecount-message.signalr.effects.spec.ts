import { NgZone, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LC_MESSAGE_URI } from '@hcworkspace/livecount/message/tokens';
import {
  SIGNALR_CONNECTED,
  SIGNALR_DISCONNECTED,
  SIGNALR_ERROR,
  SIGNALR_HUB_UNSTARTED,
  SIGNALR_RECONNECTING,
} from '@hcworkspace/livecount/signalr/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { provideMockActions } from '@ngrx/effects/testing';
import { createAction } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import * as LiveCountMessageActions from './livecount-message.actions';
import { LiveCountMessageFacade } from './livecount-message.facade';
import { LiveCountMessageHandler } from './livecount-message.handler';
import { LiveCountMessageSignalrEffects, ngrxSignalr } from './livecount-message.signalr.effects';
import { LiveCountMessageName } from './models/livecount-message-names';
import { ReceivedLiveCountMessage } from './models/livecount-messages';

describe('LiveCountMessageSignalrEffects', () => {
  let actions$: Observable<any>;
  let mepAuthenticationFacade: MepAuthenticateFacade;
  let livecountMessageHandler: LiveCountMessageHandler;
  let livecountMessageFacade: LiveCountMessageFacade;
  let logger: Logger;

  beforeEach(() => {
    jest.spyOn(ngrxSignalr, 'startSignalRHub');

    mepAuthenticationFacade = MockService(MepAuthenticateFacade);
    mepAuthenticationFacade.userId$ = of('fake-userId');
    mepAuthenticationFacade.token$ = of('fake-authToken');
    spyOnAllFunctions(mepAuthenticationFacade);

    livecountMessageHandler = MockService(LiveCountMessageHandler);
    spyOnAllFunctions(livecountMessageHandler);

    livecountMessageFacade = MockService(LiveCountMessageFacade, {
      disconnected: signal(false),
    });

    logger = MockService(Logger, {
      error: jest.fn(),
      debug: jest.fn(),
    });

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LiveCountMessageSignalrEffects,
        provideMockActions(() => actions$),
        { provide: Logger, useValue: logger },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticationFacade },
        { provide: LiveCountMessageHandler, useValue: livecountMessageHandler },
        { provide: LiveCountMessageFacade, useValue: livecountMessageFacade },
        provideMockStore({}),
        { provide: LC_MESSAGE_URI, useValue: 'test-notifications-url' },
      ],
    });
  });

  describe('hubUnstarted$', () => {
    it('should start hub and handle "ReceiveMessageToUser" events within an Angular zone', () => {
      // send null as first values to verify that it does not attempt to connect before it has a valid user id and auth token
      mepAuthenticationFacade.userId$ = hot('ab|', { a: null, b: 'fake-userId' });
      mepAuthenticationFacade.token$ = hot('ab|', { a: null, b: 'fake-authToken' });

      const ngZone = TestBed.inject(NgZone);
      const ngZoneRunSpy = jest.spyOn(ngZone, 'run');
      const hub = {
        on: jest
          .fn()
          .mockName('hub.on')
          .mockImplementation((eventName) => {
            if (eventName === 'ReceiveMessageToUser') {
              const message: ReceivedLiveCountMessage = {
                action: LiveCountMessageName.setDrawingActive,
                actionParams: { drawingId: 'fake-drawingId' },
              };
              return of(JSON.stringify(message));
            }
          }),
      };
      jest.spyOn(ngrxSignalr, 'mergeMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);

      (ngrxSignalr.startSignalRHub as any as jest.Mock).mockImplementation((_hub) => {
        expect(_hub.extendedOptions).toEqual({
          qs: { userId: 'fake-userId', authToken: 'fake-authToken' },
        });
        return {
          type: 'fake-startSignalRHub',
          hub: _hub,
        };
      });

      actions$ = hot('a|', {
        a: createAction(SIGNALR_HUB_UNSTARTED),
      });
      const liveCountMessageSignalrEffects = TestBed.inject(LiveCountMessageSignalrEffects);

      expect(liveCountMessageSignalrEffects.hubUnstarted$).toBeObservable(
        hot('ab|', {
          a: LiveCountMessageActions.receivedMessage({
            action: LiveCountMessageName.setDrawingActive,
            actionParams: { drawingId: 'fake-drawingId' },
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
      expect(livecountMessageHandler.handle).not.toHaveBeenCalled();

      expect(liveCountMessageSignalrEffects.hubUnstarted$).toSatisfyOnFlush(() => {
        ngZoneRunSpy.mock.lastCall[0](); // livecountMessageHandler.handle should be called within zone
        expect(livecountMessageHandler.handle).toHaveBeenCalledWith({
          action: LiveCountMessageName.setDrawingActive,
          actionParams: { drawingId: 'fake-drawingId' },
        });
      });
    });
  });

  describe('connected$', () => {
    it('should send connectionReady on SIGNALR_CONNECTED ', () => {
      actions$ = hot('-a|', { a: createAction(SIGNALR_CONNECTED) });

      const liveCountMessageSignalrEffects = TestBed.inject(LiveCountMessageSignalrEffects);

      expect(liveCountMessageSignalrEffects.connected$).toSatisfyOnFlush(() => {
        expect(liveCountMessageSignalrEffects.connected$).toBeObservable(
          hot('-a|', {
            a: LiveCountMessageActions.ready(),
          })
        );
      });
    });
  });

  describe('reconnecting$', () => {
    it('should set disconnected to true', () => {
      actions$ = hot('a|', { a: createAction(SIGNALR_RECONNECTING) });
      const liveCountMessageSignalrEffects = TestBed.inject(LiveCountMessageSignalrEffects);

      expect(liveCountMessageSignalrEffects.reconnecting$).toSatisfyOnFlush(() => {
        expect(livecountMessageFacade.disconnected()).toBe(true);
      });
    });
  });

  describe('disconnected$', () => {
    it('should set disconnected to true', () => {
      actions$ = hot('a|', { a: createAction(SIGNALR_DISCONNECTED) });
      const liveCountMessageSignalrEffects = TestBed.inject(LiveCountMessageSignalrEffects);

      expect(liveCountMessageSignalrEffects.disconnected$).toSatisfyOnFlush(() => {
        expect(livecountMessageFacade.disconnected()).toBe(true);
      });
    });
  });

  describe('error$', () => {
    it('should log error', () => {
      jest.spyOn(logger, 'error');
      const error = new Error('test error message');
      actions$ = hot('-a-|', {
        a: createAction(
          SIGNALR_ERROR,
          (props: { hubName: string; url?: string; error: Error }) => props
        )({
          hubName: 'test-hub',
          url: 'http://test-url',
          error: error,
        }),
      });

      const liveCountMessageSignalrEffects = TestBed.inject(LiveCountMessageSignalrEffects);

      expect(liveCountMessageSignalrEffects.error$).toSatisfyOnFlush(() => {
        expect(logger.error).toHaveBeenCalledWith(SIGNALR_ERROR, error, {
          extra: {
            hubName: 'test-hub',
            url: 'http://test-url',
            error: error,
          },
        });
      });
    });
  });
});
