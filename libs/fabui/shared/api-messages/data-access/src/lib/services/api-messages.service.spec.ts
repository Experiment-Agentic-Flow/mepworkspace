import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ApiMessage } from '@hcworkspace/fabui/shared/api-messages/models';
import { ApiMessagesFacade } from '../+state/api-messages.facade';
import { withApiMessagesContext } from '../config/api-messages.context';
import { ApiMessagesDataAccessConfig } from '../config/api-messages.config';
import { ApiMessagesService } from './api-messages.service';

describe('ApiMessagesService', () => {
  let service: ApiMessagesService;
  let config: ApiMessagesDataAccessConfig;
  let facade: ApiMessagesFacade;

  beforeEach(() => {
    config = new ApiMessagesDataAccessConfig();
    config.defaultContext = 'default';
    config.handlers = [
      {
        match: () => true,
        delivery: 'modal',
        requireConfirmation: true,
        confirmText: 'Confirm',
      },
    ];

    facade = new ApiMessagesFacade();

    TestBed.configureTestingModule({
      providers: [
        { provide: ApiMessagesDataAccessConfig, useValue: config },
        { provide: ApiMessagesFacade, useValue: facade },
      ],
    });

    service = TestBed.inject(ApiMessagesService);
  });

  it('publishes normalized messages', () => {
    const publishSpy = jest.spyOn(facade, 'publish');
    const message: ApiMessage = {
      id: '1',
      kind: 'error',
      message: 'Oops',
      createdAt: 1,
      source: 'app',
    };

    service.publish(message);

    expect(publishSpy).toHaveBeenCalledTimes(1);
    const published = publishSpy.mock.calls[0][0] as ApiMessage;
    expect(published.context).toBe('default');
    expect(published.options?.delivery).toBe('modal');
    expect(published.options?.requireConfirmation).toBe(true);
    expect(published.options?.confirmText).toBe('Confirm');
  });

  it('skips publish when dedupe key already exists', () => {
    const publishSpy = jest.spyOn(facade, 'publish');
    jest.spyOn(facade, 'hasDedupeKey').mockReturnValue(true);

    service.publish({
      id: '1',
      kind: 'info',
      message: 'Hello',
      createdAt: 1,
      source: 'app',
      options: {
        dedupeKey: 'key-1',
      },
    });

    expect(publishSpy).not.toHaveBeenCalled();
  });

  it('skips publish when no handler is available', () => {
    const publishSpy = jest.spyOn(facade, 'publish');
    config.handlers = [];
    config.defaultHandler = null as unknown as ApiMessagesDataAccessConfig['defaultHandler'];

    service.publish({
      id: '1',
      kind: 'info',
      message: 'Hello',
      createdAt: 1,
      source: 'app',
    });

    expect(publishSpy).not.toHaveBeenCalled();
  });

  it('publishes kind with generated id and handler overrides', () => {
    const publishSpy = jest.spyOn(facade, 'publish');

    service.publishKind('success', 'Done', 'Title', { toastDurationMs: 2000 });

    const published = publishSpy.mock.calls[0][0] as ApiMessage;
    expect(published.kind).toBe('success');
    expect(published.title).toBe('Title');
    expect(published.message).toBe('Done');
    expect(published.options?.delivery).toBe('modal');
    expect(published.options?.toastDurationMs).toBe(2000);
  });

  it('returns null for ignored statuses', () => {
    config.ignoreStatuses = [401];

    const request = new HttpRequest('GET', '/api/test');
    const error = new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' });

    expect(service.fromHttpError(error, request)).toBeNull();
  });

  it('returns null for ignored urls', () => {
    config.ignoreUrls = ['ignored-path', /skip/];

    const request = new HttpRequest('GET', '/api/ignored-path/42');
    const error = new HttpErrorResponse({ status: 500, statusText: 'Server Error' });

    expect(service.fromHttpError(error, request)).toBeNull();
  });

  it('returns null for ignored urls matched by regex', () => {
    config.ignoreUrls = [/skip/];

    const request = new HttpRequest('GET', '/api/skip/42');
    const error = new HttpErrorResponse({ status: 500, statusText: 'Server Error' });

    expect(service.fromHttpError(error, request)).toBeNull();
  });

  it('uses the custom mapper when provided', () => {
    const mapped: ApiMessage = {
      id: 'mapped',
      kind: 'error',
      message: 'Mapped error',
      createdAt: 1,
      source: 'http',
    };

    config.mapHttpError = jest.fn().mockReturnValue(mapped);

    const request = new HttpRequest('GET', '/api/test');
    const error = new HttpErrorResponse({ status: 500, statusText: 'Server Error' });

    expect(service.fromHttpError(error, request)).toBe(mapped);
  });

  it('builds a message from validation errors', () => {
    const request = new HttpRequest('POST', '/api/test', null, {
      context: withApiMessagesContext('context-1'),
    });
    const error = new HttpErrorResponse({
      status: 400,
      statusText: 'Bad Request',
      error: {
        title: 'Validation failed',
        detail: 'Invalid data',
        errors: {
          name: ['Name is required'],
        },
      },
    });

    const result = service.fromHttpError(error, request);

    expect(result?.context).toBe('context-1');
    expect(result?.title).toBe('Validation failed');
    expect(result?.message).toBe('Invalid data');
    expect(result?.details).toEqual({ name: ['Name is required'] });
    expect(result?.statusCode).toBe(400);
  });

  it('uses the custom success mapper when provided', () => {
    const mapped: ApiMessage = {
      id: 'mapped-success',
      kind: 'success',
      message: 'Mapped success',
      createdAt: 1,
      source: 'http',
    };

    config.mapHttpSuccess = jest.fn().mockReturnValue(mapped);

    const request = new HttpRequest('GET', '/api/test');
    const response = new HttpResponse({ status: 200 });

    expect(service.fromHttpSuccess(response, request)).toBe(mapped);
  });

  it('returns null when no success mapper is configured', () => {
    const request = new HttpRequest('GET', '/api/test');
    const response = new HttpResponse({ status: 200 });

    expect(service.fromHttpSuccess(response, request)).toBeNull();
  });

  it('uses string payload and default context when no request context is set', () => {
    const request = new HttpRequest('GET', '/api/test');
    const error = new HttpErrorResponse({
      status: 503,
      statusText: 'Service Unavailable',
      error: 'Service down',
    });

    const result = service.fromHttpError(error, request);

    expect(result?.context).toBe('default');
    expect(result?.title).toBe('Service Unavailable');
    expect(result?.message).toBe('Service down');
  });

  it('falls back to error message when payload is not an object', () => {
    const request = new HttpRequest('GET', '/api/test');
    const error = new HttpErrorResponse({
      status: 502,
      statusText: 'Bad Gateway',
      error: 'gateway-error',
      url: '/api/test',
    });

    const result = service.fromHttpError(error, request);

    expect(result?.title).toBe('Bad Gateway');
    expect(result?.message).toBe('gateway-error');
  });

  it('filters non-array validation entries', () => {
    const request = new HttpRequest('POST', '/api/test', null, {
      context: withApiMessagesContext('context-2'),
    });
    const error = new HttpErrorResponse({
      status: 400,
      statusText: 'Bad Request',
      error: {
        title: 'Validation failed',
        errors: {
          name: ['Name is required'],
          extra: 'Not an array',
        },
      },
    });

    const result = service.fromHttpError(error, request);

    expect(result?.details).toEqual({ name: ['Name is required'] });
  });

  it('returns null details when no validation entries are arrays', () => {
    const request = new HttpRequest('POST', '/api/test');
    const error = new HttpErrorResponse({
      status: 400,
      statusText: 'Bad Request',
      error: {
        title: 'Validation failed',
        errors: {
          extra: 'Not an array',
        },
      },
    });

    const result = service.fromHttpError(error, request);

    expect(result?.details).toBeUndefined();
  });

  it('uses default handler when no handler matches and preserves options', () => {
    const publishSpy = jest.spyOn(facade, 'publish');
    config.handlers = [
      {
        match: () => false,
        delivery: 'modal',
      },
    ];
    config.defaultHandler = {
      match: () => true,
      delivery: 'toast',
    };

    service.publish({
      id: '1',
      kind: 'info',
      message: 'Hello',
      createdAt: 1,
      source: 'app',
      options: {
        requireConfirmation: true,
        confirmText: 'Continue',
      },
    });

    const published = publishSpy.mock.calls[0][0] as ApiMessage;
    expect(published.options?.delivery).toBe('toast');
    expect(published.options?.requireConfirmation).toBe(true);
    expect(published.options?.confirmText).toBe('Continue');
  });

  it('falls back to status text when payload is not shaped', () => {
    const request = new HttpRequest('GET', '/api/test');
    const error = new HttpErrorResponse({
      status: 500,
      statusText: 'Server Error',
      error: { foo: 'bar' },
    });

    const result = service.fromHttpError(error, request);

    expect(result?.title).toBe('Server Error');
    expect(result?.message).toContain('Http failure response');
  });
});
