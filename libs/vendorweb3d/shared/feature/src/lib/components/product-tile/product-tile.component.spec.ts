import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductTileComponent } from './product-tile.component';
import { ProductTileType, VirtualProduct, ProductCardPosition } from '@hcworkspace/vendorweb3d/shared/model';
import { DxButtonModule } from 'devextreme-angular';
import { ImageFallbackDirective } from '../../directives/image-fallback.directive';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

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

const MOCKED_TYPE = ProductTileType.Search;
const MOCKED_ITEM_HEIGHT = 100;
const MOCKED_POSITION = ProductCardPosition.Absolute;

describe('ProductTileComponent', () => {
  let component: ProductTileComponent;
  let fixture: ComponentFixture<ProductTileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductTileComponent, ImageFallbackDirective],
      imports: [DxButtonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductTileComponent);
    component = fixture.componentInstance;
    component.item = MOCK_ITEM;
    component.type = MOCKED_TYPE;
    component.itemHeight = MOCKED_ITEM_HEIGHT;
    component.position = MOCKED_POSITION;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set item property', () => {
    expect(component.item).toEqual(MOCK_ITEM);
  });

  it('should set type property', () => {
    expect(component.type).toBe(MOCKED_TYPE);
  });

  it('should set itemHeight property', () => {
    expect(component.itemHeight).toBe(MOCKED_ITEM_HEIGHT);
  });

  it('should set position property', () => {
    expect(component.position).toBe(MOCKED_POSITION);
  });

  it('should expose ProductTileType', () => {
    expect(component['ProductTileType']).toBe(ProductTileType);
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
