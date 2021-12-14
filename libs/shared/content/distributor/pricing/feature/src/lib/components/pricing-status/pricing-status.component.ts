import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { HubConnection } from '@aspnet/signalr';
import { DistributorPricingSignalrBuilderService } from '@hcworkspace/shared/content/distributor/pricing/data-access';

@Component({
  selector: 'mep-pricing-status',
  templateUrl: './pricing-status.component.html',
  styleUrls: ['./pricing-status.component.scss'],
})
export class PricingStatusComponent implements OnInit, OnDestroy {
  @Input() groupId = '';
  @Input() methodName = '';
  @Input() statusHeading = '';
  @Input() statusMessage = '';
  @Output() close = new EventEmitter<boolean>();

  private hubConnection: HubConnection;

  constructor(private distributorPricingSignalrBuilderService: DistributorPricingSignalrBuilderService) {}

  ngOnInit(): void {
    try {
      this.initializeHubConnection();
    } catch (error) {
      this.close.emit(false);
      throw error;
    }
  }

  private initializeHubConnection() {
    if (!this.groupId?.trim()) {
      throw 'Group id should not empty.';
    }

    if (!this.methodName?.trim()) {
      throw 'Method name should not empty.';
    }

    this.hubConnection = this.distributorPricingSignalrBuilderService.createHubConnection(this.groupId);
    this.hubConnection
      .start()
      .then(() => {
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
