import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@aspnet/signalr';
import { ToastService } from '@hcworkspace/utils-common';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-pricing-loader',
  templateUrl: './pricing-loader.component.html',
  styleUrls: ['./pricing-loader.component.scss'],
  providers: [HubConnectionBuilder],
})
export class PricingLoaderComponent implements OnInit, OnDestroy {
  @Input() groupId = '';
  @Input() methodName = '';
  @Input('loaderHeading') loaderHeading = '';
  @Input('loaderMessage') loaderMessage = '';
  @Output() close = new EventEmitter<boolean>();

  private hubConnection: HubConnection;

  constructor(
    private stateService: StateService,
    private toastService: ToastService,
    private hubConnectionBuilder: HubConnectionBuilder
  ) {}

  ngOnInit(): void {
    if(!this.initializeHubConnection()){
      this.close.emit(false);
    }
  }

  private initializeHubConnection() : boolean {
    if (!this.stateService.contentPricingSignalrURI?.trim()) {
      this.toastService.error('Content pricing signalr URI should not empty.');
      return false;
    }

    if (!this.groupId?.trim()) {
      this.toastService.error('Group id should not empty.');
      return false;
    }

    if (!this.methodName?.trim()) {
      this.toastService.error('Method name should not empty.');
      return false;
    }

    this.hubConnection = this.hubConnectionBuilder
      .withUrl(`${this.stateService.contentPricingSignalrURI}?groupId=${this.groupId}`)
      .configureLogging(LogLevel.Information)
      .build();

    this.hubConnection.keepAliveIntervalInMilliseconds = 1200000;
    this.hubConnection.serverTimeoutInMilliseconds = 1200000;
    this.hubConnection.start();

    this.hubConnection.on(this.methodName, () => {
      this.close.emit(true);
    });

    return true;
  }

  ngOnDestroy() {
    if (this.hubConnection) {
      this.hubConnection.off(this.methodName);
      this.hubConnection.stop();
    }
  }
}
