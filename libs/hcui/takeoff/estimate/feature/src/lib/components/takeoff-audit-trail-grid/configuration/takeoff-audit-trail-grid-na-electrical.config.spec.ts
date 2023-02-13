import { TestBed } from '@angular/core/testing';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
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

    const licenseFacadeStub = <any>{
      featureCraftTableAssembly$: of(true),
    };

    const columnDefinitionsStub = {
      catalogNumber: { dataField: 'catalogNumber', name: 'catalogNumber' },
      itemDescription: { dataField: 'itemDescription', name: 'itemDescription' },
      size: { dataField: 'sizeString', name: 'sizeString' },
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
        TakeoffAuditTrailGridNaElectricalConfig,
        { provide: TakeoffAuditTrailGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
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

    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].name).toEqual(name);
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
        key: Catalog.TopazComponent,
        translation: translocoService.translate(`source.${Catalog.TopazComponent}`),
      },
      {
        key: Catalog.TopazNaElectrical,
        translation: translocoService.translate(`source.${Catalog.TopazNaElectrical}`),
      },
      {
        key: Catalog.CustomAssembly,
        translation: translocoService.translate(`source.${Catalog.CustomAssembly}`),
      },
      {
        key: Catalog.AssemblyLibrary,
        translation: translocoService.translate(`source.${Catalog.AssemblyLibrary}`),
      },
    ];

    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);
    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });

  //To be removed with TruEst_CraftTableAssemblyTakeoff FF
  it('should remove Assembly Library from source filter values when TruEst_CraftTableAssemblyTakeoff is not enabled', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);
    config.CraftTableAssemblyTakeoff = false;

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
        key: Catalog.TopazComponent,
        translation: translocoService.translate(`source.${Catalog.TopazComponent}`),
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

    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });
});
