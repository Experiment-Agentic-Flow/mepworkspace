import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { MultiSelectDropdownComponent } from './multi-select-dropdown.component';
import { TranslocoModule, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { FilterCategoryType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { MockModule } from 'ng-mocks';
import { CommonModule } from '@angular/common';
import { DxButtonModule, DxScrollViewModule } from 'devextreme-angular';

describe('MultiSelectDropdownComponent', () => {
  let component: MultiSelectDropdownComponent;
  let fixture: ComponentFixture<MultiSelectDropdownComponent>;
  let translocoService: TranslocoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        MultiSelectDropdownComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideZoneChangeDetection()],
    })
      .overrideComponent(MultiSelectDropdownComponent, {
        set: {
          imports: [CommonModule, TranslocoModule, MockModule(DxButtonModule), MockModule(DxScrollViewModule)],
        },
      })
      .compileComponents();

    translocoService = TestBed.inject(TranslocoService);

    fixture = TestBed.createComponent(MultiSelectDropdownComponent);
    component = fixture.componentInstance;
    component.dataSource = [
      { id: '1', name: 'A', selected: true },
      { id: '2', name: 'B', selected: true },
    ];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('onToggleDropdown', () => {
    it('should close dropdown onToggleDropdown', () => {
      component.dropdownOpen = true;
      component.onToggleDropdown();
      expect(component.dropdownOpen).toBe(false);
    });

    it('should set allSelected to true when opening dropdown with all items selected', () => {
      component.dataSource = [
        { id: '1', name: 'Item 1', selected: true },
        { id: '2', name: 'Item 2', selected: true },
      ];
      component.dropdownOpen = false;
      component.allSelected = false;

      component.onToggleDropdown();
      expect(component.allSelected).toBe(true);
    });

    it('should select all when onSelectAllToggled is called', () => {
      const event = { target: { checked: true } };

      component.onSelectAllToggled(event);

      expect(component.dataSource.every((f) => f.selected)).toBe(true);
      expect(component.allSelected).toBe(true);
    });

    it('should deselect all when onSelectAllToggled is called with false', () => {
      const event = { target: { checked: false } };
      component.onSelectAllToggled(event);
      expect(component.dataSource.every((f) => !f.selected)).toBe(true);
      expect(component.allSelected).toBe(false);
    });
  });

  it('should set dropdownOpen to false', () => {
    component.dropdownOpen = true;

    component.close();

    expect(component.dropdownOpen).toBe(false);
  });

  describe('onApplyFields', () => {
    it('should emit correct event structure with filterCategory and fields on onApplyFields', () => {
      const emitSpy = jest.spyOn(component.filterSelectionApplied, 'emit');
      component.filterCategory = FilterCategoryType.Models;
      component.dataSource[0].selected = false;
      component.dataSource[1].selected = true;
      component.dropdownOpen = true;

      component.onApplyFields();

      expect(emitSpy).toHaveBeenCalledWith({
        type: 'models',
        items: [component.dataSource[1]],
      });
      expect(component.dropdownOpen).toBe(false);
    });

    it('should emit propertySet type when filterCategory is propertySets', () => {
      const emitSpy = jest.spyOn(component.filterSelectionApplied, 'emit');
      component.filterCategory = FilterCategoryType.PropertySets;
      component.dataSource[0].selected = true;
      component.dataSource[1].selected = false;

      component.onApplyFields();

      expect(emitSpy).toHaveBeenCalledWith({
        type: 'propertySets',
        items: [component.dataSource[0]],
      });
    });
  });

  describe('selectedItemsCount', () => {
    it('should return all if all the models are selected', () => {
      jest.spyOn(translocoService, 'translate').mockReturnValue('All');
      component.dataSource.forEach((f) => (f.selected = true));
      expect(component.selectedItemsCount).toBe('All');
    });

    it('should return respective count value if not all models are selected', () => {
      component.dataSource[0].selected = true;
      component.dataSource[1].selected = false;
      expect(component.selectedItemsCount).toBe('1');
    });
  });

  describe('onChange', () => {
    it('should set allSelected to true if all fields are selected after onChange', () => {
      const event = { target: { checked: true } };
      component.dataSource[0].selected = true;
      component.dataSource[1].selected = true;
      component.onChange(component.dataSource[0] as any, event);
      expect(component.allSelected).toBe(true);
    });

    it('should set allSelected to false if not all fields are selected after onChange', () => {
      const event = { target: { checked: false } };
      component.dataSource[0].selected = true;
      component.dataSource[1].selected = true;
      component.onChange(component.dataSource[0] as any, event);
      expect(component.allSelected).toBe(false);
    });

    it('should set selected to true when checkbox is checked', () => {
      const event = { target: { checked: true } };
      component.dataSource[0].selected = false;
      component.onChange(component.dataSource[0] as any, event);
      expect(component.dataSource[0].selected).toBe(true);
    });

    it('should set selected to false when checkbox is unchecked', () => {
      const event = { target: { checked: false } };
      component.dataSource[0].selected = true;
      component.onChange(component.dataSource[0] as any, event);
      expect(component.dataSource[0].selected).toBe(false);
    });
  });

  describe('isAnyModelSelected', () => {
    it('should return true if at least one model is selected', () => {
      component.dataSource = [
        { id: '1', name: 'Model 1', selected: false },
        { id: '2', name: 'Model 2', selected: true },
      ];
      expect(component.isAnyModelSelected).toBe(true);
    });

    it('should return false if no models are selected', () => {
      component.dataSource = [
        { id: '1', name: 'Model 1', selected: false },
        { id: '2', name: 'Model 2', selected: false },
      ];
      expect(component.isAnyModelSelected).toBe(false);
    });
  });

  it('should restore selected state from previousSelectedStates by id', () => {
    // Arrange: change selection and set up previousSelectedStates
    component.dataSource = [
      { id: 'a', name: 'A', selected: false } as any,
      { id: 'b', name: 'B', selected: true } as any,
      { id: 'c', name: 'C', selected: false } as any,
    ];
    (component as any).previousSelectedStates = [
      { id: 'a', selected: true },
      { id: 'b', selected: false },
      { id: 'c', selected: true },
    ];

    component.onCancelSelection();

    // Assert
    expect(component.dataSource[0].selected).toBe(true);
    expect(component.dataSource[1].selected).toBe(false);
    expect(component.dataSource[2].selected).toBe(true);
  });

  it('should store id and selected in previousSelectedStates when dropdown opens', () => {
    component.dataSource = [
      { id: 'a', name: 'A', selected: true } as any,
      { id: 'b', name: 'B', selected: false } as any,
      { id: 'c', name: 'C', selected: true } as any,
    ];
    component.dropdownOpen = false;
    (component as any).previousSelectedStates = [];

    component.onToggleDropdown();

    expect((component as any).previousSelectedStates).toEqual([
      { id: 'a', selected: true },
      { id: 'b', selected: false },
      { id: 'c', selected: true },
    ]);
  });
});
