import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HubConnection, HubConnectionBuilder } from '@aspnet/signalr';

import { AzureSignalRService } from './azure-signalr.service';

describe('AzureSignalrService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AzureSignalRService]
    }));

  it('should be created', () => {
    const service: AzureSignalRService = TestBed.get(AzureSignalRService);
    expect(service).toBeTruthy();
  });

  fit('should get existing hubConnection', async () => {
    const subject: AzureSignalRService = TestBed.inject(AzureSignalRService);

    const dummyHubConnection = new HubConnectionBuilder()
      .withUrl("dummy-url")
      .build();

    subject.hubConnection = dummyHubConnection;
    let hubConnection = await subject.getHubConnection();
    expect(JSON.stringify(hubConnection)).toEqual(JSON.stringify(dummyHubConnection));
  })

  // fit('should get new hubConnection ', async () => {
  //   const subject: AzureSignalRService = TestBed.inject(AzureSignalRService);

  //   var connectionUrl = "http://get-signalr-connection-info";
  //   const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

  //   let hubConnection = await subject.getHubConnection();
  //   httpTestingController.expectOne(connectionUrl);
  // })
});
