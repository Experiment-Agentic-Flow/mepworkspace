import { TestBed } from '@angular/core/testing';
import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { PROCUREMENT_MANAGER_SIGNALR_BASE_URI } from '@hcworkspace/shared/content/distributor/management/tokens';
import { ContentProcurementSignalrService } from './content-procurement-signalr.service';

describe('ContentProcurementSignalrService', () => {
  beforeEach(() => {
    const hubConnectionBuilderStub = <HubConnectionBuilder>{
      build: () => <HubConnection>{},
      withUrl: (url: string) => <HubConnectionBuilder>{},
      configureLogging: (logLevel: LogLevel) => <HubConnectionBuilder>{},
    };
    TestBed.configureTestingModule({
      providers: [
        ContentProcurementSignalrService,
        { provide: PROCUREMENT_MANAGER_SIGNALR_BASE_URI, useValue: '' },
        {
          provide: HubConnectionBuilder,
          useFactory: () => hubConnectionBuilderStub,
        },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ContentProcurementSignalrService);
    expect(subject).toBeDefined();
  });

  describe('Signalr connection', () => {
    let subject: ContentProcurementSignalrService;
    let hubConnection: HubConnection;
    let hubConnectionBuilder: HubConnectionBuilder;
    let result: HubConnection;
    beforeEach(() => {
      TestBed.overrideProvider(PROCUREMENT_MANAGER_SIGNALR_BASE_URI, { useValue: 'contentPricingSignalrURI' });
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
      subject = TestBed.inject(ContentProcurementSignalrService);
      result = subject.createHubConnection('group-id-1');
    });

    it('should create hub connection', () => {
      expect(result).toEqual(hubConnection);
    });

    it('should configure signalr connection string with group id', () => {
      expect(hubConnectionBuilder.withUrl as any).toHaveBeenCalledWith(
        'contentPricingSignalrURI/contentprocurementsignalrhub?groupId=group-id-1'
      );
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
