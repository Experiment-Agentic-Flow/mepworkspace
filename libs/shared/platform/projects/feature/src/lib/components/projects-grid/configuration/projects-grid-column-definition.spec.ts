import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { ProjectsGridColumnDefinition } from './projects-grid-column-definition';

describe('ProjectsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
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
          width: '50%'
        },
      },
      {
        propertyName: 'startDate',
        expected: {
          dataField: 'startDate',
          alignment: 'left',
          cssClass: 'read-only-cell',
          minWidth: 100,
          width: '20%',
        },
      },
      {
        propertyName: 'endDate',
        expected: { dataField: 'endDate', alignment: 'left', cssClass: 'read-only-cell', minWidth: 100, width: '20%' },
      },
      {
        propertyName: 'lastVisited',
        expected: {
          dataField: 'lastVisited',
          alignment: 'left',
          cssClass: 'read-only-cell',
          minWidth: 100,
          width: '20%',
        },
      },
      {
        propertyName: 'modificationDate',
        expected: {
          dataField: 'modificationDate',
          alignment: 'left',
          cssClass: 'read-only-cell',
          minWidth: 100,
          width: '20%',
        },
      },
      {
        propertyName: 'modifiedBy',
        expected: {
          dataField: 'modifiedBy',
          alignment: 'left',
          cssClass: 'read-only-cell',
          minWidth: 100,
          width: '30%',
          calculateCellValue: () => 'calculateCellValue'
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
          width: '30%',
          calculateCellValue: () => 'calculateCellValue'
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
          if (key !== 'calculateCellValue') {
            expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
          }
        });
      });
    });
  });

  it(`should return the right value for modifiedBy calculateCellValue`, () => {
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
    };
    expect(definitions['modifiedBy'].calculateCellValue(testRowData)).toEqual('testFirstName testLastName');
  });

  it(`should return the right value for projectOwnership calculateCellValue`, () => {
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
    };
    expect(definitions['projectOwnership'].calculateCellValue(testRowData)).toEqual('testName | testSource');
  });
});
