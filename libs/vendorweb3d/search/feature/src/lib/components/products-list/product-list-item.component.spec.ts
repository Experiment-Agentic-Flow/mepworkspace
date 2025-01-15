import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VirtualProduct } from '@hcworkspace/vendorweb3d/shared/model';
import { ImageFallbackDirective } from '@hcworkspace/vendorweb3d/shared/feature';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ProductListItemComponent } from './product-list-item.component';
import { ValueChangedEvent } from 'devextreme/ui/check_box';

const MOCK_ITEM: VirtualProduct = {
  data: {
    id: 1,
    manufacturer: 'Manufacturer 1',
    description: 'Material 1',
    productLine: 'Line 1',
    image: 'Image 1',
    path: '',
    isFergusonApproved: false,
    fileTypes: ['itm'],
  },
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
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set item property', () => {
    expect(component.item).toEqual(MOCK_ITEM);
  });

  it('should emit productClicked event with the correct product when handleProductClick is called', () => {
    const product: VirtualProduct = { id: 1, name: 'Sample Product' } as any;
    jest.spyOn(component.productClicked, 'emit');

    component.handleProductClick(product);

    expect(component.productClicked.emit).toHaveBeenCalledWith(product);
  });

  describe('handleCheckboxClick', () => {
    it('should emit selectProducts when the checkbox is checked', () => {
      const selectProductsSpy = jest.spyOn(component.selectProducts, 'emit');
      const stopPropagationSpy = jest.fn();

      const mockEvent: ValueChangedEvent = {
        value: true,
        event: { stopPropagation: stopPropagationSpy } as any,
        component: null,
        element: null,
      };

      const mockData = {
        id: 1,
        manufacturer: `manufacturer1`,
        description: '',
        productLine: '',
        image: '',
        path: '',
        isFergusonApproved: false,
        fileTypes: ['itm'],
      };

      component.handleCheckboxClick(mockEvent, mockData);

      expect(stopPropagationSpy).toHaveBeenCalled();
      expect(selectProductsSpy).toHaveBeenCalledWith(mockData);
    });

    it('should emit removeSelectedProduct when the checkbox is unchecked', () => {
      const removeSelectedProductSpy = jest.spyOn(component.removeSelectedProduct, 'emit');
      const stopPropagationSpy = jest.fn();

      const mockEvent: ValueChangedEvent = {
        value: false,
        event: { stopPropagation: stopPropagationSpy } as any,
        component: null,
        element: null,
      };

      const mockData = {
        id: 1,
        manufacturer: `manufacturer1`,
        description: '',
        productLine: '',
        image: '',
        path: '',
        isFergusonApproved: false,
        fileTypes: ['itm'],
      };

      component.handleCheckboxClick(mockEvent, mockData);

      expect(stopPropagationSpy).toHaveBeenCalled();
      expect(removeSelectedProductSpy).toHaveBeenCalledWith(mockData.id);
    });
  });
});
