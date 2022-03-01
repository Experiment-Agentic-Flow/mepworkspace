import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { DistributorPricingDataAccessConfig } from '../config/distributor-pricing-data-access.config';
import { DistributorPricingSignalrBuilderService } from './distributor-pricing-signalr-builder.service';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';

describe('DistributorPricingSignalrBuilderService', () => {
  beforeEach(() => {
    const hubConnectionBuilderStub = <HubConnectionBuilder>{
      build: () => <HubConnection>{},
      withUrl: (url: string) => <HubConnectionBuilder>{},
      configureLogging: (logLevel: LogLevel) => <HubConnectionBuilder>{},
    };
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DistributorPricingSignalrBuilderService,
        { provide: DistributorPricingDataAccessConfig, useFactory: () => ({}) },
        {
          provide: HubConnectionBuilder,
          useFactory: () => hubConnectionBuilderStub,
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(DistributorPricingSignalrBuilderService);
    expect(subject).toBeDefined();
  });

  describe('Signalr connection', () => {
    let subject: DistributorPricingSignalrBuilderService;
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
      const config = TestBed.inject(DistributorPricingDataAccessConfig);
      config.contentPricingSignalrURI = 'contentPricingSignalrURI';
      subject = TestBed.inject(DistributorPricingSignalrBuilderService);
      result = subject.createHubConnection('group-id-1');
    });

    it('should create hub connection', () => {
      expect(result).toEqual(hubConnection);
    });

    it('should configure signalr connection string with group id', () => {
      expect(hubConnectionBuilder.withUrl).toHaveBeenCalledWith('contentPricingSignalrURI?groupId=group-id-1');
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
