import { TestBed } from '@angular/core/testing';
import { WbsGridColumnDefinition } from './wbs-grid-column-definition';
import { TranslocoService } from '@jsverse/transloco';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { BehaviorSubject } from 'rxjs';

describe('WbsGridColumnDefinition', () => {
  const scope = [{ scope: 'wbs' }, { scope: 'test' }];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        WbsGridColumnDefinition,
        {
          provide: TranslocoService,
          useValue: {
            translate: () => {
              return '';
            },
            selectTranslate: () => {
              return new BehaviorSubject('');
            },
          },
        },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: scope,
          },
          multi: true,
        },
      ],
    });
  });

  describe('configure wbs grid columns', () => {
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
        },
      },
      {
        propertyName: 'industry',
        expected: {
          dataField: 'industry',
          caption: 'caption',
          cssClass: 'read-only-cell',
          allowSorting: false,
          allowSearch: false,
          allowFiltering: false,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };
        const columnDefinitions = TestBed.inject(WbsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(columnDefinitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
