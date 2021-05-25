import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { CustomItemGridColumnDefinition } from './custom-item-grid-column-definition';
import { CustomItemGridUkConfig } from './custom-item-grid-uk.config';

describe('CustomItemGridUkConfig', () => {
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };

    const stateServiceStub = MockService(StateService, {
      currencySymbol$: EMPTY,
      isEditCustomItemsEnabled$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        CustomItemGridUkConfig,
        CustomItemGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to CustomItem grid for Uk', () => {
    const stateService = TestBed.inject(StateService);
    stateService.currencySymbol$ = of('£');

    const config = TestBed.inject(CustomItemGridUkConfig);
    expect(config.options.currencySymbol).toEqual('£');
  });

  it('should provide the right columns to CustomItem grid for Uk', () => {
    const dataFields = [
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'itemType',
      'manufacturer',
      'unitPrice',
      'labor',
      'priceLaborUnit',
    ];
    const config = TestBed.inject(CustomItemGridUkConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
