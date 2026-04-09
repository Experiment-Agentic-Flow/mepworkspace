import { TestBed } from '@angular/core/testing';
import { BehaviorSubject, Subject } from 'rxjs';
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
    it('should set waitForFilter to true and subscribe to filter provider if query param is true', () => {
      const subscribeToFilterProviderSpy = jest.spyOn(service, 'subscribeToFilterProvider');
      queryParamsSubject.next({ waitForFilter: 'true' });

      expect(service['waitForFilter']).toBe(true);
      expect(mockBulkEditFacade.waitForFilter).toHaveBeenCalled();
      expect(subscribeToFilterProviderSpy).toHaveBeenCalled();
    });

    it('should not set waitForFilter or subscribe if query param is not true', () => {
      const subscribeToFilterProviderSpy = jest.spyOn(service, 'subscribeToFilterProvider');
      queryParamsSubject.next({ waitForFilter: 'false' });

      expect(service['waitForFilter']).toBe(false);
      expect(mockBulkEditFacade.waitForFilter).not.toHaveBeenCalled();
      expect(subscribeToFilterProviderSpy).not.toHaveBeenCalled();
    });
  });

  describe('requestFilter', () => {
    it('should send a getfilter message if waitForFilter is true', () => {
      service['waitForFilter'] = true;
      service.requestFilter('test-discriminator');

      expect(mockBulkEditFacade.waitForFilter).toHaveBeenCalled();
      expect(mockWebViewService.postMessage).toHaveBeenCalledWith({
        type: 'getfilter',
        data: 'test-discriminator',
      });
    });

    it('should not send a message if waitForFilter is false', () => {
      service['waitForFilter'] = false;
      service.requestFilter('test-discriminator');

      expect(mockBulkEditFacade.waitForFilter).not.toHaveBeenCalled();
      expect(mockWebViewService.postMessage).not.toHaveBeenCalled();
    });
  });

  describe('subscribeToFilterProvider', () => {
    it('should subscribe to webViewMessage and handle providefilter messages', () => {
      const filterData = { key: 'value' };
      const filterBehaviorSubjectSpy = jest.spyOn(service['filterBehaviorSubject'], 'next');
      service['waitForFilter'] = true;

      service.subscribeToFilterProvider();
      (mockWebViewService.webViewMessage as Subject<any>).next({
        type: 'providefilter',
        data: filterData,
      });

      expect(mockBulkEditFacade.waitForFilterCompleted).toHaveBeenCalled();
      expect(filterBehaviorSubjectSpy).toHaveBeenCalledWith(filterData);
    });

    it('should ignore messages that are not of type providefilter', () => {
      const filterBehaviorSubjectSpy = jest.spyOn(service['filterBehaviorSubject'], 'next');
      service['waitForFilter'] = true;

      service.subscribeToFilterProvider();
      (mockWebViewService.webViewMessage as Subject<any>).next({
        type: 'othermessage',
        data: {},
      });

      expect(mockBulkEditFacade.waitForFilterCompleted).not.toHaveBeenCalled();
      expect(filterBehaviorSubjectSpy).not.toHaveBeenCalled();
    });

    it('should not subscribe if waitForFilter is false', () => {
      const webViewMessageSpy = jest.spyOn(mockWebViewService.webViewMessage, 'subscribe');
      service['waitForFilter'] = false;

      service.subscribeToFilterProvider();

      expect(webViewMessageSpy).not.toHaveBeenCalled();
    });
  });
});