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
    [
      { cell: { data: { quantity: 10, supplierQuantity: 0, totalPrice: 10, supplierPrice: 10 } }, expect: false },
      { cell: { data: { quantity: 10, supplierQuantity: 0, totalPrice: 10, supplierPrice: 100 } }, expect: false },
      { cell: { data: { quantity: 10, supplierQuantity: 10, totalPrice: 10, supplierPrice: 10 } }, expect: false },
      { cell: { data: { quantity: 10, supplierQuantity: 5, totalPrice: 10, supplierPrice: 10 } }, expect: true },
      { cell: { data: { quantity: 10, supplierQuantity: 10, totalPrice: 10, supplierPrice: 100 } }, expect: true },
      { cell: { data: { quantity: 10, supplierQuantity: 5, totalPrice: 10, supplierPrice: 100 } }, expect: true },
    ].forEach((testData) => {
      it('should return visibility of resolution cell', () => {
        const result = component.isResolutionOptionsVisible(testData.cell);
        expect(result).toEqual(testData.expect);
      });
    });
  });
});
