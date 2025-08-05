import { TestBed } from '@angular/core/testing';
import { AssemblyCategory, Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@jsverse/transloco';
import { of, ReplaySubject } from 'rxjs';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';
import { TakeoffAuditTrailGridNaMechanicalConfig } from './takeoff-audit-trail-grid-na-mechanical.config';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

describe('TakeoffAuditTrailGridNaMechanicalConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;
  let userIdSubject: ReplaySubject<string>;

  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };
    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);

    const hcuiEstimatesApiStub = <any> {
      currencySymbol$: currencySymbolSubject.asObservable(),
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
      providers: [
        TakeoffAuditTrailGridNaMechanicalConfig,
        { provide: TakeoffAuditTrailGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: HcuiEstimatesApi, useFactory: () => hcuiEstimatesApiStub },
        
      ],
    });
  });

  it('should provide currency to TakeoffAuditTrail grid for NA Mechanical', () => {
    currencySymbolSubject.next('$m');

    const config = TestBed.inject(TakeoffAuditTrailGridNaMechanicalConfig);
    expect(config.options.currencySymbol).toEqual('$m');
  });

  it('should provide the right columns to TakeoffAuditTrail grid for NA Mechanical', () => {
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

    currencySymbolSubject.next('$m');

    const config = TestBed.inject(TakeoffAuditTrailGridNaMechanicalConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].name).toEqual(name);
    });
  });

  it('should provide the right source filter values to TakeoffAuditTrail grid for NA Mechanical', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    jest.spyOn(translocoService, 'translate');
    const expectedSourceFilterValues: CatalogTranslated[] = [
      {
        key: Catalog.AssemblyLibrary,
        translation: translocoService.translate(`source.${Catalog.AssemblyLibrary}`),
      },
      {
        key: Catalog.ItemLibrary,
        translation: translocoService.translate(`source.CustomLibrary`),
      },
      {
        key: AssemblyCategory.Designation,
        translation: translocoService.translate('source.Designation'),
      },
      {
        key: Catalog.EstimateAssembly,
        translation: translocoService.translate(`source.${Catalog.EstimateAssembly}`),
      },
      {
        key: Catalog.Custom,
        translation: translocoService.translate(`source.EstimateItems`),
      },
      {
        key: Catalog.UpcCode,
        translation: translocoService.translate(`source.${Catalog.UpcCode}`),
      },
      {
        key: Catalog.TopazComponent,
        translation: translocoService.translate(`source.${Catalog.TopazComponent}`),
      },
      {
        key: Catalog.Assemblies,
        translation: translocoService.translate(`source.${Catalog.Assemblies}`),
      },
      {
        key: Catalog.Typical,
        translation: translocoService.translate(`source.${Catalog.Typical}`),
      },
    ];

    const config = TestBed.inject(TakeoffAuditTrailGridNaMechanicalConfig);
    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });
});
