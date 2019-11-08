import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed, inject } from '@angular/core/testing';

import { LuckinsHttpInterceptService } from './luckins-http-intercept.service';
import { HttpErrorResponse } from '@angular/common/http';
import { HTTP_LUCKINS_INTERCEPTORS, LuckinsHttpClientService } from '../httpclient/luckins-http-client.service';
import { of } from 'rxjs';
import { IpAddressFacade } from '@hcworkspace/ipaddress';

describe('HttpluckinsinterceptService', () => {
  const ipAddressFacade: IpAddressFacade = <any>{
    get userIpAddress$() {
      return of('10.0.75.1');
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
        }
      ]
    })
  );

  it('should be created', inject([LuckinsHttpInterceptService], (service: LuckinsHttpInterceptService) => {
    expect(service).toBeTruthy();
  }));

  it('should call userIpAddress$ on ctor to get user`s IpAddress', () => {
    const ipFacade: IpAddressFacade = TestBed.get(IpAddressFacade);
    const ipAddressSpy = spyOnProperty(ipFacade, 'userIpAddress$').and.returnValue(of('10.20.30.50'));

    const service: LuckinsHttpInterceptService = new LuckinsHttpInterceptService(ipFacade);
    expect(service).toBeTruthy();

    expect(ipAddressSpy).toHaveBeenCalledTimes(1);
  });

  it('should add luckins header', inject(
    [LuckinsHttpClientService, HttpTestingController],
    (http: LuckinsHttpClientService, httpMock: HttpTestingController) => {
      http.get('/data').subscribe(response => {
        expect(response).toBeTruthy();
      });

      const req = httpMock.expectOne(r => r.headers.has('Luckins'));
      expect(req.request.headers.get('Luckins')).toEqual(
        'CustomerIdentifier 94940055004600E4989D000059DF01070007B70037AAD559 ClientIPAddress 10.0.75.1'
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
