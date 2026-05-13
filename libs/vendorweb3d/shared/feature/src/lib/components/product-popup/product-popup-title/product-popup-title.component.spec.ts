import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ProductPopupTitleComponent } from './product-popup-title.component';
import { DxButtonModule } from 'devextreme-angular';
import { ImageFallbackDirective } from '../../../directives/image-fallback.directive';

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
});
