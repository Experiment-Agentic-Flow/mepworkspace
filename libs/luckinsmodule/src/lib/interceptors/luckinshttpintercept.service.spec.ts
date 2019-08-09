
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed, inject } from '@angular/core/testing';

import { LuckinshttpinterceptService } from './luckinshttpintercept.service';
import { HttpErrorResponse } from '@angular/common/http';
import { HTTP_LUCKINS_INTERCEPTORS, LuckinshttpclientService } from '../httpclient/luckinshttpclient.service';

describe('HttpluckinsinterceptService', () => {
   beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        LuckinshttpinterceptService,
        {
          provide: HTTP_LUCKINS_INTERCEPTORS,
          useClass: LuckinshttpinterceptService,
          multi: true
        }
      ]
    }));

  it('should be created', inject([LuckinshttpinterceptService], (service: LuckinshttpinterceptService) => {
    expect(service).toBeTruthy();
  }));

  it('should add luckins header', inject(
    [LuckinshttpclientService, HttpTestingController],
    (http: LuckinshttpclientService, httpMock: HttpTestingController) => {
      http.get('/data').subscribe(response => {
        expect(response).toBeTruthy();
      });

      const req = httpMock.expectOne(r => r.headers.has('Luckins'));
      expect(req.request.headers.get('Luckins')).toEqual('CustomerIdentifier 94940055004600E4989D000059DF01070007B70037AAD559 ClientIPAddress 10.0.75.1');

      expect(req.request.method).toEqual('GET');

      req.flush({ hello: 'world' });
      httpMock.verify();
    }
  ));

  it('should throw an error', inject(
    [LuckinshttpclientService, HttpTestingController],
    (http: LuckinshttpclientService, httpMock: HttpTestingController) => {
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
