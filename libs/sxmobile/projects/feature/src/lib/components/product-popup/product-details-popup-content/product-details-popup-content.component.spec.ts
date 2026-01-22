import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ProductDetailsPopupContentComponent } from './product-details-popup-content.component';
import { MOCK_PURCHASE_LIST_ITEMS } from '@hcworkspace/sxmobile/shared/model';

describe('ProductDetailsPopupContentComponent', () => {
  let component: ProductDetailsPopupContentComponent;
  let fixture: ComponentFixture<ProductDetailsPopupContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductDetailsPopupContentComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductDetailsPopupContentComponent);
    component = fixture.componentInstance;
    component.product = MOCK_PURCHASE_LIST_ITEMS[0];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
