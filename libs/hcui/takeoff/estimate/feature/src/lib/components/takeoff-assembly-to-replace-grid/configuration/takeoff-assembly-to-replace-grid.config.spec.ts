import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ReplaySubject } from 'rxjs';
import { TakeoffAssemblyToReplaceGridColumnDefinition } from './takeoff-assembly-to-replace-grid-column-definition';
import { TakeoffAssemblyToReplaceGridConfig } from './takeoff-assembly-to-replace-grid.config';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

describe('TakeoffAssemblyToReplaceGridConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;

  beforeEach(() => {
    currencySymbolSubject = new ReplaySubject(1);

    const hcuiEstimatesApiStub = <any>{
      currencySymbol$: currencySymbolSubject.asObservable(),
    };

    const columnDefinitionsStub = {
      assemblyDescription: { dataField: 'itemDescription' },
      takeoffType: { dataField: 'assemblyType' },
      totalPrice: { dataField: 'priceTotal' },
      totalLabor: { dataField: 'laborTotal' },
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        TakeoffAssemblyToReplaceGridConfig,
        { provide: TakeoffAssemblyToReplaceGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: HcuiEstimatesApi, useFactory: () => hcuiEstimatesApiStub },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(TakeoffAssemblyToReplaceGridConfig);
    expect(service).toBeTruthy();
  });

  it('should provide currency to TakeoffAssemblyToReplaceGridConfig grid', () => {
    currencySymbolSubject.next('$m');

    const config = TestBed.inject(TakeoffAssemblyToReplaceGridConfig);
    expect(config.options.currencySymbol).toEqual('$m');
  });

  it('should provide the right columns to TakeoffAssemblyToReplace grid', () => {
    const dataFields = [
      'itemDescription',
      'assemblyType', 
      'priceTotal',
      'laborTotal',
    ];
    const config = TestBed.inject(TakeoffAssemblyToReplaceGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should configure grid with editing disabled', () => {
    const config = TestBed.inject(TakeoffAssemblyToReplaceGridConfig);
    
    expect(config.options.editing.allowUpdating).toBe(false);
  });

  it('should update currency symbol when HcuiEstimatesApi emits new value', () => {
    const config = TestBed.inject(TakeoffAssemblyToReplaceGridConfig);
    
    currencySymbolSubject.next('£');
    expect(config.options.currencySymbol).toEqual('£');
    
    currencySymbolSubject.next('€');
    expect(config.options.currencySymbol).toEqual('€');
  });
});