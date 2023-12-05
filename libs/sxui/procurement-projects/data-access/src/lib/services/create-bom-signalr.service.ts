import { Inject, Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';

import { BomConfig } from '../config/bomConfig';

@Injectable({providedIn: 'root'})
export class CreateBomSignalrBuilderService {
  private readonly keepAliveIntervalInMilliseconds = 1200000;
  private readonly serverTimeoutInMilliseconds = 1200000;

  constructor(
    @Inject(BomConfig) private env: BomConfig,
    private hubConnectionBuilder: HubConnectionBuilder
  ) {}

  createHubConnection(groupId: string): HubConnection {
    const hubConnection = this.hubConnectionBuilder
      .withUrl(`${this.env.contentProcurementManagerSignalrURI}/bomdefinitionsignalrhub?groupId=${groupId}`)
      .configureLogging(LogLevel.Information)
      .build();
    hubConnection.serverTimeoutInMilliseconds = this.serverTimeoutInMilliseconds;
    hubConnection.keepAliveIntervalInMilliseconds = this.keepAliveIntervalInMilliseconds;

    return hubConnection;
  }
}
