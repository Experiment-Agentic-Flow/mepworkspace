import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed, inject } from '@angular/core/testing';

import { LuckinsHttpInterceptService } from './luckins-http-intercept.service';
import { HttpErrorResponse } from '@angular/common/http';
import { HTTP_LUCKINS_INTERCEPTORS, LuckinsHttpClientService } from '../httpclient/luckins-http-client.service';
import { of } from 'rxjs';
import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { CustomerFacade } from '@hcworkspace/persist';

describe('HttpluckinsinterceptService', () => {
  const ipAddressFacade: IpAddressFacade = <any>{
    get userIpAddress$() {
      return of('10.0.75.1');
    }
  };

  const customerFacadeStub: CustomerFacade = <any>{
    get companySettings$() {
      return of(<any>{});
    }
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        LuckinsHttpInterceptService,
        {
          provide: HTTP_LUCKINS_INTERCEPTORS,
          useClass: LuckinsHttpInterceptService,
          multi: true
        },
        {
          provide: IpAddressFacade,
          useFactory: () => ipAddressFacade
        },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub }
      ]
    })
  );

  it('should be created', inject([LuckinsHttpInterceptService], (service: LuckinsHttpInterceptService) => {
    expect(service).toBeTruthy();
  }));

  it('should call userIpAddress$ and companySettings$ on ctor', () => {
    const ipFacade: IpAddressFacade = TestBed.get(IpAddressFacade);
    const customerFacade: CustomerFacade = TestBed.get(CustomerFacade);

    const ipAddressSpy = spyOnProperty(ipFacade, 'userIpAddress$').and.returnValue(of('10.20.30.50'));
    const companySettingsSpy = spyOnProperty(customerFacade, 'companySettings$').and.returnValue(
      of(<any>{ regionSettings: { luckinsIdentifier: '1111111' } })
    );

    const service: LuckinsHttpInterceptService = new LuckinsHttpInterceptService(ipFacade, customerFacade);
    expect(service).toBeTruthy();

    expect(ipAddressSpy).toHaveBeenCalledTimes(1);
    expect(companySettingsSpy).toHaveBeenCalledTimes(1);
  });

  it('should add luckins header with customerIdentifier from customerFacade', inject(
    [LuckinsHttpClientService, HttpTestingController],
    (http: LuckinsHttpClientService, httpMock: HttpTestingController) => {
      const ipFacade: IpAddressFacade = TestBed.get(IpAddressFacade);
      const customerFacade: CustomerFacade = TestBed.get(CustomerFacade);

      const ip = '10.0.75.1';
      const luckinsIdentifier = '94940055004600E4989D000059DF01070007B70037AAD559';

      spyOnProperty(ipFacade, 'userIpAddress$').and.returnValue(of(ip));
      spyOnProperty(customerFacade, 'companySettings$').and.returnValue(
        of(<any>{ regionSettings: { luckinsIdentifier: luckinsIdentifier } })
      );

      http.get('/data').subscribe(response => {
        expect(response).toBeTruthy();
      });

      const req = httpMock.expectOne(r => r.headers.has('Luckins'));
      expect(req.request.headers.get('Luckins')).toEqual(
        `CustomerIdentifier ${luckinsIdentifier} ClientIPAddress ${ip}`
      );
      expect(req.request.method).toEqual('GET');

      req.flush({ hello: 'world' });
      httpMock.verify();
    }
  ));

  it('should add luckins header with default customerIdentifier', inject(
    [LuckinsHttpClientService, HttpTestingController],
    (http: LuckinsHttpClientService, httpMock: HttpTestingController) => {
      http.get('/data').subscribe(response => {
        expect(response).toBeTruthy();
      });

      const req = httpMock.expectOne(r => r.headers.has('Luckins'));
      expect(req.request.headers.get('Luckins')).toEqual(
        'CustomerIdentifier 8C8C00B400A10047B0110000563E01070190160053C64956 ClientIPAddress 10.0.75.1'
      );

      expect(req.request.method).toEqual('GET');

      req.flush({ hello: 'world' });
      httpMock.verify();
    }
  ));

  it('should throw an error', inject(
    [LuckinsHttpClientService, HttpTestingController],
    (http: LuckinsHttpClientService, httpMock: HttpTestingController) => {
      http.get('/error').subscribe(
        () => fail('should have failed with 500 status'),
        (error: HttpErrorResponse) => {
          expect(error).toBeTruthy();
          expect(error.status).toEqual(500);
        }
      );

      const req = httpMock.expectOne('/error');
      expect(req.request.method).toEqual('GET');

      req.flush({ errorMessage: 'Error!' }, { status: 500, statusText: 'Server Error' });
      httpMock.verify();
    }
  ));
});
