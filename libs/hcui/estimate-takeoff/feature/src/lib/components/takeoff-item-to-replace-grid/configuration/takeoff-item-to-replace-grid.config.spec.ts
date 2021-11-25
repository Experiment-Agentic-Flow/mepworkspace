import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { of, ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { TakeoffItemToReplaceGridColumnDefinition } from './takeoff-item-to-replace-grid-column-definition';
import { TakeoffItemToReplaceGridConfig } from './takeoff-item-to-replace-grid.config';

describe('TakeoffItemToReplaceGridConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;
  let userIdSubject: ReplaySubject<string>;
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };
    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);

    const stateServiceStub = <any>{
      currencySymbol$: currencySymbolSubject.asObservable(),
      userId$: userIdSubject.asObservable(),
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
      totalLabor: { dataField: 'laborTotal' },
    };

    TestBed.configureTestingModule({
      providers: [
        TakeoffItemToReplaceGridConfig,
        { provide: TakeoffItemToReplaceGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to TakeoffItemToReplaceGridConfig grid for NA Mechanical', () => {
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
      'laborTotal',
    ];
    const config = TestBed.inject(TakeoffItemToReplaceGridConfig);

    dataFields.every((field) => config.options.columns.map((c) => c.dataField).includes(field));
  });
});
