import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import { AiDesignationsPreviewGridColumnDefinition } from './ai-designations-preview-grid-column-definition';

fdescribe('AiDesignationsPreviewGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        AiDesignationsPreviewGridColumnDefinition,
        { provide: TranslocoService, useValue: { getActiveLang: () => {} } },
      ],
    });
  });

  describe('configure ai designations columns', () => {
    const cases = [
      {
        propertyName: 'designationDescription',
        expected: {
          dataField: 'description',
          caption: 'translated',
          allowSorting: false,
          allowFiltering: false,
          allowEditing: true,
        },
      },    
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'translated';
        };

        const definitions = TestBed.inject(AiDesignationsPreviewGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
