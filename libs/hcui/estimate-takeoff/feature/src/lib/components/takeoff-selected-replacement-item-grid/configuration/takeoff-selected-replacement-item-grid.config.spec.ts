import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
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
      priceUnit: { dataField: 'priceQuantity' },
      laborUnit: { dataField: 'laborQuantity' },
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        TakeoffSelectedReplacementItemGridConfig,
        { provide: TakeoffSelectedReplacementItemGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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
      'priceQuantity',
      'laborQuantity',
    ];
    const config = TestBed.inject(TakeoffSelectedReplacementItemGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});
