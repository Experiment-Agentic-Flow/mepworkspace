import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductTileComponent } from './product-tile.component';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';
import { DxButtonModule } from 'devextreme-angular';
import { ImageFallbackDirective } from '../../directives/image-fallback.directive';
import { CUSTOM_ELEMENTS_SCHEMA, SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { ValueChangedEvent } from 'devextreme/ui/check_box';

const MOCK_ITEM: ProductDetails = {
  id: 1,
  manufacturer: 'Manufacturer 1',
  alternativeManufName: 'Alt Manufacturer 1',
  brand: 'Brand 1',
  description: 'Material 1',
  productLine: 'Line 1',
  image: 'Image 1',
  path: '',
  isFergusonApproved: false,
  files: [
    {
      id: 'file1',
      productId: 1,
      fileName: 'File 1',
      image: 'Image 1',
      fileType: 'itm',
      applicationVersion: null,
    },
  ],
  material: '',
  downloadPath: {
    advanced: '',
    basic: '',
  }
};

describe('ProductTileComponent', () => {
  let component: ProductTileComponent;
  let fixture: ComponentFixture<ProductTileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductTileComponent, ImageFallbackDirective],
      imports: [DxButtonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductTileComponent);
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

  it('should display alternativeManufName in the manufacturers element', () => {
    const el: HTMLElement = fixture.nativeElement.querySelector('.manufacturers');
    expect(el.textContent.trim()).toBe(MOCK_ITEM.alternativeManufName);
  });

  it('should have native element', () => {
    expect(component.getNativeElement()).toBeTruthy();
  });

  describe('handleProductClick', () => {
    describe('should emit productClicked when conditions for select/remove are not met', () => {
      test.each([
        { isDisabled: true,  hasBasicAccess: false, hasExtendedAccess: true,  shiftKey: true,  ctrlKey: true },
        { isDisabled: true,  hasBasicAccess: false, hasExtendedAccess: true,  shiftKey: true,  ctrlKey: false },
        { isDisabled: true,  hasBasicAccess: false, hasExtendedAccess: true,  shiftKey: false, ctrlKey: true },
        { isDisabled: true,  hasBasicAccess: false, hasExtendedAccess: true,  shiftKey: false, ctrlKey: false },
        { isDisabled: true,  hasBasicAccess: true,  hasExtendedAccess: false, shiftKey: true,  ctrlKey: true },
        { isDisabled: true,  hasBasicAccess: false, hasExtendedAccess: false, shiftKey: true,  ctrlKey: false },
        { isDisabled: false, hasBasicAccess: false, hasExtendedAccess: false, shiftKey: true,  ctrlKey: true },
        { isDisabled: false, hasBasicAccess: false, hasExtendedAccess: false, shiftKey: true,  ctrlKey: false },
        { isDisabled: false, hasBasicAccess: false, hasExtendedAccess: false, shiftKey: false, ctrlKey: true },
        { isDisabled: false, hasBasicAccess: false, hasExtendedAccess: false, shiftKey: false, ctrlKey: false },
        { isDisabled: false, hasBasicAccess: false, hasExtendedAccess: true,  shiftKey: false, ctrlKey: false },
        { isDisabled: false, hasBasicAccess: true,  hasExtendedAccess: false, shiftKey: false, ctrlKey: false },
      ])('should emit productClicked when select or remove selection condition not met', (testCase) => {
          const productClickedSpy = jest.spyOn(component.productClicked, 'emit');
          const mockData = MOCK_ITEM;

          const mockEvent = new MouseEvent('click', { shiftKey: testCase.shiftKey, ctrlKey: testCase.ctrlKey });
          jest.spyOn(mockEvent, 'stopPropagation');

          component.isDisabled = testCase.isDisabled;
          component.hasBasicAccess = testCase.hasBasicAccess;
          component.hasExtendedAccess = testCase.hasExtendedAccess;

          component.handleProductClick(mockEvent, mockData);

          expect(mockEvent.stopPropagation).toHaveBeenCalled();
          expect(productClickedSpy).toHaveBeenCalledWith(mockData);
        }
      );
    });

describe('with basic or extended access', () => {
    test.each([
      { hasBasicAccess: false, hasExtendedAccess: true,  shiftKey: true,  ctrlKey: false, selected: false },
      { hasBasicAccess: false, hasExtendedAccess: true,  shiftKey: false, ctrlKey: true,  selected: false },
      { hasBasicAccess: true,  hasExtendedAccess: false, shiftKey: true,  ctrlKey: false, selected: false },
      { hasBasicAccess: true,  hasExtendedAccess: false, shiftKey: false, ctrlKey: true,  selected: false },
    ])('should emit selectProducts when product clicked with shift or ctrl key and product is not selected', (testCase) => {
      const selectProductsSpy = jest.spyOn(component.selectProducts, 'emit');
      const removeSelectedProductSpy = jest.spyOn(component.removeSelectedProduct, 'emit');
      const productClickedSpy = jest.spyOn(component.productClicked, 'emit');
      const mockData = MOCK_ITEM;

      const mockEvent = new MouseEvent('click', { shiftKey: testCase.shiftKey, ctrlKey: testCase.ctrlKey });
      jest.spyOn(mockEvent, 'stopPropagation');

      component.isDisabled = false;
      component.hasBasicAccess = testCase.hasBasicAccess;
      component.hasExtendedAccess = testCase.hasExtendedAccess;
      component.selected = false;

      component.handleProductClick(mockEvent, mockData);

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
      expect(selectProductsSpy).toHaveBeenCalledWith({ product: mockData, isShiftPressed: testCase.shiftKey });
      expect(removeSelectedProductSpy).not.toHaveBeenCalled();
      expect(productClickedSpy).not.toHaveBeenCalled();
    });

    test.each([
      { hasBasicAccess: false, hasExtendedAccess: true,  shiftKey: true,  ctrlKey: false },
      { hasBasicAccess: false, hasExtendedAccess: true,  shiftKey: false, ctrlKey: true },
      { hasBasicAccess: true,  hasExtendedAccess: false, shiftKey: true,  ctrlKey: false },
      { hasBasicAccess: true,  hasExtendedAccess: false, shiftKey: false, ctrlKey: true },
    ])('should emit removeSelectedProduct when product clicked with shift or ctrl key and product is selected', (testCase) => {
      const selectProductsSpy = jest.spyOn(component.selectProducts, 'emit');
      const removeSelectedProductSpy = jest.spyOn(component.removeSelectedProduct, 'emit');
      const productClickedSpy = jest.spyOn(component.productClicked, 'emit');
      const mockData = MOCK_ITEM;

      const mockEvent = new MouseEvent('click', { shiftKey: testCase.shiftKey, ctrlKey: testCase.ctrlKey });
      jest.spyOn(mockEvent, 'stopPropagation');

      component.isDisabled = false;
      component.hasBasicAccess = testCase.hasBasicAccess;
      component.hasExtendedAccess = testCase.hasExtendedAccess;
      component.selected = true;

      component.handleProductClick(mockEvent, mockData);

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
      expect(removeSelectedProductSpy).toHaveBeenCalledWith({ product: mockData, isShiftPressed: testCase.shiftKey });
      expect(selectProductsSpy).not.toHaveBeenCalled();
      expect(productClickedSpy).not.toHaveBeenCalled();
    });
  });
  });

  describe('handleCheckboxClick', () => {
    test.each([
      { shiftKey: true, expected: true },
      { shiftKey: false, expected: false },
      { shiftKey: undefined, expected: false },
      { shiftKey: null, expected: false },
    ])(
      'should emit selectProducts when the checkbox is checked with shiftKey: $shiftKey',
      ({ shiftKey, expected }) => {
        const selectProductsSpy = jest.spyOn(component.selectProducts, 'emit');
        const mouseEvent = new MouseEvent('click');
        if (shiftKey !== undefined && shiftKey !== null) {
          Object.defineProperty(mouseEvent, 'shiftKey', { value: shiftKey });
        }
        const mockEvent = {
          value: true,
          event: mouseEvent,
        } as unknown as ValueChangedEvent;
        const mockData = MOCK_ITEM;

        component.handleCheckboxClick(mockEvent, mockData);

        expect(selectProductsSpy).toHaveBeenCalledWith({ product: mockData, isShiftPressed: expected });
      }
    );

    test.each([
      { shiftKey: true, expected: true },
      { shiftKey: false, expected: false },
      { shiftKey: undefined, expected: false },
      { shiftKey: null, expected: false },
    ])(
      'should emit removeSelectedProduct when the checkbox is unchecked with shiftKey: $shiftKey',
      ({ shiftKey, expected }) => {
        const removeSelectedProductSpy = jest.spyOn(component.removeSelectedProduct, 'emit');
        const mouseEvent = new MouseEvent('click');
        if (shiftKey !== undefined && shiftKey !== null) {
          Object.defineProperty(mouseEvent, 'shiftKey', { value: shiftKey });
        }
        const mockEvent = {
          value: false,
          event: mouseEvent,
        } as unknown as ValueChangedEvent;
        const mockData = MOCK_ITEM;

        component.handleCheckboxClick(mockEvent, mockData);

        expect(removeSelectedProductSpy).toHaveBeenCalledWith({ product: mockData, isShiftPressed: expected });
      }
    );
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
