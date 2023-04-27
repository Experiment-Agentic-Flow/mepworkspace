import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';
import { CustomItemGridNaMechanicalConfig } from './custom-item-grid-na-mechanical.config';
import { CustomItemDataSourceBuilderService } from '@hcworkspace/hcui/takeoff/custom-items/data-access';

describe('CustomItemGridNaMechanicalConfig', () => {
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
    spyOnProperty(customItemGridColumnDefinition, 'size', 'get').and.returnValue({
      dataField: 'sizes',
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
    spyOnProperty(customItemGridColumnDefinition, 'material', 'get').and.returnValue({
      dataField: 'material',
    });

    TestBed.configureTestingModule({
      providers: [
        CustomItemGridNaMechanicalConfig,
        { provide: CustomItemGridColumnDefinition, useValue: customItemGridColumnDefinition },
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
