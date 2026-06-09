import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoModule, TranslocoTestingModule } from '@jsverse/transloco';
import { ManagePropertyRowComponent } from './manage-property-row.component';
import { MultiSelectDropdownComponent } from '../multi-select-dropdown/multi-select-dropdown.component';
import { QueryList } from '@angular/core';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { MockComponent, MockModule } from 'ng-mocks';
import { CommonModule } from '@angular/common';
import { DxListModule, DxScrollViewModule, DxTooltipModule } from 'devextreme-angular';

describe('ManagePropertyRowComponent', () => {
  let component: ManagePropertyRowComponent;
  let fixture: ComponentFixture<ManagePropertyRowComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        ManagePropertyRowComponent,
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
      .overrideComponent(ManagePropertyRowComponent, {
        set: {
          imports: [
            CommonModule,
            TranslocoModule,
            MockModule(DxListModule),
            MockModule(DxScrollViewModule),
            MockModule(DxTooltipModule),
            MockComponent(MultiSelectDropdownComponent),
          ],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(ManagePropertyRowComponent);
    component = fixture.componentInstance;
    component.dataSource = [{ id: 'property,pset', name: 'Property,Pset' }];
    fixture.detectChanges();
  });

  it('should create component successfully', () => {
    expect(component).toBeTruthy();
  });

  describe('handleDropdownOpen', () => {
    let mockDropdown1: MultiSelectDropdownComponent;
    let mockDropdown2: MultiSelectDropdownComponent;

    beforeEach(() => {
      // Create mock dropdown components
      mockDropdown1 = {
        dropdownOpen: false,
        close: jest.fn(),
      } as unknown as MultiSelectDropdownComponent;

      mockDropdown2 = {
        dropdownOpen: true,
        close: jest.fn(),
      } as unknown as MultiSelectDropdownComponent;

      // Mock the QueryList
      component.dropdowns = {
        forEach: jest.fn((callback) => {
          [mockDropdown1, mockDropdown2].forEach(callback);
        }),
      } as unknown as QueryList<MultiSelectDropdownComponent>;
    });

    it('should close all other open dropdowns except the opened one', () => {
      component.handleDropdownOpen(mockDropdown1);

      expect(mockDropdown1.close).not.toHaveBeenCalled();
      expect(mockDropdown2.close).toHaveBeenCalledTimes(1);
    });

    it('should not close dropdowns that are already closed', () => {
      mockDropdown2.dropdownOpen = false;

      component.handleDropdownOpen(mockDropdown1);

      expect(mockDropdown1.close).not.toHaveBeenCalled();
      expect(mockDropdown2.close).not.toHaveBeenCalled();
    });
  });

  it('should emit item ID through itemStateChanged when notifyItemStateChange is called', () => {
    const itemStateChangedSpy = jest.spyOn(component.itemStateChanged, 'emit');
    component.emitItemStateChange('itemType');

    expect(itemStateChangedSpy).toHaveBeenCalledWith('itemType');
  });

  it('should capture correct item from source array during drag start', () => {
    const dragStartEvent = { itemData: undefined, fromData: ['item1', 'item2'], fromIndex: 0 };
    component.captureItemForDrag(dragStartEvent as any);

    expect(dragStartEvent.itemData).toBe('item1');
  });

  it('should insert dragged item at specified position in target array', () => {
    const addEvent = { itemData: 'item1', toData: ['item2', 'item3'], toIndex: 1 };
    component.insertItemAtPosition(addEvent as any);

    expect(addEvent.toData).toEqual(['item2', 'item1', 'item3']);
  });

  it('should remove item from source array at specified index', () => {
    const removeEvent = { fromData: ['item1', 'item2', 'item3'], fromIndex: 1 };
    component.removeItemFromSource(removeEvent as any);

    expect(removeEvent.fromData).toEqual(['item1', 'item3']);
  });

  it('should update arrays and emit reorderedColumns when column reordering occurs', () => {
    const reorderEvent = {
      itemData: 'item2',
      fromData: ['item1', 'item2', 'item3'],
      fromIndex: 1,
      toData: ['item4', 'item5'],
      toIndex: 1,
    };
    component.allowItemReordering = true;
    const reorderedColumnsSpy = jest.spyOn(component.columnsReordered, 'emit');
    component.handleColumnReordering(reorderEvent as any);

    expect(reorderEvent.toData).toEqual(['item4', 'item2', 'item5']);
    expect(reorderedColumnsSpy).toHaveBeenCalledWith([{ id: 'property,pset', name: 'Property,Pset' }]);
  });

  it('should not emit reorderedColumns when allowItemReordering is false', () => {
    const reorderedColumnsSpy = jest.spyOn(component.columnsReordered, 'emit');
    const reorderEvent = {
      itemData: 'item1',
      fromData: ['item1', 'item2', 'item3'],
      fromIndex: 0,
      toData: ['item4', 'item5'],
      toIndex: 1,
    };
    component.allowItemReordering = false;

    component.handleColumnReordering(reorderEvent as any);

    expect(reorderedColumnsSpy).not.toHaveBeenCalled();
  });

  it('should toggle column visibility and emit updated property state', () => {
    const property = { id: 'property1', name: 'Property 1', isHidden: false };
    const columnVisibilityChangedSpy = jest.spyOn(component.columnVisibilityChanged, 'emit');

    component.toggleColumnVisibility(property);

    expect(property.isHidden).toBe(true);
    expect(columnVisibilityChangedSpy).toHaveBeenCalledWith(property);

    component.toggleColumnVisibility(property);

    expect(property.isHidden).toBe(false);
    expect(columnVisibilityChangedSpy).toHaveBeenCalledWith(property);
  });

  it('should emit filterSelectionApplied with models when handleSelectionApplied is called', () => {
    const models = [
      { id: '1', name: 'Model 1', selected: true },
      { id: '2', name: 'Model 2', selected: false },
    ];
    const emitSpy = jest.spyOn(component.filterSelectionApplied, 'emit');
    component.handleSelectionApplied(models);
    expect(emitSpy).toHaveBeenCalledWith(models);
  });

  describe('custom property display configuration', () => {
    it('should include LengthMeasure in quantityTypes array', () => {
      expect(component.quantityTypes).toContain(PropertyType.LengthMeasure);
    });

    it('should include AreaMeasure in quantityTypes array', () => {
      expect(component.quantityTypes).toContain(PropertyType.AreaMeasure);
    });

    it('should include VolumeMeasure in quantityTypes array', () => {
      expect(component.quantityTypes).toContain(PropertyType.VolumeMeasure);
    });

    it('should include Number in quantityTypes array', () => {
      expect(component.quantityTypes).toContain(PropertyType.Number);
    });

    it('should include Count in quantityTypes array', () => {
      expect(component.quantityTypes).toContain(PropertyType.Count);
    });

    it('should have exactly 5 quantity types configured', () => {
      expect(component.quantityTypes).toHaveLength(5);
    });
  });
});
