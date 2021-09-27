import { TestBed } from '@angular/core/testing';
import { WorkBreakdownTree } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of, ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';
import { SummaryGridSwissConfig } from './summary-grid-swiss.config';

describe('SummaryGridSwissConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;
  let userIdSubject: ReplaySubject<string>;
  beforeEach(() => {
    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);

    const stateServiceStub = <any>{
      currencySymbol$: currencySymbolSubject.asObservable(),
      userId$: userIdSubject.asObservable(),
      isFeatureProWbsEnabled$: of(),
      estimateWbsReferenceTrees$: of(<any>[])
    };
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        SummaryGridSwissConfig,
        SummaryGridColumnDefinition,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    });
  });

  it('should provide currency to summary grid for Swiss Electrical', () => {
    currencySymbolSubject.next('CHF');

    const config = TestBed.inject(SummaryGridSwissConfig);

    expect(config.options.currencySymbol).toEqual('CHF');
  });

  it('should provide the right columns to summary grid for Swiss Electrical when isFeatureProWbsEnabled$ is false', () => {
    const dataFields = [
      'itemId',
      'catalogNumber',
      'drawingId',
      'itemDescription',
      'manufacturer',
      'supplier',
      'quotes',
      'quantity',
      'unitPrice',
      'discountMultiplier',
      'netPrice',
      'labor',
      'priceLaborUnitDisplayValue',
      'priceTotal',
      'laborTotal',
      'workBreakdown1'
    ];
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isFeatureProWbsEnabled$ = of(false);
    const config = TestBed.inject(SummaryGridSwissConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide the right columns with workBreakdownExtendedColumns to summary grid for Swiss when isFeatureProWbsEnabled$ is true', () => {
    const dataFields = [
      'itemId',
      'catalogNumber',
      'drawingId',
      'itemDescription',
      'manufacturer',
      'supplier',
      'quotes',
      'quantity',
      'unitPrice',
      'discountMultiplier',
      'netPrice',
      'labor',
      'priceLaborUnitDisplayValue',
      'priceTotal',
      'laborTotal',
      'workBreakdown1',
      'workBreakdown2',
      'workBreakdown3',
      'workBreakdown4'
    ];
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isFeatureProWbsEnabled$ = of(true);
    const wbsTreeList: WorkBreakdownTree[] = [
      <WorkBreakdownTree>{
        id: '1232-1312-3123-4565',
        name: 'WorkBreakdown2',
      },
      <WorkBreakdownTree>{
        id: '1232-1312-3123-4587',
        name: 'WorkBreakdown3',
      },
      <WorkBreakdownTree>{
        id: '4587-1312-3123-7758',
        name: 'WorkBreakdown4',
      },
    ];
    stateService.estimateWbsReferenceTrees$ = of(wbsTreeList);
    const config = TestBed.inject(SummaryGridSwissConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide a storage key for saving grid state that is unique to the user and summary grid', () => {
    userIdSubject.next('user-id-1');

    const config = TestBed.inject(SummaryGridSwissConfig);
    expect(config.options.stateStoring.storageKey).toEqual('summary-grid-user-state-user-id-1');
  });
});
