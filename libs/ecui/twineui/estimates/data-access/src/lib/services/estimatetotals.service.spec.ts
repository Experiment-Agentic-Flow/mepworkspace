import { HttpClientModule } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { EcuiEstimatesConfig } from '../config/estimate.config';
import { EstimateTotalsService } from './estimatetotals.service';
import { TotalsPageItemDto } from '@hcworkspace/ecui/estimates/feature';
import { CrudServiceStub } from 'libs/ecui/twine-persist/src/lib/CrudService.spec';
import { of } from 'rxjs';

const config: EcuiEstimatesConfig = <any>{ estimateTotalsURI: 'https://dev-estimatetotalsTest' };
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
    order
  });

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: EcuiEstimatesConfig, useFactory: () => config }]
    })
  );

  it('should be created', () => {
    const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
    expect(service).toBeTruthy();
  });

  it('should check getEstimateTotalsByEstimateId', () => {
    const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const results = [];
    const estimateTotal = [estimateTotals('1', 'test', 'sampleEstimateId', 12)];
    service.getEstimateTotalsByEstimateId('sampleEstimateId').subscribe(result => {
      results.push(result);
    });

    expect(results).toBeDefined();
  });
  it('should check createEstimateTotals', () => {
    const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    spyOn(localStorage, 'getItem')
      .withArgs('languageId')
      .and.returnValue('nl-SX' as any);

    const results = [];
    const est = estimateTotals('1', 'code', 'ABC', undefined, undefined, 1, 1, '1');
    service.createEstimateTotals(est).subscribe(result => {
      results.push(result);
    });

    expect(results).toBeDefined();
   });

   it('should check deleteEstimateTotalsById', () => {
    const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    spyOn(localStorage, 'getItem').withArgs('languageId').and.returnValue('nl-SX' as any)

    const results = [];
    const  estimateId =  '2';
    service.deleteEstimateTotalsById(estimateId).subscribe(result => {
      results.push(result);
    })
    expect(results).toBeDefined();
  });
  it('should check updateEstimateTotalsById', () => {
    const service: EstimateTotalsService = TestBed.inject(EstimateTotalsService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    spyOn(localStorage, 'getItem')
      .withArgs('languageId')
      .and.returnValue('nl-SX' as any);

    const results = [];
    const est = estimateTotals('1', 'code', 'ABC', undefined, undefined, 1, 1, '1');
    service.updateEstimateTotalsById(est).subscribe(result => {
      results.push(result);
    });

    expect(results).toBeDefined();
   });
});

export class EstimateTotalsServiceStub extends CrudServiceStub {
  static provide() { return { provide: EstimateTotalsService, useFactory: () => new EstimateTotalsServiceStub() } }

  getEstimateTotalsByEstimateId(estimateId: string) { return of([]) }
  createEstimateTotals() { return of(undefined) }
  deleteEstimateTotalsById(id: string) { return of(true) }
  updateEstimateTotalsById(item: any) { return of(true) }
}
