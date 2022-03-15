import { Inject, Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';

import { DistributorPricingDataAccessConfig } from '../config/distributor-pricing-data-access.config';

@Injectable({providedIn: 'root'})
export class DistributorPricingSignalrBuilderService {
  private readonly keepAliveIntervalInMilliseconds = 1200000;
  private readonly serverTimeoutInMilliseconds = 1200000;

  constructor(
    @Inject(DistributorPricingDataAccessConfig) private env: DistributorPricingDataAccessConfig,
    private hubConnectionBuilder: HubConnectionBuilder
  ) {}

  createHubConnection(groupId: string): HubConnection {
    const hubConnection = this.hubConnectionBuilder
      .withUrl(`${this.env.contentPricingSignalrURI}?groupId=${groupId}`)
      .configureLogging(LogLevel.Information)
      .build();
    hubConnection.serverTimeoutInMilliseconds = this.serverTimeoutInMilliseconds;
    hubConnection.keepAliveIntervalInMilliseconds = this.keepAliveIntervalInMilliseconds;

    return hubConnection;
  }
}
