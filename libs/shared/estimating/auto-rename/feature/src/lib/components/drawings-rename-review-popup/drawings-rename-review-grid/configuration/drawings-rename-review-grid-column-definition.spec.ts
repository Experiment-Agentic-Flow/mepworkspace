import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { DrawingsRenameReviewGridColumnDefinition } from './drawings-rename-review-grid-column-definition';
import { AutoRenameResultEditCellTemplateComponent } from '../templates/auto-rename-edit-cell-template/auto-rename-result-edit-cell-template.component';
import { AutoRenameResultCellTemplateComponent } from '../templates/auto-rename-cell-template/auto-rename-result-cell-template.component';

describe('DrawingsRenameReviewGridColumnDefinition', () => {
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
        DrawingsRenameReviewGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'originalDrawingName',
        expected: { dataField: 'originalDrawingName', width: '50%' },
      },
      {
        propertyName: 'extractedDrawingName',
        expected: {
          dataField: 'extractedDrawingName',
          width: '50%',
          customCellTemplate: {
            component: AutoRenameResultCellTemplateComponent,
            templateName: 'autoRenameResultCellTemplateComponent',
          },
          customEditCellTemplate: {
            component: AutoRenameResultEditCellTemplateComponent,
            templateName: 'autoRenameResultEditCellTemplateComponent',
          },
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(DrawingsRenameReviewGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
