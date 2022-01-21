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
      featureLineItemAttachments$: of(),
      allDrawings$: of(),
      selectedEstimate$: of(),
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffAuditTrailGridSwissConfig,
        TakeoffAuditTrailGridColumnDefinition,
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
    const dataFields = [
      'catalogNumber',
      'itemDescription',
      'workBreakdown1',
      'drawingId',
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

    const stateService = TestBed.inject(StateService);
    stateService.estimateWbsTrees$ = of([{
      id: '1',
      name: 'Work Breakdown',
      color: 'red'
    }]);

    const config = TestBed.inject(TakeoffAuditTrailGridSwissConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide the right source filter values to TakeoffAuditTrail grid for Swiss', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    spyOn(translocoService, 'translate');
    const expectedSourceFilterValues: CatalogTranslated[] = [
      { key: Catalog.Custom, translation: translocoService.translate(`source.${Catalog.Custom}`) },
      {
        key: Catalog.ItemLibrary,
        translation: translocoService.translate(`source.${Catalog.ItemLibrary}`),
      },
      {
        key: Catalog.LuckinsIGH,
        translation: translocoService.translate(`source.${Catalog.LuckinsIGH}`),
      },
    ];

    const config = TestBed.inject(TakeoffAuditTrailGridSwissConfig);
    const result = config.getSourceFilterValues();

    expect(result).toEqual(expectedSourceFilterValues);
  });
});
