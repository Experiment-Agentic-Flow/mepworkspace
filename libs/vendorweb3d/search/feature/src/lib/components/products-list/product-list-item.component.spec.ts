import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VirtualProduct } from '@hcworkspace/vendorweb3d/shared/model';
import { ImageFallbackDirective } from '@hcworkspace/vendorweb3d/shared/feature';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ProductListItemComponent } from './product-list-item.component';

const MOCK_ITEM: VirtualProduct = {
  data: {
    id: 1,
    manufacturer: 'Manufacturer 1',
    description: 'Material 1',
    productLine: 'Line 1',
    image: 'Image 1',
    path: '',
    isFergusonApproved: false,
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
});
