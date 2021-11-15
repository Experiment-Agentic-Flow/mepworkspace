import { TestBed } from '@angular/core/testing';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { of, ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';
import { TakeoffAuditTrailGridUkConfig } from './takeoff-audit-trail-grid-uk.config';

describe('TakeoffAuditTrailGridUkConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;
  let userIdSubject: ReplaySubject<string>;
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };
    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);

    const stateServiceStub = <any>{
      currencySymbol$: currencySymbolSubject.asObservable(),
      userId$: userIdSubject.asObservable(),
      isFeatureProWbsEnabled$: of(),
      estimateWbsTrees$: of(<any>[]),
      isAutomaticFittingsEnabled$: of(),
    };

    const columnDefinitionsStub = {
      catalogNumber: { dataField: 'catalogNumber' },
      itemDescription: { dataField: 'itemDescription' },
      size: { dataField: 'sizeString' },
      workBreakdown: { dataField: 'workBreakdown1' },
      workBreakdownExtendedColumns: [{ dataField: 'wbs-extended-1' }, { dataField: 'wbs-extended-2' }],
      drawing: { dataField: 'drawingName' },
      quantity: { dataField: 'quantity' },
      attachments: { dataField: 'attachments' },
      price: { dataField: 'unitPrice' },
      discountMultiplier: { dataField: 'discountMultiplier' },
      netPrice: { dataField: 'netPrice' },
      labor: { dataField: 'labor' },
      pricePerUnit: { dataField: 'priceLaborUnit' },
      totalPrice: { dataField: 'priceTotal' },
      totalLabor: { dataField: 'laborTotal' },
      origin: { dataField: 'origin' },
      source: { dataField: 'source' },
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffAuditTrailGridUkConfig,
        { provide: TakeoffAuditTrailGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to TakeoffAuditTrail grid for UK', () => {
    currencySymbolSubject.next('£');

    const config = TestBed.inject(TakeoffAuditTrailGridUkConfig);
    expect(config.options.currencySymbol).toEqual('£');
  });

  it('should provide the right columns to TakeoffAuditTrail grid for UK', () => {
    const dataFields = [
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'workBreakdown1',
      'wbs-extended',
      'drawingName',
      'quantity',
      'attachments',
      'unitPrice',
      'discountMultiplier',
      'netPrice',
      'labor',
      'priceLaborUnit',
      'priceTotal',
      'laborTotal',
      'origin',
      'catalog',
      'wbs-extended',
    ];
    const config = TestBed.inject(TakeoffAuditTrailGridUkConfig);
    dataFields.every(field => config.options.columns.map(c => c.dataField).includes(field));
  });

  it('should provide the right source filter values to TakeoffAuditTrail grid for UK', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translate');
    const expectedSourceFilterValues: CatalogTranslated[] = [
      { key: Catalog.Custom, translation: translocoService.translate(`source.${Catalog.Custom}`) },
      {
        key: Catalog.ItemLibrary,
        translation: translocoService.translate(`source.${Catalog.ItemLibrary}`),
      },
      {
        key: Catalog.Luckins,
        translation: translocoService.translate(`source.${Catalog.Luckins}`),
      },
    ];

    const config = TestBed.inject(TakeoffAuditTrailGridUkConfig);
    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });
});
