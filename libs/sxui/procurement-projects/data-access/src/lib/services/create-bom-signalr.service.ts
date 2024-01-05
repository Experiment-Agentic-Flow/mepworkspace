import { Inject, Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { PROCUREMENT_MANAGER_SIGNALR_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';

@Injectable({providedIn: 'root'})
export class CreateBomSignalrBuilderService {
  private readonly keepAliveIntervalInMilliseconds = 1200000;
  private readonly serverTimeoutInMilliseconds = 1200000;

  constructor(
    @Inject(PROCUREMENT_MANAGER_SIGNALR_BASE_URI) private procurementManagerSignalRBaseUri: string,
    private hubConnectionBuilder: HubConnectionBuilder
  ) {}

  createHubConnection(groupId: string): HubConnection {
    const hubConnection = this.hubConnectionBuilder
      .withUrl(`${this.procurementManagerSignalRBaseUri}/bomdefinitionsignalrhub?groupId=${groupId}`)
      .configureLogging(LogLevel.Information)
      .build();
    hubConnection.serverTimeoutInMilliseconds = this.serverTimeoutInMilliseconds;
    hubConnection.keepAliveIntervalInMilliseconds = this.keepAliveIntervalInMilliseconds;

    return hubConnection;
  }
}
