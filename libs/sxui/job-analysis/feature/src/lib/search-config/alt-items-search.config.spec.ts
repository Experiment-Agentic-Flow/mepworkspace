import { TestBed } from '@angular/core/testing';
import { AltItemsSearchConfig } from './alt-items-search.config';
import { TRANSLOCO_SCOPE, TranslocoTestingModule } from '@ngneat/transloco';
import { featureScopeName } from '../transloco.scope';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';

describe('AltItemsSearchConfig', () => {
  let altItemsSearchConfig: AltItemsSearchConfig;
  beforeEach(() => {
    const mockColumns = [
      createColumnOptions({
        dataField: 'resUpc',
        caption: 'UPC',
      }),
    ];

    altItemsSearchConfig = new AltItemsSearchConfig('', '', null, mockColumns);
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
        AltItemsSearchConfig,
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    });
  });

  it('should be created', () => {
    expect(altItemsSearchConfig).toBeTruthy();
  });

  it(`should provide grid options with column`, () => {
    const columns = altItemsSearchConfig.components.resultsComponent.componentConfig.gridOptions.columns;
    expect(columns[0].dataField).toEqual('resUpc');
  });

  describe('createToolbarOptions', () => {
    it(`should call the method createToolbarOptions and return correct config`, () => {
      const result = altItemsSearchConfig.createToolbarOptions();
      expect(result.visible).toBeTruthy();
      expect(result.showColumnPicker).toBeTruthy();
      expect(result.items.length).toEqual(0);
      expect(result.showColumnGrouping).toBeFalsy();
    });
  });
});
