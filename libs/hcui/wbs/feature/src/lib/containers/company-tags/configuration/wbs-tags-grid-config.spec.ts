import { TestBed } from '@angular/core/testing';
import { WbsTagsGridConfig } from './wbs-tags-grid-config';
import { WbsTagsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TranslocoService } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';

describe('WbsTagsGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        WbsTagsGridConfig,
        { provide: WbsTagsGridColumnDefinition, useFactory: () => MockService(WbsTagsGridColumnDefinition) },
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
    const columnsConfig = TestBed.inject(WbsTagsGridColumnDefinition);
    columnsConfig.name = <any>{
      dataField: 'name'
    }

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

  it('should set the initial configuration', () => {
    const config = TestBed.inject(WbsTagsGridConfig);

    const gridOptions = config.getGridOptions();

    expect(gridOptions.editing.allowAdding).toEqual(true);
    expect(gridOptions.editing.allowUpdating).toEqual(false);
    expect(gridOptions.editing.newRowHasExclusivity).toEqual(false);
    expect(gridOptions.errorRowEnabled).toEqual(false);
    expect(gridOptions.repaintChangesOnly).toEqual(true);
  });
});
