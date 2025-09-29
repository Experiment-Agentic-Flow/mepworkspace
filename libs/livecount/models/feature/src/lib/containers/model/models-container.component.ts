import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-models-container',
  templateUrl: './models-container.component.html',
  styleUrls: ['./models-container.component.scss'],
  standalone: false
})
export class ModelsContainerComponent implements OnInit {
  constructor() {}

  ngOnDestroy(): void {
    if (this.hubConnection) {
      this.hubConnection.stop().then(() => {
        console.log('SignalR connection stopped.');
      }).catch((err) => console.error('Error while stopping SignalR connection: ', err));
    }
  }

  ngOnInit(): void {
    //this.startSignalRConnection();
  }

  onShown() {
    // setTimeout(() => {
    //   this.loadingVisible = false;
    // }, 3000);
  }

  onHidden() {
    this.cdr.detectChanges();
  }

  private startSignalRConnection(): void {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(
        `https://localhost:9257/quantitytakeofforchestrator/quantitytakeoffhub?userId=vasi&transactionId=transaction1`
      ) //REPLACE YOUR HUB URL
      .build();

    this.hubConnection
      .start()
      .then(() => {
        console.log('SignalR connection started.');
        this.currentGroup = 'vasi_transaction1';
        //this.joinGroup();
      })
      .catch((err) => console.log('Error while starting SignalR connection: ', err));

    this.hubConnection.on('UserConnected', (message: any) => {
      console.log('Received message for UserConnected: ', message);
    });

    this.hubConnection.on('ModelConversionStatus', (message: any) => {
      if (message.status === 'Started') {
        this.loadingVisible = true;
      }
      this.progressText = message.status + ' - ' + message.progress + '%';
      console.log('Received message for ModelConversionStatus: ', message);
    });

    this.hubConnection.on('ModelConversionCompleted', (message: any) => {
      this.loadingVisible = false;
      this.modelsFacade.updateJobModelFileDownloadUrl(
        message.jobModelId,
        message.fileDownloadUrl);
      console.log('Received message for ModelConversionCompleted: ', message);
    });

    this.hubConnection.on('ModelConversionFailed', (message: any) => {
      this.loadingVisible = false;
      console.log('Received message for ModelConversionFailed: ', message);
    });

    this.hubConnection.on('ReceiveNotification', (message: any) => {
      console.log('Received message for all : ', message);
      //this.messages.push(message);
    });
  }
}
