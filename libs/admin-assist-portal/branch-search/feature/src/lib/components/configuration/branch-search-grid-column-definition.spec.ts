import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { BranchSearchGridColumnDefinition } from './branch-search-grid-column-definition';

describe('BranchSearchGridColumnDefinition', () => {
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
        TranslocoLocaleModule
      ],
      providers: [
        BranchSearchGridColumnDefinition,
        provideTranslocoLocale(),
      ],
    });
  });

  describe('Grid columns', () => {
    const cases = [
      {
        propertyName: 'branchName',
        expect: {
          dataField: 'companyName',
          name: 'branchName'
        },
      },
      {
        propertyName: 'branchId',
        expect: {
          dataField: 'tsoCompanyId',
          name: 'branchId',
        },
      },
      {
        propertyName: 'parentId',
        expect: {
          dataField: 'tsoParentCompanyId',
          name: 'parentId',
        },
      },
      {
        propertyName: 'address',
        expect: {
          dataField: 'addresses',
          name: 'address',
        },
      },
      {
        propertyName: 'companyPhone',
        expect: {
          dataField: 'phones',
          name: 'companyPhone',
        },
      },
      {
        propertyName: 'userName',
        expect: {
          dataField: 'users',
          name: 'userName'
        },
      },
      {
        propertyName: 'email',
        expect: {
          dataField: 'users',
          name: 'email',
        },
      },
      {
        propertyName: 'branchType',
        expect: {
          dataField: 'companyHierarchyLevel',
          name: 'branchType',
        },
      },
      {
        propertyName: 'status',
        expect: {
          dataField: 'companyStatus',
          name: 'status'
        },
      },
      {
        propertyName: 'actions',
        expect: {
          dataField: 'actions',
          name: 'actions'
        }
      }
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => 'caption' as any;

        const definitions = TestBed.inject(BranchSearchGridColumnDefinition);

        Object.keys(testData.expect).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expect[key]);
        });
      });
    });
  });
});