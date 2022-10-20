import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxTemplateModule } from 'devextreme-angular';
import { MockModule } from 'ng-mocks';
import { OrderItemsResolutionCellTemplateComponent } from './order-items-resolution-cell-template.component';

describe('OrderItemsResolutionCellTemplateComponent', () => {
  let component: OrderItemsResolutionCellTemplateComponent;
  let fixture: ComponentFixture<OrderItemsResolutionCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MockModule(DxTemplateModule), TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [OrderItemsResolutionCellTemplateComponent],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OrderItemsResolutionCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('isResolutionOptionsVisible', () => {
    it('should return false if the supplier quantity is zero', () => {
      const cell = {
        data: { quantity: 10, supplierQuantity: 0, totalPrice: 10, supplierPrice: 10 },
      };

      const result = component.isResolutionOptionsVisible(cell);
      expect(result).toEqual(false);
    });

    it('should return false if the supplier quantity is equal to submitted quantity and supplier price is equal to submitted price', () => {
      const cell = {
        data: { quantity: 10, supplierQuantity: 10, totalPrice: 10, supplierPrice: 10 },
      };

      const result = component.isResolutionOptionsVisible(cell);
      expect(result).toEqual(false);
    });

    it('should return true if the supplier quantity is not equal to submitted quantity and supplier price is equal to submitted price', () => {
      const cell = {
        data: { quantity: 10, supplierQuantity: 1, totalPrice: 10, supplierPrice: 10 },
      };

      const result = component.isResolutionOptionsVisible(cell);
      expect(result).toEqual(true);
    });

    it('should return true if the supplier quantity is equal to submitted quantity and supplier price is not equal to submitted price', () => {
      const cell = {
        data: { quantity: 10, supplierQuantity: 10, totalPrice: 10, supplierPrice: 100 },
      };

      const result = component.isResolutionOptionsVisible(cell);
      expect(result).toEqual(true);
    });
  });
});
