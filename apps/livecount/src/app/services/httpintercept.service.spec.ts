import { HttpHandler, HttpHeaders, HttpRequest } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { mepAuthenticateFacadeStub } from 'apps/livecount/stubs/servicesStubs';
import { Observable, of } from 'rxjs';
import { HttpInterceptService } from './httpintercept.service';

describe('HttpInterceptService', () => {
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let emitToken: (token: string) => void;
  let next: HttpHandler;

  beforeEach(() => {
    next = {
      handle: jasmine.createSpy('handle').and.callFake(() => of({})),
    };

    mepAuthenticateFacade = Object.assign({}, mepAuthenticateFacadeStub);
    mepAuthenticateFacade.token$ = new Observable((subscriber) => {
      emitToken = (token) => {
        subscriber.next(token);
      };
      return () => {
        emitToken = null;
      };
    });

    TestBed.configureTestingModule({
      providers: [HttpInterceptService, { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade }],
    });
  });

  describe('intercept', () => {
    describe('if skipIntercept header exists', () => {
      it('should NOT set an Authorization header value', () => {
        const request = new HttpRequest('GET', 'testUri', {
          headers: new HttpHeaders().set('skipIntercept', 'true'),
        });

        const subject = TestBed.inject(HttpInterceptService);
        emitToken('someOtherValue');
        subject.intercept(request, next);

        const finalRequest: HttpRequest<unknown> = (next.handle as jasmine.Spy).calls.mostRecent().args[0];
        expect(finalRequest.headers.get('skipIntercept')).toBeFalsy();
        expect(finalRequest.headers.get('Authorization')).toBeFalsy();
      });
    });

    describe('if Authorization header already exists', () => {
      it('should NOT replace an existing Authorization header value', () => {
        const existingValue = `Bearer existingAccessToken`;
        const request = new HttpRequest('GET', 'testUri', {
          headers: new HttpHeaders().set('Authorization', existingValue),
        });

        const subject = TestBed.inject(HttpInterceptService);
        emitToken('someOtherValue');
        subject.intercept(request, next);

        const finalRequest: HttpRequest<unknown> = (next.handle as jasmine.Spy).calls.mostRecent().args[0];
        expect(finalRequest.headers.get('Authorization')).toBe(existingValue);
      });
    });

    describe('if Authorization header does not already exist', () => {
      it('should NOT attempt to set an Authorization header value, if no mep token exists', () => {
        const request = new HttpRequest('GET', 'testUri');

        const subject = TestBed.inject(HttpInterceptService);
        subject.intercept(request, next);

        const finalRequest: HttpRequest<unknown> = (next.handle as jasmine.Spy).calls.mostRecent().args[0];
        expect(finalRequest.headers.has('Authorization')).toBe(false);
      });

      it('should set an Authorization header value, if mep token exists', () => {
        const request = new HttpRequest('GET', 'testUri');

        const subject = TestBed.inject(HttpInterceptService);
        const tokenValue = 'mepTokenValue';
        emitToken(tokenValue);
        subject.intercept(request, next);

        const finalRequest: HttpRequest<unknown> = (next.handle as jasmine.Spy).calls.mostRecent().args[0];
        expect(finalRequest.headers.get('Authorization')).toBe(`Bearer ${tokenValue}`);
      });

      it('should set an Authorization header value using the latest mep token', () => {
        const request = new HttpRequest('GET', 'testUri');

        const subject = TestBed.inject(HttpInterceptService);

        const tokenValue1 = 'someMepTokenValue';
        emitToken(tokenValue1);
        subject.intercept(request, next);
        const finalRequest1: HttpRequest<unknown> = (next.handle as jasmine.Spy).calls.mostRecent().args[0];
        expect(finalRequest1.headers.get('Authorization')).toBe(`Bearer ${tokenValue1}`);

        // no new token emitted, should continue using the previous one
        subject.intercept(request, next);
        const finalRequest2: HttpRequest<unknown> = (next.handle as jasmine.Spy).calls.mostRecent().args[0];
        expect(finalRequest2.headers.get('Authorization')).toBe(`Bearer ${tokenValue1}`);

        const tokenValue2 = 'anotherMepTokenValue';
        emitToken(tokenValue2);
        subject.intercept(request, next);
        const finalRequest3: HttpRequest<unknown> = (next.handle as jasmine.Spy).calls.mostRecent().args[0];
        expect(finalRequest3.headers.get('Authorization')).toBe(`Bearer ${tokenValue2}`);
      });
    });
  });
});
