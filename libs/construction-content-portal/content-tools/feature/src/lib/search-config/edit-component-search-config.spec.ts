import { TestBed } from '@angular/core/testing';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';
import { featureScopeName } from '../transloco.scope';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EditComponentSearchConfig } from './edit-component-search.config';
import { MockService } from 'ng-mocks';
import { ContentToolsFacade } from '@hcworkspace/construction-content-portal/content-tools/data-access';
import { of } from 'rxjs';

describe('EditComponentSearchConfig', () => {
  let editComponentSearchConfig: EditComponentSearchConfig;
  beforeEach(() => {
    const mockColumns = [
      createColumnOptions({
        dataField: 'resUpc',
        caption: 'UPC',
      }),
    ];

    const contentToolsFacadeStub = MockService(ContentToolsFacade, {
      rowClicked:()=> {},
      isRowClicked$: of({
        flag: false,
        productName: ""
      })
    });

    editComponentSearchConfig = new EditComponentSearchConfig('', '', null, mockColumns, contentToolsFacadeStub );
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        EditComponentSearchConfig,
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        { provide: ContentToolsFacade, useFactory: () => contentToolsFacadeStub }
      ],
    });
  });

  it('should be created', () => {
    expect(EditComponentSearchConfig).toBeTruthy();
  });

  it(`should provide grid options with column`, () => {
    const columns = editComponentSearchConfig.components.resultsComponent.componentConfig.gridOptions.columns;
    expect(columns[0].dataField).toEqual('resUpc');
  });

  describe('createToolbarOptions', () => {
    it(`should call the method createToolbarOptions and return correct config`, () => {
      const result = editComponentSearchConfig.createToolbarOptions();
      expect(result.visible).toBeTruthy();
      expect(result.showColumnPicker).toBeTruthy();
      expect(result.items.length).toEqual(0);
      expect(result.showColumnGrouping).toBeFalsy();
    });
  });

  describe('rowClick', () => {
    it(`should set the row click properties`, () => {
      let event = {
        data: {
          productName: ""
        }
      }
      spyOn(editComponentSearchConfig, 'onRowClick').and.callThrough();
      editComponentSearchConfig.onRowClick(event);
      expect(editComponentSearchConfig.onRowClick).toHaveBeenCalled();
    });
  });
});
