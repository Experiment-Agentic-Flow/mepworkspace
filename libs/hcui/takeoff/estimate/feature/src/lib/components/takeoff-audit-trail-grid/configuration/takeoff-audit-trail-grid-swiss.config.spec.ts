import { TestBed } from '@angular/core/testing';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { of, ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';
import { TakeoffAuditTrailGridSwissConfig } from './takeoff-audit-trail-grid-swiss.config';

describe('TakeoffAuditTrailGridSwissConfig', () => {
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
      featureDevEditAssemblyAfterTO$: of(true),      
    };

    const columnDefinitionsStub = {
      catalogNumber: { dataField: 'catalogNumber', name: 'catalogNumber' },
      itemDescription: { dataField: 'itemDescription', name: 'itemDescription' },
      size: { dataField: 'sizeString', name: 'sizeString' },
      manufacturer: { dataField: 'manufacturer', name: 'manufacturer' },
      workBreakdownExtendedColumns: [
        { dataField: 'wbs-extended-1', name: 'wbs-extended-1' },
        { dataField: 'wbs-extended-2', name: 'wbs-extended-2' },
      ],
      drawing: { dataField: 'drawingId', name: 'drawingId' },
      quantityCountLength: { dataField: undefined, name: 'countlength' },
      attachments: { dataField: 'attachments', name: 'attachments' },
      price: { dataField: 'unitPrice', name: 'unitPrice' },
      discountMultiplier: { dataField: 'discountMultiplier', name: 'discountMultiplier' },
      netPrice: { dataField: 'netPrice', name: 'netPrice' },
      labor: { dataField: 'labor', name: 'labor' },
      priceUnit: { dataField: 'priceQuantity', name: 'priceQuantity' },
      laborUnit: { dataField: 'laborQuantity', name: 'laborQuantity' },
      totalPrice: { dataField: 'priceTotal', name: 'priceTotal' },
      totalLabor: { dataField: 'laborTotal', name: 'laborTotal' },
      origin: { dataField: 'origin', name: 'origin' },
      source: { dataField: 'catalog', name: 'catalog' },
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffAuditTrailGridSwissConfig,
        { provide: TakeoffAuditTrailGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to TakeoffAuditTrail grid for Swiss', () => {
    currencySymbolSubject.next('CHF');

    const config = TestBed.inject(TakeoffAuditTrailGridSwissConfig);
    expect(config.options.currencySymbol).toEqual('CHF');
  });

  it('should provide the right columns to TakeoffAuditTrail grid for Swiss', () => {
    const columnNames = [
      'catalogNumber',
      'itemDescription',
      'manufacturer',
      'wbs-extended-1',
      'wbs-extended-2',
      'drawingId',
      'countlength',
      'attachments',
      'unitPrice',
      'discountMultiplier',
      'netPrice',
      'labor',
      'priceQuantity',
      'laborQuantity',
      'priceTotal',
      'laborTotal',
      'origin',
      'catalog',
    ];

    const config = TestBed.inject(TakeoffAuditTrailGridSwissConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].name).toEqual(name);
    });
  });

  it('should provide the right source filter values to TakeoffAuditTrail grid for Swiss', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translate');
    const config = TestBed.inject(TakeoffAuditTrailGridSwissConfig);
    config.isEditAssemblyAfterTOEnabled = true;  

    const expectedSourceFilterValues: CatalogTranslated[] = [
      { key: Catalog.Custom, 
        translation: translocoService.translate(`source.EstimateItems`),
      },
      {
        key: Catalog.ItemLibrary,
        translation: translocoService.translate(`source.${Catalog.ItemLibrary}`),
      },
      {
        key: Catalog.LuckinsIGH,
        translation: translocoService.translate(`source.${Catalog.LuckinsIGH}`),
      },
      {
        key: Catalog.UpcCode,
        translation: translocoService.translate(`source.${Catalog.UpcCode}`),
      },
      {
        key: Catalog.CustomAssembly,
        translation: translocoService.translate(`source.${Catalog.EstimateAssembly}`),
      },
      {
        key: Catalog.EstimateAssembly,
        translation: translocoService.translate(`source.${Catalog.EstimateAssembly}`),
      },
    ];

    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });

  it('should provide the right source filter values to TakeoffAuditTrail grid for Swiss with false isEditAssemblyAfterTOEnabled', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translate');
    const config = TestBed.inject(TakeoffAuditTrailGridSwissConfig);
    config.isEditAssemblyAfterTOEnabled = false;  

    const expectedSourceFilterValues: CatalogTranslated[] = [
      { key: Catalog.Custom, 
        translation: translocoService.translate(`source.${Catalog.Custom}`),
      },
      {
        key: Catalog.ItemLibrary,
        translation: translocoService.translate(`source.${Catalog.ItemLibrary}`),
      },
      {
        key: Catalog.LuckinsIGH,
        translation: translocoService.translate(`source.${Catalog.LuckinsIGH}`),
      },
      {
        key: Catalog.UpcCode,
        translation: translocoService.translate(`source.${Catalog.UpcCode}`),
      },
      {
        key: Catalog.CustomAssembly,
        translation: translocoService.translate(`source.${Catalog.CustomAssembly}`),
      },
      {
        key: Catalog.EstimateAssembly,
        translation: translocoService.translate(`source.${Catalog.EstimateAssembly}`),
      },
    ];

    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });

});
