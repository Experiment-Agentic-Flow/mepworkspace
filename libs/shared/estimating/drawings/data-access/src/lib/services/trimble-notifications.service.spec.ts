import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { TRIMBLE_NOTIFICATIONS_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import {
  HttpTransportType,
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from '@microsoft/signalr';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { TrimbleNotificationsService, signalR } from './trimble-notifications.service';

describe('TrimbleNotificationsService', () => {
  let stateService: StateService;
  let trimbleNotificationsService: TrimbleNotificationsService;

  let hubConnectionBuilder: HubConnectionBuilder;
  let hubConnection: HubConnection;

  const trimbleNotificationsBaseUri = 'https://trimble-notifications.service/notificationsservice';

  beforeEach(() => {
    const now = new Date();
    now.setHours(now.getHours() + 1);

    const sessionToken: SessionToken = {
      accessToken: 'current-auth-token',
      email: 'user-email@trimble.com',
      expires: now.toISOString(),
      jwt: 'jwt-token',
      name: '',
      uuid: 'current-user-id',
      idToken: 'idToken',
      roles: [],
    };
    stateService = MockService(StateService, {
      sessionToken$: of(sessionToken),
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TrimbleNotificationsService,
        { provide: StateService, useValue: stateService },
        { provide: TRIMBLE_NOTIFICATIONS_BASE_URI, useValue: trimbleNotificationsBaseUri },
      ],
    });
    trimbleNotificationsService = TestBed.inject(TrimbleNotificationsService);

    spyOn(trimbleNotificationsService.retryRunner, 'retry').and.callFake((cb) => {
      cb();
    });

    hubConnection = {
      start: jasmine.createSpy('start').and.callFake(function () {
        return Promise.resolve();
      }),
      on: jasmine.createSpy('on').and.callFake(function () {}),
      onclose: jasmine.createSpy('onclose').and.callFake(function () {}),
      off: jasmine.createSpy('off').and.callFake(function () {}),
    } as Partial<HubConnection> as HubConnection;
    hubConnectionBuilder = {
      withUrl: jasmine.createSpy('withUrl').and.callFake(function () {
        return this;
      }),
      configureLogging: jasmine.createSpy('configureLogging').and.callFake(function () {
        return this;
      }),
      build: jasmine.createSpy('build').and.callFake(function () {
        return { ...hubConnection };
      }),
    } as Partial<HubConnectionBuilder> as HubConnectionBuilder;
    signalR.HubConnectionBuilder = jasmine.createSpy().and.callFake(function () {
      Object.assign(this, hubConnectionBuilder);
      return this;
    }) as any;
  });

  describe('startConnection()', () => {
    it('should build and start the connection for the active user', () => {
      trimbleNotificationsService.startConnection();

      expect((hubConnectionBuilder.withUrl as jasmine.Spy).calls.argsFor(0)).toEqual([
        `${trimbleNotificationsBaseUri}/notification?userId=current-user-id&authToken=current-auth-token`,
        {
          skipNegotiation: true,
          transport: HttpTransportType.WebSockets,
        },
      ]);
      expect(hubConnectionBuilder.withUrl).toHaveBeenCalledBefore(hubConnectionBuilder.build as jasmine.Spy);
      expect(hubConnectionBuilder.configureLogging).toHaveBeenCalledWith(LogLevel.Information);
      expect(hubConnectionBuilder.configureLogging).toHaveBeenCalledBefore(hubConnectionBuilder.build as jasmine.Spy);

      expect(hubConnection.start).toHaveBeenCalled();
      expect(hubConnection.on).toHaveBeenCalled();
      expect(hubConnection.onclose).toHaveBeenCalled();
    });

    it('should not build a new connection if already connecting', () => {
      Object.assign(hubConnection, { state: HubConnectionState.Connecting });
      trimbleNotificationsService.startConnection();
      trimbleNotificationsService.startConnection();

      expect(signalR.HubConnectionBuilder as any as jasmine.Spy).toHaveBeenCalledTimes(1);
    });

    it('should not build a new connection if already connected', () => {
      Object.assign(hubConnection, { state: HubConnectionState.Connected });
      trimbleNotificationsService.startConnection();
      trimbleNotificationsService.startConnection();

      expect(signalR.HubConnectionBuilder as any as jasmine.Spy).toHaveBeenCalledTimes(1);
    });

    it('should not build a new connection if sessionToken is undefined', () => {
      stateService.sessionToken$ = new BehaviorSubject<SessionToken>(undefined);
      trimbleNotificationsService.startConnection();
      expect(hubConnectionBuilder.withUrl).not.toHaveBeenCalled();
    });

    it('should not build a new connection if sessionToken is expired', () => {
      const expireDate = new Date();
      expireDate.setHours(expireDate.getHours() - 1);

      const sessionTokenBehavior = new BehaviorSubject<SessionToken>({} as SessionToken);
      stateService.sessionToken$ = sessionTokenBehavior;
      sessionTokenBehavior.next({
        accessToken: 'current-auth-token',
        uuid: 'valid-user-id',
        expires: expireDate.toISOString(),
      } as SessionToken);

      trimbleNotificationsService.startConnection();
      expect(hubConnectionBuilder.withUrl).not.toHaveBeenCalled();
    });

    it('should not build a new connection until current user id and a valid auth token are defined', () => {
      stateService.sessionToken$ = new BehaviorSubject<SessionToken>(undefined);

      trimbleNotificationsService.startConnection();
      expect(hubConnectionBuilder.withUrl as jasmine.Spy).not.toHaveBeenCalled();

      const expireDate = new Date();
      expireDate.setHours(expireDate.getHours() + 1);

      (stateService.sessionToken$ as BehaviorSubject<SessionToken>).next({
        uuid: 'valid-user-id',
        expires: expireDate.toISOString(),
      } as SessionToken);

      expect(hubConnectionBuilder.withUrl as jasmine.Spy).not.toHaveBeenCalled();

      (stateService.sessionToken$ as BehaviorSubject<SessionToken>).next({
        accessToken: 'valid-auth-token',
        expires: expireDate.toISOString(),
      } as SessionToken);
      expect(hubConnectionBuilder.withUrl as jasmine.Spy).not.toHaveBeenCalled();

      (stateService.sessionToken$ as BehaviorSubject<SessionToken>).next({
        accessToken: 'valid-auth-token',
        uuid: 'valid-user-id',
        expires: expireDate.toISOString(),
      } as SessionToken);

      expect(hubConnectionBuilder.withUrl as jasmine.Spy).toHaveBeenCalledWith(
        `${trimbleNotificationsBaseUri}/notification?userId=valid-user-id&authToken=valid-auth-token`,
        { skipNegotiation: true, transport: HttpTransportType.WebSockets }
      );
    });

    it('should build a new connection if disconnected', () => {
      Object.assign(hubConnection, { state: HubConnectionState.Disconnected });
      trimbleNotificationsService.startConnection();
      trimbleNotificationsService.startConnection();

      expect(signalR.HubConnectionBuilder as any as jasmine.Spy).toHaveBeenCalledTimes(2);
    });

    it('should log a connection start error and attempt to reconnect', (done) => {
      (hubConnection.start as jasmine.Spy).and.callFake(() => {
        return Promise.reject('😢');
      });
      spyOn(console, 'error');

      trimbleNotificationsService.startConnection();

      spyOn(trimbleNotificationsService, 'startConnection');
      // queue microtask to assert only after start rejects
      queueMicrotask(() => {
        expect(console.error).toHaveBeenCalledWith('Trimble.Notifications connection failed to start', '😢');
        expect(trimbleNotificationsService.startConnection).toHaveBeenCalled();
        done();
      });
    });

    it('should restart connection on close', () => {
      trimbleNotificationsService.startConnection();
      const [onCloseCallback] = (hubConnection.onclose as jasmine.Spy).calls.mostRecent().args;
      spyOn(trimbleNotificationsService, 'startConnection');

      onCloseCallback();

      expect((hubConnection.off as jasmine.Spy).calls.argsFor(0)).toEqual(['Notify']);
      expect(hubConnection.off).toHaveBeenCalledBefore(trimbleNotificationsService.startConnection as jasmine.Spy);
    });

    it('should emit drawingCreated notifications for converted file', (done) => {
      trimbleNotificationsService.drawingCreated$.pipe(take(1)).subscribe((args) => {
        expect(args.drawingId).toBe('test-drawing-id');
        expect(args.estimateId).toBe('test-estimate-id');
        expect(args.isFileConverted).toBe(true);
        done();
      });

      trimbleNotificationsService.startConnection();

      const [hubName, onNotify] = (hubConnection.on as jasmine.Spy).calls.mostRecent().args;
      expect(hubName).toBe('Notify');

      onNotify({
        command: 'drawing.created',
        group: 'current-user-id',
        parameters: {
          drawingId: 'test-drawing-id',
          estimateId: 'test-estimate-id',
          isFileConverted: 'True',
        },
        service: 'MEP.Drawing',
      });
    });

    it('should emit drawingCreated notifications for not-converted file', (done) => {
      trimbleNotificationsService.drawingCreated$.pipe(take(1)).subscribe((args) => {
        expect(args.drawingId).toBe('test-drawing-id');
        expect(args.estimateId).toBe('test-estimate-id');
        expect(args.isFileConverted).toBe(false);
        done();
      });

      trimbleNotificationsService.startConnection();

      const [hubName, onNotify] = (hubConnection.on as jasmine.Spy).calls.mostRecent().args;
      expect(hubName).toBe('Notify');

      onNotify({
        command: 'drawing.created',
        group: 'current-user-id',
        parameters: {
          drawingId: 'test-drawing-id',
          estimateId: 'test-estimate-id',
          isFileConverted: 'False',
        },
        service: 'MEP.Drawing',
      });
    });

    it('should emit conversionError notifications', (done) => {
      trimbleNotificationsService.conversionError$.pipe(take(1)).subscribe((args) => {
        expect(args.drawingId).toBe('test-drawing-id');
        expect(args.estimateId).toBe('test-estimate-id');
        done();
      });

      trimbleNotificationsService.startConnection();

      const [hubName, onNotify] = (hubConnection.on as jasmine.Spy).calls.mostRecent().args;
      expect(hubName).toBe('Notify');

      onNotify({
        command: 'conversion.error',
        group: 'current-user-id',
        parameters: {
          drawingId: 'test-drawing-id',
          jobId: 'test-estimate-id',
        },
        service: '"Trimble.Conversion"',
      });
    });

    it('should log invalid notifications', () => {
      trimbleNotificationsService.startConnection();
      const [hubName, onNotify] = (hubConnection.on as jasmine.Spy).calls.mostRecent().args;
      expect(hubName).toBe('Notify');
      spyOn(console, 'warn');

      onNotify(null);

      expect(console.warn).toHaveBeenCalledWith('Invalid SignalR notification message.');
    });

    it('should log unknown notifications', () => {
      trimbleNotificationsService.startConnection();
      const [hubName, onNotify] = (hubConnection.on as jasmine.Spy).calls.mostRecent().args;
      expect(hubName).toBe('Notify');
      spyOn(console, 'debug');

      onNotify({
        command: 'unknown.command.name',
      });

      expect(console.debug).toHaveBeenCalledWith('Unknown SignalR notification command.');
    });

    it('should emit drawingDetectedScaleSet notifications', (done) => {
      trimbleNotificationsService.drawingDetectedScaleSet$.pipe(take(1)).subscribe((args) => {
        expect(args.drawingId).toBe('test-drawing-id');
        expect(args.estimateId).toBe('test-estimate-id');
        done();
      });

      trimbleNotificationsService.startConnection();

      const [hubName, onNotify] = (hubConnection.on as jasmine.Spy).calls.mostRecent().args;
      expect(hubName).toBe('Notify');

      onNotify({
        command: 'drawing.detectedScaleSet',
        group: 'current-user-id',
        parameters: {
          drawingId: 'test-drawing-id',
          estimateId: 'test-estimate-id',
        },
        service: 'MEP.Drawing',
      });
    });
  });
});
