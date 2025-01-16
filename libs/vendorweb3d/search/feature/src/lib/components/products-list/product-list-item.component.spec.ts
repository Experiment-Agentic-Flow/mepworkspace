import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductListItemComponent } from './product-list-item.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { VirtualProduct } from '@hcworkspace/vendorweb3d/shared/model';
import { EventEmitter } from '@angular/core';
import { ImageFallbackDirective } from '@hcworkspace/vendorweb3d/shared/feature';
import { DxButtonModule } from 'devextreme-angular';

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
    component.selectProducts = new EventEmitter();
    component.removeSelectedProduct = new EventEmitter();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('stopCheckboxClick', () => {
    it('should call stopPropagation on the event', () => {
      const mockEvent = { stopPropagation: jest.fn() } as unknown as Event;

      component.stopCheckboxClick(mockEvent);

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
    });
  });

  describe('handleCheckboxClick', () => {
    it('should emit selectProducts when the checkbox is checked', () => {
      const selectProductsSpy = jest.spyOn(component.selectProducts, 'emit');
      const mockEvent = { target: { checked: true } } as unknown as Event;
      const mockData = MOCK_ITEM.data;

      component.handleCheckboxClick(mockEvent, mockData);

      expect(selectProductsSpy).toHaveBeenCalledWith(mockData);
    });

    it('should emit removeSelectedProduct when the checkbox is unchecked', () => {
      const removeSelectedProductSpy = jest.spyOn(component.removeSelectedProduct, 'emit');
      const mockEvent = { target: { checked: false } } as unknown as Event;
      const mockData = MOCK_ITEM.data;

      component.handleCheckboxClick(mockEvent, mockData);

      expect(removeSelectedProductSpy).toHaveBeenCalledWith(mockData.id);
    });
  });
});
