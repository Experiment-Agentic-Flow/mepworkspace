import { TestBed } from "@angular/core/testing";
import { ContentListGridColumnDefinition } from "./content-list-grid-column-definition";

describe('ContentListGridColumnDefinition', () => {
    describe('configure content list grid columns', () => {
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
            }
          ];
          cases.forEach((testData) => {
            it(`should provide the ${testData.propertyName} column`, () => {
              const definitions = TestBed.inject(ContentListGridColumnDefinition);
      
              Object.keys(testData.expected).forEach((key) => {
                if (key !== ('calculateDisplayValue' || 'calculateCellValue')) {
                  expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
                }
              });
            });
          });
    });
});