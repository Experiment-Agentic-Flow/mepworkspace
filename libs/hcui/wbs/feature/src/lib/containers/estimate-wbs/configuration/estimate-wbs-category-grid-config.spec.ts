import { TestBed } from '@angular/core/testing';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { EstimateWbsCategoryGridConfig } from './estimate-wbs-category-grid-config';
import { BehaviorSubject } from 'rxjs';

describe('EstimateWbsCategoryGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EstimateWbsCategoryGridConfig,
        WbsGridColumnDefinition,
        {
          provide: TranslocoService,
          useValue: {
            translate: () => {
              return '';
            },
            selectTranslate: () => {
              return new BehaviorSubject('');
            },
          },
        },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: 'wbs',
          },
          multi: true,
        },
      ],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(EstimateWbsCategoryGridConfig);
    expect(service).toBeTruthy();
  });

  it('should provide the right columns to the grid', () => {
    const dataFields = ['name', 'industry'];
    const config = TestBed.inject(EstimateWbsCategoryGridConfig);

    const gridOptions = config.getGridOptions();
    expect(gridOptions.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(gridOptions.columns[index].dataField).toEqual(dataField);
    });
  });

  it(`should set editing mode to 'cell'`, () => {
    const config = TestBed.inject(EstimateWbsCategoryGridConfig);

    const gridOptions = config.getGridOptions();
    expect(gridOptions.editing.mode).toEqual('cell');
  });
});
