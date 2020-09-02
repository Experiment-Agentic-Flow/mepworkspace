import { LuckinsHttpClientService } from './luckins-http-client.service';
import { of, EMPTY } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { HttpHandler, HttpRequest } from '@angular/common/http';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { StateService } from '../application-services/state.service';
import { CHSettings } from '@hcworkspace/data-models/estimate-models';

describe('LuckinsHttpClientService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LuckinsHttpClientService,
        { provide: HttpHandler, useValue: {} },
        { provide: IpAddressFacade, useValue: {} },
        { provide: ApplicationSettingsFacade, useValue: {} },
        { provide: StateService, useValue: {} }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(LuckinsHttpClientService);
    expect(subject).toBeDefined();
  });

  it('should maintain any headers that have already been specified', () => {
    const ipAddressFacadeStub = TestBed.get(IpAddressFacade) as IpAddressFacade;
    ipAddressFacadeStub.userIpAddress$ = of('');
    const appSettingsFacadeStub = TestBed.get(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacadeStub.companySettings$ = of(<any>{});
    const stateServiceStub = TestBed.get(StateService) as StateService;
    stateServiceStub.selectedEstimate$ = of(<any>{});
    const requestHandler = TestBed.get(HttpHandler);
    requestHandler.handle = jasmine.createSpy('handle').and.returnValue(EMPTY);
    const subject = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService;

    // Act
    subject.request('post', 'http://luckins-request', { headers: { custom: 'custom-header-value' } }).subscribe();
    const actualRequest = requestHandler.handle.calls.first().args[0] as HttpRequest<any>;

    // Assert
    expect(actualRequest.headers.get('custom')).toEqual('custom-header-value');
  });

  it('should make requests with a Luckins header that includes the identifier and ipaddress for a company in the UK region', () => {
    const ipAddressFacadeStub = TestBed.get(IpAddressFacade) as IpAddressFacade;
    ipAddressFacadeStub.userIpAddress$ = of('1.2.3.4');
    const appSettingsFacadeStub = TestBed.get(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacadeStub.companySettings$ = of(<any>{
      regionSettings: { luckinsIdentifier: 'uk-luckins-identifier' }
    });
    const stateServiceStub = TestBed.get(StateService) as StateService;
    stateServiceStub.selectedEstimate$ = of(<any>{});
    const requestHandler = TestBed.get(HttpHandler);
    requestHandler.handle = jasmine.createSpy('handle').and.returnValue(EMPTY);
    const subject = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService;

    // Act
    subject.request('post', 'http://luckins-request', {}).subscribe();
    const actualRequest = requestHandler.handle.calls.first().args[0] as HttpRequest<any>;

    // Assert
    expect(actualRequest.headers.get('Luckins')).toEqual(
      `CustomerIdentifier uk-luckins-identifier ClientIPAddress 1.2.3.4`
    );
  });

  it('should set the content type to be application/json', () => {
    const ipAddressFacadeStub = TestBed.get(IpAddressFacade) as IpAddressFacade;
    ipAddressFacadeStub.userIpAddress$ = of('');
    const appSettingsFacadeStub = TestBed.get(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacadeStub.companySettings$ = of(<any>{});
    const stateServiceStub = TestBed.get(StateService) as StateService;
    stateServiceStub.selectedEstimate$ = of(<any>{});
    const requestHandler = TestBed.get(HttpHandler);
    requestHandler.handle = jasmine.createSpy('handle').and.returnValue(EMPTY);
    const subject = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService;

    // Act
    subject.request('post', 'http://luckins-request', {}).subscribe();
    const actualRequest = requestHandler.handle.calls.first().args[0] as HttpRequest<any>;

    // Assert
    expect(actualRequest.headers.get('Content-Type')).toEqual('application/json');
  });

  it('should make a request for the specified URL', () => {
    const ipAddressFacadeStub = TestBed.get(IpAddressFacade) as IpAddressFacade;
    ipAddressFacadeStub.userIpAddress$ = of('');
    const appSettingsFacadeStub = TestBed.get(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacadeStub.companySettings$ = of(<any>{});
    const stateServiceStub = TestBed.get(StateService) as StateService;
    stateServiceStub.selectedEstimate$ = of(<any>{});
    const requestHandler = TestBed.get(HttpHandler);
    requestHandler.handle = jasmine.createSpy('handle').and.returnValue(EMPTY);
    const subject = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService;

    // Act
    subject.request('post', 'http://luckins-request', {}).subscribe();
    const actualRequest = requestHandler.handle.calls.first().args[0] as HttpRequest<any>;

    // Assert
    expect(actualRequest.url).toEqual('http://luckins-request');
  });

  it('should make a request for the specified method type', () => {
    const ipAddressFacadeStub = TestBed.get(IpAddressFacade) as IpAddressFacade;
    ipAddressFacadeStub.userIpAddress$ = of('');
    const appSettingsFacadeStub = TestBed.get(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacadeStub.companySettings$ = of(<any>{});
    const stateServiceStub = TestBed.get(StateService) as StateService;
    stateServiceStub.selectedEstimate$ = of(<any>{});
    const requestHandler = TestBed.get(HttpHandler);
    requestHandler.handle = jasmine.createSpy('handle').and.returnValue(EMPTY);
    const subject = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService;

    // Act
    subject.request('post', 'http://luckins-request', {}).subscribe();
    const actualRequest = requestHandler.handle.calls.first().args[0] as HttpRequest<any>;

    // Assert
    expect(actualRequest.method).toEqual('POST');
  });

  it('should make requests with a Luckins header that includes the identifier and ipaddress for a company in the CH region for german language', () => {
    const ipAddressFacadeStub = TestBed.get(IpAddressFacade) as IpAddressFacade;
    ipAddressFacadeStub.userIpAddress$ = of('1.2.3.4');
    const appSettingsFacadeStub = TestBed.get(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacadeStub.companySettings$ = of(<any>{
      region: 'CH',
      regionSettings: <CHSettings>{
        DECH: { luckinsIdentifier: 'identifierDE' },
        FRCH: { luckinsIdentifier: 'identifierFR' }
      }
    });
    const stateServiceStub = TestBed.get(StateService) as StateService;
    stateServiceStub.selectedEstimate$ = of(<any>{ contentLanguage: 'de-CH' });
    const requestHandler = TestBed.get(HttpHandler);
    requestHandler.handle = jasmine.createSpy('handle').and.returnValue(EMPTY);
    const subject = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService;

    // Act
    subject.request('post', 'http://luckins-request', {}).subscribe();
    const actualRequest = requestHandler.handle.calls.first().args[0] as HttpRequest<any>;

    // Assert
    expect(actualRequest.headers.get('Luckins')).toEqual(`CustomerIdentifier identifierDE ClientIPAddress 1.2.3.4`);
  });

  it('should make requests with a Luckins header that includes the identifier and ipaddress for a company in the CH region for french language', () => {
    const ipAddressFacadeStub = TestBed.get(IpAddressFacade) as IpAddressFacade;
    ipAddressFacadeStub.userIpAddress$ = of('1.2.3.4');
    const appSettingsFacadeStub = TestBed.get(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacadeStub.companySettings$ = of(<any>{
      region: 'CH',
      regionSettings: <CHSettings>{
        DECH: { luckinsIdentifier: 'identifierDE' },
        FRCH: { luckinsIdentifier: 'identifierFR' }
      }
    });
    const stateServiceStub = TestBed.get(StateService) as StateService;
    stateServiceStub.selectedEstimate$ = of(<any>{ contentLanguage: 'fr-CH' });
    const requestHandler = TestBed.get(HttpHandler);
    requestHandler.handle = jasmine.createSpy('handle').and.returnValue(EMPTY);
    const subject = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService;

    // Act
    subject.request('post', 'http://luckins-request', {}).subscribe();
    const actualRequest = requestHandler.handle.calls.first().args[0] as HttpRequest<any>;

    // Assert
    expect(actualRequest.headers.get('Luckins')).toEqual(`CustomerIdentifier identifierFR ClientIPAddress 1.2.3.4`);
  });

  it('should make requests with a Luckins header without luckins identifier when german language identifier not defined', () => {
    const ipAddressFacadeStub = TestBed.get(IpAddressFacade) as IpAddressFacade;
    ipAddressFacadeStub.userIpAddress$ = of('1.2.3.4');
    const appSettingsFacadeStub = TestBed.get(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    appSettingsFacadeStub.companySettings$ = of(<any>{
      region: 'CH',
      regionSettings: <CHSettings>{
        DECH: { luckinsIdentifier: undefined },
        FRCH: { luckinsIdentifier: 'identifierFR' }
      }
    });
    const stateServiceStub = TestBed.get(StateService) as StateService;
    stateServiceStub.selectedEstimate$ = of(<any>{ contentLanguage: 'de-CH' });
    const requestHandler = TestBed.get(HttpHandler);
    requestHandler.handle = jasmine.createSpy('handle').and.returnValue(EMPTY);
    const subject = TestBed.get(LuckinsHttpClientService) as LuckinsHttpClientService;

    // Act
    subject.request('post', 'http://luckins-request', {}).subscribe();
    const actualRequest = requestHandler.handle.calls.first().args[0] as HttpRequest<any>;

    // Assert
    expect(actualRequest.headers.get('Luckins')).toEqual(`CustomerIdentifier  ClientIPAddress 1.2.3.4`);
  });
});
