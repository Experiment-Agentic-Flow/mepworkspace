import { TestBed } from '@angular/core/testing';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of, ReplaySubject } from 'rxjs';
import { StateService } from '@hcworkspace/hcui/takeoff/summary/data-access';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';
import { SummaryGridNaElectricalConfig } from './summary-grid-na-electrical.config';

describe('SummaryGridNaElectricalConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;
  let userIdSubject: ReplaySubject<string>;
  let selectedEstimateIdSubject: ReplaySubject<string>;
  let isTopazExtendedAttributesEnabledSubject: ReplaySubject<boolean>;

  beforeEach(() => {
    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);
    selectedEstimateIdSubject = new ReplaySubject(1);
    isTopazExtendedAttributesEnabledSubject = new ReplaySubject(1);

    const stateServiceStub = {
      currencySymbol$: currencySymbolSubject.asObservable(),
      userId$: userIdSubject.asObservable(),
      estimateWbsTrees$: of(<any>[]),
      isSplitPriceLabourUnitEnabled$: of(false),
      selectedEstimateId: selectedEstimateIdSubject.asObservable(),
      isTopazExtendedAttributesEnabled$: isTopazExtendedAttributesEnabledSubject.asObservable(),
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        SummaryGridNaElectricalConfig,
        SummaryGridColumnDefinition,
        { provide: StateService, useFactory: () => stateServiceStub },
        provideTranslocoLocale(),
      ],
    });
  });

  it('should provide currency to summary grid for NA Electrical', () => {
    currencySymbolSubject.next('$e');
    isTopazExtendedAttributesEnabledSubject.next(true);

    const stateService: StateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('estimate-id-1');
    stateService.userId$ = of('user-id-1');

    const config = TestBed.inject(SummaryGridNaElectricalConfig);

    expect(config.options.currencySymbol).toEqual('$e');
  });

  it('should provide the right columns with workBreakdownExtendedColumns to summary grid for NA Electrical when isTopazExtendedAttributesEnabled is true', () => {
    const dataFields = [
      'itemId',
      'itemType',
      'catalogNumber',
      'drawingId',
      'itemDescription',
      'sizeString',
      'manufacturer',
      'componentProperties.material',
      'componentProperties.color',
      'componentProperties.finish',
      'supplier',
      'quotes',
      'quantity',
      'unitPrice',
      'discountMultiplier',
      'netPrice',
      'labor',
      'priceQuantity',
      'laborQuantity',
      'priceTotal',
      'laborTotal',
      'workBreakdown2',
      'workBreakdown3',
      'workBreakdown4',
    ];
    const stateService: StateService = TestBed.inject(StateService);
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
    stateService.estimateWbsTrees$ = of(wbsTreeList);
    stateService.selectedEstimateId$ = of('estimate-id-1');
    stateService.userId$ = of('user-id-1');

    currencySymbolSubject.next('$e');
    isTopazExtendedAttributesEnabledSubject.next(true);

    const config = TestBed.inject(SummaryGridNaElectricalConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide the right columns with workBreakdownExtendedColumns to summary grid for NA Electrical when isTopazExtendedAttributesEnabled is false', () => {
    const dataFields = [
      'itemId',
      'itemType',
      'catalogNumber',
      'drawingId',
      'itemDescription',
      'sizeString',
      'manufacturer',
      'supplier',
      'quotes',
      'quantity',
      'unitPrice',
      'discountMultiplier',
      'netPrice',
      'labor',
      'priceQuantity',
      'laborQuantity',
      'priceTotal',
      'laborTotal',
      'workBreakdown2',
      'workBreakdown3',
      'workBreakdown4',
    ];
    const stateService: StateService = TestBed.inject(StateService);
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
    stateService.estimateWbsTrees$ = of(wbsTreeList);
    stateService.selectedEstimateId$ = of('estimate-id-1');
    stateService.userId$ = of('user-id-1');

    currencySymbolSubject.next('$e');
    isTopazExtendedAttributesEnabledSubject.next(false);

    const config = TestBed.inject(SummaryGridNaElectricalConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide a storage key for saving grid state that is unique to the user per estimate and summary grid', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.selectedEstimateId$ = of('estimate-id-1');
    stateService.userId$ = of('user-id-1');

    currencySymbolSubject.next('$m');
    isTopazExtendedAttributesEnabledSubject.next(true);

    const config = TestBed.inject(SummaryGridNaElectricalConfig);
    expect(config.options.stateStoring.storageKey).toEqual(
      'summary-grid-user-state-user-id-1-estimateId-estimate-id-1'
    );
  });
});
