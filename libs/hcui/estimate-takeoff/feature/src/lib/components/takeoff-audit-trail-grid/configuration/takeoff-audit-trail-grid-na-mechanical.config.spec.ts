import { TestBed } from '@angular/core/testing';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { of, ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';
import { TakeoffAuditTrailGridNaMechanicalConfig } from './takeoff-audit-trail-grid-na-mechanical.config';

describe('TakeoffAuditTrailGridNaMechanicalConfig', () => {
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
      estimateWbsTrees$: of(<any>[]),
      isAutomaticFittingsEnabled$: of(),
    };

    const columnDefinitionsStub = {
      catalogNumber: { dataField: 'catalogNumber' },
      itemDescription: { dataField: 'itemDescription' },
      size: { dataField: 'sizeString' },
      workBreakdownExtendedColumns: [{ dataField: 'wbs-extended-1' }, { dataField: 'wbs-extended-2' }],
      drawing: { dataField: 'drawingId' },
      quantity: { dataField: 'quantity' },
      count: { dataField: 'quantity' },
      length: { dataField: 'quantity' },
      attachments: { dataField: 'attachments' },
      price: { dataField: 'unitPrice' },
      discountMultiplier: { dataField: 'discountMultiplier' },
      netPrice: { dataField: 'netPrice' },
      labor: { dataField: 'labor' },
      pricePerUnit: { dataField: 'priceLaborUnit' },
      totalPrice: { dataField: 'priceTotal' },
      totalLabor: { dataField: 'laborTotal' },
      origin: { dataField: 'origin' },
      source: { dataField: 'catalog' },
    }

    TestBed.configureTestingModule({
      providers: [
        TakeoffAuditTrailGridNaMechanicalConfig,
        { provide: TakeoffAuditTrailGridColumnDefinition, useFactory: () => columnDefinitionsStub },        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to TakeoffAuditTrail grid for NA Mechanical', () => {
    currencySymbolSubject.next('$m');

    const config = TestBed.inject(TakeoffAuditTrailGridNaMechanicalConfig);
    expect(config.options.currencySymbol).toEqual('$m');
  });

  it('should provide the right columns to TakeoffAuditTrail grid for NA Mechanical', () => {
    const dataFields = [
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'wbs-extended-1',
      'wbs-extended-2',
      'drawingId',
      'quantity',
      'quantity',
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
    ];

    const config = TestBed.inject(TakeoffAuditTrailGridNaMechanicalConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide the right source filter values to TakeoffAuditTrail grid for NA Mechanical', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translate');
    const expectedSourceFilterValues: CatalogTranslated[] = [
      {
        key: Catalog.BuildingData,
        translation: translocoService.translate(`source.${Catalog.BuildingData}`),
      },
      { key: Catalog.Custom, translation: translocoService.translate(`source.${Catalog.Custom}`) },
      {
        key: Catalog.ItemLibrary,
        translation: translocoService.translate(`source.${Catalog.ItemLibrary}`),
      },
    ];

    const config = TestBed.inject(TakeoffAuditTrailGridNaMechanicalConfig);
    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });
});
