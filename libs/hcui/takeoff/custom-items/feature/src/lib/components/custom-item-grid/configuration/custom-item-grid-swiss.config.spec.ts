import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';
import { CustomItemGridSwissConfig } from './custom-item-grid-swiss.config';
import { CustomItemDataSourceBuilderService } from '@hcworkspace/hcui/takeoff/custom-items/data-access';

describe('CustomItemGridSwissConfig', () => {
  beforeEach(() => {
    const stateServiceStub = MockService(StateService, {
      currencySymbol$: EMPTY,
    });

    const customItemDataSourceBuilderService = MockService(CustomItemDataSourceBuilderService);

    const customItemGridColumnDefinition = MockService(CustomItemGridColumnDefinition);
    spyOnProperty(customItemGridColumnDefinition, 'catalogNumber', 'get').and.returnValue({
      dataField: 'catalogNumber',
    });
    spyOnProperty(customItemGridColumnDefinition, 'itemDescription', 'get').and.returnValue({
      dataField: 'itemDescription',
    });
    spyOnProperty(customItemGridColumnDefinition, 'itemType', 'get').and.returnValue({
      dataField: 'itemType',
    });
    spyOnProperty(customItemGridColumnDefinition, 'manufacturer', 'get').and.returnValue({
      dataField: 'manufacturer',
    });
    spyOnProperty(customItemGridColumnDefinition, 'price', 'get').and.returnValue({
      dataField: 'unitPrice',
    });
    spyOnProperty(customItemGridColumnDefinition, 'labor', 'get').and.returnValue({
      dataField: 'labor',
    });
    spyOnProperty(customItemGridColumnDefinition, 'priceUnit', 'get').and.returnValue({
      dataField: 'priceQuantity',
    });
    spyOnProperty(customItemGridColumnDefinition, 'laborUnit', 'get').and.returnValue({
      dataField: 'laborQuantity',
    });

    TestBed.configureTestingModule({
      providers: [
        CustomItemGridSwissConfig,
        { provide: CustomItemGridColumnDefinition, useValue: customItemGridColumnDefinition },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: CustomItemDataSourceBuilderService, useFactory: () => customItemDataSourceBuilderService },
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
