import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { BulkEditFilterProviderService } from './bulkedit-filter-provider-service';
import { BulkEditFacade } from '../..';
import { WebViewService } from '../../../../../common/data-access/src/lib/web-view-service';

describe('BulkEditFilterProviderService', () => {
  let service: BulkEditFilterProviderService;
  let mockWebViewService: jest.Mocked<WebViewService>;
  let mockBulkEditFacade: jest.Mocked<BulkEditFacade>;
  let queryParamsSubject: Subject<any>;

  beforeEach(() => {
    jest.resetAllMocks();

    mockWebViewService = {
      postMessage: jest.fn(),
      webViewMessage: new Subject(),
    } as unknown as jest.Mocked<WebViewService>;

    mockBulkEditFacade = {
      waitForFilter: jest.fn(),
      waitForFilterCompleted: jest.fn(),
    } as unknown as jest.Mocked<BulkEditFacade>;

    queryParamsSubject = new Subject();

    TestBed.configureTestingModule({
      providers: [
        BulkEditFilterProviderService,
        { provide: WebViewService, useValue: mockWebViewService },
        { provide: BulkEditFacade, useValue: mockBulkEditFacade },
        {
          provide: ActivatedRoute,
          useValue: {
            queryParams: queryParamsSubject.asObservable(),
          },
        },
      ],
    });

    service = TestBed.inject(BulkEditFilterProviderService);
  });

  afterEach(() => {
    service['webViewSubscription']?.unsubscribe();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('constructor', () => {
    it('should set shouldWaitForFilter to true when waitForFilter query param is true', () => {
      queryParamsSubject.next({ waitForFilter: 'true' });
      expect(service.shouldWaitForFilter).toBe(true);
    });

    it('should set shouldWaitForFilter to false when waitForFilter query param is not true', () => {
      queryParamsSubject.next({ waitForFilter: 'false' });
      expect(service.shouldWaitForFilter).toBe(false);
    });

    it('should not call waitForFilter or subscribeToFilterProvider when query params change', () => {
      const subscribeToFilterProviderSpy = jest.spyOn(service, 'subscribeToFilterProvider');
      queryParamsSubject.next({ waitForFilter: 'false' });

      expect(service.shouldWaitForFilter).toBe(false);
      expect(mockBulkEditFacade.waitForFilter).not.toHaveBeenCalled();
      expect(subscribeToFilterProviderSpy).not.toHaveBeenCalled();
    });
  });

  describe('requestFilter', () => {
    it('should reset state, dispatch waitForFilter, subscribe and post message when shouldWaitForFilter is true', () => {
      service.shouldWaitForFilter = true;
      const filterBehaviorSubjectSpy = jest.spyOn(service['filterBehaviorSubject'], 'next');
      const subscribeToFilterProviderSpy = jest.spyOn(service, 'subscribeToFilterProvider');

      service.requestFilter('test-discriminator');

      expect(filterBehaviorSubjectSpy).toHaveBeenCalledWith(undefined);
      expect(mockBulkEditFacade.waitForFilter).toHaveBeenCalled();
      expect(subscribeToFilterProviderSpy).toHaveBeenCalled();
      expect(mockWebViewService.postMessage).toHaveBeenCalledWith({
        type: 'getfilter',
        data: 'test-discriminator',
      });
    });

    it('should do nothing when shouldWaitForFilter is false', () => {
      service.shouldWaitForFilter = false;

      service.requestFilter('test-discriminator');

      expect(mockBulkEditFacade.waitForFilter).not.toHaveBeenCalled();
      expect(mockWebViewService.postMessage).not.toHaveBeenCalled();
    });
  });

  describe('subscribeToFilterProvider', () => {
    it('should call waitForFilterCompleted and emit filter data when providefilter message is received', () => {
      service.shouldWaitForFilter = true;
      const filterData = { key: 'value' };
      const filterBehaviorSubjectSpy = jest.spyOn(service['filterBehaviorSubject'], 'next');

      service.subscribeToFilterProvider();
      (mockWebViewService.webViewMessage as Subject<any>).next({
        type: 'providefilter',
        data: filterData,
      });

      expect(mockBulkEditFacade.waitForFilterCompleted).toHaveBeenCalled();
      expect(filterBehaviorSubjectSpy).toHaveBeenCalledWith(filterData);
    });

    it('should ignore messages that are not of type providefilter', () => {
      service.shouldWaitForFilter = true;
      const filterBehaviorSubjectSpy = jest.spyOn(service['filterBehaviorSubject'], 'next');

      service.subscribeToFilterProvider();
      (mockWebViewService.webViewMessage as Subject<any>).next({
        type: 'othermessage',
        data: {},
      });

      expect(mockBulkEditFacade.waitForFilterCompleted).not.toHaveBeenCalled();
      expect(filterBehaviorSubjectSpy).not.toHaveBeenCalled();
    });

    it('should not subscribe to webViewMessage when shouldWaitForFilter is false', () => {
      service.shouldWaitForFilter = false;
      const webViewMessageSpy = jest.spyOn(mockWebViewService.webViewMessage, 'subscribe');

      service.subscribeToFilterProvider();

      expect(webViewMessageSpy).not.toHaveBeenCalled();
    });
  });
});