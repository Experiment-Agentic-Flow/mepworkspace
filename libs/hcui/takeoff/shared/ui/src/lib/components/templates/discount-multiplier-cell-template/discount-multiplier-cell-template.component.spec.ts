import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DiscountMultiplierCellTemplateComponent } from './discount-multiplier-cell-template.component';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { DxTemplateHost, DxTemplateModule } from 'devextreme-angular';
import { provideTranslocoLocale, TranslocoLocaleModule } from '@jsverse/transloco-locale';

class MockDxTemplateHost {
  setTemplate(): void {}
}

describe('DiscountMultiplierCellTemplateComponent', () => {
  let component: DiscountMultiplierCellTemplateComponent;
  let fixture: ComponentFixture<DiscountMultiplierCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DxTemplateModule,
        TranslocoLocaleModule,
        DiscountMultiplierCellTemplateComponent,
      ],
      providers: [provideTranslocoLocale(), { provide: DxTemplateHost, useClass: MockDxTemplateHost },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DiscountMultiplierCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('displayCellWithValue', () => {
    it('should return true when unit price is greater than zero and catalog is not Typical', () => {
      const cell = {
        data: {
          unitPrice: 12,
          catalog: Catalog.Assemblies,
        },
      };

      const result = component.displayCellWithValue(cell);

      expect(result).toBe(true);
    });

    it('should return false when unit price is zero', () => {
      const cell = {
        data: {
          unitPrice: 0,
          catalog: Catalog.Assemblies,
        },
      };

      const result = component.displayCellWithValue(cell);

      expect(result).toBe(false);
    });

    it('should return false when catalog is Typical even if unit price is greater than zero', () => {
      const cell = {
        data: {
          unitPrice: 10,
          catalog: Catalog.Typical,
        },
      };

      const result = component.displayCellWithValue(cell);

      expect(result).toBe(false);
    });

    it('should return false when unit price is zero and catalog is Typical', () => {
      const cell = {
        data: {
          unitPrice: 0,
          catalog: Catalog.Typical,
        },
      };

      const result = component.displayCellWithValue(cell);

      expect(result).toBe(false);
    });
  });

  describe('isCellManuallyChanged', () => {
    it('should return undefined when extensionMethods is not provided', () => {
      const cell = {
        column: { dataField: 'discountMultiplier' },
        data: {},
      };

      const result = component.isCellManuallyChanged(cell);

      expect(result).toBeUndefined();
    });

    it('should return the value from extensionMethods.isCellManuallyChanged', () => {
      component.extensionMethods = {
        isCellManuallyChanged: jest.fn(() => true),
      };

      const cell = {
        column: { dataField: 'discountMultiplier' },
        data: {},
      };

      const result = component.isCellManuallyChanged(cell);

      expect(result).toBe(true);
    });
  });
});
