import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ProductPopupTitleComponent } from './product-popup-title.component';
import { DxButtonModule } from 'devextreme-angular';
import { ImageFallbackDirective } from '../../../directives/image-fallback.directive';
import { By } from '@angular/platform-browser';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';

describe('ProductPopupTitleComponent', () => {
  let component: ProductPopupTitleComponent;
  let fixture: ComponentFixture<ProductPopupTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductPopupTitleComponent, ImageFallbackDirective],
      imports: [DxButtonModule],
      providers: [
        provideZoneChangeDetection()
      ]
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

  it('should display alternativeManufName in the manufacturer values section', () => {
    const product: ProductDetails = {
      id: 1,
      description: 'Test product',
      files: [],
      image: '',
      isFergusonApproved: false,
      material: 'Test material',
      manufacturer: 'Test manufacturer',
      alternativeManufName: 'Test alt manufacturer',
      brand: 'Test brand',
      path: '',
      downloadPath: { advanced: '', basic: '' },
      productLine: 'Test line',
    };
    component.product = product;
    fixture.detectChanges();

    const valueEls = fixture.debugElement.queryAll(By.css('.values div'));
    expect(valueEls[0].nativeElement.textContent.trim()).toBe(product.alternativeManufName);
  });
});
