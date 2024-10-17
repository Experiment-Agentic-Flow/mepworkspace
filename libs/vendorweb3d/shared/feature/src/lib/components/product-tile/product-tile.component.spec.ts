import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductTileComponent } from './product-tile.component';
import { ProductTileType, VirtualProduct, PopupType, ProductTilePosition } from '@hcworkspace/vendorweb3d/shared/model';
import { DxButtonModule } from 'devextreme-angular';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';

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

const MOCKED_TYPE = ProductTileType.Search;
const MOCKED_ITEM_HEIGHT = 100;
const MOCKED_POSITION = ProductTilePosition.Absolute;

describe('ProductTileComponent', () => {
  let component: ProductTileComponent;
  let fixture: ComponentFixture<ProductTileComponent>;
  let popupControlService: PopupControlService;

  beforeEach(async () => {
    const popupControlServiceMock = {
      switchPopup: jest.fn(),
      setData: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [ProductTileComponent],
      imports: [DxButtonModule],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductTileComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    component.item = MOCK_ITEM;
    component.type = MOCKED_TYPE;
    component.itemHeight = MOCKED_ITEM_HEIGHT;
    component.position = MOCKED_POSITION;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call switchPopup and setData on displayPopup', () => {
    component.displayPopup();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.Product);
    expect(popupControlService.setData).toHaveBeenCalledWith(MOCK_ITEM.data);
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
});
