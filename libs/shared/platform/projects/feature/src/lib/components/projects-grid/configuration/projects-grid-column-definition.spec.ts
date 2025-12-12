import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectsGridColumnDefinition } from './projects-grid-column-definition';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

describe('ProjectsGridColumnDefinition', () => {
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
      providers: [ProjectsGridColumnDefinition],
    });
  });

  describe('configure project columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          alignment: 'left',
          cssClass: 'read-only-cell',
          minWidth: 100,
          width: '25%',
          allowSearch: true,
        },
      },
      {
        propertyName: 'startDate',
        expected: {
          dataField: 'startDate',
          alignment: 'left',
          cssClass: 'read-only-cell',
          minWidth: 100,
          width: '10%',
        },
      },
      {
        propertyName: 'endDate',
        expected: { dataField: 'endDate', alignment: 'left', cssClass: 'read-only-cell', minWidth: 100, width: '10%' },
      },
      {
        propertyName: 'lastVisited',
        expected: {
          dataField: 'lastVisited',
          alignment: 'left',
          cssClass: 'read-only-cell',
          minWidth: 100,
          width: '10%',
        },
      },
      {
        propertyName: 'modifiedOn',
        expected: {
          dataField: 'modifiedOn',
          alignment: 'left',
          cssClass: 'read-only-cell',
          minWidth: 100,
          width: '10%',
        },
      },
      {
        propertyName: 'modifiedBy',
        expected: {
          dataField: 'modifiedBy',
          alignment: 'left',
          cssClass: 'read-only-cell',
          minWidth: 100,
          width: '15%',
          allowSearch: true,
        },
      },
      {
        propertyName: 'createdOn',
        expected: {
          dataField: 'createdOn',
          alignment: 'left',
          cssClass: 'read-only-cell',
          visible: false,
          sortOrder: 'desc',
        },
      },
      {
        propertyName: 'projectOwnership',
        expected: {
          dataField: 'projectOwnership',
          alignment: 'left',
          cssClass: 'read-only-cell',
          minWidth: 100,
          width: '15%',
          allowSearch: true,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(ProjectsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          if (key !== 'calculateDisplayValue' && key !== 'calculateCellValue') {
            expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
          }
        });
      });
    });
  });

  it(`should return the right value for modifyByDisplayValue`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(ProjectsGridColumnDefinition);
    const testRowData = {
      modifiedBy: {
        firstName: 'testFirstName',
        lastName: 'testLastName',
      },
    } as ProjectResponse;

    expect(definitions.modifyByDisplayValue(testRowData)).toEqual('testFirstName testLastName');
  });

  it(`should return the right value for projectOwnershipDisplayValue`, () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(ProjectsGridColumnDefinition);
    const testRowData = {
      license: {
        accounts: [
          {
            name: 'testName',
            source: 'testSource',
          },
        ],
      },
    } as ProjectResponse;
    expect(definitions.projectOwnershipDisplayValue(testRowData)).toEqual('testName | testSource');
  });

  it('should show empty string for projectOwnershipDisplayValue if no account is present', () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = <T>() => {
      return <any>'caption';
    };

    const definitions = TestBed.inject(ProjectsGridColumnDefinition);
    const testRowData = {} as ProjectResponse;
    expect(definitions.projectOwnershipDisplayValue(testRowData)).toEqual('');
  });
});
