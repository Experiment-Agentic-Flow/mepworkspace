import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';

import { IMPORT_ITEMS_BASE_URI } from '@hcworkspace/shared/estimating/content/item-library/tokens';
import { ImportItemsService } from './import-items.service';

describe('ImportItemsService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ImportItemsService,
        { provide: IMPORT_ITEMS_BASE_URI, useFactory: () => 'http://importitems.service' },
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(ImportItemsService);
    expect(subject).toBeTruthy();
  });

  describe('startImport', () => {
    it('should call httpClient get with correct URL', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ImportItemsService);
      const importItemsBaseURI = TestBed.inject(IMPORT_ITEMS_BASE_URI);

      subject.startImport('requestId').subscribe();

      const expectedUrl = importItemsBaseURI + '/startImport';
      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual({ requestId: 'requestId' });
    });
  });

  describe('confirmImport', () => {
    it('should call httpClient get with correct URL', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ImportItemsService);
      const importItemsBaseURI = TestBed.inject(IMPORT_ITEMS_BASE_URI);

      subject.confirmImport('requestId').subscribe();

      const expectedUrl = importItemsBaseURI + '/confirmImport';
      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual({ requestId: 'requestId' });
    });
  });

  describe('cancelImport', () => {
    it('should call httpClient get with correct requestId', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ImportItemsService);
      const importItemsBaseURI = TestBed.inject(IMPORT_ITEMS_BASE_URI);

      subject.cancelImport('requestId').subscribe();

      const expectedUrl = importItemsBaseURI + '/cancelImport';
      const request = httpTestingController.expectOne(expectedUrl);
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual({ requestId: 'requestId' });
    });
  });
});
