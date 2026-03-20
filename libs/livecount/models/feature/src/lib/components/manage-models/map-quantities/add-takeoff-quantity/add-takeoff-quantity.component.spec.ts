import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AddTakeoffQuantityComponent } from './add-takeoff-quantity.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxScrollViewComponent } from 'devextreme-angular';
import { provideMockStore } from '@ngrx/store/testing';
import { CUSTOM_ELEMENTS_SCHEMA, SimpleChanges, provideZoneChangeDetection } from '@angular/core';
import { SelectedQuantityFieldMapping } from '@hcworkspace/livecount/models/model';
import { MockComponent } from 'ng-mocks';
import { getQuantityFields } from '../../../../services/add-model-dialog.service';
import { MappingQuantities } from '../../../../assets/default-data/mapping-quantities';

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
      ],
      providers: [provideMockStore(),
        provideZoneChangeDetection()
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(AddTakeoffQuantityComponent);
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

  it('should initialize quantityFields from getQuantityFields', () => {
    createComponent();
    expect(component.quantityFields).toEqual(getQuantityFields());
  });

  it('should update appliedFields on ngOnChanges', () => {
    createComponent();
    const changes: SimpleChanges = {
      selectedQuantityFields: {
        currentValue: [
          { id: 'length', name: 'Length', mappingFields: [] },
        ],
        previousValue: [],
        firstChange: true,
        isFirstChange: () => true,
      },
    };

    component.ngOnChanges(changes);

    expect(component.appliedFields).toEqual([
      { id: 'length', name: 'Length', mappingFields: [] },
    ]);
  });

  it('should toggle dropdown', () => {
    createComponent();
    component.toggleDropdown();
    expect(component.dropdownOpen).toBeTrue();
    component.toggleDropdown();
    expect(component.dropdownOpen).toBeFalse();
  });

  describe('onChange', () => {
    it('should add field to selectedQuantityFields on onChange when checked', () => {
      createComponent();
      const quantityField: SelectedQuantityFieldMapping = { id: 'length', name: 'Length' as MappingQuantities, mappingFields: [] };
      const event = { target: { checked: true } };
  
      component.onChange(quantityField, event);
  
      expect(component.selectedQuantityFields).toEqual([quantityField]);
      expect(component.disabled).toBe(false);
    });

    it('should not add duplicate field when checked and already exists in selectedQuantityFields', () => {
      createComponent();
      const quantityField: SelectedQuantityFieldMapping = { id: 'length', name: 'Length' as MappingQuantities, mappingFields: [] };
      component.selectedQuantityFields = [quantityField];
      const event = { target: { checked: true } };
  
      component.onChange(quantityField, event);
  
      expect(component.selectedQuantityFields).toEqual([quantityField]);
      expect(component.selectedQuantityFields.length).toBe(1);
      expect(component.disabled).toBe(false);
    });

    it('should remove field from selectedQuantityFields on onChange when unchecked', () => {
      createComponent();
      const quantityField: SelectedQuantityFieldMapping = { id: 'length', name: 'Length' as MappingQuantities, mappingFields: [] };
      component.selectedQuantityFields = [quantityField];
      const event = { target: { checked: false } };
  
      component.onChange(quantityField, event);
  
      expect(component.selectedQuantityFields).toEqual([]);
      expect(component.disabled).toBe(true);
    });
  });

  it('should close dropdown onCancel', () => {
    createComponent();
    component.selectedQuantityFields = [
      { id: 'length', name: 'Length' as MappingQuantities, mappingFields: [] },
    ];
    component.appliedFields = [
      { id: 'width', name: 'Width' as MappingQuantities, mappingFields: [] },
    ];
    component.dropdownOpen = true;
    jest.spyOn(component, 'closeDropdownEventListener').mockImplementation(() => {});
    component.onDropdownClose();
    expect(component.selectedQuantityFields).toEqual([
      { id: 'width', name: 'Width' as MappingQuantities, mappingFields: [] },
    ]);
    expect(component.dropdownOpen).toBeFalse();
    expect(component.disabled).toBeFalse();
    expect(component.closeDropdownEventListener).toHaveBeenCalled();
  });

  it('should close dropdown and set appliedFields onApplyFields', () => {
    createComponent();
    component.selectedQuantityFields = [
      { id: 'length', name: 'Length' as MappingQuantities, mappingFields: [] },
    ];
    component.dropdownOpen = true;
    component.onApplyFields();
    expect(component.appliedFields).toEqual([
      { id: 'length', name: 'Length' as MappingQuantities, mappingFields: [] },
    ]);
    expect(component.dropdownOpen).toBeFalse();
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

  it('should apply fields and emit applyFields event on onApplyFields', () => {
    createComponent();
    component.selectedQuantityFields = [
      { id: 'length', name: 'Length' as MappingQuantities, mappingFields: [] },
    ];
    jest.spyOn(component.applyFields, 'emit');

    component.onApplyFields();

    expect(component.appliedFields).toEqual([
      { id: 'length', name: 'Length' as MappingQuantities, mappingFields: [] },
    ]);
    expect(component.applyFields.emit).toHaveBeenCalledWith([
      { id: 'length', name: 'Length' as MappingQuantities, mappingFields: [] },
    ]);
  });

  describe('isSelected', () => {
    it('should return true if the field is selected', () => {
      // Arrange
      createComponent();
      const quantityField: SelectedQuantityFieldMapping = { id: 'length', name: 'Length' as MappingQuantities, mappingFields: [] };
      component.selectedQuantityFields = [quantityField];

      // Act
      const result = component.isSelected(quantityField);

      // Assert
      expect(result).toBe(true);
    });

    it('should return false if the field is not selected', () => {
      // Arrange
      createComponent();
      const quantityField: SelectedQuantityFieldMapping = { id: 'length', name: 'Length' as MappingQuantities, mappingFields: [] };
      component.selectedQuantityFields = [{ id: 'width', name: 'Width' as MappingQuantities, mappingFields: [] }];

      // Act
      const result = component.isSelected(quantityField);

      // Assert
      expect(result).toBe(false);
    });
  });
});
