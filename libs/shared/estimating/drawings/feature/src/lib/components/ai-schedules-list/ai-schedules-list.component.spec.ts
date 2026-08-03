import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AISchedule, ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { AiSchedulesListComponent } from './ai-schedules-list.component';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('AiSchedulesListComponent', () => {
  let component: AiSchedulesListComponent;
  let fixture: ComponentFixture<AiSchedulesListComponent>;

  const mockSchedules = Object.freeze([
    { id: '1', name: 'Z-Schedule (Cat B)', category: ScheduleCategory.ControlsAndSensors },
    { id: '2', name: 'A-Schedule (Cat A)', category: ScheduleCategory.Communications },
    { id: '3', name: 'B-Schedule (Cat A)', category: ScheduleCategory.Communications },
    { id: '4', name: 'Unassigned Schedule', category: null }, // Empty category for 'uncategorized' test
  ] as AISchedule[]);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        AiSchedulesListComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
    })
      .overrideComponent(AiSchedulesListComponent, {})
      .compileComponents();

    fixture = undefined;
    component = undefined;
  });

  function createComponent(inputs: { aiSchedules: AISchedule[] | readonly AISchedule[] }) {
    fixture = TestBed.createComponent(AiSchedulesListComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('aiSchedules', inputs.aiSchedules);
    fixture.detectChanges();
  }

  describe('Effects & Initial State', () => {
    it('should select all schedule IDs by default upon initialization', () => {
      createComponent({ aiSchedules: mockSchedules });

      const selectedIds = component.selectedAiScheduleIds();
      expect(selectedIds.size).toBe(4);
      expect(Array.from(selectedIds)).toEqual(['1', '2', '3', '4']);
    });

    it('should emit checkedItemsChange output with all items initially', () => {
      fixture = TestBed.createComponent(AiSchedulesListComponent);
      component = fixture.componentInstance;

      const emitSpy = jest.spyOn(component.checkedItemsChange, 'emit');

      fixture.componentRef.setInput('aiSchedules', mockSchedules);
      fixture.detectChanges(); // Triggers constructor effects

      expect(emitSpy).toHaveBeenCalledWith(mockSchedules);
    });
  });

  describe('Computed Signals', () => {
    beforeEach(() => {
      createComponent({ aiSchedules: mockSchedules });
    });

    it('should group schedules correctly by category in aiSchedulesByCategory', () => {
      const byCategory = component.aiSchedulesByCategory();

      expect(byCategory.get(ScheduleCategory.Communications)?.length).toBe(2);
      expect(byCategory.get(ScheduleCategory.ControlsAndSensors)?.length).toBe(1);
      expect(byCategory.get(ScheduleCategory.Uncategorized)?.length).toBe(1);
    });

    it('should fall back to ScheduleCategory.Uncategorized when category is null', () => {
      const byCategory = component.aiSchedulesByCategory();
      const uncategorizedSchedules = byCategory.get(ScheduleCategory.Uncategorized);

      expect(uncategorizedSchedules).toBeDefined();
      expect(uncategorizedSchedules?.[0].id).toBe('4');
    });

    it('should reflect active selections by category in selectedAiScheduleIdsByCategory', () => {
      // Deselect schedule '2' (Communications)
      component.toggleSelectionByScheduleId('2');
      fixture.detectChanges();

      const selectedByCategory = component.selectedAiScheduleIdsByCategory();

      const commsSelected = selectedByCategory.get(ScheduleCategory.Communications);
      expect(commsSelected?.has('2')).toBe(false);
      expect(commsSelected?.has('3')).toBe(true);
      expect(commsSelected?.size).toBe(1);

      const uncategorizedSelected = selectedByCategory.get(ScheduleCategory.Uncategorized);
      expect(uncategorizedSelected?.has('4')).toBe(true);
    });
  });

  describe('Selection Toggle Methods', () => {
    beforeEach(() => {
      createComponent({ aiSchedules: mockSchedules });
    });

    describe('toggleSelectionByScheduleId', () => {
      it('should remove ID if already selected', () => {
        component.toggleSelectionByScheduleId('1');

        expect(component.selectedAiScheduleIds().has('1')).toBe(false);
      });

      it('should add ID back if currently unselected', () => {
        component.toggleSelectionByScheduleId('1'); // Deselect
        component.toggleSelectionByScheduleId('1'); // Re-select

        expect(component.selectedAiScheduleIds().has('1')).toBe(true);
      });
    });

    describe('toggleSelectionByCategory', () => {
      it('should deselect all items in a category when all were selected', () => {
        component.toggleSelectionByCategory(ScheduleCategory.Communications);

        const selectedIds = component.selectedAiScheduleIds();
        expect(selectedIds.has('2')).toBe(false);
        expect(selectedIds.has('3')).toBe(false);
        expect(selectedIds.has('1')).toBe(true); // ControlsAndSensors remains
        expect(selectedIds.has('4')).toBe(true); // Uncategorized remains
      });

      it('should select all items in a category if at least one was unselected', () => {
        component.toggleSelectionByScheduleId('2'); // Deselect schedule '2'
        component.toggleSelectionByCategory(ScheduleCategory.Communications); // Should re-select all in Communications

        const selectedIds = component.selectedAiScheduleIds();
        expect(selectedIds.has('2')).toBe(true);
        expect(selectedIds.has('3')).toBe(true);
      });
    });

    describe('toggleAllSelection', () => {
      it('should clear all selections when all are currently selected', () => {
        component.toggleAllSelection();

        expect(component.selectedAiScheduleIds().size).toBe(0);
      });

      it('should select all schedules when none are selected', () => {
        component.toggleAllSelection(); // Clear all
        expect(component.selectedAiScheduleIds().size).toBe(0);

        component.toggleAllSelection(); // Select all
        expect(component.selectedAiScheduleIds().size).toBe(4);
      });

      it('should select all schedules when only partially selected', () => {
        component.toggleSelectionByScheduleId('1'); // Deselect 1
        component.toggleAllSelection(); // Should select all again

        expect(component.selectedAiScheduleIds().size).toBe(4);
      });
    });
  });

  describe('Output Emission Updates', () => {
    it('should emit updated array of checked schedules when selection changes', () => {
      createComponent({ aiSchedules: mockSchedules });
      const emitSpy = jest.spyOn(component.checkedItemsChange, 'emit');

      // Deselect schedule '1'
      component.toggleSelectionByScheduleId('1');
      fixture.detectChanges(); // Triggers reaction effect

      const expectedEmitted = mockSchedules.filter((s) => s.id !== '1');
      expect(emitSpy).toHaveBeenCalledWith(expectedEmitted);
    });
  });
});
