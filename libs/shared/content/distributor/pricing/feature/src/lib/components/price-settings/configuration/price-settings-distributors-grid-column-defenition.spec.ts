import { TestBed } from '@angular/core/testing';
import { PriceSettingsDistributorsGridColumnDefinition } from './price-settings-distributors-grid-column-defenition';

describe('PriceSettingsDistributorsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PriceSettingsDistributorsGridColumnDefinition],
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
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const definitions = TestBed.inject(PriceSettingsDistributorsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });
});
