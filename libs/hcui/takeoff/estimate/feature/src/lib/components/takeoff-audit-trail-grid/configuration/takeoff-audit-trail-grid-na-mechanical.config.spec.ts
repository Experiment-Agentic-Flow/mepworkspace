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
  let isTopazExtendedAttributesEnabledSubject: ReplaySubject<boolean>;
  let isTopazDiscoveryNaMechEnabledSubject: ReplaySubject<boolean>;
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };
    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);
    isTopazExtendedAttributesEnabledSubject = new ReplaySubject(1);
    isTopazDiscoveryNaMechEnabledSubject = new ReplaySubject(1);

    const stateServiceStub = <any>{
      currencySymbol$: currencySymbolSubject.asObservable(),
      userId$: userIdSubject.asObservable(),
      estimateWbsTrees$: of(<any>[]),
      isAutomaticFittingsEnabled$: of(),
      featureDevEditAssemblyAfterTO$: of(true),
      isTopazExtendedAttributesEnabled$: isTopazExtendedAttributesEnabledSubject.asObservable(),
      isTopazDiscoveryNaMechEnabled$: isTopazDiscoveryNaMechEnabledSubject.asObservable(),
    };

    const columnDefinitionsStub = {
      catalogNumber: { dataField: 'catalogNumber', name: 'catalogNumber' },
      itemDescription: { dataField: 'itemDescription', name: 'itemDescription' },
      size: { dataField: 'sizeString', name: 'sizeString' },
      installationType: { dataField: 'installationType', name: 'installationType'},
      manufacturer: { dataField: 'manufacturer', name: 'manufacturer' },
      material: { dataField: 'material', name: 'material'},
      color: { dataField: 'color', name: 'color'},
      finish: { dataField: 'finish', name: 'finish'},
      workBreakdownExtendedColumns: [
        { dataField: 'wbs-extended-1', name: 'wbs-extended-1' },
        { dataField: 'wbs-extended-2', name: 'wbs-extended-2' },
      ],
      drawing: { dataField: 'drawingId', name: 'drawingId' },
      quantityCountLength: { dataField: undefined, name: 'countlength' },
      quantity: { dataField: 'quantity', name: 'quantity' },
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
        TakeoffAuditTrailGridNaMechanicalConfig,
        { provide: TakeoffAuditTrailGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to TakeoffAuditTrail grid for NA Mechanical', () => {
    currencySymbolSubject.next('$m');
    isTopazExtendedAttributesEnabledSubject.next(true);
    isTopazDiscoveryNaMechEnabledSubject.next(true);

    const config = TestBed.inject(TakeoffAuditTrailGridNaMechanicalConfig);
    expect(config.options.currencySymbol).toEqual('$m');
  });

  it('should provide the right columns to TakeoffAuditTrail grid for NA Mechanical when isTopazExtendedAttributesEnabled is true and isTopazDiscoveryNaMechEnabled is true', () => {
    const columnNames = [
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'installationType',
      'manufacturer',
      'material',
      'color',
      'finish',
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

    currencySymbolSubject.next('$m');
    isTopazExtendedAttributesEnabledSubject.next(true);
    isTopazDiscoveryNaMechEnabledSubject.next(true);

    const config = TestBed.inject(TakeoffAuditTrailGridNaMechanicalConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].name).toEqual(name);
    });
  });

  it('should provide the right columns to TakeoffAuditTrail grid for NA Mechanical when isTopazExtendedAttributesEnabled is false and isTopazDiscoveryNaMechEnabled is true', () => {
    const columnNames = [
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'installationType',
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

    currencySymbolSubject.next('$m');
    isTopazExtendedAttributesEnabledSubject.next(false);
    isTopazDiscoveryNaMechEnabledSubject.next(true);

    const config = TestBed.inject(TakeoffAuditTrailGridNaMechanicalConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].name).toEqual(name);
    });
  });

  it('should provide the right columns to TakeoffAuditTrail grid for NA Mechanical when isTopazExtendedAttributesEnabled is true and isTopazDiscoveryNaMechEnabled is false', () => {
    const columnNames = [
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'installationType',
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

    currencySymbolSubject.next('$m');
    isTopazExtendedAttributesEnabledSubject.next(true);
    isTopazDiscoveryNaMechEnabledSubject.next(false);

    const config = TestBed.inject(TakeoffAuditTrailGridNaMechanicalConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].name).toEqual(name);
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
      {
        key: Catalog.Custom,
        translation: translocoService.translate(`source.${Catalog.EstimateAssembly}`),
      },
      {
        key: Catalog.ItemLibrary,
        translation: translocoService.translate(`source.${Catalog.ItemLibrary}`),
      },
      {
        key: Catalog.UpcCode,
        translation: translocoService.translate(`source.${Catalog.UpcCode}`),
      },
      {
        key: Catalog.EstimateAssembly,
        translation: translocoService.translate(`source.${Catalog.EstimateAssembly}`),
      },
      {
        key: Catalog.CustomAssembly,
        translation: translocoService.translate(`source.${Catalog.EstimateAssembly}`),
      },
      {
        key: Catalog.TopazComponent,
        translation: translocoService.translate(`source.${Catalog.TopazComponent}`),
      },
    ];

    const config = TestBed.inject(TakeoffAuditTrailGridNaMechanicalConfig);
    config.isEditAssemblyAfterTOEnabled = true;
    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });
  it('should provide the right source filter values to TakeoffAuditTrail grid for NA Mechanical with false isEditAssemblyAfterTOEnabled', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translate');
    const expectedSourceFilterValues: CatalogTranslated[] = [
      {
        key: Catalog.BuildingData,
        translation: translocoService.translate(`source.${Catalog.BuildingData}`),
      },
      {
        key: Catalog.Custom,
        translation: translocoService.translate(`source.${Catalog.Custom}`)
      },
      {
        key: Catalog.ItemLibrary,
        translation: translocoService.translate(`source.${Catalog.ItemLibrary}`),
      },
      {
        key: Catalog.UpcCode,
        translation: translocoService.translate(`source.${Catalog.UpcCode}`),
      },
      {
        key: Catalog.EstimateAssembly,
        translation: translocoService.translate(`source.${Catalog.EstimateAssembly}`),
      },
      {
        key: Catalog.CustomAssembly,
        translation: translocoService.translate(`source.${Catalog.CustomAssembly}`),
      },
      {
        key: Catalog.TopazComponent,
        translation: translocoService.translate(`source.${Catalog.TopazComponent}`),
      },
    ];

    const config = TestBed.inject(TakeoffAuditTrailGridNaMechanicalConfig);
    config.isEditAssemblyAfterTOEnabled = false;
    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });

});
