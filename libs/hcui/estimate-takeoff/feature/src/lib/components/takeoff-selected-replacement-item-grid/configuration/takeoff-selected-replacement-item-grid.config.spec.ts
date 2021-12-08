import { TestBed } from '@angular/core/testing';
import { of, ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { TakeoffSelectedReplacementItemGridColumnDefinition } from './takeoff-selected-replacement-item-grid-column-definition';
import { TakeoffSelectedReplacementItemGridConfig } from './takeoff-selected-replacement-item-grid.config';

describe('TakeoffSelectedReplacementItemGridConfig', () => {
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
        TakeoffSelectedReplacementItemGridConfig,
        { provide: TakeoffSelectedReplacementItemGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to TakeoffSelectedReplacementItemGridConfig grid', () => {
    currencySymbolSubject.next('$m');

    const config = TestBed.inject(TakeoffSelectedReplacementItemGridConfig);
    expect(config.options.currencySymbol).toEqual('$m');
  });

  it('should provide the right columns to TakeoffSelectedReplacementItem grid', () => {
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
    const config = TestBed.inject(TakeoffSelectedReplacementItemGridConfig);

    dataFields.every((field) => config.options.columns.map((c) => c.dataField).includes(field));
  });
});
