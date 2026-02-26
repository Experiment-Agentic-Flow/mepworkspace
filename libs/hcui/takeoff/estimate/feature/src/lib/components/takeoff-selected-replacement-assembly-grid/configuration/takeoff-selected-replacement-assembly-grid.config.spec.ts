import { TestBed } from '@angular/core/testing';
import { TakeoffSelectedReplacementAssemblyGridConfig } from './takeoff-selected-replacement-assembly-grid.config';
import { TakeoffSelectedReplacementAssemblyGridColumnDefinition } from './takeoff-selected-replacement-assembly-grid-column-definition';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ReplaySubject } from 'rxjs';

describe('TakeoffSelectedReplacementAssemblyGridConfig', () => {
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
        TakeoffSelectedReplacementAssemblyGridConfig,
        { provide: TakeoffSelectedReplacementAssemblyGridColumnDefinition, useValue: columnDefinitionsStub },
        { provide: HcuiEstimatesApi, useFactory: () => hcuiEstimatesApiStub },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(TakeoffSelectedReplacementAssemblyGridConfig);
    expect(service).toBeTruthy();
  });

  it('should create grid options with correct configuration', () => {
    const service = TestBed.inject(TakeoffSelectedReplacementAssemblyGridConfig);
    expect(service.options).toBeDefined();
    expect(service.options.editing.allowUpdating).toBe(false);
  });

  it('should have correct number of columns', () => {
    const service = TestBed.inject(TakeoffSelectedReplacementAssemblyGridConfig);
    expect(service.options.columns.length).toBe(4);
  });

  it('should update currency symbol when HcuiEstimatesApi emits new value', () => {
    const config = TestBed.inject(TakeoffSelectedReplacementAssemblyGridConfig);

    currencySymbolSubject.next('£');
    expect(config.options.currencySymbol).toEqual('£');

    currencySymbolSubject.next('€');
    expect(config.options.currencySymbol).toEqual('€');
  });

  it('should include all expected columns', () => {
    const service = TestBed.inject(TakeoffSelectedReplacementAssemblyGridConfig);
    const columnDataFields = service.options.columns.map((col: any) => col.dataField);
    expect(columnDataFields).toContain('itemDescription');
    expect(columnDataFields).toContain('assemblyType');
    expect(columnDataFields).toContain('priceTotal');
    expect(columnDataFields).toContain('laborTotal');
  });
});
