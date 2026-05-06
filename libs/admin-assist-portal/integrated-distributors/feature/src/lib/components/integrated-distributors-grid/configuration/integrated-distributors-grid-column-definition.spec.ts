import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { IntegratedDistributorsGridColumnDefinition } from './integrated-distributors-grid-column-definition';

describe('IntegratedDistributorsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [
        IntegratedDistributorsGridColumnDefinition
      ],
    });
  });

  describe('Grid columns', () => {
    const cases = [
      {
        propertyName: 'companyName',
        expect: {
          dataField: 'companyName',
          name: 'companyName'
        },
      },
      {
        propertyName: 'parentCompanyName',
        expect: {
          dataField: 'parentCompanyName',
          name: 'parentCompanyName',
        },
      },
      {
        propertyName: 'companyId',
        expect: {
          dataField: 'companyId',
          name: 'companyId',
        },
      },
      {
        propertyName: 'parentCompanyId',
        expect: {
          dataField: 'parentCompanyId',
          name: 'parentCompanyId',
        },
      },
      {
        propertyName: 'isIntegratedForPricing',
        expect: {
          dataField: 'isIntegratedForPricing',
          name: 'isIntegratedForPricing',
        },
      },
      {
        propertyName: 'isIntegratedForProcurement',
        expect: {
          dataField: 'isIntegratedForProcurement',
          name: 'isIntegratedForProcurement'
        },
      },
      {
        propertyName: 'itemConfigurationLastProcessedDateTimeUtc',
        expect: {
          dataField: 'itemConfigurationLastProcessedDateTimeUtc',
          name: 'itemConfigurationLastProcessedDateTimeUtc',
        },
      },
      {
        propertyName: 'directConnectUrl',
        expect: {
          dataField: 'directConnectUrl',
          name: 'directConnectUrl',
        },
      },
      {
        propertyName: 'directConnectCheckDistributorItems',
        expect: {
          dataField: 'directConnectCheckDistributorItems',
          name: 'directConnectCheckDistributorItems'
        },
      },
      {
        propertyName: 'directConnectEnabled',
        expect: {
          dataField: 'directConnectEnabled',
          name: 'directConnectEnabled'
        },
      },
      {
        propertyName: 'directConnectUseBoomi',
        expect: {
          dataField: 'directConnectUseBoomi',
          name: 'directConnectUseBoomi'
        },
      },
      {
        propertyName: 'directConnectMethod',
        expect: {
          dataField: 'directConnectMethod',
          name: 'directConnectMethod'
        },
      },
      {
        propertyName: 'directConnectUseParentProfile',
        expect: {
          dataField: 'directConnectUseParentProfile',
          name: 'directConnectUseParentProfile'
        },
      },
      {
        propertyName: 'directConnectRelationshipsCount',
        expect: {
          dataField: 'directConnectRelationshipsCount',
          name: 'directConnectRelationshipsCount'
        },
      },
      {
        propertyName: 'priceFileRelationshipsCount',
        expect: {
          dataField: 'priceFileRelationshipsCount',
          name: 'priceFileRelationshipsCount'
        },
      },
      {
        propertyName: 'checkParentDuringSXItemMatch',
        expect: {
          dataField: 'checkParentDuringSXItemMatch',
          name: 'checkParentDuringSXItemMatch'
        },
      },
      {
        propertyName: 'sxProEnabled',
        expect: {
          dataField: 'sxProEnabled',
          name: 'sxProEnabled'
        },
      },
      {
        propertyName: 'transactionalBillingEnabled',
        expect: {
          dataField: 'transactionalBillingEnabled',
          name: 'transactionalBillingEnabled'
        },
      }
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => 'caption' as any;

        const definitions = TestBed.inject(IntegratedDistributorsGridColumnDefinition);

        Object.keys(testData.expect).forEach((key) => {
          expect((definitions as any)[testData.propertyName][key]).toEqual((testData.expect as any)[key]);
        });
      });
    });
  });

  describe('getGridColumns', () => {
    it('should return all columns in getGridColumns', () => {
      const definitions = TestBed.inject(IntegratedDistributorsGridColumnDefinition);
      const columns = definitions.getGridColumns();
      
      expect(columns.length).toBe(18);
      expect(columns[0].dataField).toBe('companyName');
      expect(columns[17].dataField).toBe('transactionalBillingEnabled');
    });
  });
});
