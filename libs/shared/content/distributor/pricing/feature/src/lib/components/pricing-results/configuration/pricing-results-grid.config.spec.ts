import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { PricingResultsGridConfig } from './pricing-results-grid.config';
import { PricingResultsGridColumnDefinition } from './pricing-results-grid-column-definition';
import { PricingResultsGridDistributorColumnDefinition } from './pricing-results-grid-distributor-column-definition';
import { StateService } from '../../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

function toCamelCase(str: string) {
  const words = str.split(/[\s\-]+/);
  const capitalizedWords = words.map((word: string, index: number) => {
    return index === 0 ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  });
  return capitalizedWords.join('');
}

const stateServiceStub = MockService(StateService, {
  isCurrencySymbolVisible$: EMPTY,
});

describe('PricingResultsGridConfig', () => {
  beforeEach(() => {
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
        PricingResultsGridConfig,
        PricingResultsGridColumnDefinition,
        PricingResultsGridDistributorColumnDefinition,
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should add base columns by default', () => {
    const dataFields = ['groupAlternate', 'itemDescription', 'size', 'uom', 'quantity', 'acceptedPrice', 'budget'];
    const config = TestBed.inject(PricingResultsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  [
    {
      dataFields: ['groupAlternate', 'itemDescription', 'size', 'uom', 'quantity', '1', '2', 'acceptedPrice', 'budget'],
      isDistributorStockVisible: false,
    },
    {
      dataFields: [
        'groupAlternate',
        'itemDescription',
        'size',
        'uom',
        'quantity',
        '1',
        '1 stock',
        '2',
        '2 stock',
        'acceptedPrice',
        'budget',
      ],
      isDistributorStockVisible: true,
    },
  ].forEach((testcase) => {
    it('should add distributor columns into columns of configuration option between quantity and accepted price', () => {
      const config = TestBed.inject(PricingResultsGridConfig);
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => {
        return <any>'$';
      };
      config.getGridOptions(
        [
          { distributorId: '1', name: 'distributor1' },
          { distributorId: '2', name: 'distributor2' },
        ] as any,
        testcase.isDistributorStockVisible
      );

      expect(config.options.columns.length).toEqual(testcase.dataFields.length);
      testcase.dataFields.forEach((dataField, index) => {
        expect(config.options.columns[index].dataField).toEqual(dataField);
      });
    });
  });

  [{ isDistributorStockVisible: false }, { isDistributorStockVisible: true }].forEach((testCase) => {
    it('should start adding distributor column with currency symbol as fifth column if the flag is true', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isCurrencySymbolVisible$ = of(true);
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => {
        return <any>'$';
      };
      const config = TestBed.inject(PricingResultsGridConfig);

      config.getGridOptions([{ distributorId: '1', name: 'distributor1' }] as any, testCase.isDistributorStockVisible);

      expect(config.options.columns[5].caption).toEqual('distributor1 ($)');
      expect(config.options.columns[5].dataField).toEqual('1');
    });
  });
  [{ isDistributorStockVisible: false }, { isDistributorStockVisible: true }].forEach((testCase) => {
    it('should start adding distributor column without currency symbol as fifth column if the flag is false', () => {
      const stateService = TestBed.inject(StateService);
      stateService.isCurrencySymbolVisible$ = of(false);
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = () => {
        return <any>'$';
      };
      const config = TestBed.inject(PricingResultsGridConfig);

      config.getGridOptions([{ distributorId: '1', name: 'distributor1' }] as any, testCase.isDistributorStockVisible);

      expect(config.options.columns[5].caption).toEqual('distributor1');
      expect(config.options.columns[5].dataField).toEqual('1');
    });
  });
  it('should add distributor column in alphabatical order', () => {
    const dataFields = [
      'groupAlternate',
      'itemDescription',
      'size',
      'uom',
      'quantity',
      '4',
      '1',
      '3',
      '2',
      'acceptedPrice',
      'budget',
    ];
    const config = TestBed.inject(PricingResultsGridConfig);
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => {
      return <any>'$';
    };
    config.getGridOptions(
      [
        { distributorId: '1', name: 'distributor2' },
        { distributorId: '2', name: 'distributor4' },
        { distributorId: '3', name: 'distributor3' },
        { distributorId: '4', name: 'distributor1' },
      ] as any,
      false
    );

    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should add distributor stock columns after each distributor when isDistributorStockVisible flag is on true', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isCurrencySymbolVisible$ = of(false);
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => {
      return <any>'$';
    };
    const config = TestBed.inject(PricingResultsGridConfig);
    const expectedNoOfColumns = 11;

    config.getGridOptions(
      [
        { distributorId: '1', name: 'distributor1' },
        { distributorId: '2', name: 'distributor2' },
      ] as any,
      true
    );

    expect(config.options.columns[5].caption).toEqual('distributor1');
    expect(config.options.columns[5].dataField).toEqual('1');

    expect(config.options.columns[6].caption).toEqual('distributor1 Stock');
    expect(config.options.columns[6].dataField).toEqual('1 stock');

    expect(config.options.columns[7].caption).toEqual('distributor2');
    expect(config.options.columns[7].dataField).toEqual('2');

    expect(config.options.columns[8].caption).toEqual('distributor2 Stock');
    expect(config.options.columns[8].dataField).toEqual('2 stock');

    expect(config.options.columns.length).toEqual(expectedNoOfColumns);
  });

  it('should NOT add distributor stock columns after each distributor when isDistributorStockVisible flag is on false', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isCurrencySymbolVisible$ = of(false);
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => {
      return <any>'$';
    };
    const config = TestBed.inject(PricingResultsGridConfig);
    const expectedNoOfColumns = 9;

    config.getGridOptions(
      [
        { distributorId: '1', name: 'distributor1' },
        { distributorId: '2', name: 'distributor2' },
      ] as any,
      false
    );

    expect(config.options.columns[5].caption).toEqual('distributor1');
    expect(config.options.columns[5].dataField).toEqual('1');

    expect(config.options.columns[6].caption).toEqual('distributor2');
    expect(config.options.columns[6].dataField).toEqual('2');

    expect(config.options.columns.length).toEqual(expectedNoOfColumns);
  });

  it('should add currency symbol when isCurrencySymbolVisible flag is on true', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isCurrencySymbolVisible$ = of(true);
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => {
      return <any>'$';
    };
    const config = TestBed.inject(PricingResultsGridConfig);
    const expectedNoOfColumns = 11;

    config.getGridOptions(
      [
        { distributorId: '1', name: 'distributor1' },
        { distributorId: '2', name: 'distributor2' },
      ] as any,
      true
    );

    expect(config.options.columns[5].caption).toEqual('distributor1 ($)');
    expect(config.options.columns[5].dataField).toEqual('1');

    expect(config.options.columns[6].caption).toEqual('distributor1 Stock');
    expect(config.options.columns[6].dataField).toEqual('1 stock');

    expect(config.options.columns[7].caption).toEqual('distributor2 ($)');
    expect(config.options.columns[7].dataField).toEqual('2');

    expect(config.options.columns[8].caption).toEqual('distributor2 Stock');
    expect(config.options.columns[8].dataField).toEqual('2 stock');

    expect(config.options.columns.length).toEqual(expectedNoOfColumns);
  });

  it('should NOT add currency symbol when isCurrencySymbolVisible flag is on false', () => {
    const stateService = TestBed.inject(StateService);
    stateService.isCurrencySymbolVisible$ = of(false);
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = () => {
      return <any>'$';
    };
    const config = TestBed.inject(PricingResultsGridConfig);
    const expectedNoOfColumns = 9;

    config.getGridOptions(
      [
        { distributorId: '1', name: 'distributor1' },
        { distributorId: '2', name: 'distributor2' },
      ] as any,
      false
    );

    expect(config.options.columns[5].caption).toEqual('distributor1');
    expect(config.options.columns[5].dataField).toEqual('1');

    expect(config.options.columns[6].caption).toEqual('distributor2');
    expect(config.options.columns[6].dataField).toEqual('2');

    expect(config.options.columns.length).toEqual(expectedNoOfColumns);
  });

  it('should add accepted price as second last column', () => {
    const config = TestBed.inject(PricingResultsGridConfig);

    config.getGridOptions(
      [
        { distributorId: '2', name: 'distributor2' },
        { distributorId: '4', name: 'distributor4' },
        { distributorId: '3', name: 'distributor3' },
        { distributorId: '1', name: 'distributor1' },
      ] as any,
      false
    );

    expect(config.options.columns[config.options.columns.length - 2].dataField).toEqual('acceptedPrice');
  });

  it('should add budget as last column', () => {
    const config = TestBed.inject(PricingResultsGridConfig);

    config.getGridOptions(
      [
        { distributorId: '2', name: 'distributor2' },
        { distributorId: '4', name: 'distributor4' },
        { distributorId: '3', name: 'distributor3' },
        { distributorId: '1', name: 'distributor1' },
      ] as any,
      false
    );

    expect(config.options.columns[config.options.columns.length - 1].dataField).toEqual('budget');
  });

  describe('onCellPrepared', () => {
    ['acceptedPrice', 'budget'].forEach((columnName) => {
      it(`should set the id for column = ${columnName}`, () => {
        const config = TestBed.inject(PricingResultsGridConfig);
        const fakeElement = <any>{
          column: { dataField: columnName },
          cellElement: {
            querySelector: () => {},
            querySelectorAll: () => {},
          },
        };
        const element = { id: '', name: 'test-input' };

        fakeElement.cellElement.querySelector = () => element;
        config.options.onCellPrepared(fakeElement);

        let expectedResponse = columnName;
        expect(element.id).toEqual(expectedResponse);
      });
    });

    ['distributorColumn read-only-cell'].forEach((columnName) => {
      it(`should set the id for column = ${columnName}`, () => {
        const config = TestBed.inject(PricingResultsGridConfig);
        const fakeElement = <any>{
          column: { cssClass: columnName, caption: columnName },
          cellElement: {
            querySelector: () => {},
            querySelectorAll: () => {},
          },
        };
        const element = { id: '', name: 'test-input' };

        fakeElement.cellElement.querySelector = () => element;
        config.options.onCellPrepared(fakeElement);

        let expectedResponse = toCamelCase(columnName);
        expect(element.id).toEqual(expectedResponse);
      });
    });
  });
});
