import { TestBed } from '@angular/core/testing';
import { EstimateTagsGridConfig } from './estimate-tags-grid-config';
import { WbsTagsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';
import { MockService } from 'ng-mocks';

describe('CompanyTagsGridConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EstimateTagsGridConfig,
        { provide: WbsTagsGridColumnDefinition, useFactory: () => MockService(WbsTagsGridColumnDefinition) },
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
    const service = TestBed.inject(EstimateTagsGridConfig);
    expect(service).toBeTruthy();
  });

  it('should provide the right columns to the grid', () => {
    const dataFields = ['name'];
    const columnsConfig = TestBed.inject(WbsTagsGridColumnDefinition);
    columnsConfig.name = <any>{
      dataField: 'name',
    };

    const config = TestBed.inject(EstimateTagsGridConfig);

    const gridOptions = config.getGridOptions();
    expect(gridOptions.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(gridOptions.columns[index].dataField).toEqual(dataField);
    });
  });

  it(`should set editing mode to 'cell'`, () => {
    const config = TestBed.inject(EstimateTagsGridConfig);

    const gridOptions = config.getGridOptions();
    expect(gridOptions.editing.mode).toEqual('cell');
  });

  it('should set the initial configuration', () => {
    const config = TestBed.inject(EstimateTagsGridConfig);

    const gridOptions = config.getGridOptions();

    expect(gridOptions.editing.allowAdding).toEqual(true);
    expect(gridOptions.editing.allowUpdating).toEqual(false);
    expect(gridOptions.editing.newRowHasExclusivity).toEqual(false);
    expect(gridOptions.errorRowEnabled).toEqual(false);
    expect(gridOptions.repaintChangesOnly).toEqual(true);
    expect(gridOptions.paging.enabled).toEqual(true);
    expect(gridOptions.paging.pageSize).toEqual(100);
    expect(gridOptions.scrolling.mode).toEqual('virtual');
    expect(gridOptions.scrolling.rowRenderingMode).toEqual('virtual');
    expect(gridOptions.scrolling.showScrollbar).toEqual('onHover');
  });
});
