import { ProcurementListGridColumnDefinition } from './procurement-list-grid-column-definition';
import { ProcurementListGridUniversalConfig } from './procurement-list-grid-universal.config';
import { TestBed } from '@angular/core/testing';
import { ReplaySubject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TranslocoService, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('ProcurementListGridUniversalConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };

    currencySymbolSubject = new ReplaySubject(1);

    const stateServiceStub = <any>{
      currencySymbol$: currencySymbolSubject.asObservable(),
    };
    TestBed.configureTestingModule({
      providers: [
        ProcurementListGridUniversalConfig,
        ProcurementListGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to ProcurementList grid for universal config', () => {
    currencySymbolSubject.next('$m');

    const config = TestBed.inject(ProcurementListGridUniversalConfig);
    expect(config.options.currencySymbol).toEqual('$m');
  });

  it('should provide the right columns to ProcurementList grid for universal config', () => {
    const dataFields = [
      'itemType',
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'remainingQuantity',
      'priceLaborUnit',
      'estimatedPrice',
      'unitPrice',
      'discountMultiplier',
      'netPrice',
      'quantity',
      'procureQuantity',
      'orderedQuantity',
      'supplier',
      'manufacturer',
      'notes',
    ];
    const config = TestBed.inject(ProcurementListGridUniversalConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
