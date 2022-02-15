import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { HubConnectionBuilder } from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { DrawingsDataAccessConfig } from '../config/drawings-data-access.config';

import { AzureSignalRService } from './azure-signalr.service';

describe('AzureSignalrService', () => {
  const configStub = <any>{
    get azureSignalRConnectionInfoURI() { return 'http://dummy-url' }
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AzureSignalRService,
        { provide: DrawingsDataAccessConfig, useFactory: () => configStub }]
    }));

  it('should be created', () => {
    const service: AzureSignalRService = TestBed.inject(AzureSignalRService);
    expect(service).toBeTruthy();
  });

  describe("initialize connection info", () => {
    it('should get existing hubConnection', async () => {
      const subject: AzureSignalRService = TestBed.inject(AzureSignalRService);

      const dummyHubConnection = new HubConnectionBuilder()
        .withUrl("dummy-url")
        .build();

      (subject as any).hubConnection = dummyHubConnection;
      const hubConnection = await subject.initializeHubConnection();
      expect(JSON.stringify(hubConnection)).toEqual(JSON.stringify(dummyHubConnection));
    })

    it('should get new hubConnection ', () => {
      const subject: AzureSignalRService = TestBed.inject(AzureSignalRService);
      const connectionInfo = {
        url: "http://dummy-hub-url",
        accessToken: "dummy-access-token"
      };

      const config = TestBed.inject(DrawingsDataAccessConfig);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      subject.initializeHubConnection().then((connection) => {
        const hubConnection = connection;
        expect(hubConnection).not.toBeNull();

        const testRequest2 = httpTestingController.expectOne(`${connectionInfo.url}/negotiate`);
        const request2 = testRequest2.request;
        expect(request2.method).toEqual("POST");

        const negotiateResponse = {
          availableTransports: [],
          connectionId: "dummy-connection-id",
          negotiateVersion: 0
        }

        testRequest2.flush(negotiateResponse);
      });

      const testRequest = httpTestingController.expectOne(config.azureSignalRConnectionInfoURI);
      testRequest.flush(connectionInfo);
      const request = testRequest.request;
      expect(request.method).toEqual("GET");
    })

    it('should get new hubConnection but negotiate request fails', () => {
      const subject: AzureSignalRService = TestBed.inject(AzureSignalRService);
      const connectionInfo = {
        url: "http://dummy-hub-url",
        accessToken: "dummy-access-token"
      };

      const config = TestBed.inject(DrawingsDataAccessConfig);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      subject.initializeHubConnection().then((connection) => {
        const hubConnection = connection;
        expect(hubConnection).not.toBeNull();

        const testRequest2 = httpTestingController.expectOne(`${connectionInfo.url}/negotiate`);
        const request2 = testRequest2.request;
        expect(request2.method).toEqual("POST");

        testRequest2.error(new ErrorEvent("error!"));
      });

      const testRequest = httpTestingController.expectOne(config.azureSignalRConnectionInfoURI);
      testRequest.flush(connectionInfo);
      const request = testRequest.request;
      expect(request.method).toEqual("GET");

    })
  })


  describe("connect to", () => {
    it('should not connect to the signalR Hub if the hubConnection was not initialized', () => {
      const subject: AzureSignalRService = TestBed.inject(AzureSignalRService);

      const messagesReceivedSetSpy = spyOn(subject.messagesReceived, "set").and.callThrough();
      const id = "dummy-id";

      subject.connectTo(id);
      expect(messagesReceivedSetSpy).toHaveBeenCalledTimes(0);
    })

    it('should connect to the signalR Hub and subscribe to messages received for conversion Id', () => {
      const subject: AzureSignalRService = TestBed.inject(AzureSignalRService);

      const dummyHubConnection = new HubConnectionBuilder()
        .withUrl("dummy-url")
        .build();

      (subject as any).hubConnection = dummyHubConnection;
      const messagesReceivedSetSpy = spyOn(subject.messagesReceived, "set").and.callThrough();

      const hubConnectionSpy = spyOn((subject as any).hubConnection, "on").and.callThrough();
      const id = "dummy-id";

      const connectionId = subject.connectTo(id);

      (subject as any).hubConnection.methods[connectionId][0].apply("dummy")

      expect(connectionId).toEqual(id);
      expect(messagesReceivedSetSpy).toHaveBeenCalledTimes(1);
      expect(subject.messagesReceived.size).toEqual(1);
      expect(subject.messagesReceived.get(id)).toEqual(new Subject<any>());

      expect(hubConnectionSpy).toHaveBeenCalledTimes(1);
    })

    it('should receive message from the signalR Hub for conversion Id and trigger messageReceived event', () => {
      const subject: AzureSignalRService = TestBed.inject(AzureSignalRService);

      const id = "dummy-id";

      const dummyHubConnection = new HubConnectionBuilder()
        .withUrl("dummy-url")
        .build();

      (subject as any).hubConnection = dummyHubConnection;
      const messagesReceivedSetSpy = spyOn(subject.messagesReceived, "set").and.callThrough();
      const hubConnectionSpy = spyOn((subject as any).hubConnection, "on").and.callThrough();

      const connectionId = subject.connectTo(id);

      const messageReceivedSubject = subject.messagesReceived.get(connectionId);
      const messageReceivedSubjectSpy = spyOn(messageReceivedSubject, "next").and.callThrough();

      const messagesReceivedGetSpy = spyOn(subject.messagesReceived, "get").and.callThrough();

      // trigger hub connection 'on' method
      (subject as any).hubConnection.methods[connectionId][0].apply((subject as any).hubConnection, ["dummy"]);

      expect(connectionId).toEqual(id);
      expect(messagesReceivedGetSpy).toHaveBeenCalledTimes(1);
      expect(messagesReceivedGetSpy).toHaveBeenCalledWith(connectionId);

      expect(subject.messagesReceived.size).toEqual(1);
      expect(subject.messagesReceived.get(id)).toEqual(messageReceivedSubject);

      expect(hubConnectionSpy).toHaveBeenCalledTimes(1);
      expect(messageReceivedSubjectSpy).toHaveBeenCalledTimes(1);
      expect(messageReceivedSubjectSpy).toHaveBeenCalledWith("dummy");
    })

    it('should receive message from the signalR Hub for conversion Id but will not identify connection id', () => {
      const subject: AzureSignalRService = TestBed.inject(AzureSignalRService);

      const id = "dummy-id";

      const dummyHubConnection = new HubConnectionBuilder()
        .withUrl("dummy-url")
        .build();

      (subject as any).hubConnection = dummyHubConnection;
      const hubConnectionSpy = spyOn((subject as any).hubConnection, "on").and.callThrough();
      const connectionId = subject.connectTo(id);

      const messageReceivedSubject = subject.messagesReceived.get(connectionId);
      const messageReceivedSubjectSpy = spyOn(messageReceivedSubject, "next").and.callThrough();
      const messagesReceivedGetSpy = spyOn(subject.messagesReceived, "get").and.callThrough();

      subject.messagesReceived.delete(connectionId);
      // trigger hub connection 'on' method      
      (subject as any).hubConnection.methods[connectionId][0].apply((subject as any).hubConnection, ["dummy"]);

      expect(messagesReceivedGetSpy).toHaveBeenCalledTimes(1);
      expect(messagesReceivedGetSpy).toHaveBeenCalledWith(connectionId);

      expect(subject.messagesReceived.size).toEqual(0);
      expect(subject.messagesReceived.get(id)).toEqual(undefined);

      expect(hubConnectionSpy).toHaveBeenCalledTimes(1);
      expect(messageReceivedSubjectSpy).toHaveBeenCalledTimes(0);

    })
  })

  describe("disconnect from", () => {
    it('should not diconnect from the signalR Hub if the hubConnection was not initialized', () => {
      const subject: AzureSignalRService = TestBed.inject(AzureSignalRService);

      const messagesReceivedSetSpy = spyOn(subject.messagesReceived, "set").and.callThrough();
      const id = "dummy-id";

      subject.disconnectFrom(id);
      expect(messagesReceivedSetSpy).toHaveBeenCalledTimes(0);
    })

    it('should disconnect from the signalR Hub and subscribe to messages received for conversion Id', () => {
      const subject: AzureSignalRService = TestBed.inject(AzureSignalRService);

      const id = "dummy-id";

      const dummyHubConnection = new HubConnectionBuilder()
        .withUrl("dummy-url")
        .build();

      (subject as any).hubConnection = dummyHubConnection;
      const hubConnectionSpy = spyOn((subject as any).hubConnection, "off").and.callFake((x, _) => { });
      const messagesReceivedDeleteSpy = spyOn(subject.messagesReceived, "delete").and.callThrough();

      subject.disconnectFrom(id);

      expect(messagesReceivedDeleteSpy).toHaveBeenCalledTimes(1);
      expect(subject.messagesReceived.size).toEqual(0);
      expect(subject.messagesReceived.get(id)).toBeUndefined();

      expect(hubConnectionSpy).toHaveBeenCalledTimes(1);
    })
  })
});
