import { HttpErrorResponse, HttpHandler, HttpRequest, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { ApiMessage } from '@hcworkspace/fabui/shared/api-messages/models';
import { ApiMessagesInterceptor } from './api-messages-interceptor.service';
import { ApiMessagesService } from './api-messages.service';

describe('ApiMessagesInterceptor', () => {
  it('publishes mapped messages and rethrows errors', (done) => {
    const mapped: ApiMessage = {
      id: 'mapped',
      kind: 'error',
      message: 'Mapped error',
      createdAt: 1,
      source: 'http',
    };

    const apiMessagesService = {
      fromHttpError: jest.fn().mockReturnValue(mapped),
      fromHttpSuccess: jest.fn().mockReturnValue(null),
      publish: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ApiMessagesInterceptor,
        { provide: ApiMessagesService, useValue: apiMessagesService },
      ],
    });

    const interceptor = TestBed.inject(ApiMessagesInterceptor);
    const request = new HttpRequest('GET', '/api/test');
    const error = new HttpErrorResponse({ status: 500, statusText: 'Server Error' });
    const handler: HttpHandler = {
      handle: () => throwError(() => error),
    };

    interceptor.intercept(request, handler).subscribe({
      error: (err) => {
        expect(apiMessagesService.fromHttpError).toHaveBeenCalledWith(error, request);
        expect(apiMessagesService.publish).toHaveBeenCalledWith(mapped);
        expect(err).toBe(error);
        done();
      },
    });
  });

  it('does not publish when no message is mapped', (done) => {
    const apiMessagesService = {
      fromHttpError: jest.fn().mockReturnValue(null),
      fromHttpSuccess: jest.fn().mockReturnValue(null),
      publish: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ApiMessagesInterceptor,
        { provide: ApiMessagesService, useValue: apiMessagesService },
      ],
    });

    const interceptor = TestBed.inject(ApiMessagesInterceptor);
    const request = new HttpRequest('GET', '/api/test');
    const error = new HttpErrorResponse({ status: 404, statusText: 'Not Found' });
    const handler: HttpHandler = {
      handle: () => throwError(() => error),
    };

    interceptor.intercept(request, handler).subscribe({
      error: () => {
        expect(apiMessagesService.fromHttpError).toHaveBeenCalledWith(error, request);
        expect(apiMessagesService.publish).not.toHaveBeenCalled();
        done();
      },
    });
  });

  it('publishes mapped success messages', (done) => {
    const mapped: ApiMessage = {
      id: 'mapped-success',
      kind: 'success',
      message: 'Mapped success',
      createdAt: 1,
      source: 'http',
    };

    const apiMessagesService = {
      fromHttpError: jest.fn().mockReturnValue(null),
      fromHttpSuccess: jest.fn().mockReturnValue(mapped),
      publish: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ApiMessagesInterceptor,
        { provide: ApiMessagesService, useValue: apiMessagesService },
      ],
    });

    const interceptor = TestBed.inject(ApiMessagesInterceptor);
    const request = new HttpRequest('POST', '/api/test');
    const response = new HttpResponse({ status: 201 });
    const handler: HttpHandler = {
      handle: () => of(response),
    };

    interceptor.intercept(request, handler).subscribe({
      next: (event) => {
        if (event instanceof HttpResponse) {
          expect(apiMessagesService.fromHttpSuccess).toHaveBeenCalledWith(response, request);
          expect(apiMessagesService.publish).toHaveBeenCalledWith(mapped);
          done();
        }
      },
      error: done,
    });
  });

  it('does not publish success when no message is mapped', (done) => {
    const apiMessagesService = {
      fromHttpError: jest.fn().mockReturnValue(null),
      fromHttpSuccess: jest.fn().mockReturnValue(null),
      publish: jest.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        ApiMessagesInterceptor,
        { provide: ApiMessagesService, useValue: apiMessagesService },
      ],
    });

    const interceptor = TestBed.inject(ApiMessagesInterceptor);
    const request = new HttpRequest('GET', '/api/test');
    const response = new HttpResponse({ status: 200 });
    const handler: HttpHandler = {
      handle: () => of(response),
    };

    interceptor.intercept(request, handler).subscribe({
      next: (event) => {
        if (event instanceof HttpResponse) {
          expect(apiMessagesService.fromHttpSuccess).toHaveBeenCalledWith(response, request);
          expect(apiMessagesService.publish).not.toHaveBeenCalled();
          done();
        }
      },
      error: done,
    });
  });
});
