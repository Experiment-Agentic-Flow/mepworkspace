import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { ActivatedRoute } from '@angular/router';
import { BulkEditExtraInfoProviderService } from './bulkedit-extraInfo-provider-service';
import { BulkEditFacade } from '../..';
import { WebViewService } from '../../../../../common/data-access/src/lib/web-view-service';
import { BulkEditExtraInfo } from '../+state/bulkedit.models';

describe('BulkEditExtraInfoProviderService', () => {
  let subject: BulkEditExtraInfoProviderService;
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
      updateExtraInfo: jest.fn(),
    } as unknown as jest.Mocked<BulkEditFacade>;

    queryParamsSubject = new Subject();

    TestBed.configureTestingModule({
      providers: [
        BulkEditExtraInfoProviderService,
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

    subject = TestBed.inject(BulkEditExtraInfoProviderService);
  });

  afterEach(() => {
    subject['webViewSubscription']?.unsubscribe();
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  describe('constructor', () => {
    it('should set shouldWaitForExtraInfo to true and subscribe when query param is true', () => {
      // Arrange
      const subscribeSpy = jest.spyOn(subject, 'subscribeToExtraInfoProvider');

      // Act
      queryParamsSubject.next({ waitForExtraInfo: 'true' });

      // Assert
      expect(subject.shouldWaitForExtraInfo).toBe(true);
      expect(subscribeSpy).toHaveBeenCalled();
    });

    it('should set shouldWaitForExtraInfo to false when query param is not true', () => {
      // Arrange
      const subscribeSpy = jest.spyOn(subject, 'subscribeToExtraInfoProvider');

      // Act
      queryParamsSubject.next({ waitForExtraInfo: 'false' });

      // Assert
      expect(subject.shouldWaitForExtraInfo).toBe(false);
      expect(subscribeSpy).not.toHaveBeenCalled();
    });

    it('should set shouldWaitForExtraInfo to false when query param is absent', () => {
      // Act
      queryParamsSubject.next({});

      // Assert
      expect(subject.shouldWaitForExtraInfo).toBe(false);
    });

    it('should update shouldWaitForExtraInfo when query params change', () => {
      // Act & Assert
      queryParamsSubject.next({ waitForExtraInfo: 'true' });
      expect(subject.shouldWaitForExtraInfo).toBe(true);

      queryParamsSubject.next({ waitForExtraInfo: 'false' });
      expect(subject.shouldWaitForExtraInfo).toBe(false);
    });
  });

  describe('requestExtraInfo', () => {
    it('should post a getextrainfo message with the discriminator when shouldWaitForExtraInfo is true', () => {
      // Arrange
      subject.shouldWaitForExtraInfo = true;

      // Act
      subject.requestExtraInfo('cable');

      // Assert
      expect(mockWebViewService.postMessage).toHaveBeenCalledWith({
        type: 'getextrainfo',
        data: 'cable',
      });
    });

    it('should not post a message when shouldWaitForExtraInfo is false', () => {
      // Arrange
      subject.shouldWaitForExtraInfo = false;

      // Act
      subject.requestExtraInfo('cable');

      // Assert
      expect(mockWebViewService.postMessage).not.toHaveBeenCalled();
    });
  });

  describe('subscribeToExtraInfoProvider', () => {
    it('should not subscribe when shouldWaitForExtraInfo is false', () => {
      // Arrange
      subject.shouldWaitForExtraInfo = false;

      // Act
      subject.subscribeToExtraInfoProvider();
      (mockWebViewService.webViewMessage as Subject<any>).next({
        type: 'provideextrainfo',
        data: { extraInfo: { Columns: [] } },
      });

      // Assert
      expect(mockBulkEditFacade.updateExtraInfo).not.toHaveBeenCalled();
    });

    it('should handle provideextrainfo messages and update the facade', () => {
      // Arrange
      subject.shouldWaitForExtraInfo = true;

      // Act
      subject.subscribeToExtraInfoProvider();
      (mockWebViewService.webViewMessage as Subject<any>).next({
        type: 'provideextrainfo',
        data: { extraInfo: { columns: [{ name: 'col1', caption: 'Column 1', columnIndex: 0, width: 100, values: { 'row1': 'val1' } }] } },
      });

      // Assert
      expect(mockBulkEditFacade.updateExtraInfo).toHaveBeenCalledWith({
        columns: [{ name: 'col1', caption: 'Column 1', columnIndex: 0, width: 100, values: { 'row1': 'val1' } }],
      });
    });

    it('should handle provideextrainfo messages case-insensitively', () => {
      // Arrange
      subject.shouldWaitForExtraInfo = true;

      // Act
      subject.subscribeToExtraInfoProvider();
      (mockWebViewService.webViewMessage as Subject<any>).next({
        type: 'ProvideExtraInfo',
        data: { extraInfo: { columns: [] } },
      });

      // Assert
      expect(mockBulkEditFacade.updateExtraInfo).toHaveBeenCalledWith({ columns: [] });
    });

    it('should normalize PascalCase properties from incoming extra info data', () => {
      // Arrange
      subject.shouldWaitForExtraInfo = true;

      // Act
      subject.subscribeToExtraInfoProvider();
      (mockWebViewService.webViewMessage as Subject<any>).next({
        type: 'provideextrainfo',
        data: {
          ExtraInfo: {
            Columns: [
              { Name: 'col1', Caption: 'Column 1', ColumnIndex: 0, Width: 120, Values: { 'row1': 'val1' } },
            ],
          },
        },
      });

      // Assert
      expect(mockBulkEditFacade.updateExtraInfo).toHaveBeenCalledWith({
        columns: [
          { name: 'col1', caption: 'Column 1', columnIndex: 0, width: 120, values: { 'row1': 'val1' } },
        ],
      });
    });

    it('should handle empty extra info payload gracefully', () => {
      // Arrange
      subject.shouldWaitForExtraInfo = true;

      // Act
      subject.subscribeToExtraInfoProvider();
      (mockWebViewService.webViewMessage as Subject<any>).next({
        type: 'provideextrainfo',
        data: { extraInfo: null },
      });

      // Assert
      expect(mockBulkEditFacade.updateExtraInfo).toHaveBeenCalledWith({});
    });

    it('should ignore messages that are not of type provideextrainfo', () => {
      // Arrange
      subject.shouldWaitForExtraInfo = true;

      // Act
      subject.subscribeToExtraInfoProvider();
      (mockWebViewService.webViewMessage as Subject<any>).next({
        type: 'othermessage',
        data: {},
      });

      // Assert
      expect(mockBulkEditFacade.updateExtraInfo).not.toHaveBeenCalled();
    });

    it('should unsubscribe from previous subscription when called again', () => {
      // Arrange
      subject.shouldWaitForExtraInfo = true;
      subject.subscribeToExtraInfoProvider();
      const firstSubscription = subject['webViewSubscription']!;
      const unsubscribeSpy = jest.spyOn(firstSubscription, 'unsubscribe');

      // Act
      subject.subscribeToExtraInfoProvider();

      // Assert
      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  describe('extraInfo$', () => {
    it('should emit undefined initially', (done) => {
      // Act & Assert
      subject.extraInfo$.subscribe((value) => {
        expect(value).toBeUndefined();
        done();
      });
    });
  });
});
