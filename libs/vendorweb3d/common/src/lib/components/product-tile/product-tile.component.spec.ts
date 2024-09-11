import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductTileComponent } from './product-tile.component';
import { ProductTilePosition, ProductTileType, VirtualProduct } from '@hcworkspace/vendorweb3d/common';

const MOCK_ITEM: VirtualProduct = {
  data:
    {
      _id: 1,
      materialName: 'Material 1',
      manufacturerName: 'Manufacturer 1',
      productLine: 'Line 1',
      base64Image: 'Image 1'
    }
};

const MOCKED_TYPE = ProductTileType.Search;
const MOCKED_ITEM_HEIGHT = 100;
const MOCKED_POSITION = ProductTilePosition.Absolute;


describe('ProductItemComponent', () => {
  let component: ProductTileComponent;
  let fixture: ComponentFixture<ProductTileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductTileComponent],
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
    expect(component.item).toBe(MOCK_ITEM);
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
});
