import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';

import { AssemblyPriceLaborGridColumnDefinition } from './assembly-price-labor-grid-column-definition';
import { AssemblyPriceLaborGridConfig } from './assembly-price-labor-grid-config';

describe('AssemblyPriceLaborGridConfig', () => {
  let service: AssemblyPriceLaborGridConfig;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        AssemblyPriceLaborGridConfig,
        AssemblyPriceLaborGridColumnDefinition,
        {
          provide: TranslocoService,
          useValue: {
            translate: () => {
              return '';
            },
          },
        },
        {
          provide: TranslocoLocaleService,
          useValue: {
            getCurrencySymbol: () => {
              return '$';
            },
          },
        },
      ],
    });
    service = TestBed.inject(AssemblyPriceLaborGridConfig);
  });

  it('should provide the right columns to the grid', () => {
    const dataFields = ['price', 'labor'];
    const config = TestBed.inject(AssemblyPriceLaborGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should  return the grid options', () => {
    const gridConfig = TestBed.inject(AssemblyPriceLaborGridConfig);
    const gridOptions = gridConfig.getGridOptions();

    expect(gridOptions).toEqual(gridConfig.options);
  });
});
