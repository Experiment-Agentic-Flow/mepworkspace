import { LuckinsHttpClientService } from './luckins-http-client.service';
import { of, EMPTY } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { HttpHandler, HttpRequest } from '@angular/common/http';
import { StateService } from '../application-services/state.service';
import { IpAddressFacade } from '@hcworkspace/shared/legacy/ipaddress';

describe('LuckinsHttpClientService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        LuckinsHttpClientService,
        { provide: HttpHandler, useValue: {} },
        { provide: IpAddressFacade, useValue: {} },
        { provide: StateService, useValue: {} },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(LuckinsHttpClientService);
    expect(subject).toBeDefined();
  });

  it('should maintain any headers that have already been specified', () => {
    const ipAddressFacadeStub = TestBed.inject(IpAddressFacade) as IpAddressFacade;
    ipAddressFacadeStub.userIpAddress$ = of('1.1.1.1');
    const stateServiceStub = TestBed.inject(StateService) as StateService;
    stateServiceStub.customerIdentifier$ = of(`CustomerIdentifier uk-luckins-identifier`);

    const requestHandler = TestBed.inject(HttpHandler);
    requestHandler.handle = jasmine.createSpy('handle').and.returnValue(EMPTY);
    const subject = TestBed.inject(LuckinsHttpClientService) as LuckinsHttpClientService;

    // Act
    subject.request('post', 'http://luckins-request', { headers: { custom: 'custom-header-value' } }).subscribe();
    const actualRequest = (requestHandler.handle as jasmine.Spy<InferableFunction>).calls.first()
      .args[0] as HttpRequest<any>;

    // Assert
    expect(actualRequest.headers.get('custom')).toEqual('custom-header-value');
  });

  it('should make requests with a Luckins header that includes the identifier and ipaddress for a company in the UK region', () => {
    const ipAddressFacadeStub = TestBed.inject(IpAddressFacade) as IpAddressFacade;
    ipAddressFacadeStub.userIpAddress$ = of('1.2.3.4');
    const stateServiceStub = TestBed.inject(StateService) as StateService;
    stateServiceStub.customerIdentifier$ = of(`CustomerIdentifier uk-luckins-identifier`);

    const requestHandler = TestBed.inject(HttpHandler);
    requestHandler.handle = jasmine.createSpy('handle').and.returnValue(EMPTY);
    const subject = TestBed.inject(LuckinsHttpClientService) as LuckinsHttpClientService;

    // Act
    subject.request('post', 'http://luckins-request', {}).subscribe();
    const actualRequest = (requestHandler.handle as jasmine.Spy<InferableFunction>).calls.first().args[0];

    // Assert
    expect(actualRequest.headers.get('Luckins')).toEqual(
      `CustomerIdentifier uk-luckins-identifier ClientIPAddress 1.2.3.4`
    );
  });

  it('should set the content type to be application/json', () => {
    const ipAddressFacadeStub = TestBed.inject(IpAddressFacade) as IpAddressFacade;
    ipAddressFacadeStub.userIpAddress$ = of('');

    const stateServiceStub = TestBed.inject(StateService) as StateService;
    stateServiceStub.customerIdentifier$ = of(`CustomerIdentifier uk-luckins-identifier`);

    const requestHandler = TestBed.inject(HttpHandler);
    requestHandler.handle = jasmine.createSpy('handle').and.returnValue(EMPTY);
    const subject = TestBed.inject(LuckinsHttpClientService) as LuckinsHttpClientService;

    // Act
    subject.request('post', 'http://luckins-request', {}).subscribe();
    const actualRequest = (requestHandler.handle as jasmine.Spy<InferableFunction>).calls.first().args[0];

    // Assert
    expect(actualRequest.headers.get('Content-Type')).toEqual('application/json');
  });

  it('should make a request for the specified URL', () => {
    const ipAddressFacadeStub = TestBed.inject(IpAddressFacade) as IpAddressFacade;
    ipAddressFacadeStub.userIpAddress$ = of('');
    const stateServiceStub = TestBed.inject(StateService) as StateService;
    stateServiceStub.customerIdentifier$ = of(`CustomerIdentifier uk-luckins-identifier`);
    const requestHandler = TestBed.inject(HttpHandler);
    requestHandler.handle = jasmine.createSpy('handle').and.returnValue(EMPTY);
    const subject = TestBed.inject(LuckinsHttpClientService) as LuckinsHttpClientService;

    // Act
    subject.request('post', 'http://luckins-request', {}).subscribe();
    const actualRequest = (requestHandler.handle as jasmine.Spy<InferableFunction>).calls.first().args[0];

    // Assert
    expect(actualRequest.url).toEqual('http://luckins-request');
  });

  it('should make a request for the specified method type', () => {
    const ipAddressFacadeStub = TestBed.inject(IpAddressFacade) as IpAddressFacade;
    ipAddressFacadeStub.userIpAddress$ = of('');
    const stateServiceStub = TestBed.inject(StateService) as StateService;
    stateServiceStub.customerIdentifier$ = of(`CustomerIdentifier uk-luckins-identifier`);

    const requestHandler = TestBed.inject(HttpHandler);
    requestHandler.handle = jasmine.createSpy('handle').and.returnValue(EMPTY);
    const subject = TestBed.inject(LuckinsHttpClientService) as LuckinsHttpClientService;

    // Act
    subject.request('post', 'http://luckins-request', {}).subscribe();
    const actualRequest = (requestHandler.handle as jasmine.Spy<InferableFunction>).calls.first().args[0];

    // Assert
    expect(actualRequest.method).toEqual('POST');
  });
});
