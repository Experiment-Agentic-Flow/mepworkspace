import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';
import { SummaryGridSwissConfig } from './summary-grid-swiss.config';

describe('SummaryGridSwissConfig', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() { }
    };
    const stateServiceStub = <any>{
      currencySymbol$: of('CHF')
    };
    TestBed.configureTestingModule({
      providers: [
        SummaryGridSwissConfig,
        SummaryGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    });
  });

  it('should provide currency to summary grid for NA Electrical', () => {
    const config = TestBed.inject(SummaryGridSwissConfig);
    expect(config.options.currencySymbol).toEqual('CHF');
  });

  it('should provide the right columns to summary grid for NA Electrical', () => {
    const dataFields = [
      'catalogueNumber',
      'itemDescription',
      'manufacturer',
      'vendor',
      'quantity',
      'price',
      'discountMultiplier',
      'netPrice',
      'laborHours',
      'pricePerUnit',
      'totalPrice',
      'totalLabor',
      // Hidden columns (rqd for grouping)
      'drawingName',
      'material',
      'system'
    ];
    const config = TestBed.inject(SummaryGridSwissConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
