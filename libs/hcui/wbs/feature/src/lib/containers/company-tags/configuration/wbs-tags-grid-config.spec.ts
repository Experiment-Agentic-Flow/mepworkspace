import { TestBed } from '@angular/core/testing';
import { WbsTagsGridConfig } from './wbs-tags-grid-config';
import { WbsTagsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { BehaviorSubject, EMPTY } from 'rxjs';

describe('WbsTagsGridConfig', () => {
  const wbsFacadeStub: WbsFacade = <any>{
    tagsForCategory$: EMPTY,
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        WbsTagsGridConfig,
        WbsTagsGridColumnDefinition,
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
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
