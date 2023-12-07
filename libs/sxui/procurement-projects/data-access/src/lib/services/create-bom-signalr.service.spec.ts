import { TestBed } from '@angular/core/testing';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { CreateBomSignalrBuilderService } from './create-bom-signalr.service';
import { BomConfig } from '../config/bomConfig';

describe('CreateBomSignalrBuilderService', () => {
  beforeEach(() => {
    const hubConnectionBuilderStub = <HubConnectionBuilder>{
      build: () => <HubConnection>{},
      withUrl: (url: string) => <HubConnectionBuilder>{},
      configureLogging: (logLevel: LogLevel) => <HubConnectionBuilder>{},
    };
    TestBed.configureTestingModule({
      providers: [
        CreateBomSignalrBuilderService,
        { provide: BomConfig, useFactory: () => ({}) },
        {
          provide: HubConnectionBuilder,
          useFactory: () => hubConnectionBuilderStub,
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(CreateBomSignalrBuilderService);
    expect(subject).toBeDefined();
  });

  describe('Signalr connection', () => {
    let subject: CreateBomSignalrBuilderService;
    let hubConnection: HubConnection;
    let hubConnectionBuilder: HubConnectionBuilder;
    let result: HubConnection;
    beforeEach(() => {
      hubConnection = <HubConnection>{
        start: () => {},
        stop: () => {},
        off: (methodName: string) => {},
        on: (methodName: string, newMethod: (...args: any[]) => void) => {},
      };
      hubConnectionBuilder = TestBed.inject(HubConnectionBuilder);
      spyOn(hubConnectionBuilder, 'withUrl').and.returnValue(hubConnectionBuilder);
      spyOn(hubConnectionBuilder, 'configureLogging').and.returnValue(hubConnectionBuilder);
      spyOn(hubConnectionBuilder, 'build').and.returnValue(hubConnection);
      const config = TestBed.inject(BomConfig);
      config.contentProcurementManagerSignalrURI = 'contentPricingSignalrURI';
      subject = TestBed.inject(CreateBomSignalrBuilderService);
      result = subject.createHubConnection('group-id-1');
    });

    it('should create hub connection', () => {
      expect(result).toEqual(hubConnection);
    });

    it('should configure signalr connection string with group id', () => {
      expect(hubConnectionBuilder.withUrl as any).toHaveBeenCalledWith('contentPricingSignalrURI/bomdefinitionsignalrhub?groupId=group-id-1');
    });

    it('should configure logging as information loglevel', () => {
      expect(hubConnectionBuilder.configureLogging).toHaveBeenCalledWith(LogLevel.Information);
    });

    it('should configure hub connection keep alive interval in milliseconds', () => {
      expect(hubConnection.keepAliveIntervalInMilliseconds).toEqual(1200000);
    });

    it('should configure hub connection server timeout in milliseconds', () => {
      expect(hubConnection.serverTimeoutInMilliseconds).toEqual(1200000);
    });
  });
});
