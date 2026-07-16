import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { NOTIFICATIONS_DOTNET_CORE_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { Logger } from '@hcworkspace/shared/utilities/logger';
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
import { NotificationsDotnetCoreService, signalR } from './notifications-dotnet-core.service';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

describe('NotificationsDotnetCoreService', () => {
  let authenticateApi: AuthenticateApi;
  let notificationsDotnetCoreService: NotificationsDotnetCoreService;

  let hubConnectionBuilder: HubConnectionBuilder;
  let hubConnection: HubConnection;

  const notificationsDotnetCoreBaseUri = 'https://notifications-core.service/notificationsservice';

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
    
    authenticateApi = MockService(AuthenticateApi, {
      sessionToken$: of(sessionToken),
    });

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        NotificationsDotnetCoreService,
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: NOTIFICATIONS_DOTNET_CORE_BASE_URI, useValue: notificationsDotnetCoreBaseUri },
      ],
    });
    notificationsDotnetCoreService = TestBed.inject(NotificationsDotnetCoreService);

    jest.spyOn(notificationsDotnetCoreService.retryRunner, 'retry').mockImplementation((cb) => {
      cb();
    });

    hubConnection = {
      start: jest
        .fn()
        .mockName('start')
        .mockImplementation(function () {
          return Promise.resolve();
        }),
      on: jest
        .fn()
        .mockName('on')
        .mockImplementation(function () {}),
      onclose: jest
        .fn()
        .mockName('onclose')
        .mockImplementation(function () {}),
      off: jest
        .fn()
        .mockName('off')
        .mockImplementation(function () {}),
    } as Partial<HubConnection> as HubConnection;
    hubConnectionBuilder = {
      withUrl: jest
        .fn()
        .mockName('withUrl')
        .mockImplementation(function () {
          return this;
        }),
      configureLogging: jest
        .fn()
        .mockName('configureLogging')
        .mockImplementation(function () {
          return this;
        }),
      build: jest
        .fn()
        .mockName('build')
        .mockImplementation(function () {
          return { ...hubConnection };
        }),
    } as Partial<HubConnectionBuilder> as HubConnectionBuilder;
    signalR.HubConnectionBuilder = jest.fn().mockImplementation(function () {
      Object.assign(this, hubConnectionBuilder);
      return this;
    }) as any;
  });

  describe('startConnection()', () => {
    it('should build and start the connection for the active user', () => {
      notificationsDotnetCoreService.startConnection();

      expect((hubConnectionBuilder.withUrl as jest.Mock).mock.calls[0]).toEqual([
        `${notificationsDotnetCoreBaseUri}/notification?userId=current-user-id&authToken=current-auth-token`,
        {
          skipNegotiation: true,
          transport: HttpTransportType.WebSockets,
        },
      ]);
      expect(hubConnectionBuilder.withUrl).toHaveBeenCalledBefore(hubConnectionBuilder.build as jest.Mock);
      expect(hubConnectionBuilder.configureLogging).toHaveBeenCalledWith(LogLevel.Information);
      expect(hubConnectionBuilder.configureLogging).toHaveBeenCalledBefore(hubConnectionBuilder.build as jest.Mock);

      expect(hubConnection.start).toHaveBeenCalled();
      expect(hubConnection.on).toHaveBeenCalled();
      expect(hubConnection.onclose).toHaveBeenCalled();
    });

    it('should not build a new connection if already connecting', () => {
      Object.assign(hubConnection, { state: HubConnectionState.Connecting });
      notificationsDotnetCoreService.startConnection();
      notificationsDotnetCoreService.startConnection();

      expect(signalR.HubConnectionBuilder as any as jest.Mock).toHaveBeenCalledTimes(1);
    });

    it('should not build a new connection if already connected', () => {
      Object.assign(hubConnection, { state: HubConnectionState.Connected });
      notificationsDotnetCoreService.startConnection();
      notificationsDotnetCoreService.startConnection();

      expect(signalR.HubConnectionBuilder as any as jest.Mock).toHaveBeenCalledTimes(1);
    });

    it('should not build a new connection if sessionToken is undefined', () => {
      authenticateApi.sessionToken$ = new BehaviorSubject<SessionToken>(undefined);
      notificationsDotnetCoreService.startConnection();
      expect(hubConnectionBuilder.withUrl).not.toHaveBeenCalled();
    });

    it('should not build a new connection if sessionToken is expired', () => {
      const expireDate = new Date();
      expireDate.setHours(expireDate.getHours() - 1);

      const sessionTokenBehavior = new BehaviorSubject<SessionToken>({} as SessionToken);
      authenticateApi.sessionToken$ = sessionTokenBehavior;
      sessionTokenBehavior.next({
        accessToken: 'current-auth-token',
        uuid: 'valid-user-id',
        expires: expireDate.toISOString(),
      } as SessionToken);

      notificationsDotnetCoreService.startConnection();
      expect(hubConnectionBuilder.withUrl).not.toHaveBeenCalled();
    });

    it('should not build a new connection until current user id and a valid auth token are defined', () => {
      authenticateApi.sessionToken$ = new BehaviorSubject<SessionToken>(undefined);

      notificationsDotnetCoreService.startConnection();
      expect(hubConnectionBuilder.withUrl as jest.Mock).not.toHaveBeenCalled();

      const expireDate = new Date();
      expireDate.setHours(expireDate.getHours() + 1);

      (authenticateApi.sessionToken$ as BehaviorSubject<SessionToken>).next({
        uuid: 'valid-user-id',
        expires: expireDate.toISOString(),
      } as SessionToken);

      expect(hubConnectionBuilder.withUrl as jest.Mock).not.toHaveBeenCalled();

      (authenticateApi.sessionToken$ as BehaviorSubject<SessionToken>).next({
        accessToken: 'valid-auth-token',
        expires: expireDate.toISOString(),
      } as SessionToken);
      expect(hubConnectionBuilder.withUrl as jest.Mock).not.toHaveBeenCalled();

      (authenticateApi.sessionToken$ as BehaviorSubject<SessionToken>).next({
        accessToken: 'valid-auth-token',
        uuid: 'valid-user-id',
        expires: expireDate.toISOString(),
      } as SessionToken);

      expect(hubConnectionBuilder.withUrl as jest.Mock).toHaveBeenCalledWith(
        `${notificationsDotnetCoreBaseUri}/notification?userId=valid-user-id&authToken=valid-auth-token`,
        { skipNegotiation: true, transport: HttpTransportType.WebSockets }
      );
    });

    it('should build a new connection if disconnected', () => {
      Object.assign(hubConnection, { state: HubConnectionState.Disconnected });
      notificationsDotnetCoreService.startConnection();
      notificationsDotnetCoreService.startConnection();

      expect(signalR.HubConnectionBuilder as any as jest.Mock).toHaveBeenCalledTimes(2);
    });

    it('should log a connection start error and attempt to reconnect', (done) => {
      (hubConnection.start as jest.Mock).mockImplementation(() => {
        return Promise.reject('😢');
      });

      notificationsDotnetCoreService.startConnection();

      jest.spyOn(notificationsDotnetCoreService, 'startConnection').mockImplementation();
      // queue microtask to assert only after start rejects
      queueMicrotask(() => {
        expect(TestBed.inject(Logger).error).toHaveBeenCalledWith(
          'Notifications .NET Core connection failed to start',
          '😢'
        );
        expect(notificationsDotnetCoreService.startConnection).toHaveBeenCalled();
        done();
      });
    });

    it('should restart connection on close', () => {
      notificationsDotnetCoreService.startConnection();
      const [onCloseCallback] = (hubConnection.onclose as jest.Mock).mock.lastCall;
      jest.spyOn(notificationsDotnetCoreService, 'startConnection').mockImplementation();

      onCloseCallback();

      expect((hubConnection.off as jest.Mock).mock.calls[0]).toEqual(['Notify']);
      expect(hubConnection.off).toHaveBeenCalledBefore(notificationsDotnetCoreService.startConnection as jest.Mock);
    });

    it('should emit drawingCreated notifications for converted file', (done) => {
      notificationsDotnetCoreService.drawingCreated$.pipe(take(1)).subscribe((args) => {
        expect(args.documentId).toBe('test-document-id');
        expect(args.drawingId).toBe('test-drawing-id');
        expect(args.estimateId).toBe('test-estimate-id');
        expect(args.isFileConverted).toBe(true);
        done();
      });

      notificationsDotnetCoreService.startConnection();

      const [hubName, onNotify] = (hubConnection.on as jest.Mock).mock.lastCall;
      expect(hubName).toBe('Notify');

      onNotify({
        command: 'drawing.created',
        group: 'current-user-id',
        parameters: {
          documentId: 'test-document-id',
          drawingId: 'test-drawing-id',
          estimateId: 'test-estimate-id',
          isFileConverted: 'True',
        },
        service: 'MEP.Drawing',
      });
    });

    it('should emit drawingCreated notifications for not-converted file', (done) => {
      notificationsDotnetCoreService.drawingCreated$.pipe(take(1)).subscribe((args) => {
        expect(args.documentId).toBe('test-document-id');
        expect(args.drawingId).toBe('test-drawing-id');
        expect(args.estimateId).toBe('test-estimate-id');
        expect(args.isFileConverted).toBe(false);
        done();
      });

      notificationsDotnetCoreService.startConnection();

      const [hubName, onNotify] = (hubConnection.on as jest.Mock).mock.lastCall;
      expect(hubName).toBe('Notify');

      onNotify({
        command: 'drawing.created',
        group: 'current-user-id',
        parameters: {
          documentId: 'test-document-id',
          drawingId: 'test-drawing-id',
          estimateId: 'test-estimate-id',
          isFileConverted: 'False',
        },
        service: 'MEP.Drawing',
      });
    });

    it('should emit conversionNewPageToReview notifications', (done) => {
      notificationsDotnetCoreService.conversionNewPageToReview$.pipe(take(1)).subscribe((args) => {
        done();
      });

      notificationsDotnetCoreService.startConnection();

      const [hubName, onNotify] = (hubConnection.on as jest.Mock).mock.lastCall;
      expect(hubName).toBe('Notify');

      onNotify({
        command: 'conversion.newPageToReview',
        group: 'current-user-id',
        parameters: {},
        service: '"Trimble.Conversion"',
      });
    });

    it('should emit conversionError notifications', (done) => {
      notificationsDotnetCoreService.conversionError$.pipe(take(1)).subscribe((args) => {
        expect(args.drawingId).toBe('test-drawing-id');
        expect(args.estimateId).toBe('test-estimate-id');
        done();
      });

      notificationsDotnetCoreService.startConnection();

      const [hubName, onNotify] = (hubConnection.on as jest.Mock).mock.lastCall;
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
      notificationsDotnetCoreService.startConnection();
      const [hubName, onNotify] = (hubConnection.on as jest.Mock).mock.lastCall;
      expect(hubName).toBe('Notify');

      onNotify(null);

      expect(TestBed.inject(Logger).warn).toHaveBeenCalledWith('Invalid SignalR notification message.');
    });

    it('should log unknown notifications', () => {
      notificationsDotnetCoreService.startConnection();
      const [hubName, onNotify] = (hubConnection.on as jest.Mock).mock.lastCall;
      expect(hubName).toBe('Notify');

      onNotify({
        command: 'unknown.command.name',
      });

      expect(TestBed.inject(Logger).debug).toHaveBeenCalledWith('Unknown SignalR notification command.');
    });

    it('should emit drawingDetectedScaleSet notifications', (done) => {
      notificationsDotnetCoreService.drawingDetectedScaleSet$.pipe(take(1)).subscribe((args) => {
        expect(args.drawingId).toBe('test-drawing-id');
        expect(args.estimateId).toBe('test-estimate-id');
        done();
      });

      notificationsDotnetCoreService.startConnection();

      const [hubName, onNotify] = (hubConnection.on as jest.Mock).mock.lastCall;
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

    it('should emit drawingClassificationSet notifications', (done) => {
      notificationsDotnetCoreService.drawingClassificationSet$.pipe(take(1)).subscribe((args) => {
        expect(args.drawingId).toBe('test-drawing-id');
        expect(args.estimateId).toBe('test-estimate-id');
        done();
      });

      notificationsDotnetCoreService.startConnection();

      const [hubName, onNotify] = (hubConnection.on as jest.Mock).mock.lastCall;
      expect(hubName).toBe('Notify');

      onNotify({
        command: 'drawing.classificationSet',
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
