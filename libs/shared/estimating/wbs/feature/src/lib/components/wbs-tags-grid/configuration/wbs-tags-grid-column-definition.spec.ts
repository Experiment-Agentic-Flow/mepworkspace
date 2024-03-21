import { TestBed } from '@angular/core/testing';
import { WbsTagsGridColumnDefinition } from './wbs-tags-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';

describe('WbsTagsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        WbsTagsGridColumnDefinition,
        {
          provide: TranslocoService,
          useValue: {
            translate: () => {
              return '';
            },
          },
        },
      ],
    });
  });

  describe('configure wbs tags grid columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          caption: 'caption',
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowSearch: false,
          allowFiltering: false,
          allowEditing: true,
        },
      }
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };
        const columnDefinitions = TestBed.inject(WbsTagsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(columnDefinitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
