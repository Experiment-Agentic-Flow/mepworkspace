import { TestBed } from '@angular/core/testing';
import { WbsTagsGridConfig } from './wbs-tags-grid-config';
import { WbsTagsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TranslocoService } from '@ngneat/transloco';

describe('WbsTagsGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        WbsTagsGridConfig,
        WbsTagsGridColumnDefinition,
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
    const service = TestBed.inject(WbsTagsGridConfig);
    expect(service).toBeTruthy();
  });

  it('should provide the right columns to the grid', () => {
    const dataFields = ['name'];
    const config = TestBed.inject(WbsTagsGridConfig);

    const gridOptions = config.getGridOptions();
    expect(gridOptions.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(gridOptions.columns[index].dataField).toEqual(dataField);
    });
  });

  it(`should set editing mode to 'cell'`, () => {
    const config = TestBed.inject(WbsTagsGridConfig);

    const gridOptions = config.getGridOptions();
    expect(gridOptions.editing.mode).toEqual('cell');
  });
});
