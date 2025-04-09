import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductListItemComponent } from './product-list-item.component';
import { CUSTOM_ELEMENTS_SCHEMA, SimpleChange } from '@angular/core';
import { Product } from '@hcworkspace/vendorweb3d/shared/model';
import { EventEmitter } from '@angular/core';
import { ImageFallbackDirective } from '@hcworkspace/vendorweb3d/shared/feature';
import { DxButtonModule } from 'devextreme-angular';
import { ValueChangedEvent } from 'devextreme/ui/check_box';

const MOCK_ITEM: Product = {
  id: 1,
  manufacturer: 'Manufacturer 1',
  description: 'Material 1',
  productLine: 'Line 1',
  image: 'Image 1',
  path: '',
  isFergusonApproved: false,
  fileTypes: ['itm'],
};

describe('ProductListItemComponent', () => {
  let component: ProductListItemComponent;
  let fixture: ComponentFixture<ProductListItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductListItemComponent, ImageFallbackDirective],
      imports: [DxButtonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListItemComponent);
    component = fixture.componentInstance;
    component.item = MOCK_ITEM;
    component.selectProducts = new EventEmitter();
    component.removeSelectedProduct = new EventEmitter();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit productClicked when the product is clicked', () => {
    const productClickedSpy = jest.spyOn(component.productClicked, 'emit');
    const mockData = MOCK_ITEM;

    component.handleProductClick(mockData);

    expect(productClickedSpy).toHaveBeenCalledWith(mockData);
  });

  describe('handleCheckboxClick', () => {
    it('should emit selectProducts when the checkbox is checked', () => {
      const selectProductsSpy = jest.spyOn(component.selectProducts, 'emit');
      const mockEvent = { value: true } as unknown as ValueChangedEvent;
      const mockData = MOCK_ITEM;

      component.handleCheckboxClick(mockEvent, mockData);

      expect(selectProductsSpy).toHaveBeenCalledWith(mockData);
    });

    it('should emit removeSelectedProduct when the checkbox is unchecked', () => {
      const removeSelectedProductSpy = jest.spyOn(component.removeSelectedProduct, 'emit');
      const mockEvent = { value: false } as unknown as ValueChangedEvent;
      const mockData = MOCK_ITEM;

      component.handleCheckboxClick(mockEvent, mockData);

      expect(removeSelectedProductSpy).toHaveBeenCalledWith(mockData.id);
    });
  });

  describe('preventClickIfDisabled', () => {
    it('should call stopPropagation on the event', () => {
      const event = new Event('click');
      jest.spyOn(event, 'stopPropagation');

      component.preventClickIfDisabled(event);

      expect(event.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('ngOnChanges', () => {
    it('should set isDisabled to true when selected is false and isMaxSelectionReached is true', () => {
      component.selected = false;
  
      component.ngOnChanges({
        isMaxSelectionReached: new SimpleChange(null, true, false),
      });
  
      expect(component.isDisabled).toBe(true);
    });
  
    it('should set isDisabled to false when selected is true and isMaxSelectionReached is true', () => {
      component.selected = true;
  
      component.ngOnChanges({
        isMaxSelectionReached: new SimpleChange(null, true, false),
      });
  
      expect(component.isDisabled).toBe(false);
    });
  
    it('should set isDisabled to false when selected is false and isMaxSelectionReached is false', () => {
      component.selected = false;
  
      component.ngOnChanges({
        isMaxSelectionReached: new SimpleChange(null, false, false),
      });
  
      expect(component.isDisabled).toBe(false);
    });
  
    it('should set isDisabled to false when selected is null and isMaxSelectionReached is true', () => {
      component.selected = null;
  
      component.ngOnChanges({
        isMaxSelectionReached: new SimpleChange(null, true, false),
      });
  
      expect(component.isDisabled).toBe(false);
    });
  
    it('should set isDisabled to false when selected is undefined and isMaxSelectionReached is true', () => {
      component.selected = undefined;
  
      component.ngOnChanges({
        isMaxSelectionReached: new SimpleChange(null, true, false),
      });
  
      expect(component.isDisabled).toBe(false);
    });
  });
  
});
