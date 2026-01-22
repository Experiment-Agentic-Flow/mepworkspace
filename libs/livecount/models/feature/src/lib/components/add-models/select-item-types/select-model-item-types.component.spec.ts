import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SelectModelItemTypesComponent } from './select-model-item-types.component';
import { ItemType, ItemTypeGroup, ItemTypeCategory } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('SelectModelItemTypesComponent', () => {
  let component: SelectModelItemTypesComponent;
  let fixture: ComponentFixture<SelectModelItemTypesComponent>;
  let quantityTakeoffService: jest.Mocked<QuantityTakeoffService>;
  let featureFlagsApi: jest.Mocked<FeatureFlagsApi>;

  const mockFlatItemTypes: ItemType[] = [
    { id: 'beam', name: 'Beam' },
    { id: 'column', name: 'Column' },
    { id: 'door', name: 'Door' },
    { id: 'wall', name: 'Wall' },
  ];

  const mockGroupedItemTypes: ItemTypeGroup[] = [
    {
      category: ItemTypeCategory.Architectural,
      categoryLabel: 'Architectural',
      items: [
        { id: 'beam', name: 'Beam' },
        { id: 'column', name: 'Column' },
      ],
      expanded: true,
      selected: true,
    },
    {
      category: ItemTypeCategory.Electrical,
      categoryLabel: 'Electrical',
      items: [
        { id: 'lightingFixture', name: 'Lighting Fixture' },
        { id: 'outlets', name: 'Outlets' },
      ],
      expanded: true,
      selected: true,
    },
    {
      category: ItemTypeCategory.Mechanical,
      categoryLabel: 'Mechanical',
      items: [
        { id: 'dampers', name: 'Dampers' },
        { id: 'pumps', name: 'Pumps' },
      ],
      expanded: true,
      selected: true,
    },
  ];

  function createMockEvent(checked: boolean): Event {
    const event = new Event('change');
    Object.defineProperty(event, 'target', { 
      value: { checked }, 
      writable: false 
    });
    return event;
  }

  describe('Flat Item Types (Feature Flag Disabled)', () => {
    beforeEach(async () => {
      const quantityTakeoffServiceMock = {
        getItemTypes: jest.fn().mockReturnValue(mockFlatItemTypes),
        getItemTypesGrouped: jest.fn().mockReturnValue(mockGroupedItemTypes),
      };

      const featureFlagsApiMock = {
        getFlagStatus: jest.fn().mockReturnValue(() => false), // Feature flag OFF
      };

      await TestBed.configureTestingModule({
        declarations: [SelectModelItemTypesComponent],
        providers: [
          { provide: QuantityTakeoffService, useValue: quantityTakeoffServiceMock },
          { provide: FeatureFlagsApi, useValue: featureFlagsApiMock },
        provideZoneChangeDetection()
      ],
      }).compileComponents();

      quantityTakeoffService = TestBed.inject(QuantityTakeoffService) as jest.Mocked<QuantityTakeoffService>;
      featureFlagsApi = TestBed.inject(FeatureFlagsApi) as jest.Mocked<FeatureFlagsApi>;
      fixture = TestBed.createComponent(SelectModelItemTypesComponent);
      component = fixture.componentInstance;
      jest.spyOn(component.itemTypeSelectionChanged, 'emit');
      fixture.detectChanges();
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should check feature flag is disabled', () => {
      expect(component.hasMEPItemTypesFlag).toBe(false);
      expect(featureFlagsApi.getFlagStatus).toHaveBeenCalledWith('LC_3DQTO_ItemTypesMEP');
    });

    it('should initialize with flat item types from service', () => {
      expect(component.itemTypes).toEqual(mockFlatItemTypes);
      expect(component.itemTypeGroups).toEqual([]);
      expect(quantityTakeoffService.getItemTypes).toHaveBeenCalled();
      expect(quantityTakeoffService.getItemTypesGrouped).not.toHaveBeenCalled();
    });

    it('should initialize with all flat items selected', () => {
      expect(component.selectedItemTypes).toEqual(mockFlatItemTypes);
      expect(component.allItemTypesSelected).toBe(true);
      expect(component.itemTypeSelectionChanged.emit).toHaveBeenCalledWith(mockFlatItemTypes);
    });

    describe('isItemTypeSelected', () => {
      it('should return true if item type is selected', () => {
        const itemType = mockFlatItemTypes[0];
        expect(component.isItemTypeSelected(itemType)).toBe(true);
      });

      it('should return false if item type is not selected', () => {
        component.selectedItemTypes = [];
        const itemType = mockFlatItemTypes[0];
        expect(component.isItemTypeSelected(itemType)).toBe(false);
      });
    });

    describe('toggleItemTypeSelection', () => {
      it('should add item type when checked', () => {
        const itemType = mockFlatItemTypes[0];
        component.selectedItemTypes = [];
        jest.clearAllMocks();

        component.toggleItemTypeSelection(itemType, createMockEvent(true));

        expect(component.selectedItemTypes).toContain(itemType);
        expect(component.itemTypeSelectionChanged.emit).toHaveBeenCalledWith([itemType]);
      });

      it('should remove item type when unchecked', () => {
        const itemType = mockFlatItemTypes[0];
        jest.clearAllMocks();

        component.toggleItemTypeSelection(itemType, createMockEvent(false));

        expect(component.selectedItemTypes).not.toContain(itemType);
        expect(component.allItemTypesSelected).toBe(false);
      });

      it('should not add duplicate item type', () => {
        const itemType = mockFlatItemTypes[0];
        const initialLength = component.selectedItemTypes.length;

        component.toggleItemTypeSelection(itemType, createMockEvent(true));

        expect(component.selectedItemTypes.length).toBe(initialLength);
        expect(component.selectedItemTypes.filter(item => item.id === itemType.id).length).toBe(1);
      });

      it('should set allItemTypesSelected to true when all items are selected', () => {
        const lastItem = mockFlatItemTypes[mockFlatItemTypes.length - 1];
        component.selectedItemTypes = mockFlatItemTypes.slice(0, -1);
        component.allItemTypesSelected = false;

        component.toggleItemTypeSelection(lastItem, createMockEvent(true));

        expect(component.allItemTypesSelected).toBe(true);
        expect(component.selectedItemTypes).toEqual(expect.arrayContaining(mockFlatItemTypes));
      });

      it('should keep allItemTypesSelected as false when not all items are selected', () => {
        component.selectedItemTypes = [];
        component.allItemTypesSelected = false;

        component.toggleItemTypeSelection(mockFlatItemTypes[0], createMockEvent(true));

        expect(component.allItemTypesSelected).toBe(false);
      });
    });

    describe('toggleSelectAll', () => {
      it('should select all item types when checked', () => {
        component.selectedItemTypes = [];
        jest.clearAllMocks();

        component.toggleSelectAll(createMockEvent(true));

        expect(component.allItemTypesSelected).toBe(true);
        expect(component.selectedItemTypes).toEqual(mockFlatItemTypes);
        expect(component.itemTypeSelectionChanged.emit).toHaveBeenCalledWith(mockFlatItemTypes);
      });

      it('should deselect all item types when unchecked', () => {
        jest.clearAllMocks();

        component.toggleSelectAll(createMockEvent(false));

        expect(component.allItemTypesSelected).toBe(false);
        expect(component.selectedItemTypes).toEqual([]);
        expect(component.itemTypeSelectionChanged.emit).toHaveBeenCalledWith([]);
      });
    });
  });

  describe('Grouped Item Types (MEP Feature Flag Enabled - LC_3DQTO_ItemTypesMEP)', () => {
    beforeEach(async () => {
      const quantityTakeoffServiceMock = {
        getItemTypes: jest.fn().mockReturnValue(mockFlatItemTypes),
        getItemTypesGrouped: jest.fn().mockReturnValue(mockGroupedItemTypes),
      };

      const featureFlagsApiMock = {
        getFlagStatus: jest.fn().mockReturnValue(() => true), // Feature flag ON
      };

      await TestBed.configureTestingModule({
        declarations: [SelectModelItemTypesComponent],
        providers: [
          { provide: QuantityTakeoffService, useValue: quantityTakeoffServiceMock },
          { provide: FeatureFlagsApi, useValue: featureFlagsApiMock },
        ],
      }).compileComponents();

      quantityTakeoffService = TestBed.inject(QuantityTakeoffService) as jest.Mocked<QuantityTakeoffService>;
      featureFlagsApi = TestBed.inject(FeatureFlagsApi) as jest.Mocked<FeatureFlagsApi>;
      fixture = TestBed.createComponent(SelectModelItemTypesComponent);
      component = fixture.componentInstance;
      jest.spyOn(component.itemTypeSelectionChanged, 'emit');
      fixture.detectChanges();
    });

    it('should create with MEP feature flag enabled', () => {
      expect(component).toBeTruthy();
      expect(component.hasMEPItemTypesFlag).toBe(true);
    });

    it('should initialize with grouped item types', () => {
      expect(component.itemTypeGroups).toEqual(mockGroupedItemTypes);
      expect(component.itemTypes).toEqual([]);
      expect(quantityTakeoffService.getItemTypesGrouped).toHaveBeenCalled();
      expect(quantityTakeoffService.getItemTypes).not.toHaveBeenCalled();
    });

    it('should initialize with all grouped items selected', () => {
      const allGroupedItems = mockGroupedItemTypes.flatMap(group => group.items);
      expect(component.selectedItemTypes).toEqual(allGroupedItems);
      expect(component.allItemTypesSelected).toBe(true);
    });

    describe('toggleGroupExpansion', () => {
      it('should toggle group expansion state', () => {
        const group = component.itemTypeGroups[0];
        const initialState = group.expanded;

        component.toggleGroupExpansion(group);

        expect(group.expanded).toBe(!initialState);
      });

      it('should toggle expansion multiple times', () => {
        const group = component.itemTypeGroups[0];
        group.expanded = true;

        component.toggleGroupExpansion(group);
        expect(group.expanded).toBe(false);

        component.toggleGroupExpansion(group);
        expect(group.expanded).toBe(true);
      });
    });

    describe('handleGroupCheckboxToggle', () => {
      it('should select all items in group when checked', () => {
        const group = component.itemTypeGroups[0];
        component.selectedItemTypes = [];
        jest.clearAllMocks();

        component.handleGroupCheckboxToggle(group, createMockEvent(true));

        expect(group.selected).toBe(true);
        group.items.forEach(item => {
          expect(component.selectedItemTypes).toContainEqual(item);
        });
        expect(component.itemTypeSelectionChanged.emit).toHaveBeenCalled();
      });

      it('should deselect all items in group when unchecked', () => {
        const group = component.itemTypeGroups[0];
        jest.clearAllMocks();

        component.handleGroupCheckboxToggle(group, createMockEvent(false));

        expect(group.selected).toBe(false);
        group.items.forEach(item => {
          expect(component.selectedItemTypes).not.toContainEqual(item);
        });
      });

      it('should not add duplicate items when group already selected', () => {
        const group = component.itemTypeGroups[0];
        const initialLength = component.selectedItemTypes.length;

        component.handleGroupCheckboxToggle(group, createMockEvent(true));

        // Should not have duplicates
        const uniqueIds = new Set(component.selectedItemTypes.map(item => item.id));
        expect(component.selectedItemTypes.length).toBe(uniqueIds.size);
      });

      it('should update allItemTypesSelected when all groups selected', () => {
        component.itemTypeGroups.forEach(group => {
          component.handleGroupCheckboxToggle(group, createMockEvent(true));
        });

        expect(component.allItemTypesSelected).toBe(true);
      });

      it('should set allItemTypesSelected to false when not all groups selected', () => {
        const firstGroup = component.itemTypeGroups[0];
        component.handleGroupCheckboxToggle(firstGroup, createMockEvent(false));

        expect(component.allItemTypesSelected).toBe(false);
      });
    });

    describe('toggleItemTypeSelection in grouped mode', () => {
      it('should select individual item and sync group checkbox', () => {
        const group = component.itemTypeGroups[0];
        const itemToDeselect = group.items[0];
        
        // First deselect all items in group
        component.handleGroupCheckboxToggle(group, createMockEvent(false));
        expect(group.selected).toBe(false);

        // Then select one item
        component.toggleItemTypeSelection(itemToDeselect, createMockEvent(true));

        expect(component.selectedItemTypes).toContainEqual(itemToDeselect);
        // Group should still be unchecked since not all items selected
        expect(group.selected).toBe(false);
      });

      it('should deselect item and update group checkbox state', () => {
        const group = component.itemTypeGroups[0];
        const itemToDeselect = group.items[0];

        component.toggleItemTypeSelection(itemToDeselect, createMockEvent(false));

        expect(component.selectedItemTypes).not.toContainEqual(itemToDeselect);
        expect(group.selected).toBe(false);
        expect(component.allItemTypesSelected).toBe(false);
      });

      it('should check group checkbox when all items manually selected', () => {
        const group = component.itemTypeGroups[0];
        
        // Deselect all
        component.handleGroupCheckboxToggle(group, createMockEvent(false));
        expect(group.selected).toBe(false);

        // Manually select each item
        group.items.forEach(item => {
          component.toggleItemTypeSelection(item, createMockEvent(true));
        });

        // Group checkbox should now be checked
        expect(group.selected).toBe(true);
      });
    });

    describe('toggleSelectAll in grouped mode', () => {
      it('should select all groups and items when checked', () => {
        component.selectedItemTypes = [];
        component.itemTypeGroups.forEach(group => group.selected = false);
        jest.clearAllMocks();

        component.toggleSelectAll(createMockEvent(true));

        expect(component.allItemTypesSelected).toBe(true);
        const allItems = mockGroupedItemTypes.flatMap(group => group.items);
        expect(component.selectedItemTypes).toEqual(allItems);
        
        component.itemTypeGroups.forEach(group => {
          expect(group.selected).toBe(true);
        });
      });

      it('should deselect all groups and items when unchecked', () => {
        jest.clearAllMocks();

        component.toggleSelectAll(createMockEvent(false));

        expect(component.allItemTypesSelected).toBe(false);
        expect(component.selectedItemTypes).toEqual([]);
        
        component.itemTypeGroups.forEach(group => {
          expect(group.selected).toBe(false);
        });
      });
    });

    describe('Cross-group selection scenarios', () => {
      it('should handle selection across multiple groups', () => {
        const architecturalItem = component.itemTypeGroups[0].items[0];
        const electricalItem = component.itemTypeGroups[1].items[0];
        
        component.selectedItemTypes = [];

        component.toggleItemTypeSelection(architecturalItem, createMockEvent(true));
        component.toggleItemTypeSelection(electricalItem, createMockEvent(true));

        expect(component.selectedItemTypes).toContainEqual(architecturalItem);
        expect(component.selectedItemTypes).toContainEqual(electricalItem);
        expect(component.allItemTypesSelected).toBe(false);
      });

      it('should maintain selection state when toggling different groups', () => {
        const group1 = component.itemTypeGroups[0];
        const group2 = component.itemTypeGroups[1];

        component.handleGroupCheckboxToggle(group1, createMockEvent(false));
        
        expect(component.selectedItemTypes).not.toContainEqual(group1.items[0]);
        expect(component.selectedItemTypes).toContainEqual(group2.items[0]);
      });
    });
  });
});
