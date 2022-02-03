import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { createAction, Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule } from '@nrwl/angular';
import { hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { SIGNALR_CONNECTED } from 'ngrx-signalr';
import { Observable } from 'rxjs';
import { NOTIFICATION_COMMANDS } from './models/notification-commands';
import * as NotificationsActions from './notifications.actions';
import { NotificationEffects } from './notifications.effects';
import { NotificationsHandler } from './notifications.handler';
import { NotificationsSender } from './notifications.sender';

xdescribe('NotificationEffects', () => {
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
        provideMockStore({})
      ],
    });
  });

  describe('should initialize notificationsSender to dispatch "sendMessage" actions', () => {
    const store = TestBed.inject(Store);

    notificationEffects = TestBed.inject(NotificationEffects);

    expect(notificationsSender.initialize).toHaveBeenCalled();

    const sendMessage = (notificationsSender.initialize as jasmine.Spy).calls.mostRecent().args[0];
    sendMessage();
    expect(store.dispatch).toHaveBeenCalledWith();
  });

  describe('connected$', () => {
    it('should send connectionReady on SIGNALR_CONNECTED', () => {
      actions$ = hot('-a-|', { a: createAction(SIGNALR_CONNECTED) });

      notificationEffects = TestBed.inject(NotificationEffects);

      expect(notificationEffects.connected$).toBeObservable(
        hot('-a-|', {
          a: NotificationsActions.sendMessage({
            action: NOTIFICATION_COMMANDS.connectionReady,
            actionParams: {},
          }),
        })
      );
    });
  });
});
