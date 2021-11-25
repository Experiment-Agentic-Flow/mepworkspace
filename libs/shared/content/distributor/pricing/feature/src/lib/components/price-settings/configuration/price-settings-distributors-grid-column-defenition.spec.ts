import { TestBed } from '@angular/core/testing';
import { DistributorAddressCellTemplateComponent } from '@hcworkspace/shared/content/distributor/shared/ui';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { PriceSettingsDistributorsGridColumnDefinition } from './price-settings-distributors-grid-column-defenition';

describe('PriceSettingsDistributorsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        PriceSettingsDistributorsGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });
  describe('configure distributors grid columns', () => {
    const cases = [
      {
        propertyName: 'name',
        expected: {
          dataField: 'name',
          sortIndex: 0,
          sortOrder: 'asc',
        },
      },
      {
        propertyName: 'distributorId',
        expected: {
          dataField: 'distributorId',
        },
      },
      {
        propertyName: 'distributorAddress',
        expected: {
          dataField: 'distributorAddress',
          customCellTemplate: {
            templateName: 'addressTemplate',
            component: DistributorAddressCellTemplateComponent,
          },
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(PriceSettingsDistributorsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });

    it('should use the addressTemplate as customCellTemplate for distributorAddress column', () => {
      const definitions = TestBed.inject(PriceSettingsDistributorsGridColumnDefinition);

      expect(definitions.distributorAddress.customCellTemplate.templateName).toEqual('addressTemplate');
    });
  });
});
