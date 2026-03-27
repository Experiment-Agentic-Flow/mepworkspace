import { ComponentFixture, TestBed, fakeAsync, tick, waitForAsync } from '@angular/core/testing';
import { provideZoneChangeDetection, signal } from '@angular/core';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SelectModelItemTypesComponent } from './select-model-item-types.component';
import {
  ItemType,
  ItemTypeGroup,
  ItemTypeCategory,
  getItemTypesByIndustry,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { MockService } from 'ng-mocks';

describe('SelectModelItemTypesComponent', () => {
  let component: SelectModelItemTypesComponent;
  let fixture: ComponentFixture<SelectModelItemTypesComponent>;
  let featureFlagsApi: FeatureFlagsApi;
  let estimatesApi: EstimatesApi;

  const createMockEvent = (checked: boolean): Event => {
    return { target: { checked } } as unknown as Event;
  };

  const createItemType = (id: string, name?: string): ItemType => ({
    id,
    name: name ?? id,
  });

  const createItemTypeGroup = (category: ItemTypeCategory, items: ItemType[], expanded = false): ItemTypeGroup => ({
    id: category,
    category,
    items,
    expanded,
  });

  beforeEach(waitForAsync(() => {
    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn().mockReturnValue(signal(false)),
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateIndustry: signal<Industry | undefined>(undefined),
    });

    TestBed.configureTestingModule({
      imports: [
        SelectModelItemTypesComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        provideZoneChangeDetection({ eventCoalescing: true }),
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectModelItemTypesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with all applicable item types selected when feature flag is disabled', () => {
      const allApplicableTypes = getItemTypesByIndustry(undefined, true);
      expect(component.allApplicableItemTypes).toEqual(allApplicableTypes);
      expect(component.selectedItemTypes().length).toEqual(allApplicableTypes.length);
      expect(component.allItemTypesSelected).toBeTruthy();
    });

    it('should use industry-specific item types when feature flag is enabled', () => {
      (featureFlagsApi.getFlagStatus as jest.Mock).mockReturnValue(signal(true));
      estimatesApi.selectedEstimateIndustry = signal<Industry | undefined>(Industry.Mechanical);

      fixture = TestBed.createComponent(SelectModelItemTypesComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      const mechanicalTypes = getItemTypesByIndustry(Industry.Mechanical, true);
      expect(component.allApplicableItemTypes).toEqual(mechanicalTypes);
    });
  });

  describe('isItemTypeSelected', () => {
    it('should return true when item type is in selected list', () => {
      const selectedTypes = component.selectedItemTypes();
      if (selectedTypes.length > 0) {
        const itemType = selectedTypes[0];
        expect(component.isItemTypeSelected(itemType)).toBeTruthy();
      }
    });

    it('should return false when item type is not in selected list', () => {
      const nonExistentType = createItemType('non-existent-type');
      expect(component.isItemTypeSelected(nonExistentType)).toBeFalsy();
    });

    it('should match item types by id', () => {
      const selectedTypes = component.selectedItemTypes();
      if (selectedTypes.length > 0) {
        const matchingType = createItemType(selectedTypes[0].id, 'Different Name');
        expect(component.isItemTypeSelected(matchingType)).toBeTruthy();
      }
    });
  });

  describe('isItemTypeGroupSelected', () => {
    it('should return true when all items in the group are selected', () => {
      const selectedTypes = component.selectedItemTypes();
      const group = createItemTypeGroup(ItemTypeCategory.Architectural, [selectedTypes[0], selectedTypes[1]]);
      expect(component.isItemTypeGroupSelected(group)).toBeTruthy();
    });

    it('should return false when some items in the group are not selected', () => {
      const selectedTypes = component.selectedItemTypes();
      const group = createItemTypeGroup(ItemTypeCategory.Electrical, [
        selectedTypes[0],
        createItemType('non-existent-type'),
      ]);
      expect(component.isItemTypeGroupSelected(group)).toBeFalsy();
    });

    it('should return false when no items in the group are selected', () => {
      const group = createItemTypeGroup(ItemTypeCategory.Mechanical, [
        createItemType('non-existent-1'),
        createItemType('non-existent-2'),
      ]);
      expect(component.isItemTypeGroupSelected(group)).toBeFalsy();
    });
  });

  describe('toggleItemTypeSelection', () => {
    it('should add item type to selection when checked', () => {
      // First deselect all
      component.toggleSelectAll(createMockEvent(false));
      const initialCount = component.selectedItemTypes().length;

      const newItemType = createItemType('new-item-type');
      component.toggleItemTypeSelection(newItemType, createMockEvent(true));

      expect(component.selectedItemTypes().length).toEqual(initialCount + 1);
      expect(component.isItemTypeSelected(newItemType)).toBeTruthy();
    });

    it('should remove item type from selection when unchecked', () => {
      const selectedTypes = component.selectedItemTypes();
      const typeToRemove = selectedTypes[0];
      const initialCount = selectedTypes.length;

      component.toggleItemTypeSelection(typeToRemove, createMockEvent(false));

      expect(component.selectedItemTypes().length).toEqual(initialCount - 1);
      expect(component.isItemTypeSelected(typeToRemove)).toBeFalsy();
    });

    it('should emit itemTypeSelectionChanged after toggling', () => {
      const emitSpy = jest.spyOn(component.itemTypeSelectionChanged, 'emit');
      const newItemType = createItemType('toggle-test-type');
      component.toggleItemTypeSelection(newItemType, createMockEvent(true));
      fixture.detectChanges();

      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('toggleItemTypeGroupSelection', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should add all group items to selection when checked', () => {
      // First deselect all
      component.toggleSelectAll(createMockEvent(false));

      const groupItems = [createItemType('group-item-1'), createItemType('group-item-2')];
      const group = createItemTypeGroup(ItemTypeCategory.Architectural, groupItems);

      component.toggleItemTypeGroupSelection(group, createMockEvent(true));

      expect(component.isItemTypeSelected(groupItems[0])).toBeTruthy();
      expect(component.isItemTypeSelected(groupItems[1])).toBeTruthy();
    });

    it('should remove all group items from selection when unchecked', () => {
      // Ensure items are selected first
      const groupItems = [createItemType('group-remove-1'), createItemType('group-remove-2')];
      const group = createItemTypeGroup(ItemTypeCategory.Electrical, groupItems);

      component.toggleItemTypeGroupSelection(group, createMockEvent(true));
      expect(component.isItemTypeSelected(groupItems[0])).toBeTruthy();

      component.toggleItemTypeGroupSelection(group, createMockEvent(false));
      expect(component.isItemTypeSelected(groupItems[0])).toBeFalsy();
      expect(component.isItemTypeSelected(groupItems[1])).toBeFalsy();
    });

    it('should emit itemTypeSelectionChanged after toggling group', () => {
      fixture.detectChanges();
      const emitSpy = jest.spyOn(component.itemTypeSelectionChanged, 'emit');
      emitSpy.mockClear();

      const group = createItemTypeGroup(ItemTypeCategory.Architectural, [createItemType('emit-test-item')]);
      component.toggleItemTypeGroupSelection(group, createMockEvent(true));
      fixture.detectChanges();

      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('toggleSelectAll', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should select all applicable item types when checked', () => {
      // First deselect all
      component.toggleSelectAll(createMockEvent(false));
      expect(component.selectedItemTypes().length).toEqual(0);

      // Then select all
      component.toggleSelectAll(createMockEvent(true));

      expect(component.selectedItemTypes().length).toEqual(component.allApplicableItemTypes.length);
      expect(component.allItemTypesSelected).toBeTruthy();
    });

    it('should deselect all item types when unchecked', fakeAsync(() => {
      expect(component.selectedItemTypes().length).toBeGreaterThan(0);

      component.toggleSelectAll(createMockEvent(false));
      fixture.detectChanges();
      tick();

      expect(component.selectedItemTypes().length).toEqual(0);
      expect(component.allItemTypesSelected).toBeFalsy();
    }));

    it('should emit itemTypeSelectionChanged after toggling select all', () => {
      const emitSpy = jest.spyOn(component.itemTypeSelectionChanged, 'emit');
      emitSpy.mockClear();

      component.toggleSelectAll(createMockEvent(false));
      fixture.detectChanges();

      expect(emitSpy).toHaveBeenCalled();
    });
  });

  describe('toggleGroupExpansion', () => {
    it('should toggle expanded state from false to true', () => {
      const group = createItemTypeGroup(ItemTypeCategory.Architectural, [], false);

      component.toggleGroupExpansion(group);

      expect(group.expanded).toBeTruthy();
    });

    it('should toggle expanded state from true to false', () => {
      const group = createItemTypeGroup(ItemTypeCategory.Electrical, [], true);

      component.toggleGroupExpansion(group);

      expect(group.expanded).toBeFalsy();
    });
  });
});
