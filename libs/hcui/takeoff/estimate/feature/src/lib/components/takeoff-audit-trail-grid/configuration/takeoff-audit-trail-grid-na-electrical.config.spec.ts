import { TestBed } from '@angular/core/testing';
import { AssemblyCategory, Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of, ReplaySubject } from 'rxjs';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';
import { TakeoffAuditTrailGridNaElectricalConfig } from './takeoff-audit-trail-grid-na-electrical.config';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

describe('TakeoffAuditTrailGridNaElectricalConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;
  let userIdSubject: ReplaySubject<string>;
  beforeEach(() => {
    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);
    
    const hcuiEstimatesApiStub = <any>{
      currencySymbol$: currencySymbolSubject.asObservable(),
    };

    const columnDefinitionsStub = {
      catalogNumber: { dataField: 'catalogNumber', name: 'catalogNumber' },
      itemDescription: { dataField: 'itemDescription', name: 'itemDescription' },
      size: { dataField: 'sizeString', name: 'sizeString' },
      installationType: { dataField: 'installationType', name: 'installationType' },
      manufacturer: { dataField: 'manufacturer', name: 'manufacturer' },
      material: { dataField: 'material', name: 'material' },
      color: { dataField: 'color', name: 'color' },
      finish: { dataField: 'finish', name: 'finish' },
      workBreakdownExtendedColumns: [
        { dataField: 'wbs-extended-1', name: 'wbs-extended-1' },
        { dataField: 'wbs-extended-2', name: 'wbs-extended-2' },
      ],
      drawing: { dataField: 'drawingId', name: 'drawingId' },
      quantityCountLength: { dataField: undefined, name: 'countlength' },
      quantity: { dataField: 'quantity', name: 'quantity' },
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
      createdDate: { dataField: 'metadata.createdDate', name: 'metadata.createdDate' },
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
      ],
      providers: [
        TakeoffAuditTrailGridNaElectricalConfig,
        { provide: TakeoffAuditTrailGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: HcuiEstimatesApi, useFactory: () => hcuiEstimatesApiStub },
      ],
    });
  });

  it('should provide currency to TakeoffAuditTrail grid for NA Electrical', () => {
    currencySymbolSubject.next('$e');

    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);
    expect(config.options.currencySymbol).toEqual('$e');
  });

  it('should provide the right columns to TakeoffAuditTrail grid for NA Electrical', () => {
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
      'metadata.createdDate'
    ];

    currencySymbolSubject.next('$e');

    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].name).toEqual(name);
    });
  });

  it('should provide the right source filter values to TakeoffAuditTrail grid for NA Electrical', () => {
    const expectedSourceFilterValues: CatalogTranslated[] = [
      {
        key: Catalog.AssemblyLibrary,
        translation: 'source.AssemblyLibrary',
      },
      {
        key: Catalog.ItemLibrary,
        translation: 'source.CustomLibrary',
      },
      {
        key: AssemblyCategory.Designation,
        translation: 'source.Designation',
      },
      {
        key: Catalog.EstimateAssembly,
        translation: 'source.EstimateAssembly',
      },
      { key: Catalog.Custom, translation: 'source.EstimateItems' },
      {
        key: Catalog.UpcCode,
        translation: 'source.UPCCODE',
      },
      {
        key: Catalog.TopazComponent,
        translation: 'source.TopazComponent',
      },
      {
        key: Catalog.Assemblies,
        translation: 'source.Assemblies',
      },
      {
        key: Catalog.Typical,
        translation: 'source.Typical',
      },
    ];

    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);
    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });
});
