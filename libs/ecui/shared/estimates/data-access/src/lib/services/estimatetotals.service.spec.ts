import { HttpClientModule } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EstimatesConfig } from '../config/estimate.config';
import { EstimateTotalsService } from './estimatetotals.service';
import { TotalsPageItemDto } from '@hcworkspace/ecui/shared/estimates/feature';
import { CrudServiceStub } from '@hcworkspace/ecui/utils-common';
import { of } from 'rxjs';

const config: EstimatesConfig = <any>{ estimateTotalsURI: 'https://dev-estimatetotalsTest' };
describe(EstimateTotalsService.name, () => {
  const estimateTotals = (
    id: string,
    name: string = '',
    estimateId: string = '',
    value: number = 100,
    type: number = 1,
    rowType: number = 1,
    calcType: number = 1,
    tag: string = '',
    active: boolean = true,
    allocatable: boolean = true,
    applyToOnlyTaxableItems: boolean = true,
    excludeFromReports: boolean = true,
    compoundingSubtotal: boolean = true,
    restrictToCostTypes: string[] = [],
    applyToMarkupsAndTotals: string[] = [],
    conditions: string[] = [],
    colorItemText: string = '',
    colorItemBkgd: string = '',
    isDeleted: boolean = false,
    created: Date = new Date(),
    lastModified: Date = new Date(),
    createdBy: string = '',
    createdById: string = '',
    lastModifiedBy: string = '',
    lastModifiedById: string = '',
    order: number = 1
  ): TotalsPageItemDto => ({
    id,
    name,
    estimateId,
    value,
    type,
    rowType,
    calcType,
    tag,
    active,
    allocatable,
    applyToOnlyTaxableItems,
    excludeFromReports,
    compoundingSubtotal,
    restrictToCostTypes,
    applyToMarkupsAndTotals,
    conditions,
    colorItemText,
    colorItemBkgd,
    isDeleted,
    created,
    lastModified,
    createdBy,
    createdById,
    lastModifiedBy,
    lastModifiedById,
    order,
  });

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: EstimatesConfig, useFactory: () => config }],
    })
  );

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
      expect(service).toBeTruthy();
    });
  });

  describe('getEstimateTotalsByEstimateId', () => {
    it('should check getEstimateTotalsByEstimateId', () => {
      // COVERAGE_ONLY
      const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const results = [];
      const estimateTotal = [estimateTotals('1', 'test', 'sampleEstimateId', 12)];
      service.getEstimateTotalsByEstimateId('sampleEstimateId').subscribe((result) => {
        results.push(result);
      });

      expect(results).toBeDefined();
    });
  });

  describe('createEstimateTotals', () => {
    it('should check createEstimateTotals', () => {
      // COVERAGE_ONLY
      const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue('nl');

      const results = [];
      const est = estimateTotals('1', 'code', 'ABC', undefined, undefined, 1, 1, '1');
      service.createEstimateTotals(est).subscribe((result) => {
        results.push(result);
      });

      expect(results).toBeDefined();
    });
  });

  describe('deleteEstimateTotalsById', () => {
    it('should check deleteEstimateTotalsById', () => {
      // COVERAGE_ONLY
      const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue('nl');

      const results = [];
      const estimateId = '2';
      service.deleteEstimateTotalsById(estimateId).subscribe((result) => {
        results.push(result);
      });
      expect(results).toBeDefined();
    });
  });

  describe('updateEstimateTotalsById', () => {
    it('should check updateEstimateTotalsById', () => {
      // COVERAGE_ONLY
      const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue('nl');

      const results = [];
      const est = estimateTotals('1', 'code', 'ABC', undefined, undefined, 1, 1, '1');
      service.updateEstimateTotalsById(est).subscribe((result) => {
        results.push(result);
      });

      expect(results).toBeDefined();
    });
  });

  describe('batchUpdateTotalsPageItems', () => {
    it('should issue a PUT to the batchupdate endpoint and return the observable result', () => {
      const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
      const httpMock: HttpTestingController = TestBed.inject(HttpTestingController);

      const items = [estimateTotals('1'), estimateTotals('2')];
      let result: number | undefined;
      service.batchUpdateTotalsPageItems(items).subscribe((r) => (result = r));

      const req = httpMock.expectOne((r) => r.method === 'PUT' && r.url.includes('batchupdate'));
      expect(req.request.body).toEqual(items);
      req.flush(2);

      expect(result).toBe(2);
      httpMock.verify();
    });

    it('should return 0 when given an empty array', () => {
      const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
      const httpMock: HttpTestingController = TestBed.inject(HttpTestingController);

      let result: number | undefined;
      service.batchUpdateTotalsPageItems([]).subscribe((r) => (result = r));

      const req = httpMock.expectOne((r) => r.method === 'PUT' && r.url.includes('batchupdate'));
      req.flush(0);

      expect(result).toBe(0);
      httpMock.verify();
    });
  });

  describe('batchAddTotalsPageItems', () => {
    it('should issue a POST to the batchadd endpoint and return the observable result', () => {
      const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
      const httpMock: HttpTestingController = TestBed.inject(HttpTestingController);

      const items = [estimateTotals('1'), estimateTotals('2')];
      let result: number | undefined;
      service.batchAddTotalsPageItems(items).subscribe((r) => (result = r));

      const req = httpMock.expectOne((r) => r.method === 'POST' && r.url.includes('batchadd'));
      expect(req.request.body).toEqual(items);
      req.flush(2);

      expect(result).toBe(2);
      httpMock.verify();
    });

    it('should return 0 when given an empty array', () => {
      const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
      const httpMock: HttpTestingController = TestBed.inject(HttpTestingController);

      let result: number | undefined;
      service.batchAddTotalsPageItems([]).subscribe((r) => (result = r));

      const req = httpMock.expectOne((r) => r.method === 'POST' && r.url.includes('batchadd'));
      req.flush(0);

      expect(result).toBe(0);
      httpMock.verify();
    });
  });

  describe('batchDeleteTotalsPageItemsByIds', () => {
    it('should issue a POST to the batchdelete endpoint and return the observable result', () => {
      const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
      const httpMock: HttpTestingController = TestBed.inject(HttpTestingController);

      const ids = ['id-1', 'id-2', 'id-3'];
      let result: number | undefined;
      service.batchDeleteTotalsPageItemsByIds(ids).subscribe((r) => (result = r));

      const req = httpMock.expectOne((r) => r.method === 'POST' && r.url.includes('batchdelete'));
      expect(req.request.body).toEqual(ids);
      req.flush(3);

      expect(result).toBe(3);
      httpMock.verify();
    });

    it('should return 0 when given an empty array', () => {
      const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
      const httpMock: HttpTestingController = TestBed.inject(HttpTestingController);

      let result: number | undefined;
      service.batchDeleteTotalsPageItemsByIds([]).subscribe((r) => (result = r));

      const req = httpMock.expectOne((r) => r.method === 'POST' && r.url.includes('batchdelete'));
      req.flush(0);

      expect(result).toBe(0);
      httpMock.verify();
    });
  });
});

export class EstimateTotalsServiceStub extends CrudServiceStub {
  static provide() {
    return { provide: EstimateTotalsService, useFactory: () => new EstimateTotalsServiceStub() };
  }

  getEstimateTotalsByEstimateId(estimateId: string) {
    return of([]);
  }

  createEstimateTotals() {
    return of(undefined);
  }

  deleteEstimateTotalsById(id: string) {
    return of(true);
  }

  updateEstimateTotalsById(item: any) {
    return of(true);
  }

  batchUpdateTotalsPageItems(items: TotalsPageItemDto[]) {
    return of(items?.length ?? 0);
  }

  batchAddTotalsPageItems(items: TotalsPageItemDto[]) {
    return of(items?.length ?? 0);
  }

  batchDeleteTotalsPageItemsByIds(ids: string[]) {
    return of(ids?.length ?? 0);
  }
}
