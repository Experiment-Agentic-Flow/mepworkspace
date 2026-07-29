import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MockService } from 'ng-mocks';
import DataSource from 'devextreme/data/data_source';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@jsverse/transloco';
import { EstimateAssembliesDataSourceBuilderService } from './estimate-assemblies-datasource-builder.service';
import { featureScopeName } from '../transloco.scope';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

describe('EstimateAssembliesDataSourceBuilderService', () => {
  const baseUrlMock = 'http://mock-api.com';
  let httpController: HttpTestingController;
  let estimatesApiMock: EstimatesApi;
  let toastServiceMock: MepToastService;
  let translocoServiceMock: TranslocoService;

  beforeEach(() => {
    jest.resetAllMocks();
    estimatesApiMock = MockService(EstimatesApi, { selectedEstimateId: signal('') });
    toastServiceMock = { error: jest.fn() } as any;
    translocoServiceMock = { translate: jest.fn() } as any;

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        EstimateAssembliesDataSourceBuilderService,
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
      const subject = TestBed.inject(EstimateAssembliesDataSourceBuilderService);

      const result = subject.getDataSource();

      expect(result).toBeInstanceOf(DataSource);
    });

    it('should apply a Catalog.EstimateAssembly filter', () => {
      const subject = TestBed.inject(EstimateAssembliesDataSourceBuilderService);

      const result = subject.getDataSource();

      expect(result.filter()).toEqual(['catalog', '=', Catalog.EstimateAssembly]);
    });

    it('should configure the store with id as the key field', () => {
      const subject = TestBed.inject(EstimateAssembliesDataSourceBuilderService);

      const result = subject.getDataSource();
      const store = result.store() as any;

      expect(store.key()).toBe('id');
    });
  });

  describe('load', () => {
    it('should GET assemblies for the selected estimate with DX query params', () => {
      estimatesApiMock.selectedEstimateId = signal('estimate-123');

      const subject = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      const dataSource = subject.getDataSource();

      // Act
      dataSource.load();

      const req = httpController.expectOne((r) => r.url === `${baseUrlMock}/v1/estimate-123/assemblies`);
      expect(req.request.method).toBe('GET');
      req.flush({ data: [], totalCount: 0 });
    });

    it('should pass DX load options as query parameters', () => {
      estimatesApiMock.selectedEstimateId = signal('estimate-123');

      const subject = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      const store = subject.getDataSource().store() as any;

      store.load({ skip: 10, take: 20 });

      const req = httpController.expectOne(
        (r) => r.url === `${baseUrlMock}/v1/estimate-123/assemblies` && r.params.has('skip')
      );
      expect(req.request.params.get('skip')).toBe('10');
      expect(req.request.params.get('take')).toBe('20');
      req.flush({ data: [], totalCount: 0 });
    });

    it('should return data from the server response', async () => {
      estimatesApiMock.selectedEstimateId = signal('estimate-123');
      const mockData = {
        data: [
          { id: 'asm-1', itemDescription: 'Assembly 1' },
          { id: 'asm-2', itemDescription: 'Assembly 2' },
        ],
        totalCount: 2,
      };

      const subject = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      const store = subject.getDataSource().store() as any;
      const loadPromise = store.load({});

      const req = httpController.expectOne((r) => r.url === `${baseUrlMock}/v1/estimate-123/assemblies`);
      req.flush(mockData);

      const result = await loadPromise;
      expect(result).toEqual(mockData);
    });

    it('should call toastService.error with the error message on load failure', async () => {
      estimatesApiMock.selectedEstimateId = signal('estimate-123');
      const subject = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      const store = subject.getDataSource().store() as any;

      const loadPromise = store.load({});

      const req = httpController.expectOne((r) => r.url === `${baseUrlMock}/v1/estimate-123/assemblies`);
      req.flush({ message: 'Load failed' }, { status: 500, statusText: 'Internal Server Error' });

      await expect(loadPromise).rejects.toThrow();
      expect(toastServiceMock.error).toHaveBeenCalledWith(expect.stringContaining('500'));
    });

    it('should rethrow the error after displaying toast on load failure', async () => {
      estimatesApiMock.selectedEstimateId = signal('estimate-123');
      const subject = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      const store = subject.getDataSource().store() as any;

      const loadPromise = store.load({});

      const req = httpController.expectOne((r) => r.url === `${baseUrlMock}/v1/estimate-123/assemblies`);
      req.flush({ message: 'Load failed' }, { status: 500, statusText: 'Internal Server Error' });

      await expect(loadPromise).rejects.toThrow();
    });
  });

  describe('update', () => {
    const setupSubject = (estimateId: string) => {
      estimatesApiMock.selectedEstimateId = signal(estimateId);
      const subject = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      return subject;
    };

    it('should PUT to the properties endpoint when updating a field', () => {
      const subject = setupSubject('estimate-123');
      const store = subject.getDataSource().store() as any;

      store.update({ itemId: 'item-1', sizeString: 'size-1' }, { itemDescription: 'Updated Assembly' });

      const req = httpController.expectOne(`${baseUrlMock}/v1/estimate-123/assemblies/properties`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual({ itemId: 'item-1', itemDescription: 'Updated Assembly' });
      req.flush({});
    });

    it('should include the itemId from the key in the request payload', () => {
      const subject = setupSubject('estimate-456');
      const store = subject.getDataSource().store() as any;

      store.update({ itemId: 'assembly-99', sizeString: 'size-2' }, { quantity: 10 });

      const req = httpController.expectOne(`${baseUrlMock}/v1/estimate-456/assemblies/properties`);
      expect(req.request.body).toEqual({ itemId: 'assembly-99', quantity: 10 });
      req.flush({});
    });

    it.each([['itemDescription', 'New Description']])(
      'should handle updating %s field with value %p',
      (field, value) => {
        const subject = setupSubject('estimate-123');
        const store = subject.getDataSource().store() as any;

        store.update({ itemId: 'item-1', sizeString: 'size-1' }, { [field]: value });

        const req = httpController.expectOne(`${baseUrlMock}/v1/estimate-123/assemblies/properties`);
        expect(req.request.body).toEqual({ itemId: 'item-1', [field]: value });
        req.flush({});
      }
    );

    it('should call toastService.error with the translated message on update failure', async () => {
      estimatesApiMock.selectedEstimateId = signal('estimate-123');
      translocoServiceMock.translate = jest.fn().mockReturnValue('Change not saved');

      const subject = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      const store = subject.getDataSource().store() as any;
      const updatePromise = store.update({ itemId: 'item-1', sizeString: 'size-1' }, { itemDescription: 'Updated' });

      const req = httpController.expectOne(`${baseUrlMock}/v1/estimate-123/assemblies/properties`);
      req.flush({ message: 'Update failed' }, { status: 500, statusText: 'Internal Server Error' });

      await expect(updatePromise).rejects.toThrow();
      expect(translocoServiceMock.translate).toHaveBeenCalledWith(`${featureScopeName}.changeNotSavedMessage`);
      expect(toastServiceMock.error).toHaveBeenCalledWith('Change not saved');
    });

    it('should rethrow the error after displaying toast on update failure', async () => {
      estimatesApiMock.selectedEstimateId = signal('estimate-123');
      translocoServiceMock.translate = jest.fn().mockReturnValue('Change not saved');

      const subject = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      const store = subject.getDataSource().store() as any;
      const updatePromise = store.update({ itemId: 'item-1', sizeString: 'size-1' }, { quantity: 5 });

      const req = httpController.expectOne(`${baseUrlMock}/v1/estimate-123/assemblies/properties`);
      req.flush({ message: 'Update failed' }, { status: 400, statusText: 'Bad Request' });

      await expect(updatePromise).rejects.toThrow();
    });

    it('should handle successful update and return the response', async () => {
      estimatesApiMock.selectedEstimateId = signal('estimate-123');
      const mockResponse = { success: true, itemId: 'item-1' };

      const subject = TestBed.inject(EstimateAssembliesDataSourceBuilderService);
      const store = subject.getDataSource().store() as any;
      const updatePromise = store.update({ itemId: 'item-1', sizeString: 'size-1' }, { itemDescription: 'Updated' });

      const req = httpController.expectOne(`${baseUrlMock}/v1/estimate-123/assemblies/properties`);
      req.flush(mockResponse);

      const result = await updatePromise;
      expect(result).toEqual(mockResponse);
      expect(toastServiceMock.error).not.toHaveBeenCalled();
    });
  });
});
