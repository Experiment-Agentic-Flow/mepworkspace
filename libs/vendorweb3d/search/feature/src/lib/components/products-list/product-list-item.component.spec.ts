import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductListItemComponent } from './product-list-item.component';
import { CUSTOM_ELEMENTS_SCHEMA, SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { ProductDetails } from '@hcworkspace/vendorweb3d/shared/model';
import { EventEmitter } from '@angular/core';
import { ImageFallbackDirective } from '@hcworkspace/vendorweb3d/shared/feature';
import { DxButtonModule } from 'devextreme-angular';
import { ValueChangedEvent } from 'devextreme/ui/check_box';

const MOCK_ITEM: ProductDetails = {
  id: 1,
  manufacturer: 'Manufacturer 1',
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

describe('ProductListItemComponent', () => {
  let component: ProductListItemComponent;
  let fixture: ComponentFixture<ProductListItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductListItemComponent, ImageFallbackDirective],
      imports: [DxButtonModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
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

  it('should have native element', () => {
    expect(component.getNativeElement()).toBeTruthy();
  });

   describe('handleProductClick', () => {
    test.each([
      { isDisabled: true, hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: false, shiftKey: true, ctrlKey: true },
      { isDisabled: true, hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: false, shiftKey: true, ctrlKey: false },
      { isDisabled: true, hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: false, shiftKey: false, ctrlKey: true },
      { isDisabled: true, hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: false, shiftKey: false, ctrlKey: false },

      { isDisabled: true, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: true, shiftKey: true, ctrlKey: true },
      { isDisabled: true, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: true, shiftKey: true, ctrlKey: false },
      { isDisabled: true, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: true, shiftKey: false, ctrlKey: true },
      { isDisabled: true, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: true, shiftKey: false, ctrlKey: false },

      { isDisabled: true, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: false, shiftKey: true, ctrlKey: true },
      { isDisabled: true, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: false, shiftKey: true, ctrlKey: false },
      { isDisabled: true, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: false, shiftKey: false, ctrlKey: true },
      { isDisabled: true, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: false, shiftKey: false, ctrlKey: false },

      { isDisabled: false, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: false, shiftKey: true, ctrlKey: true },
      { isDisabled: false, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: false, shiftKey: true, ctrlKey: false },
      { isDisabled: false, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: false, shiftKey: false, ctrlKey: true },
      { isDisabled: false, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: false, shiftKey: false, ctrlKey: false },

      { isDisabled: false, hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: false, shiftKey: false, ctrlKey: false },
      { isDisabled: false, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: true, shiftKey: false, ctrlKey: false },
      { isDisabled: false, hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: true, shiftKey: false, ctrlKey: false },
    ])('should emit productClicked when select or remove selection condition not met', (testCase) => {
      const productClickedSpy = jest.spyOn(component.productClicked, 'emit');
      const mockData = MOCK_ITEM;

      const mockEvent = new MouseEvent('click', { shiftKey: testCase.shiftKey, ctrlKey: testCase.ctrlKey });
      jest.spyOn(mockEvent, 'stopPropagation');

      component.isDisabled = testCase.isDisabled;
      component.hasExtendedAccess = testCase.hasExtendedAccess;
      component.isAuthenticatedWithTIDButNoLicense = testCase.isAuthenticatedWithTIDButNoLicense;

      component.handleProductClick(mockEvent, mockData);

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
      expect(productClickedSpy).toHaveBeenCalledWith(mockData);
    });

    test.each([
      // hasExtendedAccess = true scenarios
      { shiftKey: true, ctrlKey: false, selected: false, hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: false, expectedEmit: 'selectProducts', isShiftPressed: true },
      { shiftKey: false, ctrlKey: true, selected: false, hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: false, expectedEmit: 'selectProducts', isShiftPressed: false },
      { shiftKey: true, ctrlKey: false, selected: true, hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: false, expectedEmit: 'removeSelectedProduct', isShiftPressed: true },
      { shiftKey: false, ctrlKey: true, selected: true, hasExtendedAccess: true, isAuthenticatedWithTIDButNoLicense: false, expectedEmit: 'removeSelectedProduct', isShiftPressed: false },
      
      // isAuthenticatedWithTIDButNoLicense = true scenarios
      { shiftKey: true, ctrlKey: false, selected: false, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: true, expectedEmit: 'selectProducts', isShiftPressed: true },
      { shiftKey: false, ctrlKey: true, selected: false, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: true, expectedEmit: 'selectProducts', isShiftPressed: false },
      { shiftKey: true, ctrlKey: false, selected: true, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: true, expectedEmit: 'removeSelectedProduct', isShiftPressed: true },
      { shiftKey: false, ctrlKey: true, selected: true, hasExtendedAccess: false, isAuthenticatedWithTIDButNoLicense: true, expectedEmit: 'removeSelectedProduct', isShiftPressed: false },
    ])('should emit selectProducts when the product is clicked with shift and selected is false', 
      ({ shiftKey, ctrlKey, selected, hasExtendedAccess, isAuthenticatedWithTIDButNoLicense, expectedEmit, isShiftPressed }) => {
      const selectProductsSpy = jest.spyOn(component.selectProducts, 'emit');
      const removeSelectedProductSpy = jest.spyOn(component.removeSelectedProduct, 'emit');
      const productClickedSpy = jest.spyOn(component.productClicked, 'emit');
      const mockData = MOCK_ITEM;

      const mockEvent = new MouseEvent('click', { shiftKey, ctrlKey });
      jest.spyOn(mockEvent, 'stopPropagation');

      component.isDisabled = false;
      component.hasExtendedAccess = hasExtendedAccess;
      component.isAuthenticatedWithTIDButNoLicense = isAuthenticatedWithTIDButNoLicense;
      component.selected = selected;

      component.handleProductClick(mockEvent, mockData);

      expect(mockEvent.stopPropagation).toHaveBeenCalled();
      
      if (expectedEmit === 'selectProducts') {
        expect(selectProductsSpy).toHaveBeenCalledWith({ product: mockData, isShiftPressed });
        expect(removeSelectedProductSpy).not.toHaveBeenCalled();
      } else {
        expect(removeSelectedProductSpy).toHaveBeenCalledWith({ product: mockData, isShiftPressed });
        expect(selectProductsSpy).not.toHaveBeenCalled();
      }
      
      expect(productClickedSpy).not.toHaveBeenCalled();
    });
  });

  describe('handleCheckboxClick', () => {
    test.each([
      { shiftKey: true, expected: true },
      { shiftKey: false, expected: false },
      { shiftKey: undefined, expected: false },
      { shiftKey: null, expected: false },
    ])('should emit selectProducts when the checkbox is checked with shiftKey: $shiftKey', ({ shiftKey, expected }) => {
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
    });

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
        toggleTreeView: new SimpleChange(false, true, false),
      });

      expect(component.isDisabled).toBe(true);
    });

    it('should set isDisabled to false when selected is true and isMaxSelectionReached is true', () => {
      component.selected = true;

      component.ngOnChanges({
        isMaxSelectionReached: new SimpleChange(null, true, false),
        toggleTreeView: new SimpleChange(false, true, false),
      });

      expect(component.isDisabled).toBe(false);
    });

    it('should set isDisabled to false when selected is false and isMaxSelectionReached is false', () => {
      component.selected = false;

      component.ngOnChanges({
        isMaxSelectionReached: new SimpleChange(null, false, false),
        toggleTreeView: new SimpleChange(false, true, false),
      });

      expect(component.isDisabled).toBe(false);
    });

    it('should set isDisabled to false when selected is null and isMaxSelectionReached is true', () => {
      component.selected = null;

      component.ngOnChanges({
        isMaxSelectionReached: new SimpleChange(null, true, false),
        toggleTreeView: new SimpleChange(false, true, false),
      });

      expect(component.isDisabled).toBe(false);
    });

    it('should set isDisabled to false when selected is undefined and isMaxSelectionReached is true', () => {
      component.selected = undefined;

      component.ngOnChanges({
        isMaxSelectionReached: new SimpleChange(null, true, false),
        toggleTreeView: new SimpleChange(false, true, false),
      });

      expect(component.isDisabled).toBe(false);
    });
  });
});
