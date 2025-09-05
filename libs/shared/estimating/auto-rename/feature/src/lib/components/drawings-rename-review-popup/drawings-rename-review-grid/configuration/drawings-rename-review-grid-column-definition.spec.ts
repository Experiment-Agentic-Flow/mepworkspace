import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';

import { DrawingFullNameCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';
import { AutoRenameResultCellTemplateComponent } from '../templates/auto-rename-cell-template/auto-rename-result-cell-template.component';
import { AutoRenameResultEditCellTemplateComponent } from '../templates/auto-rename-edit-cell-template/auto-rename-result-edit-cell-template.component';
import { DrawingsRenameReviewGridColumnDefinition } from './drawings-rename-review-grid-column-definition';

describe('DrawingsRenameReviewGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [DrawingsRenameReviewGridColumnDefinition],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'originalDrawingName',
        expected: {
          dataField: 'originalDrawingName',
          width: '50%',
          customCellTemplate: {
            templateName: 'drawingFullNameCellTemplate',
            component: DrawingFullNameCellTemplateComponent,
          },
        },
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
          if (key === 'customCellTemplate' || key === 'customEditCellTemplate') {
            expect(definitions[testData.propertyName][key]).toEqual(
              expect.objectContaining({
                templateName: testData.expected[key].templateName,
                component: testData.expected[key].component,
              })
            );
          } else {
            expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
          }
        });
      });
    });
  });
});
