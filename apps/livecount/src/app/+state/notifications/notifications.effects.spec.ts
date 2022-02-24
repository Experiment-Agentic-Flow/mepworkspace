import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { createAction, Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/angular';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { SIGNALR_CONNECTED } from 'ngrx-signalr';
import { Observable, of } from 'rxjs';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { NotificationMessage } from './models/notification-message';
import * as NotificationsActions from './notifications.actions';
import { NotificationEffects, ngrxSignalr, notificationsSettings } from './notifications.effects';
import { NotificationsHandler } from './notifications.handler';
import { NotificationsSender } from './notifications.sender';

describe('NotificationEffects', () => {
  let actions$: Observable<any>;
  let mepAuthenticationFacade: MepAuthenticateFacade;
  let notificationEffects: NotificationEffects;
  let notificationsHandler: NotificationsHandler;
  let notificationsSender: NotificationsSender;

  beforeEach(() => {
    notificationsSettings.hubName = 'test-hub-name';
    notificationsSettings.url = 'test-notifications-url';

    spyOn(ngrxSignalr, 'findHub');

    mepAuthenticationFacade = MockService(MepAuthenticateFacade);
    mepAuthenticationFacade.userId$ = of('fake-userId');
    spyOnAllFunctions(mepAuthenticationFacade);

    notificationsHandler = MockService(NotificationsHandler);
    spyOnAllFunctions(notificationsHandler);

    notificationsSender = MockService(NotificationsSender);
    spyOnAllFunctions(notificationsSender);

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        NotificationEffects,
        provideMockActions(() => actions$),
        { provide: MepAuthenticateFacade, useValue: mepAuthenticationFacade },
        { provide: NotificationsHandler, useValue: notificationsHandler },
        { provide: NotificationsSender, useValue: notificationsSender },
        provideMockStore({}),
      ],
    });
  });

  describe('connected$', () => {
    it('should send connectionReady on SIGNALR_CONNECTED and initialize notifications sender once', () => {
      const store = TestBed.inject(Store);
      const dispatch = spyOn(store, 'dispatch');

      actions$ = hot('-a-b-|', { a: createAction(SIGNALR_CONNECTED), b: createAction(SIGNALR_CONNECTED) });
      notificationEffects = TestBed.inject(NotificationEffects);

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

      const sendMessage = (notificationsSender.initialize as jasmine.Spy).calls.mostRecent().args[0];
      const message: NotificationMessage = {
        action: NOTIFICATION_COMMANDS.deleteMeasurement,
        actionParams: { measurementId: 'test-groupId' },
      };
      sendMessage(message);
      expect(dispatch).toHaveBeenCalledWith(
        NotificationsActions.sendMessage({
          action: NOTIFICATION_COMMANDS.deleteMeasurement,
          actionParams: { measurementId: 'test-groupId' },
        })
      );
    });
  });

  describe('sendMessageToUser$', () => {
    it('should send message if hub exists', () => {
      const hub = {
        send: jasmine
          .createSpy('hub.send')
          .and.callFake((methodName: string, ...args: any[]) => of({ type: 'fake hub sent', methodName, args })),
      };
      (ngrxSignalr.findHub as jasmine.Spy).and.returnValue(hub);

      actions$ = hot('-a-|', {
        a: NotificationsActions.sendMessage({
          action: NOTIFICATION_COMMANDS.setDrawingActive,
          actionParams: { drawingId: 'fake-drawingId' },
        }),
      });
      notificationEffects = TestBed.inject(NotificationEffects);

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
      expect(ngrxSignalr.findHub).toHaveBeenCalledWith('test-hub-name', 'test-notifications-url');
    });
  });
});
