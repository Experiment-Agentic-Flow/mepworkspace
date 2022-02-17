import { TestBed } from '@angular/core/testing';
import { updateAnnotationScaleSuccess } from '@hcworkspace/shared/annotations/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { createAction, Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/angular';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { SIGNALR_CONNECTED } from 'ngrx-signalr';
import { Observable } from 'rxjs';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import { NotificationMessage } from './models/notification-message';
import * as NotificationsActions from './notifications.actions';
import { NotificationEffects } from './notifications.effects';
import { NotificationsHandler } from './notifications.handler';
import { NotificationsSender } from './notifications.sender';

describe('NotificationEffects', () => {
  let actions$: Observable<any>;
  let notificationEffects: NotificationEffects;
  let notificationsHandler: NotificationsHandler;
  let notificationsSender: NotificationsSender;
  beforeEach(() => {
    notificationsHandler = MockService(NotificationsHandler);
    spyOnAllFunctions(notificationsHandler);

    notificationsSender = MockService(NotificationsSender);
    spyOnAllFunctions(notificationsSender);

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        NotificationEffects,
        provideMockActions(() => actions$),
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
});
