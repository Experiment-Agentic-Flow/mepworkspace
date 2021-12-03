import { TestBed } from '@angular/core/testing';
import { of, ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { TakeoffItemToReplaceGridColumnDefinition } from './takeoff-item-to-replace-grid-column-definition';
import { TakeoffItemToReplaceGridConfig } from './takeoff-item-to-replace-grid.config';

describe('TakeoffItemToReplaceGridConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;

  beforeEach(() => {
    currencySymbolSubject = new ReplaySubject(1);

    const stateServiceStub = <any>{
      currencySymbol$: currencySymbolSubject.asObservable(),
      isAutomaticFittingsEnabled$: of(),
    };
    const columnDefinitionsStub = {
      catalogNumber: { dataField: 'catalogNumber' },
      itemDescription: { dataField: 'itemDescription' },
      size: { dataField: 'sizeString' },
      itemIs: { dataField: 'measureType' },
      itemType: { dataField: 'itemType' },
      manufacturer: { dataField: 'manufacturer' },
      price: { dataField: 'unitPrice' },
      labor: { dataField: 'labor' },
      pricePerUnit: { dataField: 'priceLaborUnit' },
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffItemToReplaceGridConfig,
        { provide: TakeoffItemToReplaceGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to TakeoffItemToReplaceGridConfig grid', () => {
    currencySymbolSubject.next('$m');

    const config = TestBed.inject(TakeoffItemToReplaceGridConfig);
    expect(config.options.currencySymbol).toEqual('$m');
  });

  it('should provide the right columns to TakeoffItemToReplace grid', () => {
    const dataFields = [
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'measureType',
      'itemType',
      'manufacturer',
      'unitPrice',
      'labor',
      'priceLaborUnit',
    ];
    const config = TestBed.inject(TakeoffItemToReplaceGridConfig);

    dataFields.every((field) => config.options.columns.map((c) => c.dataField).includes(field));
  });
});
