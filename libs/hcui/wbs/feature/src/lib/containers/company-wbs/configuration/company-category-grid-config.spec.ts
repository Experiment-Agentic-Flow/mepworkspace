import { TestBed } from '@angular/core/testing';
import { CompanyCategoryGridConfig } from './company-category-grid-config';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';

describe('CompanyCategoryGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CompanyCategoryGridConfig,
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
    const service = TestBed.inject(CompanyCategoryGridConfig);
    expect(service).toBeTruthy();
  });

  it('should provide the right columns to the grid', () => {
    const dataFields = ['name', 'industry'];
    const config = TestBed.inject(CompanyCategoryGridConfig);

    const gridOptions = config.getGridOptions();
    expect(gridOptions.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(gridOptions.columns[index].dataField).toEqual(dataField);
    });
  });

  it(`should set editing mode to 'cell'`, () => {
    const config = TestBed.inject(CompanyCategoryGridConfig);

    const gridOptions = config.getGridOptions();
    expect(gridOptions.editing.mode).toEqual('cell');
  });
});
