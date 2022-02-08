import { TestBed } from '@angular/core/testing';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { of, ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';
import { TakeoffAuditTrailGridNaElectricalConfig } from './takeoff-audit-trail-grid-na-electrical.config';

describe('TakeoffAuditTrailGridNaElectricalConfig', () => {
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
      isAutomaticFittingsEnabled$: of(true),
    };

    const columnDefinitionsStub = {
      catalogNumber: { dataField: 'catalogNumber' },
      itemDescription: { dataField: 'itemDescription' },
      size: { dataField: 'sizeString' },
      workBreakdownExtendedColumns: [{ dataField: 'wbs-extended-1' }, { dataField: 'wbs-extended-2' }],
      drawing: { dataField: 'drawingId' },
      quantity: { dataField: 'quantity' },
      count: { dataField: 'quantity', name: 'count' },
      length: { dataField: 'quantity', name: 'length' },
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
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffAuditTrailGridNaElectricalConfig,
        { provide: TakeoffAuditTrailGridColumnDefinition, useFactory: () => columnDefinitionsStub },        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to TakeoffAuditTrail grid for NA Electrical', () => {
    currencySymbolSubject.next('$e');

    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);
    expect(config.options.currencySymbol).toEqual('$e');
  });

  it('should provide the right columns to TakeoffAuditTrail grid for NA Electrical', () => {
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

    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide the right source filter values to TakeoffAuditTrail grid for NA Electrical', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translate');
    const expectedSourceFilterValues: CatalogTranslated[] = [
      {
        key: Catalog.Assemblies,
        translation: translocoService.translate(`source.${Catalog.Assemblies}`),
      },
      { key: Catalog.Custom, translation: translocoService.translate(`source.${Catalog.Custom}`) },
      {
        key: Catalog.ItemLibrary,
        translation: translocoService.translate(`source.${Catalog.ItemLibrary}`),
      },
      {
        key: Catalog.TopazNaElectrical,
        translation: translocoService.translate(`source.${Catalog.TopazNaElectrical}`),
      },
      {
        key: Catalog.CustomAssembly,
        translation: translocoService.translate(`source.${Catalog.CustomAssembly}`),
      },
    ];

    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);
    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });
});
