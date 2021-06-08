import { TestBed } from '@angular/core/testing';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';
import { ReplaySubject } from 'rxjs';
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
    };
    TestBed.configureTestingModule({
      providers: [
        TakeoffAuditTrailGridNaElectricalConfig,
        TakeoffAuditTrailGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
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
      'catalog',
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'workBreakdown1',
      'quantity',
      'unitPrice',
      'discountMultiplier',
      'netPrice',
      'labor',
      'priceLaborUnit',
      'priceTotal',
      'laborTotal',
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
        catalogKey: Catalog.Assemblies,
        catalogTranslation: translocoService.translate(`source.${Catalog.Assemblies}`),
      },
      { catalogKey: Catalog.Custom, catalogTranslation: translocoService.translate(`source.${Catalog.Custom}`) },
      {
        catalogKey: Catalog.ItemLibrary,
        catalogTranslation: translocoService.translate(`source.${Catalog.ItemLibrary}`),
      },
      {
        catalogKey: Catalog.TopazNaElectrical,
        catalogTranslation: translocoService.translate(`source.${Catalog.TopazNaElectrical}`),
      },
    ];
    
    const config = TestBed.inject(TakeoffAuditTrailGridNaElectricalConfig);
    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });
});
