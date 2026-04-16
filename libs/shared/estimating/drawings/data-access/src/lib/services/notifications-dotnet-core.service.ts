import { Inject, Injectable } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { NOTIFICATIONS_DOTNET_CORE_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { RetryRunner } from '@hcworkspace/shared/utilities/retry-strategy';
import {
  HttpTransportType,
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { filter, take } from 'rxjs/operators';

enum SIGNALR_COMMANDS {
  conversionError = 'conversion.error',
  conversionNewPageToReview = 'conversion.newPageToReview',
  drawingCreated = 'drawing.created',
  drawingDetectedScaleSet = 'drawing.detectedScaleSet',
  drawingClassificationSet = 'drawing.classificationSet',
}

export const signalR = {
  HubConnectionBuilder,
};

@Injectable({
  providedIn: 'root',
})
export class NotificationsDotnetCoreService {
  private connection: HubConnection = null;

  private conversionErrorSubject = new Subject<{ drawingId: string; estimateId: string }>();
  conversionError$ = this.conversionErrorSubject.asObservable();

  private conversionNewPageToReviewSubject = new Subject<void>();
  conversionNewPageToReview$ = this.conversionNewPageToReviewSubject.asObservable();

  private drawingCreatedSubject = new Subject<{
    documentId: string;
    drawingId: string;
    estimateId: string;
    isFileConverted: boolean;
  }>();
  drawingCreated$ = this.drawingCreatedSubject.asObservable();

  private drawingDetectedScaleSetSubject = new Subject<{ drawingId: string; estimateId: string }>();
  drawingDetectedScaleSet$ = this.drawingDetectedScaleSetSubject.asObservable();

  private drawingClassificationSetSubject = new Subject<{ drawingId: string; estimateId: string }>();
  drawingClassificationSet$ = this.drawingClassificationSetSubject.asObservable();

  private readonly hubName = 'Notify';

  readonly retryRunner = new RetryRunner('connect to Notifications .NET Core', 20, [1000, 1000, 2000, 3000, 5000]);

  constructor(
    private authenticateApi: AuthenticateApi,
    private logger: Logger,
    @Inject(NOTIFICATIONS_DOTNET_CORE_BASE_URI) private notificationsDotnetCoreBaseURI
  ) {}

  startConnection() {
    this.authenticateApi.sessionToken$
      .pipe(
        filter((sessionToken) => {
          if (!sessionToken) {
            return false;
          }

          const now = new Date();
          const expires = new Date(sessionToken.expires);

          if (expires <= now) {
            return false;
          }

          return Boolean(sessionToken.uuid && sessionToken.accessToken);
        }),
        take(1)
      )
      .subscribe((session) => {
        this._startConnection(session.uuid, session.accessToken);
      });
  }

  private _startConnection(userId: string, authToken: string) {
    if (
      this.connection &&
      (this.connection.state === HubConnectionState.Connecting ||
        this.connection.state === HubConnectionState.Connected)
    ) {
      return;
    }

    this.connection = new signalR.HubConnectionBuilder()
      .withUrl(`${this.notificationsDotnetCoreBaseURI}/notification?userId=${userId}&authToken=${authToken}`, {
        skipNegotiation: true,
        transport: HttpTransportType.WebSockets,
      })
      .configureLogging(LogLevel.Information)
      .build();

    this.connection.serverTimeoutInMilliseconds = 100000; //100 seconds

    this.connection.start().catch((err) => {
      this.logger.error('Notifications .NET Core connection failed to start', err);
      this.cleanup();

      this.retryConnection();
    });

    this.connection.on(this.hubName, (message) => {
      // if we receive a message that means connection is successful
      this.retryRunner.reset();

      this.notify(message);
    });

    this.connection.onclose((err) => {
      this.logger.warn('Notifications .NET Core connection closed', err);
      this.cleanup();

      this.retryConnection();
    });
  }

  private retryConnection() {
    this.retryRunner.retry(() => {
      this.startConnection();
    });
  }

  private cleanup() {
    this.connection.off(this.hubName);
  }

  private notify(message: { group: string; service: string; command: string; parameters: { [key: string]: string } }) {
    this.logger.debug('SignalR notification message received.', message);
    if (!message) {
      this.logger.warn('Invalid SignalR notification message.');
      return;
    }

    switch (message.command) {
      case SIGNALR_COMMANDS.drawingCreated:
        this.drawingCreatedSubject.next({
          documentId: message.parameters['documentId'],
          drawingId: message.parameters['drawingId'],
          estimateId: message.parameters['estimateId'],
          isFileConverted: message.parameters['isFileConverted'].toLowerCase() === 'true',
        });
        break;
      case SIGNALR_COMMANDS.conversionNewPageToReview:
        this.conversionNewPageToReviewSubject.next();
        break;
      case SIGNALR_COMMANDS.conversionError:
        this.conversionErrorSubject.next({
          drawingId: message.parameters['drawingId'],
          estimateId: message.parameters['jobId'],
        });
        break;
      case SIGNALR_COMMANDS.drawingDetectedScaleSet:
        this.drawingDetectedScaleSetSubject.next({
          drawingId: message.parameters['drawingId'],
          estimateId: message.parameters['estimateId'],
        });
        break;
      case SIGNALR_COMMANDS.drawingClassificationSet:
        this.drawingClassificationSetSubject.next({
          drawingId: message.parameters['drawingId'],
          estimateId: message.parameters['estimateId'],
        });
        break;
      default:
        this.logger.debug(`Unknown SignalR notification command.`);
        return;
    }
  }
}
