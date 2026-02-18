import { HttpErrorResponse, HttpHandler, HttpRequest } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { throwError } from 'rxjs';
import { ApiMessage } from '@hcworkspace/fabui/shared/api-messages/model';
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
});
