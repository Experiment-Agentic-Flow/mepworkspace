import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { VersionDrawingsSelectionGridColumnDefinition } from './version-drawings-selection-grid-column-definition';
import { DrawingFullNameCellTemplateComponent } from '@hcworkspace/shared/estimating/drawings/ui';

describe('DrawingsSelectionGridColumnDefinition', () => {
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
      providers: [VersionDrawingsSelectionGridColumnDefinition],
    });
  });

  describe('configure custom item columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: { dataField: 'name', width: '100%' },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);
        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('customCellTemplate for name column', () => {
    it('should have a customCellTemplate with correct templateName and component', () => {
      const definitions = TestBed.inject(VersionDrawingsSelectionGridColumnDefinition);
      const nameCol = definitions.name;
      expect(nameCol.customCellTemplate).toBeDefined();
      expect(nameCol.customCellTemplate.templateName).toBe('drawingFullNameCellTemplate');
      expect(nameCol.customCellTemplate.component).toBe(DrawingFullNameCellTemplateComponent);
    });
  });
});
