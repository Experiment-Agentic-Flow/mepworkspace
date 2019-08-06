import { LuckinsHttpClientService, HTTP_LUCKINS_INTERCEPTORS } from './../handler/luckinshttpclientservice';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed, inject } from '@angular/core/testing';

import { HttpluckinsinterceptService } from './httpluckinsintercept.service';
import { HttpErrorResponse } from '@angular/common/http';

describe('HttpluckinsinterceptService', () => {
   beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        HttpluckinsinterceptService,
        {
          provide: HTTP_LUCKINS_INTERCEPTORS,
          useClass: HttpluckinsinterceptService,
          multi: true
        }
      ]
    }));

  it('should be created', inject([HttpluckinsinterceptService], (service: HttpluckinsinterceptService) => {
    expect(service).toBeTruthy();
  }));

  it('should add luckins header', inject(
    [LuckinsHttpClientService, HttpTestingController],
    (http: LuckinsHttpClientService, httpMock: HttpTestingController) => {
      http.get('/data').subscribe(response => {
        expect(response).toBeTruthy();
      });

      const req = httpMock.expectOne(r => r.headers.has('Luckins'));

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
