import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupTitleComponent } from './product-popup-title.component';
import { DxButtonModule } from 'devextreme-angular';

describe('ProductPopupTitleComponent', () => {
  let component: ProductPopupTitleComponent;
  let fixture: ComponentFixture<ProductPopupTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductPopupTitleComponent],
      imports: [DxButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductPopupTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should emit closePopup event when close() is called', () => {
    const closePopupEmitSpy = jest.spyOn(component.closePopup, 'emit');

    component.close();

    expect(closePopupEmitSpy).toHaveBeenCalled();
  });
});
