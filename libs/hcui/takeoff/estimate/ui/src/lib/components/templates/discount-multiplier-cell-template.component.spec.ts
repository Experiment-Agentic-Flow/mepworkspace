import { TestBed } from '@angular/core/testing';
import { DiscountMultiplierCellTemplateComponent } from './discount-multiplier-cell-template.component';

describe('DiscountMultiplierCellTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DiscountMultiplierCellTemplateComponent],
    }).compileComponents();
  });

  const testCases = [
    { unitPrice: 10, catalog: 'NonTypical', expected: true },
    { unitPrice: 0, catalog: 'NonTypical', expected: false },
    { unitPrice: 10, catalog: 'Typical', expected: false },
    { unitPrice: 0, catalog: 'Typical', expected: false },
  ];

  describe('displayCellWithValue', () => {
    testCases.forEach((testCase) => {
      it(`should return ${testCase.expected} when unitPrice is ${testCase.unitPrice} and catalog is ${testCase.catalog}`, () => {
        const fixture = TestBed.createComponent(DiscountMultiplierCellTemplateComponent);
        const cell = { data: { unitPrice: testCase.unitPrice, catalog: testCase.catalog } };

        const response = fixture.componentInstance.displayCellWithValue(cell);

        expect(response).toEqual(testCase.expected);
      });
    });
  });
});
