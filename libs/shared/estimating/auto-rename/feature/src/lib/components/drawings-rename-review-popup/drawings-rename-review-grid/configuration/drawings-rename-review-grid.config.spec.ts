import { TestBed } from '@angular/core/testing';
import { TRANSLOCO_CONFIG, TranslocoTestingModule } from '@ngneat/transloco';

import { DrawingsRenameReviewGridConfig } from './drawings-rename-review-grid.config';
import { DrawingsRenameReviewGridColumnDefinition } from './drawings-rename-review-grid-column-definition';

describe('DrawingsRenameReviewGridConfig', () => {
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
        DrawingsRenameReviewGridConfig,
        DrawingsRenameReviewGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should create', () => {
    const config = TestBed.inject(DrawingsRenameReviewGridConfig);
    expect(config).toBeTruthy();
  });

  it('should provide the right columns ', () => {
    const dataFields = ['originalDrawingName', 'extractedDrawingName'];
    const config = TestBed.inject(DrawingsRenameReviewGridConfig);

    const options = config.getGridOptions();

    expect(options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(options.columns[index].dataField).toEqual(dataField);
    });
  });
});
