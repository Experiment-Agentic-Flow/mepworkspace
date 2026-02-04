import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AiSchedulesListComponent } from './ai-schedules-list.component';
import { AISchedule, ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { DxTreeViewModule } from 'devextreme-angular';
import { MockComponent } from 'ng-mocks';

// --- MOCKING SETUP ---

// Mock data for the AISchedule
const mockSchedules: AISchedule[] = [
  { id: '1', name: 'Z-Schedule (Cat B)', category: ScheduleCategory.ControlsAndSensors } as AISchedule,
  { id: '2', name: 'A-Schedule (Cat A)', category: ScheduleCategory.Communications } as AISchedule,
  { id: '3', name: 'B-Schedule (Cat A)', category: ScheduleCategory.Communications } as AISchedule,
  { id: '4', name: 'Unassigned Schedule', category: null } as AISchedule, // Empty category for 'uncategorized' test
];

// Mock the required Transloco Scope name
const featureScopeName = 'mepAiSchedule';

// 1. Mock the Transloco Service
class MockTranslocoService {
  // Simulate the translation logic: map the category key to a translated string
  selectTranslateObject(scope: string) {
    return of({
      Communications: 'Communications', 
      ControlsAndSensors: 'Controls and Sensors', 
      Uncategorized: 'No Category Assigned'
    });
  }
}

// 2. Mock the TRANSLOCO_SCOPE injection
const mockTranslocoScope: ProviderScope[] = [{ scope: featureScopeName, loader: {} } as ProviderScope];

describe('AiSchedulesListComponent', () => {
  let component: AiSchedulesListComponent;
  let fixture: ComponentFixture<AiSchedulesListComponent>;
  let mockTransloco: MockTranslocoService;

  beforeEach(async () => {
    // Instantiate the mock service before the module setup
    mockTransloco = new MockTranslocoService();

    await TestBed.configureTestingModule({
      // The component is standalone, so it is imported
      imports: [AiSchedulesListComponent, DxTreeViewModule, ],
      providers: [
        // Provide the mock services
        { provide: TranslocoService, useValue: mockTransloco },
        { provide: TRANSLOCO_SCOPE, useValue: mockTranslocoScope },
        provideZoneChangeDetection()
      ],
      // Since the component uses templateUrl, we must include the NO_ERRORS_SCHEMA
      // to avoid errors related to missing templates or complex directives (if we don't mock them)
    }).compileComponents();

    fixture = TestBed.createComponent(AiSchedulesListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // =========================================================================
  // Test: preventCollapse()
  // =========================================================================
  it('should prevent node collapse by setting e.cancel to true', () => {
    const mockEvent = { cancel: false };
    component.preventCollapse(mockEvent);
    expect(mockEvent.cancel).toBe(true);
  });

  // =========================================================================
  // Test: aiSchedules Setter and treeDataSource signal update (Async Logic)
  // =========================================================================
  it('should transform schedules, set treeDataSource, and handle translations when aiSchedules is set', fakeAsync(() => {
    // Act: Set the input property. This triggers the setter and the asynchronous translation logic.
    component.aiSchedules = mockSchedules;

    // Advance the time to allow all Transloco subscriptions to complete
    tick();
    fixture.detectChanges();

    const result = component.treeDataSource();

    // Assert 2: The treeDataSource should be populated after tick()
    expect(result.length).toBe(3); // 'catA', 'catB', 'uncategorized'

    // Assert 3: Categories should be sorted alphabetically by translated name
    // 'Category Alpha', 'Category Bravo', 'No Category Assigned'
    expect(result[0].text).toBe('Communications');
    expect(result[1].text).toBe('Controls and Sensors');
    expect(result[2].text).toBe('No Category Assigned');

    // Assert 4: Group 'Category Alpha' should have 2 items and be expanded/selected
    const catA = result.find((c) => c.id === 'category_Communications');
    expect(catA?.items.length).toBe(2);
    expect(catA?.expanded).toBe(true);
    expect(catA?.selected).toBe(true);

    // Assert 5: Items within a category should be sorted alphabetically by name
    expect(catA?.items[0].text).toBe('A-Schedule (Cat A)'); // Sorted before 'B'
    expect(catA?.items[1].text).toBe('B-Schedule (Cat A)');

    // Assert 6: 'Uncategorized' group check
    const uncategorized = result.find((c) => c.id === 'category_');
    // Note: The original logic uses 'uncategorized' as a key, but the groupMap key
    // is set to 'uncategorized' only if item.category is falsy.
    // The translation key is 'scheduleCategories.uncategorized', which resolves to 'No Category Assigned'.
    // Let's check the group created from the empty category string ''.
    const uncategorizedGroup = result.find((c) => c.text === 'No Category Assigned');
    expect(uncategorizedGroup?.items.length).toBe(1);
    expect(uncategorizedGroup?.items[0].text).toBe('Unassigned Schedule');

    // Assert 7: Null/undefined input should not update the signal
    component.aiSchedules = null as any;
    tick();
    expect(component.treeDataSource()).toEqual(result); // Should remain unchanged
  }));

  // =========================================================================
  // Test: convertToTreeViewItems() direct logic (Synchronous wrapper test)
  // =========================================================================
  it('should correctly format and group items when convertToTreeViewItems is called directly (using fakeAsync)', fakeAsync(() => {
    const transformed = component.convertToTreeViewItems(mockSchedules);

    // The transformation involves subscriptions, so we need to tick()
    tick();

    expect(transformed.length).toBe(3);

    // Check structure and sorting
    expect(transformed[0].text).toBe('Communications');
    expect(transformed[0].items[0].text).toBe('A-Schedule (Cat A)');
    expect(transformed[0].items[1].text).toBe('B-Schedule (Cat A)');
    expect(transformed[0].items[0].data.id).toBe('2'); // Check original data is preserved

    expect(transformed[1].text).toBe('Controls and Sensors');
    expect(transformed[2].text).toBe('No Category Assigned');
    expect(transformed[2].items[0].text).toBe('Unassigned Schedule');
    expect(transformed[2].items.length).toBe(1);
  }));

  // =========================================================================
  // Test: onSelectionChanged()
  // =========================================================================
  describe('onSelectionChanged', () => {
    it('should emit selected schedule items when tree view selection changes', fakeAsync(() => {
      // Arrange: Set up the component with mock schedules
      component.aiSchedules = mockSchedules;
      tick();
      fixture.detectChanges();

      // Create mock tree view component with selected nodes
      const mockChildNode1 = {
        selected: true,
        itemData: {
          data: mockSchedules[1] // A-Schedule (Cat A)
        }
      };

      const mockChildNode2 = {
        selected: true,
        itemData: {
          data: mockSchedules[2] // B-Schedule (Cat A)
        }
      };

      const mockChildNode3 = {
        selected: false, // Not selected
        itemData: {
          data: mockSchedules[0]
        }
      };

      const mockParentNode = {
        items: [mockChildNode1, mockChildNode2, mockChildNode3]
      };

      const mockEvent = {
        component: {
          getSelectedNodes: jest.fn().mockReturnValue([mockParentNode])
        }
      };

      // Spy on the output
      const emitSpy = jest.spyOn(component.checkedItemsChange, 'emit');

      // Act
      component.onSelectionChanged(mockEvent);

      // Assert
      expect(mockEvent.component.getSelectedNodes).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalledWith([mockSchedules[1], mockSchedules[2]]);
    }));

    it('should emit empty array when no items are selected', () => {
      const mockEvent = {
        component: {
          getSelectedNodes: jest.fn().mockReturnValue([])
        }
      };

      const emitSpy = jest.spyOn(component.checkedItemsChange, 'emit');

      component.onSelectionChanged(mockEvent);

      expect(emitSpy).toHaveBeenCalledWith([]);
    });

    it('should handle nodes without items gracefully', () => {
      const mockParentNodeWithoutItems = {
        items: undefined
      };

      const mockEvent = {
        component: {
          getSelectedNodes: jest.fn().mockReturnValue([mockParentNodeWithoutItems])
        }
      };

      const emitSpy = jest.spyOn(component.checkedItemsChange, 'emit');

      component.onSelectionChanged(mockEvent);

      expect(emitSpy).toHaveBeenCalledWith([]);
    });

    it('should only emit selected child nodes', fakeAsync(() => {
      component.aiSchedules = mockSchedules;
      tick();

      const mockSelectedChild = {
        selected: true,
        itemData: { data: mockSchedules[0] }
      };

      const mockUnselectedChild = {
        selected: false,
        itemData: { data: mockSchedules[1] }
      };

      const mockParentNode = {
        items: [mockSelectedChild, mockUnselectedChild]
      };

      const mockEvent = {
        component: {
          getSelectedNodes: jest.fn().mockReturnValue([mockParentNode])
        }
      };

      const emitSpy = jest.spyOn(component.checkedItemsChange, 'emit');

      component.onSelectionChanged(mockEvent);

      expect(emitSpy).toHaveBeenCalledWith([mockSchedules[0]]);
    }));

    it('should handle multiple parent nodes with selected children', fakeAsync(() => {
      component.aiSchedules = mockSchedules;
      tick();

      const mockParentNode1 = {
        items: [
          { selected: true, itemData: { data: mockSchedules[0] } },
          { selected: false, itemData: { data: mockSchedules[1] } }
        ]
      };

      const mockParentNode2 = {
        items: [
          { selected: true, itemData: { data: mockSchedules[2] } },
          { selected: true, itemData: { data: mockSchedules[3] } }
        ]
      };

      const mockEvent = {
        component: {
          getSelectedNodes: jest.fn().mockReturnValue([mockParentNode1, mockParentNode2])
        }
      };

      const emitSpy = jest.spyOn(component.checkedItemsChange, 'emit');

      component.onSelectionChanged(mockEvent);

      expect(emitSpy).toHaveBeenCalledWith([mockSchedules[0], mockSchedules[2], mockSchedules[3]]);
    }));
  });

  // =========================================================================
  // Test: checkedItemsChange output emission in setter
  // =========================================================================
  describe('checkedItemsChange emission', () => {
    it('should emit all schedules when aiSchedules is set', fakeAsync(() => {
      const emitSpy = jest.spyOn(component.checkedItemsChange, 'emit');

      component.aiSchedules = mockSchedules;
      tick();

      expect(emitSpy).toHaveBeenCalledWith(mockSchedules);
    }));

    it('should not emit when aiSchedules is set to null', () => {
      const emitSpy = jest.spyOn(component.checkedItemsChange, 'emit');

      component.aiSchedules = null as any;

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should not emit when aiSchedules is set to undefined', () => {
      const emitSpy = jest.spyOn(component.checkedItemsChange, 'emit');

      component.aiSchedules = undefined as any;

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit a copy of the schedules array, not the original', fakeAsync(() => {
      const emitSpy = jest.spyOn(component.checkedItemsChange, 'emit');
      const originalSchedules = [...mockSchedules];

      component.aiSchedules = originalSchedules;
      tick();

      const emittedSchedules = emitSpy.mock.calls[0][0];
      expect(emittedSchedules).not.toBe(originalSchedules);
      expect(emittedSchedules).toEqual(originalSchedules);
    }));
  });

  // =========================================================================
  // Test: Edge cases
  // =========================================================================
  describe('Edge cases', () => {
    it('should handle empty schedules array', fakeAsync(() => {
      component.aiSchedules = [];
      tick();

      expect(component.treeDataSource()).toEqual([]);
    }));

    it('should handle schedules with empty category strings', fakeAsync(() => {
      const schedulesWithEmptyCategory: AISchedule[] = [
        { id: '5', name: 'Empty Category Schedule', category: '' as any } as AISchedule,
      ];

      component.aiSchedules = schedulesWithEmptyCategory;
      tick();

      const result = component.treeDataSource();
      expect(result.length).toBe(1);
      expect(result[0].id).toBe('category_Uncategorized');
    }));

    it('should sort schedules alphabetically by name within each category', fakeAsync(() => {
      const unsortedSchedules: AISchedule[] = [
        { id: '1', name: 'Z-Schedule', category: ScheduleCategory.Communications } as AISchedule,
        { id: '2', name: 'A-Schedule', category: ScheduleCategory.Communications } as AISchedule,
        { id: '3', name: 'M-Schedule', category: ScheduleCategory.Communications } as AISchedule,
      ];

      component.aiSchedules = unsortedSchedules;
      tick();

      const result = component.treeDataSource();
      const commGroup = result.find((c) => c.id === 'category_Communications');
      
      expect(commGroup?.items[0].text).toBe('A-Schedule');
      expect(commGroup?.items[1].text).toBe('M-Schedule');
      expect(commGroup?.items[2].text).toBe('Z-Schedule');
    }));
  });
});
