import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ContentCatalog } from '@hcworkspace/hcui/takeoff/core/model';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MockService } from 'ng-mocks';
import DataSource from 'devextreme/data/data_source';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { CustomItemDataSourceBuilderService } from './custom-item-datasource-builder.service';
import { featureScopeName } from '../transloco.scope';

describe('CustomItemDataSourceBuilderService', () => {
  const baseUrlMock = 'http://mock-api.com';
  let httpController: HttpTestingController;
  let estimatesApiMock: EstimatesApi;
  let toastServiceMock: MepToastService;
  let translocoServiceMock: TranslocoService

  beforeEach(() => {
    jest.resetAllMocks();
    estimatesApiMock = MockService(EstimatesApi, { selectedEstimateId: signal('') });
    toastServiceMock = { error: jest.fn() } as any;
    translocoServiceMock = { translate: jest.fn() } as any;

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        CustomItemDataSourceBuilderService,
        { provide: ESTIMATE_LINE_ITEM_BASE_URI, useValue: baseUrlMock },
        { provide: EstimatesApi, useValue: estimatesApiMock },
        { provide: MepToastService, useValue: toastServiceMock },
        { provide: TranslocoService, useValue: translocoServiceMock },
      ],
    });
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpController.verify();
  });

  describe('getDataSource()', () => {
    it('should return a DataSource instance', () => {
      const subject = TestBed.inject(CustomItemDataSourceBuilderService);

      const result = subject.getDataSource();

      expect(result).toBeInstanceOf(DataSource);
    });

    it('should apply a ContentCatalog.Custom filter', () => {
      const subject = TestBed.inject(CustomItemDataSourceBuilderService);

      const result = subject.getDataSource();

      expect(result.filter()).toEqual(['catalog', '=', ContentCatalog.Custom]);
    });
  });

  describe('load', () => {
    it('should GET components for the selected estimate with DX query params', () => {
      estimatesApiMock.selectedEstimateId = signal('estimate-123');

      const subject = TestBed.inject(CustomItemDataSourceBuilderService);
      const dataSource = subject.getDataSource();

      // Act
      dataSource.load();

      const req = httpController.expectOne((r) => r.url === `${baseUrlMock}/v1/estimate-123/components`);
      expect(req.request.method).toBe('GET');
      req.flush({ data: [], totalCount: 0 });
    });

    it('should call toastService.error with the error message on load failure', async () => {
      estimatesApiMock.selectedEstimateId = signal('estimate-123');
      const subject = TestBed.inject(CustomItemDataSourceBuilderService);
      const store = subject.getDataSource().store() as any;

      const loadPromise = store.load({});

      const req = httpController.expectOne((r) => r.url === `${baseUrlMock}/v1/estimate-123/components`);
      req.flush({ message: 'Load failed' }, { status: 500, statusText: 'Internal Server Error' });

      await expect(loadPromise).rejects.toThrow();
      expect(toastServiceMock.error).toHaveBeenCalledWith(
        expect.stringContaining('500')
      );
    });
  });

  describe('update', () => {
    const setupSubject = (estimateId: string) => {
      estimatesApiMock.selectedEstimateId = signal(estimateId);
      const subject = TestBed.inject(CustomItemDataSourceBuilderService);
      return subject;
    };

    it.each([
      ['unitPrice', 10.5],
      ['priceQuantity', 5],
    ])('should PUT to the pricing endpoint when field is %s', (field, value) => {
      const subject = setupSubject('estimate-123');
      const store = subject.getDataSource().store() as any;
      store.update({ itemId: 'item-1' }, { [field]: value });

      const req = httpController.expectOne(`${baseUrlMock}/v1/estimate-123/components/pricing`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual({ itemId: 'item-1', [field]: value });
      req.flush({});
    });

    it.each([
      ['labor', 0.5],
      ['laborQuantity', 1],
    ])('should PUT to the labor endpoint when field is %s', (field, value) => {
      const subject = setupSubject('estimate-123');
      const store = subject.getDataSource().store() as any;
      store.update({ itemId: 'item-1' }, { [field]: value });

      const req = httpController.expectOne(`${baseUrlMock}/v1/estimate-123/components/labor`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual({ itemId: 'item-1', [field]: value });
      req.flush({});
    });

    it('should PUT to the properties endpoint for any other field', () => {
      const subject = setupSubject('estimate-123');
      const store = subject.getDataSource().store() as any;
      store.update({ itemId: 'item-1' }, { itemDescription: 'Updated' });

      const req = httpController.expectOne(`${baseUrlMock}/v1/estimate-123/components/properties`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual({ itemId: 'item-1', itemDescription: 'Updated' });
      req.flush({});
    });

    it('should call toastService.error with the translated message on update failure', async () => {
      estimatesApiMock.selectedEstimateId = signal('estimate-123');
      translocoServiceMock.translate = jest.fn().mockReturnValue('Change not saved');

      const subject = TestBed.inject(CustomItemDataSourceBuilderService);
      const store = subject.getDataSource().store() as any;
      const updatePromise = store.update({ itemId: 'item-1' }, { itemDescription: 'Updated' });

      const req = httpController.expectOne(`${baseUrlMock}/v1/estimate-123/components/properties`);
      req.flush({ message: 'Update failed' }, { status: 500, statusText: 'Internal Server Error' });

      await expect(updatePromise).rejects.toThrow();
      expect(translocoServiceMock.translate).toHaveBeenCalledWith(`${featureScopeName}.changeNotSavedMessage`);
      expect(toastServiceMock.error).toHaveBeenCalledWith('Change not saved');
    });
  });
});
