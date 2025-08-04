import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';

import { VersionDrawingsSelectionGridColumnDefinition } from './version-drawings-selection-grid-column-definition';
import { VersionDrawingsSelectionGridConfig } from './version-drawings-selection-grid.config';

describe('VersionDrawingsSelectionGridConfig', () => {
  beforeEach(() => {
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
        VersionDrawingsSelectionGridConfig,
        VersionDrawingsSelectionGridColumnDefinition,
      ],
    });
  });

  it('should create', () => {
    const config = TestBed.inject(VersionDrawingsSelectionGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = ['name'];
    const config = TestBed.inject(VersionDrawingsSelectionGridConfig);

    const options = config.getGridOptions();

    expect(options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(options.columns[index].dataField).toEqual(dataField);
    });
  });
});
