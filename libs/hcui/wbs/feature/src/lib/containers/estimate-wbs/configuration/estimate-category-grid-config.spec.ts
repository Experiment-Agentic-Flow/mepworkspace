import { TestBed } from '@angular/core/testing';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { EstimateCategoryGridConfig } from './estimate-category-grid-config';
import { BehaviorSubject } from 'rxjs';

describe('EstimateCategoryGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EstimateCategoryGridConfig,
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
    const service = TestBed.inject(EstimateCategoryGridConfig);
    expect(service).toBeTruthy();
  });

  it('should provide the right columns to the grid', () => {
    const dataFields = ['name', 'industry'];
    const config = TestBed.inject(EstimateCategoryGridConfig);

    const gridOptions = config.getGridOptions();
    expect(gridOptions.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(gridOptions.columns[index].dataField).toEqual(dataField);
    });
  });

  it(`should set editing mode to 'cell'`, () => {
    const config = TestBed.inject(EstimateCategoryGridConfig);

    const gridOptions = config.getGridOptions();
    expect(gridOptions.editing.mode).toEqual('cell');
  });
});
