import { NgZone, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ISignalRHub,
  SIGNALR_CONNECTED,
  SIGNALR_DISCONNECTED,
  SIGNALR_ERROR,
  SIGNALR_HUB_UNSTARTED,
  SIGNALR_RECONNECTING,
  hubNotFound,
} from '@hcworkspace/livecount/signalr/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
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
import { Store, createAction } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of } from 'rxjs';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { ReceivedNotificationMessage, SentNotificationMessage } from './models/notification-message';
import * as NotificationsActions from './notifications.actions';
import { NotificationEffects, ngrxSignalr } from './notifications.effects';
import { NotificationsFacade } from './notifications.facade';
import { NotificationsHandler } from './notifications.handler';
import { NotificationsSender } from './notifications.sender';
import { LC_MESSAGE_HUB_NAME, LC_MESSAGE_URI } from '@hcworkspace/livecount/notifications/tokens';

describe('NotificationEffects', () => {
  let actions$: Observable<any>;
  let mepAuthenticationFacade: MepAuthenticateFacade;
  let notificationEffects: NotificationEffects;
  let notificationsHandler: NotificationsHandler;
  let notificationsSender: NotificationsSender;
  let notificationsFacade: NotificationsFacade;
  let logger: Logger;

  beforeEach(() => {
    jest.spyOn(ngrxSignalr, 'findHub');
    jest.spyOn(ngrxSignalr, 'startSignalRHub');

    mepAuthenticationFacade = MockService(MepAuthenticateFacade);
    mepAuthenticationFacade.userId$ = of('fake-userId');
    mepAuthenticationFacade.token$ = of('fake-authToken');
    spyOnAllFunctions(mepAuthenticationFacade);

    notificationsHandler = MockService(NotificationsHandler);
    spyOnAllFunctions(notificationsHandler);

    notificationsSender = MockService(NotificationsSender);
    spyOnAllFunctions(notificationsSender);

    notificationsFacade = MockService(NotificationsFacade, {
      disconnected: signal(false),
    });

    logger = MockService(Logger, {
      error: jest.fn(),
      debug: jest.fn(),
    });

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        NotificationEffects,
        provideMockActions(() => actions$),
        { provide: Logger, useValue: logger },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticationFacade },
        { provide: NotificationsHandler, useValue: notificationsHandler },
        { provide: NotificationsSender, useValue: notificationsSender },
        { provide: NotificationsFacade, useValue: notificationsFacade },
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
              const message: ReceivedNotificationMessage = {
                action: NOTIFICATION_COMMANDS.setDrawingActive,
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
      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.hubUnstarted$).toBeObservable(
        hot('ab|', {
          a: NotificationsActions.receivedMessage({
            action: NOTIFICATION_COMMANDS.setDrawingActive,
            actionParams: { drawingId: 'fake-drawingId' },
          }),
          b: { type: 'fake-startSignalRHub', hub },
        })
      );
      expect(notificationsHandler.handle).not.toHaveBeenCalled();

      expect(notificationEffects.hubUnstarted$).toSatisfyOnFlush(() => {
        ngZoneRunSpy.mock.lastCall[0](); // notificationsHandler.handle should be called within zone
        expect(notificationsHandler.handle).toHaveBeenCalledWith({
          action: NOTIFICATION_COMMANDS.setDrawingActive,
          actionParams: { drawingId: 'fake-drawingId' },
        });
      });
    });
  });

  describe('connected$', () => {
    it('should send connectionReady on SIGNALR_CONNECTED and initialize notifications sender once', () => {
      const store = TestBed.inject(Store);
      const dispatch = jest.spyOn(store, 'dispatch');

      actions$ = hot('-a-b-|', { a: createAction(SIGNALR_CONNECTED), b: createAction(SIGNALR_CONNECTED) });
      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.connected$).toSatisfyOnFlush(() => {
        expect(notificationEffects.connected$).toBeObservable(
          hot('-a-b-|', {
            a: NotificationsActions.sendMessage({
              action: NOTIFICATION_COMMANDS.connectionReady,
              actionParams: {},
            }),
            b: NotificationsActions.sendMessage({
              action: NOTIFICATION_COMMANDS.connectionReady,
              actionParams: {},
            }),
          })
        );

        expect(notificationsSender.initialize).toHaveBeenCalledTimes(1);

        const sendMessage = (notificationsSender.initialize as jest.Mock).mock.lastCall[0];
        const message: SentNotificationMessage = {
          action: NOTIFICATION_COMMANDS.setDrawingActive,
          actionParams: { drawingId: 'test-drawingId' },
        };
        sendMessage(message);
        expect(dispatch).toHaveBeenCalledWith(
          NotificationsActions.sendMessage({
            action: NOTIFICATION_COMMANDS.setDrawingActive,
            actionParams: { drawingId: 'test-drawingId' },
          })
        );
      });
    });

    it('should set disconnected to false', () => {
      notificationsFacade.disconnected.set(true);

      actions$ = hot('a|', { a: createAction(SIGNALR_CONNECTED) });
      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.connected$).toSatisfyOnFlush(() => {
        expect(notificationsFacade.disconnected()).toBe(false);
      });
    });
  });

  describe('reconnecting$', () => {
    it('should set disconnected to true', () => {
      actions$ = hot('a|', { a: createAction(SIGNALR_RECONNECTING) });
      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.reconnecting$).toSatisfyOnFlush(() => {
        expect(notificationsFacade.disconnected()).toBe(true);
      });
    });
  });

  describe('disconnected$', () => {
    it('should set disconnected to true', () => {
      actions$ = hot('a|', { a: createAction(SIGNALR_DISCONNECTED) });
      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.disconnected$).toSatisfyOnFlush(() => {
        expect(notificationsFacade.disconnected()).toBe(true);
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

      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.error$).toSatisfyOnFlush(() => {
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

  describe('sendScaleChanged', () => {
    it('should send scaleChanged message', () => {
      actions$ = hot('-a-|', { a: updateAnnotationScaleSuccess('test-drawing-id', 1.5) });
      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.sendScaleChanged$).toBeObservable(
        hot('-a-|', {
          a: NotificationsActions.sendMessage({
            action: NOTIFICATION_COMMANDS.scaleChanged,
            actionParams: { drawingId: 'test-drawing-id' },
          }),
        })
      );
    });
  });

  describe('sendMessageToUser$', () => {
    it('should send message if hub is found', () => {
      const hub: ISignalRHub = {
        send: jest
          .fn()
          .mockName('hub.send')
          .mockImplementation((methodName: string, ...args: any[]) => of({ type: 'fake hub sent', methodName, args })),
      } as any as ISignalRHub;
      (ngrxSignalr.findHub as jest.Mock).mockReturnValue(hub);

      actions$ = hot('-a-|', {
        a: NotificationsActions.sendMessage({
          action: NOTIFICATION_COMMANDS.setDrawingActive,
          actionParams: { drawingId: 'fake-drawingId' },
        }),
      });
      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.sendMessageToUser$).toSatisfyOnFlush(() => {
        expect(notificationEffects.sendMessageToUser$).toBeObservable(
          hot('-a-|', {
            a: {
              type: 'fake hub sent',
              methodName: 'SendMessageToUser',
              args: [
                'fake-userId',
                JSON.stringify(
                  NotificationsActions.sendMessage({
                    action: NOTIFICATION_COMMANDS.setDrawingActive,
                    actionParams: { drawingId: 'fake-drawingId' },
                  })
                ),
              ],
            },
          })
        );

        expect(ngrxSignalr.findHub).toHaveBeenCalledExactlyOnceWith(LC_MESSAGE_HUB_NAME, 'test-notifications-url');
        expect(hub.send).toHaveBeenCalledExactlyOnceWith(
          'SendMessageToUser',
          'fake-userId',
          JSON.stringify(
            NotificationsActions.sendMessage({
              action: NOTIFICATION_COMMANDS.setDrawingActive,
              actionParams: { drawingId: 'fake-drawingId' },
            })
          )
        );
      });
    });

    it('should return hubNotFound if hub is not found', () => {
      (ngrxSignalr.findHub as jest.Mock).mockReturnValue(undefined);

      actions$ = hot('-a-|', {
        a: NotificationsActions.sendMessage({
          action: NOTIFICATION_COMMANDS.setDrawingActive,
          actionParams: { drawingId: 'fake-drawingId' },
        }),
      });
      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.sendMessageToUser$).toSatisfyOnFlush(() => {
        expect(notificationEffects.sendMessageToUser$).toBeObservable(
          hot('-a-|', {
            a: hubNotFound({
              hubName: LC_MESSAGE_HUB_NAME,
              url: 'test-notifications-url',
            }),
          })
        );

        expect(ngrxSignalr.findHub as jest.Mock).toHaveBeenCalledWith(LC_MESSAGE_HUB_NAME, 'test-notifications-url');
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
      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.setNewLayerStyle$).toBeObservable(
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
      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.setNewLayerStyle$).toBeObservable(
        hot('-a-|', {
          a: setLayerStyle({ styleId: testStyle.id, layerId: 'test-layer-id', layerName: 'test-layer-name' }),
        })
      );
    });
  });

  describe('setStyleForLayer$', () => {
    it('should send setActiveStyle message', () => {
      actions$ = hot('-a-|', { a: setLayerStyleSuccess({ layerId: 'test-layer-id', styleId: 'test-style-id' }) });
      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.setActiveStyleForNewLayer$).toBeObservable(
        hot('-a-|', {
          a: setActiveStyle({ styleId: 'test-style-id' }),
        })
      );
    });
  });

  describe('sendDrawingDeleted$', () => {
    it('should send setDrawingDeleted message', () => {
      actions$ = hot('-a-|', { a: deleteDrawingSuccess({ drawingId: 'test-drawing-id' }) });
      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.sendDrawingDeleted$).toBeObservable(
        hot('-a-|', {
          a: NotificationsActions.sendMessage({
            action: NOTIFICATION_COMMANDS.setDrawingDeleted,
            actionParams: { drawingId: 'test-drawing-id', deleted: true, message: '' },
          }),
        })
      );
    });
  });

  describe('sendDrawingDeleted$', () => {
    it('should send multiple setDrawingDeleted messages', () => {
      const drawingIds = ['drawing-Id-1', 'drawing-Id-2', 'drawing-Id-3'];

      actions$ = hot('-a-----|', { a: deleteDrawingsSuccess({ drawingIds }) });
      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.sendDrawingsDeleted$).toBeObservable(
        hot('-(bcd)-|', {
          b: NotificationsActions.sendMessage({
            action: NOTIFICATION_COMMANDS.setDrawingDeleted,
            actionParams: { drawingId: drawingIds[0], deleted: true, message: '' },
          }),
          c: NotificationsActions.sendMessage({
            action: NOTIFICATION_COMMANDS.setDrawingDeleted,
            actionParams: { drawingId: drawingIds[1], deleted: true, message: '' },
          }),
          d: NotificationsActions.sendMessage({
            action: NOTIFICATION_COMMANDS.setDrawingDeleted,
            actionParams: { drawingId: drawingIds[2], deleted: true, message: '' },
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
      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.sendDrawingDeletedForInactiveVersion$).toBeObservable(
        hot('a', {
          a: NotificationsActions.sendMessage({
            action: NOTIFICATION_COMMANDS.setDrawingDeleted,
            actionParams: {
              drawingId: 'inactive-id',
              deleted: true,
              message: 'Drawing became an inactive version after drawing compare.',
            },
          }),
        })
      );
    });
  });
});
