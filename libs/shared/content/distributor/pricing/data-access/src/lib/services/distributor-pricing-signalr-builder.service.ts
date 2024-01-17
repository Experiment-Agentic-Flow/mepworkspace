import { Inject, Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { PRICING_MANAGER_SIGNALR_BASE_URI } from '@hcworkspace/shared/content/distributor/pricing/tokens';

@Injectable({ providedIn: 'root' })
export class DistributorPricingSignalrBuilderService {
  private readonly keepAliveIntervalInMilliseconds = 1200000;
  private readonly serverTimeoutInMilliseconds = 1200000;

  constructor(
    @Inject(PRICING_MANAGER_SIGNALR_BASE_URI) private pricingManagerSignalrBaseURI: string,
    private hubConnectionBuilder: HubConnectionBuilder
  ) {}

  createHubConnection(groupId: string): HubConnection {
    const hubConnection = this.hubConnectionBuilder
      .withUrl(`${this.pricingManagerSignalrBaseURI}?groupId=${groupId}`)
      .configureLogging(LogLevel.Information)
      .build();
    hubConnection.serverTimeoutInMilliseconds = this.serverTimeoutInMilliseconds;
    hubConnection.keepAliveIntervalInMilliseconds = this.keepAliveIntervalInMilliseconds;

    return hubConnection;
  }
}
