import { TestBed } from '@angular/core/testing';
import { DrawingFullNameCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { featureScopeName } from '../../../../transloco.scope';
import { DrawingsSelectionGridColumnDefinition } from './drawings-selection-grid-column-definition';

describe('DrawingsSelectionGridColumnDefinition', () => {
  beforeEach(() => {
    jest.clearAllMocks();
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
      providers: [DrawingsSelectionGridColumnDefinition],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          width: '75%',
          customCellTemplate: {
            templateName: 'drawingFullNameCellTemplate',
            component: DrawingFullNameCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'isCurrentDrawing',
        expected: {
          dataField: 'isActive',
          caption: '',
          width: '25%',
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(DrawingsSelectionGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          if (key === 'customCellTemplate') {
            expect(definitions[testData.propertyName][key]).toEqual(
              expect.objectContaining({
                templateName: testData.expected.customCellTemplate.templateName,
                component: DrawingFullNameCellTemplateComponent,
              })
            );
          } else {
            expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
          }
        });
      });

      it('should set customCellTemplate for name column with DrawingFullNameCellTemplateComponent', () => {
        const definitions = TestBed.inject(DrawingsSelectionGridColumnDefinition);
        const nameColumn = definitions.name;
        expect(nameColumn.customCellTemplate).toBeDefined();
        expect(nameColumn.customCellTemplate.templateName).toBe('drawingFullNameCellTemplate');

        expect(nameColumn.customCellTemplate.component).toBe(DrawingFullNameCellTemplateComponent);
      });
    });
  });

  describe('Display Current Drawing', () => {
    it(`should display 'current drawing' text for active drawing row`, () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue('current drawing');
      const definitions = TestBed.inject(DrawingsSelectionGridColumnDefinition);

      expect(definitions.isCurrentDrawing.customizeText({ value: true })).toEqual('current drawing');
    });

    it(`should display empty text for non active drawing row`, () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest
        .spyOn(translocoService, 'translate')
        .mockImplementation(() => `${featureScopeName}.autoRenameSelectDrawings.grid.currentDrawing`)
        .mockReturnValue('current drawing');
      const definitions = TestBed.inject(DrawingsSelectionGridColumnDefinition);

      expect(definitions.isCurrentDrawing.customizeText({ value: false })).toEqual('');
    });
  });
});
