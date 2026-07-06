import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { MockService } from 'ng-mocks';
import { Subject } from 'rxjs';
import { ItemPreviewGridConfig } from './item-preview-grid.config';
import { ItemPreviewGridColumnDefinition } from './item-preview-grid-column-definition';

describe('ItemPreviewGridConfig', () => {
  let currencySymbolSubject: Subject<string>;

  beforeEach(() => {
    currencySymbolSubject = new Subject<string>();

    const hcuiEstimatesApi = MockService(HcuiEstimatesApi, {
      currencySymbol$: currencySymbolSubject.asObservable(),
    });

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
        ItemPreviewGridConfig,
        ItemPreviewGridColumnDefinition,
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApi },
      ],
    });
  });

  it('should create', () => {
    const config = TestBed.inject(ItemPreviewGridConfig);

    expect(config).toBeTruthy();
  });

  describe('getGridOptions', () => {
    it('should return the configured grid options', () => {
      const config = TestBed.inject(ItemPreviewGridConfig);

      const options = config.getGridOptions();

      expect(options).toBe(config.options);
    });

    it('should initialize options with the 14 preview columns', () => {
      const config = TestBed.inject(ItemPreviewGridConfig);
      const columnDefinition = TestBed.inject(ItemPreviewGridColumnDefinition);

      const options = config.getGridOptions();

      expect(options.columns).toEqual([
        columnDefinition.colorIndicator,
        columnDefinition.description,
        columnDefinition.size,
        columnDefinition.count,
        columnDefinition.lengthAddition,
        columnDefinition.parallelRuns,
        columnDefinition.runsToFill,
        columnDefinition.lengthMultiplier,
        columnDefinition.wireAllowance,
        columnDefinition.quantity,
        columnDefinition.labor,
        columnDefinition.price,
        columnDefinition.howMany,
        columnDefinition.howOften,
      ]);
    });

    it('should set columnAutoWidth to false for horizontal scrolling', () => {
      const config = TestBed.inject(ItemPreviewGridConfig);

      const options = config.getGridOptions();

      expect(options.columnAutoWidth).toBe(false);
    });
  });

  describe('currencySymbol$', () => {
    it('should update options.currencySymbol when currencySymbol$ emits', () => {
      const config = TestBed.inject(ItemPreviewGridConfig);

      currencySymbolSubject.next('$');

      expect(config.options.currencySymbol).toBe('$');
    });

    it('should update options.currencySymbol when currencySymbol$ emits a new value', () => {
      const config = TestBed.inject(ItemPreviewGridConfig);

      currencySymbolSubject.next('$');
      currencySymbolSubject.next('€');

      expect(config.options.currencySymbol).toBe('€');
    });
  });
});
