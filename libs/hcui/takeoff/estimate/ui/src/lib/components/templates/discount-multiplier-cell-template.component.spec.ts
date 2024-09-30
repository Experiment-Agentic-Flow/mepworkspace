import { TestBed } from '@angular/core/testing';
import { DiscountMultiplierCellTemplateComponent } from './discount-multiplier-cell-template.component';

describe('DiscountMultiplierCellTemplateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DiscountMultiplierCellTemplateComponent],
    }).compileComponents();
  });

  describe('displayCellWithValues', () => {
    it('should return true when unitPrice is greater than 0 and catalog is not Typical', () => {
      const fixture = TestBed.createComponent(DiscountMultiplierCellTemplateComponent);
      const cell = { data: { unitPrice: 10, catalog: 'NonTypical' } };

      const key = fixture.componentInstance.displayCellWithValues(cell);

      expect(key).toEqual(true);
    });

    it('should return false when unitPrice is 0 and catalog is not Typical', () => {
      const fixture = TestBed.createComponent(DiscountMultiplierCellTemplateComponent);
      const cell = { data: { unitPrice: 0, catalog: 'NonTypical' } };

      const key = fixture.componentInstance.displayCellWithValues(cell);

      expect(key).toEqual(false);
    });

    it('should return false when unitPrice is greater than 0 and catalog is Typical', () => {
      const fixture = TestBed.createComponent(DiscountMultiplierCellTemplateComponent);
      const cell = { data: { unitPrice: 10, catalog: 'Typical' } };

      const key = fixture.componentInstance.displayCellWithValues(cell);

      expect(key).toEqual(false);
    });

    it('should return false when unitPrice is 0 and catalog is Typical', () => {
      const fixture = TestBed.createComponent(DiscountMultiplierCellTemplateComponent);
      const cell = { data: { unitPrice: 0, catalog: 'Typical' } };

      const key = fixture.componentInstance.displayCellWithValues(cell);

      expect(key).toEqual(false);
    });
  });
});
