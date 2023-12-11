import { TestBed } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';

import { DrawingsSelectionGridColumnDefinition } from './drawings-selection-grid-column-definition';
import { DrawingsSelectionGridConfig } from './drawings-selection-grid.config';

describe('DrawingsSelectionGridConfig', () => {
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
        DrawingsSelectionGridConfig,
        DrawingsSelectionGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should create', () => {
    const config = TestBed.inject(DrawingsSelectionGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = ['name', 'isActive'];
    const config = TestBed.inject(DrawingsSelectionGridConfig);

    const options = config.getGridOptions();

    expect(options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(options.columns[index].dataField).toEqual(dataField);
    });
  });
});
