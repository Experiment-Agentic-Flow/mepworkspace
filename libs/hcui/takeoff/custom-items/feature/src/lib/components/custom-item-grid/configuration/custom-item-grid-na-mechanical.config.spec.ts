import { TestBed } from '@angular/core/testing';
import { EstimateLineItemService } from '@hcworkspace/takeoff/estimate/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';
import { CustomItemGridNaMechanicalConfig } from './custom-item-grid-na-mechanical.config';
import { CustomItemDataSourceBuilderService } from '@hcworkspace/hcui/takeoff/custom-items/data-access';

describe('CustomItemGridNaMechanicalConfig', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };

    const stateServiceStub = MockService(StateService, {
      currencySymbol$: EMPTY,
    });

    const customItemDataSourceBuilderService = MockService(CustomItemDataSourceBuilderService);

    TestBed.configureTestingModule({
      providers: [
        CustomItemGridNaMechanicalConfig,
        CustomItemGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: CustomItemDataSourceBuilderService, useFactory: () => customItemDataSourceBuilderService },
      ],
    });
  });

  it('should provide currency to CustomItem grid for NA Mechanical', () => {
    const stateService = TestBed.inject(StateService);
    stateService.currencySymbol$ = of('$m');

    const config = TestBed.inject(CustomItemGridNaMechanicalConfig);
    expect(config.options.currencySymbol).toEqual('$m');
  });

  it('should provide the right columns to CustomItem grid for NA Mechanical', () => {
    const dataFields = [
      'catalogNumber',
      'itemDescription',
      'sizes',
      'material',
      'itemType',
      'manufacturer',
      'unitPrice',
      'labor',
      'priceQuantity',
      'laborQuantity',
    ];
    const config = TestBed.inject(CustomItemGridNaMechanicalConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
