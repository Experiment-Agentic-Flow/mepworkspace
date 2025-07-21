import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import { ExternalRoutingService } from './external-routing-service';
import { WebViewService } from '../web-view-service';

describe('ExternalRoutingService', () => {
  let service: ExternalRoutingService;
  let router: jest.Mocked<Router>;
  let webViewService: jest.Mocked<WebViewService>;
  let webViewMessageSubject: Subject<any>;

  beforeEach(() => {
    router = {
      navigateByUrl: jest.fn(),
    } as unknown as jest.Mocked<Router>;

    webViewMessageSubject = new Subject();
    webViewService = {
      webViewMessage: webViewMessageSubject.asObservable(),
    } as unknown as jest.Mocked<WebViewService>;

    TestBed.configureTestingModule({
      providers: [
        ExternalRoutingService,
        { provide: Router, useValue: router },
        { provide: WebViewService, useValue: webViewService },
      ],
    });

    service = TestBed.inject(ExternalRoutingService);
  });

  afterEach(() => {
    service['webViewSubscription']?.unsubscribe();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should subscribe to external routing messages', () => {
    jest.spyOn(service as any, 'navigateToExternalRoute');
    service.subscribeToExternalRouting();

    const message = { type: 'externalrouting', data: { externalRoute: '/test-route' } };
    webViewMessageSubject.next(message);

    expect(service['navigateToExternalRoute']).toHaveBeenCalledWith('/test-route');
  });

  it('should not navigate if the route is invalid', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    service['navigateToExternalRoute'](null as unknown as string);

    expect(console.error).toHaveBeenCalledWith('Invalid external route:', null);
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('should navigate to a valid external route', async () => {
    const route = '/valid-route';
    router.navigateByUrl.mockResolvedValue(true);

    service['navigateToExternalRoute'](route);

    expect(router.navigateByUrl).toHaveBeenCalledWith(route, { skipLocationChange: true });
  });

  it('should unsubscribe from previous subscription when subscribing again', () => {
    const unsubscribeSpy = jest.spyOn(service['webViewSubscription']!, 'unsubscribe');
    service.subscribeToExternalRouting();
    service.subscribeToExternalRouting();

    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});