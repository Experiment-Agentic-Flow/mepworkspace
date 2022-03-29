import { TestBed } from '@angular/core/testing';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';
import { CustomItemGridSwissConfig } from './custom-item-grid-swiss.config';

describe('CustomItemGridSwissConfig', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };

    const stateServiceStub = MockService(StateService, {
      currencySymbol$: EMPTY,
      splitPriceAndLaborUnitEnabled$: EMPTY,
    });

    const estimateItemServiceStub = MockService(EstimateLineItemService);

    TestBed.configureTestingModule({
      providers: [
        CustomItemGridSwissConfig,
        CustomItemGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
      ],
    });
  });

  it('should provide currency to CustomItem grid for Swiss', () => {
    const stateService = TestBed.inject(StateService);
    stateService.currencySymbol$ = of('CHF');

    const config = TestBed.inject(CustomItemGridSwissConfig);
    expect(config.options.currencySymbol).toEqual('CHF');
  });

  it('should provide the right columns to CustomItem grid for Swiss', () => {
    const dataFields = [
      'catalogNumber',
      'itemDescription',
      'manufacturer',
      'unitPrice',
      'labor',
      'priceLaborUnit',
      'priceQuantity',
      'laborQuantity',
    ];
    const config = TestBed.inject(CustomItemGridSwissConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
