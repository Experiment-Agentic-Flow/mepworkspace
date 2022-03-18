import { TestBed } from '@angular/core/testing';
import { EstimateLineItemService } from '@hcworkspace/hcui/estimate-takeoff/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';
import { CustomItemGridNaElectricalConfig } from './custom-item-grid-na-electrical.config';

describe('CustomItemGridNaElectricalConfig', () => {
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
        CustomItemGridNaElectricalConfig,
        CustomItemGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: EstimateLineItemService, useFactory: () => estimateItemServiceStub },
      ],
    });
  });

  it('should provide currency to CustomItem grid for NA Electrical', () => {
    const stateService = TestBed.inject(StateService);
    stateService.currencySymbol$ = of('$e');

    const config = TestBed.inject(CustomItemGridNaElectricalConfig);
    expect(config.options.currencySymbol).toEqual('$e');
  });

  it('should provide the right columns to CustomItem grid for NA Electrical', () => {
    const dataFields = [
      'catalogNumber',
      'itemDescription',
      'sizes',
      'itemType',
      'manufacturer',
      'unitPrice',
      'labor',
      'priceLaborUnit',
      'priceQuantity',
      'laborQuantity',
    ];
    const config = TestBed.inject(CustomItemGridNaElectricalConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
