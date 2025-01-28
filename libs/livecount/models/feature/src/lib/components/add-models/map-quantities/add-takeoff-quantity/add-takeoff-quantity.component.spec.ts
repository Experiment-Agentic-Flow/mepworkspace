import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddTakeoffQuantityComponent } from './add-takeoff-quantity.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxScrollViewComponent, DxScrollViewModule } from 'devextreme-angular';
import { provideMockStore } from '@ngrx/store/testing';
import { CUSTOM_ELEMENTS_SCHEMA, SimpleChanges } from '@angular/core';
import { QuantityField } from '@hcworkspace/livecount/models/model';
import { MockComponent } from 'ng-mocks';
import { getQuantityFields } from '../../../../services/add-model-dialog.service';

jest.mock('../../../../services/add-model-dialog.service', () => ({
  getQuantityFields: jest.fn(),
}));

describe('AddTakeoffQuantityComponent', () => {
  let component: AddTakeoffQuantityComponent;
  let fixture: ComponentFixture<AddTakeoffQuantityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddTakeoffQuantityComponent, MockComponent(DxScrollViewComponent)],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxScrollViewModule,
      ],
      providers: [provideMockStore()],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(AddTakeoffQuantityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });
  function createComponent() {
    fixture = TestBed.createComponent(AddTakeoffQuantityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    
    expect(component).toBeTruthy();
    expect(component.dropdownOpen).toBeFalse();
  });

  describe('ngOnInit', () => {
    it('should initialize quantity fields on ngOnInit', () => {
      // Arrange
      const quantityFields = [
        { id: 'Quantity1', name: 'Quantity Field 1' },
        { id: 'Quantity2', name: 'Quantity Field 2' }
      ];
      (getQuantityFields as jest.Mock).mockReturnValue(quantityFields);
  
      // Act
      component.ngOnInit();
  
      // Assert
      expect(getQuantityFields).toHaveBeenCalled();
      expect(component.quantityFields).toEqual(quantityFields);
    });
  });

  it('should toggle dropdown', () => {
    createComponent();
    component.toggleDropdown();
    expect(component.dropdownOpen).toBeTrue();
    component.toggleDropdown();
    expect(component.dropdownOpen).toBeFalse();
  });

  describe('Change selectedQuantityFields', () => {
    it('should add quantity field ', () => {
      createComponent();
      const quantityField1 = { id: '1', name: 'length' };
      const quantityField2 = { id: '2', name: 'width' };
      component.selectedQuantityFields = [quantityField2];
      let event = { target: { checked: true } };
      component.onChange(quantityField1, event);
      expect(component.selectedQuantityFields).toEqual([quantityField2, quantityField1]);
      expect(component.disabled).toBeFalse();
    });
    it('should remove quantity field ', () => {
      createComponent();
      const quantityField1 = { id: '1', name: 'length' };
      const quantityField2 = { id: '2', name: 'width' };
      component.selectedQuantityFields = [quantityField2];
      let event = { target: { checked: false } };
      component.onChange(quantityField1, event);
      expect(component.selectedQuantityFields).toEqual([quantityField2]);
      expect(component.disabled).toBeFalse();
    });
    it('should disable apply fields', () => {
      createComponent();
      const quantityField1 = { id: '1', name: 'length' };
      component.selectedQuantityFields = [quantityField1];
      let event = { target: { checked: false } };
      component.onChange(quantityField1, event);
      expect(component.selectedQuantityFields).toEqual([]);
      expect(component.disabled).toBeTrue();
    });
  });

  it('should close dropdown onCancel', () => {
    createComponent();
    component.selectedQuantityFields = [{ id: '1', name: 'length' }];
    component.appliedFields = [{ id: '2', name: 'width' }];
    component.dropdownOpen = true;
    jest.spyOn(component, 'closeDropdownEventListener').mockImplementation(() => {});
    component.onDropdownClose();
    expect(component.selectedQuantityFields).toEqual([{ id: '2', name: 'width' }]);
    expect(component.dropdownOpen).toBeFalse();
    expect(component.disabled).toBeFalse();
    expect(component.closeDropdownEventListener).toHaveBeenCalled();
  });

  it('should close dropdown and set appliedFields onApplyFields', () => {
    createComponent();
    component.selectedQuantityFields = [{ id: '1', name: 'length' }];
    component.dropdownOpen = true;
    component.onApplyFields();
    expect(component.appliedFields).toEqual([{ id: '1', name: 'length' }]);
    expect(component.dropdownOpen).toBeFalse();
  });

  it('should set current Value on ngOnChanges', () => {
    createComponent();
    let field: QuantityField = { id: '2', name: 'width' };
    let changes: SimpleChanges = {
      selectedQuantityFields: {
        previousValue: {},
        firstChange: false,
        isFirstChange: () => false,
        currentValue: [field],
      },
    };
    component.ngOnChanges(changes);
    expect(component.appliedFields).toEqual([field]);
  });

  it('should add event listener on open dropdown', () => {
    createComponent();
    component.dropdownOpen = true;
    jest.spyOn(document, 'addEventListener').mockImplementation(() => {});
    component.closeDropdownEventListener();
    expect(document.addEventListener).toHaveBeenCalled();
  });

  it('should remove event listener on close dropdown', () => {
    createComponent();
    component.dropdownOpen = false;
    jest.spyOn(document, 'removeEventListener').mockImplementation(() => {});
    component.closeDropdownEventListener();
    expect(document.removeEventListener).toHaveBeenCalled();
  });

  it('should close dropdown if clicked outside', () => {
    createComponent();
    component.dropdownOpen = true;
    let event = new MouseEvent('click');
    jest.spyOn(document, 'getElementById').mockReturnValue(document.createElement('div'));
    jest.spyOn(document, 'removeEventListener').mockImplementation(() => {});
    component.closeDropdownIfClickedOutside(event);
    expect(component.dropdownOpen).toBeFalse();
    expect(document.removeEventListener).toHaveBeenCalled();
  });

  describe('isSelected', () => {
    it('should return true if the field is selected', () => {
      // Arrange
      const field: QuantityField = { id: 'Quantity1', name: 'Quantity Field 1' };
      component.selectedQuantityFields = [{ id: 'Quantity1', name: 'Quantity Field 1' }];

      // Act
      const result = component.isSelected(field);

      // Assert
      expect(result).toBe(true);
    });

    it('should return false if the field is not selected', () => {
      // Arrange
      const field: QuantityField = { id: 'Quantity1', name: 'Quantity Field 1' };
      component.selectedQuantityFields = [{ id: 'Quantity2', name: 'Quantity Field 2' }];

      // Act
      const result = component.isSelected(field);

      // Assert
      expect(result).toBe(false);
    });
  });
});
