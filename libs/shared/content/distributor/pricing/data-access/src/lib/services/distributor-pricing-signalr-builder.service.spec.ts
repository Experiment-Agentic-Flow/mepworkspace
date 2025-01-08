import { TestBed } from '@angular/core/testing';
import { PRICING_MANAGER_SIGNALR_BASE_URI } from '@hcworkspace/shared/content/distributor/pricing/tokens';
import { DistributorPricingSignalrBuilderService } from './distributor-pricing-signalr-builder.service';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';

describe('DistributorPricingSignalrBuilderService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const hubConnectionBuilderStub = <HubConnectionBuilder>{
      build: () => <HubConnection>{},
      withUrl: (url: string) => <HubConnectionBuilder>{},
      configureLogging: (logLevel: LogLevel) => <HubConnectionBuilder>{},
    };
    TestBed.configureTestingModule({
      providers: [
        DistributorPricingSignalrBuilderService,
        { provide: PRICING_MANAGER_SIGNALR_BASE_URI, useFactory: () => 'contentPricingSignalrURI' },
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
      jest.spyOn(hubConnectionBuilder, 'withUrl').mockReturnValue(hubConnectionBuilder);
      jest.spyOn(hubConnectionBuilder, 'configureLogging').mockReturnValue(hubConnectionBuilder);
      jest.spyOn(hubConnectionBuilder, 'build').mockReturnValue(hubConnection);
      subject = TestBed.inject(DistributorPricingSignalrBuilderService);
      result = subject.createHubConnection('group-id-1');
    });

    it('should create hub connection', () => {
      expect(result).toEqual(hubConnection);
    });

    it('should configure signalr connection string with group id', () => {
      expect(hubConnectionBuilder.withUrl as any).toHaveBeenCalledWith('contentPricingSignalrURI?groupId=group-id-1');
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
