import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed, inject } from '@angular/core/testing';
import { LuckinsHttpInterceptService } from './luckins-http-intercept.service';
import { HttpErrorResponse } from '@angular/common/http';
import { HTTP_LUCKINS_INTERCEPTORS, LuckinsHttpClientService } from '../httpclient/luckins-http-client.service';
import { of } from 'rxjs';
import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

fdescribe('HttpluckinsinterceptService', () => {
  const ipAddressFacade: IpAddressFacade = <any>{
    get userIpAddress$() {
      return of('10.0.75.1');
    }
  };

  const applicationSettingsFacade: ApplicationSettingsFacade = <any>{
    get companySettings$() {
      return of(<any>{});
    }
  }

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
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade }
      ]
    })
  );

  fit('should be created', inject([LuckinsHttpInterceptService], (service: LuckinsHttpInterceptService) => {
    expect(service).toBeTruthy();
  }));

  it('should add luckins header with customerIdentifier from ApplicationSettingsFacade', inject(
    [LuckinsHttpClientService, HttpTestingController],
    (http: LuckinsHttpClientService, httpMock: HttpTestingController) => {
      const ipFacade: IpAddressFacade = TestBed.get(IpAddressFacade);
      const applicationSettingsFacadeStub: ApplicationSettingsFacade = TestBed.get(ApplicationSettingsFacade);

      const ip = '10.0.75.1';
      const luckinsIdentifier = '94940055004600E4989D000059DF01070007B70037AAD559';

      const ipAddressSpy = spyOnProperty(ipFacade, 'userIpAddress$').and.returnValue(of(ip));
      const companySettingsSpy = spyOnProperty(applicationSettingsFacadeStub, 'companySettings$').and.returnValue(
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

      expect(ipAddressSpy).toHaveBeenCalledTimes(1);
      expect(companySettingsSpy).toHaveBeenCalledTimes(1);
    }
  ));

  fit('should add an empty customerIdentifier when ??', inject(
    [LuckinsHttpClientService, HttpTestingController],
    (http: LuckinsHttpClientService, httpMock: HttpTestingController) => {
      http.get('/data').subscribe(response => {
        expect(response).toBeTruthy();
      });

      const req = httpMock.expectOne(r => r.headers.has('Luckins'));
      expect(req.request.headers.get('Luckins')).toEqual(
        'CustomerIdentifier  ClientIPAddress 10.0.75.1'
      );

      expect(req.request.method).toEqual('GET');

      req.flush({ hello: 'test' });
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
