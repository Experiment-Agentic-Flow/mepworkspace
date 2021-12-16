import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { HubConnection } from '@aspnet/signalr';
import {
  DistributorPricingFacade,
  DistributorPricingService,
  DistributorPricingSignalrBuilderService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-pricing-status',
  templateUrl: './pricing-status.component.html',
  styleUrls: ['./pricing-status.component.scss'],
})
export class PricingStatusComponent implements OnInit, OnDestroy {
  @Input() methodName = '';
  @Input() statusHeading = '';
  @Input() statusMessage = '';
  @Output() close = new EventEmitter<boolean>();

  private correlationId: string;
  private hubConnection: HubConnection;

  constructor(
    private distributorPricingSignalrBuilderService: DistributorPricingSignalrBuilderService,
    private distributorPricingFacade: DistributorPricingFacade,
    private distributorPricingService: DistributorPricingService
  ) {
    this.distributorPricingFacade.correlationId$
      .pipe(take(1))
      .subscribe((correlationId) => (this.correlationId = correlationId));
  }

  ngOnInit(): void {
    try {
      this.initializeHubConnection();
    } catch (error) {
      this.close.emit(false);
      throw error;
    }
  }

  private initializeHubConnection() {
    if (!this.correlationId?.trim()) {
      throw 'Correlation id should not be empty.';
    }

    if (!this.methodName?.trim()) {
      throw 'Method name should not be empty.';
    }

    this.hubConnection = this.distributorPricingSignalrBuilderService.createHubConnection(this.correlationId);
    this.hubConnection
      .start()
      .then(() => {
        this.distributorPricingService.notifyDistributorPricingStatus(this.correlationId).subscribe();
        this.hubConnection.on(this.methodName, () => {
          this.close.emit(true);
        });
      })
      .catch(() => {
        this.close.emit(false);
      });
  }

  ngOnDestroy() {
    if (this.hubConnection) {
      this.hubConnection.off(this.methodName);
      this.hubConnection.stop();
    }
  }
}
