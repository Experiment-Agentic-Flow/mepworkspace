import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';
import { CustomItemGridNaElectricalConfig } from './custom-item-grid-na-electrical.config';
import { CustomItemDataSourceBuilderService } from '@hcworkspace/hcui/takeoff/custom-items/data-access';

describe('CustomItemGridNaElectricalConfig', () => {
  beforeEach(() => {
    const stateServiceStub = MockService(StateService, {
      currencySymbol$: EMPTY,
    });

    const customItemDataSourceBuilderService = MockService(CustomItemDataSourceBuilderService);
    const customItemGridColumnDefinition = MockService(CustomItemGridColumnDefinition);
    jest.spyOn(customItemGridColumnDefinition, 'catalogNumber', 'get').mockReturnValue({
      dataField: 'catalogNumber',
    });
    jest.spyOn(customItemGridColumnDefinition, 'itemDescription', 'get').mockReturnValue({
      dataField: 'itemDescription',
    });
    jest.spyOn(customItemGridColumnDefinition, 'size', 'get').mockReturnValue({
      dataField: 'sizes',
    });
    jest.spyOn(customItemGridColumnDefinition, 'itemType', 'get').mockReturnValue({
      dataField: 'itemType',
    });
    jest.spyOn(customItemGridColumnDefinition, 'manufacturer', 'get').mockReturnValue({
      dataField: 'manufacturer',
    });
    jest.spyOn(customItemGridColumnDefinition, 'price', 'get').mockReturnValue({
      dataField: 'unitPrice',
    });
    jest.spyOn(customItemGridColumnDefinition, 'labor', 'get').mockReturnValue({
      dataField: 'labor',
    });
    jest.spyOn(customItemGridColumnDefinition, 'priceUnit', 'get').mockReturnValue({
      dataField: 'priceQuantity',
    });
    jest.spyOn(customItemGridColumnDefinition, 'laborUnit', 'get').mockReturnValue({
      dataField: 'laborQuantity',
    });

    TestBed.configureTestingModule({
      providers: [
        CustomItemGridNaElectricalConfig,
        { provide: CustomItemGridColumnDefinition, useValue: customItemGridColumnDefinition },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: CustomItemDataSourceBuilderService, useFactory: () => customItemDataSourceBuilderService },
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
