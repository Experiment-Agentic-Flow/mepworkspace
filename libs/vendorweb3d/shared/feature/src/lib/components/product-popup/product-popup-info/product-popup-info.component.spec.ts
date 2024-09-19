import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupInfoComponent } from './product-popup-info.component';

describe('ProductPopupInfoComponent', () => {
  let component: ProductPopupInfoComponent;
  let fixture: ComponentFixture<ProductPopupInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductPopupInfoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductPopupInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
