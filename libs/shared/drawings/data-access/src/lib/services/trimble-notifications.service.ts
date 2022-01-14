import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { HubConnection, HubConnectionBuilder, HubConnectionState, LogLevel } from '@microsoft/signalr';
import { combineLatest, Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { DrawingsDataAccessConfig } from '../config/drawings-data-access.config';

@Injectable({
  providedIn: 'root',
})
export class TrimbleNotificationsService {
  connection: HubConnection = null;

  private conversionErrorSubject = new Subject<{ drawingId: string; estimateId: string }>();
  conversionError$ = this.conversionErrorSubject.asObservable();

  private drawingCreatedSubject = new Subject<{ drawingId: string; estimateId: string; isFileConverted: boolean }>();
  drawingCreated$ = this.drawingCreatedSubject.asObservable();

  private readonly hubName = 'Notify';

  constructor(
    private drawingsConfig: DrawingsDataAccessConfig,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private stateService: StateService
  ) {}

  startConnection() {
    combineLatest([this.stateService.currentUserId$, this.stateService.authToken$])
      .pipe(take(1))
      .subscribe(([userId, authToken]) => {
        this._startConnection(userId, authToken);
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

    this.connection = new HubConnectionBuilder()
      .withUrl(`${this.drawingsConfig.trimbleNotificationsURI}/notification?userId=${userId}&authToken=${authToken}`)
      .configureLogging(LogLevel.Information)
      .build();

    this.connection.start().catch((err) => console.error(err));

    this.connection.on(this.hubName, (message) => {
      this.notify(message);
    });

    this.connection.onclose(() => {
      console.debug('signalR connection closed');
      this.cleanup();
      this.startConnection();
    });
  }

  private cleanup() {
    this.connection?.off(this.hubName);
  }

  private notify(message: { group: string; service: string; command: string; parameters: { [key: string]: string } }) {
    console.debug('SignalR notification message received.', message);
    if (!message) {
      console.warn('Invalid SignalR notification message.', message);
      return;
    }

    switch (message.command) {
      case SIGNALR_COMMANDS.drawingCreated:
        console.warn('drawingCreated', message.parameters);
        this.drawingCreatedSubject.next({
          drawingId: message.parameters['drawingId'],
          estimateId: message.parameters['estimateId'],
          isFileConverted: message.parameters['isFileConverted'] === 'True',
        });
        break;
      case SIGNALR_COMMANDS.conversionError:
        console.warn('conversionFailed', message.parameters);
        this.conversionErrorSubject.next({
          drawingId: message.parameters['drawingId'],
          estimateId: message.parameters['jobId'],
        });
        break;
      default:
        console.debug(`Unknown SignalR notification command.`);
        return;
    }
  }
}

enum SIGNALR_COMMANDS {
  conversionError = 'conversion.error',
  drawingCreated = 'drawing.created',
}
