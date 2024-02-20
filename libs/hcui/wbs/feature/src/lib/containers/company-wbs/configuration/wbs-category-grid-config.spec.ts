import { TestBed } from '@angular/core/testing';
import { WbsCategoryGridConfig } from './wbs-category-grid-config';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TranslocoService } from '@ngneat/transloco';

describe('WbsCategoryGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        WbsCategoryGridConfig,
        WbsGridColumnDefinition,
        {
          provide: TranslocoService,
          useValue: {
            translate: () => {
              return '';
            },
          },
        },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(WbsCategoryGridConfig);
    expect(service).toBeTruthy();
  });

  it('should provide the right columns to the grid', () => {
    const dataFields = ['treeName', 'industry'];
    const config = TestBed.inject(WbsCategoryGridConfig);

    const gridOptions = config.getGridOptions();
    expect(gridOptions.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(gridOptions.columns[index].dataField).toEqual(dataField);
    });
  });

  it(`should set editing mode to 'cell'`, () => {
    const config = TestBed.inject(WbsCategoryGridConfig);

    const gridOptions = config.getGridOptions();
    expect(gridOptions.editing.mode).toEqual('cell');
  });
});
