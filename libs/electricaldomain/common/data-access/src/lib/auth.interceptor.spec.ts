import { HttpErrorResponse, HttpHandler, HttpRequest, HttpResponse } from '@angular/common/http';
import { firstValueFrom, of, throwError } from 'rxjs';
import { fakeAsync, tick } from '@angular/core/testing';
import {
  ElectricalDomainAuthInterceptor,
  shouldRetry,
} from './auth.interceptor';

describe('auth.interceptor retry policy', () => {
  it('should not retry 401 errors', (done) => {
    const error401 = new HttpErrorResponse({ status: 401 });

    shouldRetry('GET')(error401, 1).subscribe({
      next: () => done(new Error('401 should not schedule retry')),
      error: (err) => {
        expect(err.status).toBe(401);
        done();
      },
    });
  });

  it('should not retry non-idempotent methods', (done) => {
    const transientError = new HttpErrorResponse({ status: 503 });

    shouldRetry('POST')(transientError, 1).subscribe({
      next: () => done(new Error('POST should not schedule retry')),
      error: (err) => {
        expect(err.status).toBe(503);
        done();
      },
    });
  });

  it('should retry transient GET errors with backoff', fakeAsync(() => {
    const transientError = new HttpErrorResponse({ status: 503 });
    let emitted = false;

    shouldRetry('GET')(transientError, 2).subscribe(() => {
      emitted = true;
    });

    tick(1999);
    expect(emitted).toBe(false);

    tick(1);
    expect(emitted).toBe(true);
  }));
});

describe('ElectricalDomainAuthInterceptor', () => {
  it('should trigger token refresh immediately on 401 and retry once with new token', async () => {
    const authServiceMock = {
      getAccessToken: jest.fn().mockReturnValue('old-token'),
      requestExternalAccessToken: jest.fn(),
      tokenRefreshed$: of('new-token'),
    };

    const interceptor = new ElectricalDomainAuthInterceptor(authServiceMock as any);
    const req = new HttpRequest('GET', '/test');

    const next: HttpHandler = {
      handle: jest.fn((request: HttpRequest<any>) => {
        const authHeader = request.headers.get('Authorization');
        if (authHeader === 'Bearer new-token') {
          return of(new HttpResponse({ status: 200, body: { ok: true } }));
        }

        return throwError(() => new HttpErrorResponse({ status: 401 }));
      }),
    };

    const response = await firstValueFrom(interceptor.intercept(req, next));

    expect(response).toBeInstanceOf(HttpResponse);
    expect((response as HttpResponse<unknown>).status).toBe(200);
    expect(authServiceMock.requestExternalAccessToken).toHaveBeenCalledTimes(1);
    expect((next.handle as jest.Mock).mock.calls.length).toBe(2);
  });
});
