import { TestBed } from '@angular/core/testing';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { of, ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';
import { TakeoffAuditTrailGridNaElectricalConfig } from './takeoff-audit-trail-grid-na-electrical.config';

describe('TakeoffAuditTrailGridNaElectricalConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;
  let userIdSubject: ReplaySubject<string>;
  let isTopazExtendedAttributesEnabledSubject: ReplaySubject<boolean>;
  beforeEach(() => {
    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);
    isTopazExtendedAttributesEnabledSubject = new ReplaySubject(1);

    const stateServiceStub = <any>{
      currencySymbol$: currencySymbolSubject.asObservable(),
      userId$: userIdSubject.asObservable(),
      estimateWbsTrees$: of(<any>[]),
      isAutomaticFittingsEnabled$: of(true),
      featureDevEditAssemblyAfterTO$: of(true),
      isTopazExtendedAttributesEnabled$: isTopazExtendedAttributesEnabledSubject.asObservable()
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
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        TakeoffAuditTrailGridNaElectricalConfig,
        { provide: TakeoffAuditTrailGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to TakeoffAuditTrail grid for NA Electrical', () => {
    currencySymbolSubject.next('$e');
    isTopazExtendedAttributesEnabledSubject.next(true);

    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);
    expect(config.options.currencySymbol).toEqual('$e');
  });

  it('should provide the right columns to TakeoffAuditTrail grid for NA Electrical when isTopazExtendedAttributesEnabled is true', () => {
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

    currencySymbolSubject.next('$e');
    isTopazExtendedAttributesEnabledSubject.next(true);

    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].name).toEqual(name);
    });
  });

  it('should provide the right columns to TakeoffAuditTrail grid for NA Electrical when isTopazExtendedAttributesEnabled is false', () => {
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

    currencySymbolSubject.next('$e');
    isTopazExtendedAttributesEnabledSubject.next(false);

    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].name).toEqual(name);
    });
  });

  it('should provide the right source filter values to TakeoffAuditTrail grid for NA Electrical when Edit after assembly is enabled', () => {
    const expectedSourceFilterValues: CatalogTranslated[] = [
      {
        key: Catalog.Assemblies,
        translation: 'source.Assemblies'
      },
      {
        key: Catalog.Custom,
        translation: 'source.EstimateItems',
      },
      {
        key: Catalog.ItemLibrary,
        translation: 'source.ItemLibrary',
      },
      {
        key: Catalog.TopazNaElectrical,
        translation: 'source.TopazNaElectrical',
      },
      {
        key: Catalog.CustomAssembly,
        translation: 'source.EstimateAssembly',
      },
      {
        key: Catalog.AssemblyLibrary,
        translation: 'source.AssemblyLibrary',
      },
      {
        key: Catalog.UpcCode,
        translation: 'source.UPCCODE',
      },
      {
        key: Catalog.EstimateAssembly,
        translation: 'source.EstimateAssembly',
      },
      {
        key: Catalog.TopazComponent,
        translation: 'source.TopazComponent',
      },
    ];

    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);
    config.isEditAssemblyAfterTOEnabled = true;
    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });

  it('should provide the right source filter values to TakeoffAuditTrail grid for NA Electrical  when Edit after assembly is not enabled', () => {
    const expectedSourceFilterValues: CatalogTranslated[] = [
      {
        key: Catalog.Assemblies,
        translation: 'source.Assemblies'
      },
      {
        key: Catalog.Custom,
        translation: 'source.Custom',
      },
      {
        key: Catalog.ItemLibrary,
        translation: 'source.ItemLibrary',
      },
      {
        key: Catalog.TopazNaElectrical,
        translation: 'source.TopazNaElectrical',
      },
      {
        key: Catalog.CustomAssembly,
        translation: 'source.CustomAssembly',
      },
      {
        key: Catalog.AssemblyLibrary,
        translation: 'source.AssemblyLibrary',
      },
      {
        key: Catalog.UpcCode,
        translation: 'source.UPCCODE',
      },
      {
        key: Catalog.EstimateAssembly,
        translation: 'source.EstimateAssembly',
      },
      {
        key: Catalog.TopazComponent,
        translation: 'source.TopazComponent',
      },
    ];

    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);
    config.isEditAssemblyAfterTOEnabled = false;
    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });
});
