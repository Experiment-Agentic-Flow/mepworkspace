import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupActionsComponent } from './product-popup-actions.component';
import { DxButtonModule } from 'devextreme-angular';

describe('ProductPopupActionsComponent', () => {
  let component: ProductPopupActionsComponent;
  let fixture: ComponentFixture<ProductPopupActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductPopupActionsComponent],
      imports: [DxButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductPopupActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
