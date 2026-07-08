import { ApplicationRef, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LC_MESSAGE_URI } from '@hcworkspace/livecount/message/tokens';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { setLayerStyle, setLayerStyleSuccess } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import {
  createCompanyStyleForNewLayerSuccess,
  createJobStyleForNewLayerSuccess,
  setActiveStyle,
} from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { updateAnnotationScaleSuccess } from '@hcworkspace/shared/estimating/annotations/data-access';
import { DrawingsEvents } from '@hcworkspace/shared/estimating/drawings/api';
import { deleteDrawingSuccess, deleteDrawingsSuccess } from '@hcworkspace/shared/estimating/drawings/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable, Subject, of } from 'rxjs';
import { LcMessageProtocolProvider } from '../lc-message.protocol';
import * as LiveCountMessageActions from './livecount-message.actions';
import { LiveCountMessageEffects } from './livecount-message.effects';
import { LiveCountMessageFacade } from './livecount-message.facade';
import { LiveCountMessageSender } from './livecount-message.sender';
import { LiveCountMessageName } from './models/livecount-message-names';
import { SentLiveCountMessage } from './models/livecount-messages';
import { Store } from '@ngrx/store';

describe('LiveCountMessageEffects', () => {
  let actions$: Observable<any>;
  let lcMessageProtocolProvider: LcMessageProtocolProvider;
  let livecountMessageFacade: LiveCountMessageFacade;
  let livecountMessageSender: LiveCountMessageSender;
  let logger: Logger;
  let authenticateApi: AuthenticateApi;

  beforeEach(() => {
    authenticateApi = MockService(AuthenticateApi, {
      get sessionToken$() {
        return of({} as SessionToken);
      },
    });

    lcMessageProtocolProvider = MockService(LcMessageProtocolProvider, {
      protocol: signal({
        sendMessage: jest.fn(),
        addMessageHandler: jest.fn(),
      }),
    });

    livecountMessageFacade = MockService(LiveCountMessageFacade, {
      disconnected: signal(false),
      loginStabilized: signal(true),
    });

    livecountMessageSender = MockService(LiveCountMessageSender);
    spyOnAllFunctions(livecountMessageSender);

    logger = MockService(Logger, {
      log: jest.fn(),
      error: jest.fn(),
      debug: jest.fn(),
    });

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LiveCountMessageEffects,
        provideMockActions(() => actions$),
        { provide: Logger, useValue: logger },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: LcMessageProtocolProvider, useValue: lcMessageProtocolProvider },
        { provide: LiveCountMessageSender, useValue: livecountMessageSender },
        { provide: LiveCountMessageFacade, useValue: livecountMessageFacade },
        provideMockStore({}),
        { provide: LC_MESSAGE_URI, useValue: 'test-notifications-url' },
      ],
    });
  });

  describe('constructor', () => {
    it('should add message handler when session is ok and dispose if protocol changes', async () => {
      // arrange
      const sessionToken$ = new BehaviorSubject(undefined as SessionToken);
      jest.spyOn(authenticateApi, 'sessionToken$', 'get').mockReturnValue(sessionToken$);

      const dispose1 = jest.fn();
      const protocol1 = {
        sendMessage: jest.fn(),
        addMessageHandler: jest.fn(() => dispose1),
      } as ReturnType<LcMessageProtocolProvider['protocol']>;

      const protocol = signal(protocol1);
      jest.spyOn(lcMessageProtocolProvider, 'protocol').mockImplementation(protocol);

      // act 1 - initial session is undefined
      TestBed.inject(LiveCountMessageEffects);
      await TestBed.inject(ApplicationRef).whenStable();

      // assert 1
      expect(protocol1.addMessageHandler).not.toHaveBeenCalled();
      expect(dispose1).not.toHaveBeenCalled();

      // act 2.1 - set expired session
      sessionToken$.next({
        uuid: 'test-user-id',
        accessToken: 'test-access-token',
        expires: new Date(new Date().getTime() - 10000).toISOString(),
      } as SessionToken);

      await TestBed.inject(ApplicationRef).whenStable();

      // assert 2.1
      expect(protocol1.addMessageHandler).not.toHaveBeenCalled();
      expect(dispose1).not.toHaveBeenCalled();

      // act 2.2 - set ok session
      sessionToken$.next({
        uuid: 'test-user-id',
        accessToken: 'test-access-token',
        expires: new Date(new Date().getTime() + 10000).toISOString(),
      } as SessionToken);

      await TestBed.inject(ApplicationRef).whenStable();

      // assert 2.2
      expect(protocol1.addMessageHandler).toHaveBeenCalledTimes(1);
      expect(dispose1).not.toHaveBeenCalled();

      // act 3 - change protocol
      const dispose2 = jest.fn();
      const protocol2 = {
        sendMessage: jest.fn(),
        addMessageHandler: jest.fn(() => dispose2),
      } as ReturnType<LcMessageProtocolProvider['protocol']>;
      protocol.set(protocol2);

      await TestBed.inject(ApplicationRef).whenStable();

      // assert 3
      expect(dispose1).toHaveBeenCalledTimes(1);
      expect(protocol1.addMessageHandler).toHaveBeenCalledTimes(1);
      expect(protocol2.addMessageHandler).toHaveBeenCalledTimes(1);
      expect(dispose2).not.toHaveBeenCalled();

      // act 4 - remove session
      sessionToken$.next(undefined);
      await TestBed.inject(ApplicationRef).whenStable();

      // assert 4
      expect(dispose1).toHaveBeenCalledTimes(1);
      expect(dispose2).toHaveBeenCalledTimes(1);
      expect(protocol1.addMessageHandler).toHaveBeenCalledTimes(1);
      expect(protocol2.addMessageHandler).toHaveBeenCalledTimes(1);
    });
  });

  describe('ready$', () => {
    it('should initialize message sender once', () => {
      const store = TestBed.inject(Store);
      const dispatch = jest.spyOn(store, 'dispatch');

      actions$ = hot('-a-b-|', { a: LiveCountMessageActions.ready(), b: LiveCountMessageActions.ready() });

      const livecountMessageEffects = TestBed.inject(LiveCountMessageEffects);

      expect(livecountMessageEffects.ready$).toSatisfyOnFlush(() => {
        expect(livecountMessageEffects.ready$).toBeObservable(
          hot('-a-b-|', {
            a: LiveCountMessageActions.sendMessage({
              message: {
                action: LiveCountMessageName.connectionReady,
                actionParams: {},
              },
            }),
            b: LiveCountMessageActions.sendMessage({
              message: {
                action: LiveCountMessageName.connectionReady,
                actionParams: {},
              },
            }),
          })
        );

        expect(livecountMessageSender.initialize).toHaveBeenCalledTimes(1);

        const sendMessage = (livecountMessageSender.initialize as jest.Mock).mock.lastCall[0];
        const message: SentLiveCountMessage = {
          action: LiveCountMessageName.setDrawingActive,
          actionParams: { drawingId: 'test-drawingId' },
        };
        sendMessage(message);
        expect(dispatch).toHaveBeenCalledWith(
          LiveCountMessageActions.sendMessage({
            message: {
              action: LiveCountMessageName.setDrawingActive,
              actionParams: { drawingId: 'test-drawingId' },
            },
          })
        );
      });
    });

    it('should wait for login stabilization before sending connectionReady', async () => {
      const loginStabilized = signal(false);
      livecountMessageFacade.loginStabilized = loginStabilized;

      const actionsSubject = new Subject<any>();
      actions$ = actionsSubject;
      const livecountMessageEffects = TestBed.inject(LiveCountMessageEffects);
      const emittedActions: any[] = [];
      livecountMessageEffects.ready$.subscribe((action) => emittedActions.push(action));

      actionsSubject.next(LiveCountMessageActions.ready());

      expect(emittedActions).toEqual([]);

      expect(logger.log).toHaveBeenCalledWith('LC Message: Login is not yet stabilized.');

      loginStabilized.set(true);
      await TestBed.inject(ApplicationRef).whenStable();

      expect(logger.log).toHaveBeenCalledWith('LC Message: Login stabilized now. Sending connectionReady message.');

      expect(emittedActions).toEqual([
        LiveCountMessageActions.sendMessage({
          message: {
            action: LiveCountMessageName.connectionReady,
            actionParams: {},
          },
        }),
      ]);
    });
  });

  describe('sendScaleChanged', () => {
    it('should send scaleChanged message', () => {
      actions$ = hot('-a-|', { a: updateAnnotationScaleSuccess('test-drawing-id', 1.5) });
      const livecountMessageEffects = TestBed.inject(LiveCountMessageEffects);

      expect(livecountMessageEffects.sendScaleChanged$).toBeObservable(
        hot('-a-|', {
          a: LiveCountMessageActions.sendMessage({
            message: {
              action: LiveCountMessageName.scaleChanged,
              actionParams: { drawingId: 'test-drawing-id' },
            },
          }),
        })
      );
    });
  });

  describe('sendMessage$', () => {
    it('should send message if session supports it', () => {
      actions$ = hot('-a-|', {
        a: LiveCountMessageActions.sendMessage({
          message: {
            action: LiveCountMessageName.setDrawingActive,
            actionParams: { drawingId: 'fake-drawingId' },
          },
        }),
      });
      jest.spyOn(authenticateApi, 'sessionToken$', 'get').mockReturnValue(
        of({
          uuid: 'test-user-id',
          accessToken: 'test-access-token',
          expires: new Date(new Date().getTime() + 10000).toISOString(),
        } as SessionToken)
      );
      const livecountMessageEffects = TestBed.inject(LiveCountMessageEffects);

      expect(livecountMessageEffects.sendMessage$).toSatisfyOnFlush(() => {
        expect(lcMessageProtocolProvider.protocol().sendMessage).toHaveBeenCalledWith({
          action: LiveCountMessageName.setDrawingActive,
          actionParams: { drawingId: 'fake-drawingId' },
        } as SentLiveCountMessage);
      });
    });

    it('should not send message if session does not support it', () => {
      actions$ = hot('-a-|', {
        a: LiveCountMessageActions.sendMessage({
          message: {
            action: LiveCountMessageName.setDrawingActive,
            actionParams: { drawingId: 'fake-drawingId' },
          },
        }),
      });
      jest.spyOn(authenticateApi, 'sessionToken$', 'get').mockReturnValue(
        of({
          uuid: 'test-user-id',
          accessToken: 'test-access-token',
          expires: new Date(new Date().getTime() + 10000).toISOString(),
          idToken: 'test-id-token', // if is standalone browser app then don't register message handler
        } as SessionToken)
      );
      const livecountMessageEffects = TestBed.inject(LiveCountMessageEffects);

      expect(livecountMessageEffects.sendMessage$).toSatisfyOnFlush(() => {
        expect(lcMessageProtocolProvider.protocol().sendMessage).not.toHaveBeenCalled();
      });
    });
  });

  describe('sendUpdateStyleForLayer$', () => {
    it('should send setLayerStyle message when createCompanyStyleForNewLayerSuccess', () => {
      const testStyle = {
        id: 'test-style-id',
      } as Style;

      actions$ = hot('-a-|', {
        a: createCompanyStyleForNewLayerSuccess({
          style: testStyle,
          layerId: 'test-layer-id',
          layerName: 'test-layer-name',
        }),
      });
      const livecountMessageEffects = TestBed.inject(LiveCountMessageEffects);

      expect(livecountMessageEffects.setNewLayerStyle$).toBeObservable(
        hot('-a-|', {
          a: setLayerStyle({ styleId: testStyle.id, layerId: 'test-layer-id', layerName: 'test-layer-name' }),
        })
      );
    });

    it('should send setLayerStyle message when createJobStyleForNewLayerSuccess', () => {
      const testStyle = {
        id: 'test-style-id',
      } as Style;

      actions$ = hot('-a-|', {
        a: createJobStyleForNewLayerSuccess({
          style: testStyle,
          layerId: 'test-layer-id',
          layerName: 'test-layer-name',
        }),
      });
      const livecountMessageEffects = TestBed.inject(LiveCountMessageEffects);

      expect(livecountMessageEffects.setNewLayerStyle$).toBeObservable(
        hot('-a-|', {
          a: setLayerStyle({ styleId: testStyle.id, layerId: 'test-layer-id', layerName: 'test-layer-name' }),
        })
      );
    });
  });

  describe('setStyleForLayer$', () => {
    it('should send setActiveStyle message', () => {
      actions$ = hot('-a-|', { a: setLayerStyleSuccess({ layerId: 'test-layer-id', styleId: 'test-style-id' }) });
      const livecountMessageEffects = TestBed.inject(LiveCountMessageEffects);

      expect(livecountMessageEffects.setActiveStyleForNewLayer$).toBeObservable(
        hot('-a-|', {
          a: setActiveStyle({ styleId: 'test-style-id' }),
        })
      );
    });
  });

  describe('sendDrawingDeleted$', () => {
    it('should send setDrawingDeleted message', () => {
      actions$ = hot('-a-|', { a: deleteDrawingSuccess({ drawingId: 'test-drawing-id' }) });
      const livecountMessageEffects = TestBed.inject(LiveCountMessageEffects);

      expect(livecountMessageEffects.sendDrawingDeleted$).toBeObservable(
        hot('-a-|', {
          a: LiveCountMessageActions.sendMessage({
            message: {
              action: LiveCountMessageName.setDrawingDeleted,
              actionParams: { drawingId: 'test-drawing-id', deleted: true, message: '' },
            },
          }),
        })
      );
    });
  });

  describe('sendDrawingDeleted$', () => {
    it('should send multiple setDrawingDeleted messages', () => {
      const drawingIds = ['drawing-Id-1', 'drawing-Id-2', 'drawing-Id-3'];

      actions$ = hot('-a-----|', { a: deleteDrawingsSuccess({ drawingIds }) });
      const livecountMessageEffects = TestBed.inject(LiveCountMessageEffects);

      expect(livecountMessageEffects.sendDrawingsDeleted$).toBeObservable(
        hot('-(bcd)-|', {
          b: LiveCountMessageActions.sendMessage({
            message: {
              action: LiveCountMessageName.setDrawingDeleted,
              actionParams: { drawingId: drawingIds[0], deleted: true, message: '' },
            },
          }),
          c: LiveCountMessageActions.sendMessage({
            message: {
              action: LiveCountMessageName.setDrawingDeleted,
              actionParams: { drawingId: drawingIds[1], deleted: true, message: '' },
            },
          }),
          d: LiveCountMessageActions.sendMessage({
            message: {
              action: LiveCountMessageName.setDrawingDeleted,
              actionParams: { drawingId: drawingIds[2], deleted: true, message: '' },
            },
          }),
        })
      );
    });
  });

  describe('sendDrawingDeletedForInactiveVersion$', () => {
    it('should send setDrawingDeleted with drawing version that became inactive', () => {
      actions$ = hot('a', {
        a: DrawingsEvents.drawingVersionCreated({ activeVersionId: 'active-id', inactiveVersionId: 'inactive-id' }),
      });
      const livecountMessageEffects = TestBed.inject(LiveCountMessageEffects);

      expect(livecountMessageEffects.sendDrawingDeletedForInactiveVersion$).toBeObservable(
        hot('a', {
          a: LiveCountMessageActions.sendMessage({
            message: {
              action: LiveCountMessageName.setDrawingDeleted,
              actionParams: {
                drawingId: 'inactive-id',
                deleted: true,
                message: 'Drawing became an inactive version after drawing compare.',
              },
            },
          }),
        })
      );
    });
  });
});
