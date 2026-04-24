import { Component, DebugElement, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { FilterDateSectionComponent } from './filter-date-section.component';

@Component({
  selector: 'test-host',
  standalone: true,
  imports: [FilterDateSectionComponent],
  template: `
    <fabui-filter-date-section
      [title]="title"
      [dateFrom]="dateFrom"
      [dateTo]="dateTo"
      [dateFormat]="dateFormat"
      [dateFromLabel]="dateFromLabel"
      [dateToLabel]="dateToLabel"
      [expanded]="expanded"
      (dateChanged)="onDateChanged($event)"
      (clearDate)="onClearDate()"
      (validationChanged)="onValidationChanged($event)"
    >
    </fabui-filter-date-section>
  `,
})
class TestHostComponent {
  title = 'Date';
  dateFrom: string | null = null;
  dateTo: string | null = null;
  dateFormat: string | null = null;
  dateFromLabel = '';
  dateToLabel = '';
  expanded = false;

  dateChangedData: any = null;
  clearedCount = 0;
  validationData: any = null;

  onDateChanged(event: any): void {
    this.dateChangedData = event;
  }

  onClearDate(): void {
    this.clearedCount++;
  }

  onValidationChanged(event: any): void {
    this.validationData = event;
  }
}

describe('FilterDateSectionComponent', () => {
  let hostComponent: TestHostComponent;
  let fixture: ComponentFixture<TestHostComponent>;
  let component: FilterDateSectionComponent;
  let componentElement: DebugElement;

  beforeEach(async () => {
    const translationMap: Record<string, string> = {
      'sharedComponents.uiWarnings.fromDateAfterTo': 'From date cannot be after To date',
      'sharedComponents.uiWarnings.noFilterApplied': 'No filter applied',
      'sharedComponents.clear': 'Clear',
      'sharedComponents.from': 'From',
      'sharedComponents.to': 'To',
    };

    const translocoServiceStub: TranslocoService = <any>{
      translate: (key: string) => translationMap[key] ?? key,
      getActiveLang: () => 'en',
      config: {
        availableLangs: ['en'],
        defaultLang: 'en',
        reRenderOnLangChange: false,
      },
      langChanges$: of('en'),
    };

    await TestBed.configureTestingModule({
      imports: [
        FilterDateSectionComponent,
        TestHostComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              sharedComponents: {
                uiWarnings: {
                  fromDateAfterTo: 'From date cannot be after To date',
                  noFilterApplied: 'No filter applied',
                },
                clear: 'Clear',
                from: 'From',
                to: 'To',
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
            reRenderOnLangChange: false,
          },
        }),
      ],
      providers: [{ provide: TranslocoService, useFactory: () => translocoServiceStub }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(TestHostComponent);
    hostComponent = fixture.componentInstance;
    componentElement = fixture.debugElement.query(By.directive(FilterDateSectionComponent));
    component = componentElement.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with default input values', () => {
      expect(component.title()).toBe('Date');
      expect(component.dateFrom()).toBeNull();
      expect(component.dateTo()).toBeNull();
      expect(component.dateFromLabel()).toBe('');
      expect(component.dateToLabel()).toBe('');
      expect(component.expanded()).toBe(false);
    });

    it('should initialize with empty internal state', () => {
      expect(component.pendingDateFrom()).toBeUndefined();
      expect(component.pendingDateTo()).toBeUndefined();
      expect(component.hasCleared()).toBe(false);
      expect(component.isExpanded()).toBeNull();
    });
  });

  describe('Input Bindings', () => {
    it('should update title input', () => {
      hostComponent.title = 'Custom Date Range';
      fixture.detectChanges();
      expect(component.title()).toBe('Custom Date Range');
    });

    it('should update dateFrom and dateTo inputs', () => {
      hostComponent.dateFrom = '2024-01-15';
      hostComponent.dateTo = '2024-02-15';
      fixture.detectChanges();

      expect(component.dateFrom()).toBe('2024-01-15');
      expect(component.dateTo()).toBe('2024-02-15');
    });

    it('should update dateFromLabel and dateToLabel inputs', () => {
      hostComponent.dateFromLabel = 'Start Date';
      hostComponent.dateToLabel = 'End Date';
      fixture.detectChanges();

      expect(component.dateFromLabel()).toBe('Start Date');
      expect(component.dateToLabel()).toBe('End Date');
    });

    it('should update expanded input', () => {
      hostComponent.expanded = true;
      fixture.detectChanges();
      expect(component.expanded()).toBe(true);
    });
  });

  describe('Computed Properties - Date Format', () => {
    it('should detect date format based on locale', () => {
      const format = component.detectedDateFormat();
      expect(['mm/dd/yyyy', 'dd/mm/yyyy']).toContain(format);
    });

    it('should use US format when browser locale is en-US', () => {
      const languageDescriptor = Object.getOwnPropertyDescriptor(window.navigator, 'language');

      Object.defineProperty(window.navigator, 'language', {
        configurable: true,
        value: 'en-US',
      });

      expect(component.detectedDateFormat()).toBe('mm/dd/yyyy');

      if (languageDescriptor) {
        Object.defineProperty(window.navigator, 'language', languageDescriptor);
      }
    });

    it('should use non-US format when browser locale is not en-US', () => {
      const languageDescriptor = Object.getOwnPropertyDescriptor(window.navigator, 'language');

      Object.defineProperty(window.navigator, 'language', {
        configurable: true,
        value: 'en-GB',
      });

      expect(component.detectedDateFormat()).toBe('dd/mm/yyyy');

      if (languageDescriptor) {
        Object.defineProperty(window.navigator, 'language', languageDescriptor);
      }
    });

    it('should prefer explicit dateFormat input and convert it for the picker', () => {
      hostComponent.dateFormat = 'yyyy/mm/dd';
      fixture.detectChanges();

      expect(component.effectiveDateFormat()).toBe('yyyy/mm/dd');
      expect(component.pickerDateFormat()).toBe('yyyy-mm-dd');
    });
  });

  describe('Computed Properties - Current Dates', () => {
    it('should return dateFrom input when pendingDateFrom is undefined and not cleared', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      expect(component.currentDateFrom()).toBe('2024-01-15');
    });

    it('should return null when dateFrom is cleared', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      component.pendingDateFrom.set(null);
      component.pendingDateTo.set(null);
      fixture.detectChanges();
      expect(component.currentDateFrom()).toBeNull();
    });

    it('should return pendingDateFrom when it is defined', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      component.pendingDateFrom.set('2024-02-20');
      fixture.detectChanges();
      expect(component.currentDateFrom()).toBe('2024-02-20');
    });

    it('should return dateTo input when pendingDateTo is undefined and not cleared', () => {
      hostComponent.dateTo = '2024-02-15';
      fixture.detectChanges();
      expect(component.currentDateTo()).toBe('2024-02-15');
    });

    it('should return null when dateTo is cleared', () => {
      hostComponent.dateTo = '2024-02-15';
      fixture.detectChanges();
      component.pendingDateFrom.set(null);
      component.pendingDateTo.set(null);
      fixture.detectChanges();
      expect(component.currentDateTo()).toBeNull();
    });

    it('should return pendingDateTo when it is defined', () => {
      hostComponent.dateTo = '2024-02-15';
      fixture.detectChanges();
      component.pendingDateTo.set('2024-03-20');
      fixture.detectChanges();
      expect(component.currentDateTo()).toBe('2024-03-20');
    });
  });

  describe('Computed Properties - Filter Status', () => {
    it('should indicate no active filter when both dates are null', () => {
      expect(component.hasActiveFilter()).toBe(false);
    });

    it('should indicate active filter when dateFrom has value', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      expect(component.hasActiveFilter()).toBe(true);
    });

    it('should indicate active filter when dateTo has value', () => {
      hostComponent.dateTo = '2024-02-15';
      fixture.detectChanges();
      expect(component.hasActiveFilter()).toBe(true);
    });

    it('should show no active filter when cleared', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      component.pendingDateFrom.set(null);
      component.pendingDateTo.set(null);
      fixture.detectChanges();
      expect(component.hasActiveFilter()).toBe(false);
    });
  });

  describe('Computed Properties - Clear Button State', () => {
    it('should disable clear button when no dates and not cleared', () => {
      expect(component.canClear()).toBe(false);
    });

    it('should enable clear button when dateFrom has value', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      expect(component.canClear()).toBe(true);
    });

    it('should enable clear button when pendingDateFrom has value', () => {
      component.pendingDateFrom.set('2024-01-15');
      fixture.detectChanges();
      expect(component.canClear()).toBe(true);
    });

    it('should disable clear button when already cleared', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      component.pendingDateFrom.set(null);
      component.pendingDateTo.set(null);
      fixture.detectChanges();
      expect(component.canClear()).toBe(false);
    });
  });

  describe('Validation - isInvalid', () => {
    it('should be valid when both dates are null', () => {
      expect(component.isInvalid()).toBe(false);
    });

    it('should be valid when only dateFrom is set', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      expect(component.isInvalid()).toBe(false);
    });

    it('should be valid when only dateTo is set', () => {
      hostComponent.dateTo = '2024-02-15';
      fixture.detectChanges();
      expect(component.isInvalid()).toBe(false);
    });

    it('should be valid when dateFrom <= dateTo', () => {
      hostComponent.dateFrom = '2024-01-15';
      hostComponent.dateTo = '2024-02-15';
      fixture.detectChanges();
      expect(component.isInvalid()).toBe(false);
    });

    it('should be valid when dateFrom equals dateTo', () => {
      hostComponent.dateFrom = '2024-01-15';
      hostComponent.dateTo = '2024-01-15';
      fixture.detectChanges();
      expect(component.isInvalid()).toBe(false);
    });

    it('should be invalid when dateFrom > dateTo', () => {
      hostComponent.dateFrom = '2024-02-15';
      hostComponent.dateTo = '2024-01-15';
      fixture.detectChanges();
      expect(component.isInvalid()).toBe(true);
    });

    it('should be valid when cleared even if dates were invalid', () => {
      hostComponent.dateFrom = '2024-02-15';
      hostComponent.dateTo = '2024-01-15';
      fixture.detectChanges();
      expect(component.isInvalid()).toBe(true);

      component.onClearDate();
      fixture.detectChanges();
      expect(component.isInvalid()).toBe(false);
    });
  });

  describe('Validation - validationError', () => {
    it('should return null when valid', () => {
      hostComponent.dateFrom = '2024-01-15';
      hostComponent.dateTo = '2024-02-15';
      fixture.detectChanges();
      expect(component.validationError()).toBeNull();
    });

    it('should return error message when invalid', () => {
      hostComponent.dateFrom = '2024-02-15';
      hostComponent.dateTo = '2024-01-15';
      fixture.detectChanges();
      expect(component.validationError()).toBe('From date cannot be after To date');
    });
  });

  describe('Expansion Behavior', () => {
    it('should use explicit expanded state when set', () => {
      component.isExpanded.set(true);
      fixture.detectChanges();
      expect(component.actualExpanded()).toBe(true);

      component.isExpanded.set(false);
      fixture.detectChanges();
      expect(component.actualExpanded()).toBe(false);
    });

    it('should fall back to input expanded when explicit state is null', () => {
      component.isExpanded.set(null);
      hostComponent.expanded = true;
      fixture.detectChanges();
      expect(component.actualExpanded()).toBe(true);
    });

    it('should expand when hasActiveFilter is true and explicit state is null', () => {
      component.isExpanded.set(null);
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      expect(component.actualExpanded()).toBe(true);
    });

    it('should collapse when no active filter and input expanded is false', () => {
      component.isExpanded.set(null);
      hostComponent.expanded = false;
      fixture.detectChanges();
      expect(component.actualExpanded()).toBe(false);
    });
  });

  describe('minDateTo Computed Property', () => {
    it('should return null when no dateFrom', () => {
      expect(component.minDateTo()).toBeNull();
    });

    it('should return currentDateFrom as minimum Date', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      expect(component.minDateTo()).toEqual(new Date(2024, 0, 15));
    });

    it('should use pending dateFrom if set', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      component.pendingDateFrom.set('2024-01-20');
      fixture.detectChanges();
      expect(component.minDateTo()).toEqual(new Date(2024, 0, 20));
    });
  });

  describe('Event Handlers - onDateFromChange', () => {
    it('should update pendingDateFrom when a Date is provided', () => {
      component.onDateFromChange(new Date(2024, 0, 15));
      fixture.detectChanges();

      expect(component.pendingDateFrom()).toBe('2024-01-15');
    });

    it('should clear pendingDateFrom when null is provided', () => {
      component.pendingDateFrom.set('2024-01-15');
      component.onDateFromChange(null);
      fixture.detectChanges();

      expect(component.pendingDateFrom()).toBeNull();
    });

    it('should clear hasCleared flag on date change', () => {
      component.pendingDateFrom.set(null);
      component.pendingDateTo.set(null);
      component.onDateFromChange(new Date(2024, 0, 15));
      fixture.detectChanges();

      expect(component.hasCleared()).toBe(false);
    });

    it('should emit dateChanged event on date change', () => {
      jest.spyOn(component.dateChanged, 'emit');
      component.onDateFromChange(new Date(2024, 0, 15));

      expect(component.dateChanged.emit).toHaveBeenCalledWith({
        dateFrom: '2024-01-15',
        dateTo: null,
      });
    });
  });

  describe('Event Handlers - onDateToChange', () => {
    it('should update pendingDateTo when a Date is provided', () => {
      component.onDateToChange(new Date(2024, 1, 15));
      fixture.detectChanges();

      expect(component.pendingDateTo()).toBe('2024-02-15');
    });

    it('should clear pendingDateTo when null is provided', () => {
      component.pendingDateTo.set('2024-02-15');
      component.onDateToChange(null);
      fixture.detectChanges();

      expect(component.pendingDateTo()).toBeNull();
    });

    it('should clear hasCleared flag on date change', () => {
      component.pendingDateFrom.set(null);
      component.pendingDateTo.set(null);
      component.onDateToChange(new Date(2024, 1, 15));
      fixture.detectChanges();

      expect(component.hasCleared()).toBe(false);
    });

    it('should emit dateChanged event on date change', () => {
      jest.spyOn(component.dateChanged, 'emit');
      component.onDateToChange(new Date(2024, 1, 15));

      expect(component.dateChanged.emit).toHaveBeenCalledWith({
        dateFrom: null,
        dateTo: '2024-02-15',
      });
    });
  });

  describe('Event Handlers - onClearDate', () => {
    it('should clear pending dates', () => {
      component.pendingDateFrom.set('2024-01-15');
      component.pendingDateTo.set('2024-02-15');

      component.onClearDate();
      fixture.detectChanges();

      expect(component.pendingDateFrom()).toBeNull();
      expect(component.pendingDateTo()).toBeNull();
    });

    it('should reset date picker controls and remount pickers', () => {
      component.dateFromControl.setValue(new Date(2024, 0, 15));
      component.dateToControl.setValue(new Date(2024, 1, 15));
      const previousKey = component.pickerInstanceKeys()[0];

      component.onClearDate();
      fixture.detectChanges();

      expect(component.dateFromControl.value).toBeNull();
      expect(component.dateToControl.value).toBeNull();
      expect(component.pickerInstanceKeys()[0]).toBe(previousKey + 1);
    });

    it('should set hasCleared flag to true', () => {
      component.onClearDate();
      fixture.detectChanges();
      expect(component.hasCleared()).toBe(true);
    });

    it('should emit clearDate event', () => {
      jest.spyOn(component.clearDate, 'emit');
      component.onClearDate();
      expect(component.clearDate.emit).toHaveBeenCalled();
    });

    it('should be reflected in host component', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      expect(hostComponent.clearedCount).toBe(0);

      component.onClearDate();
      fixture.detectChanges();

      expect(hostComponent.clearedCount).toBe(1);
    });
  });

  describe('Event Handlers - onExpandedChange', () => {
    it('should update isExpanded signal', () => {
      const event = new CustomEvent('expandedChange', {
        detail: { expanded: true },
      });

      component.onExpandedChange(event as any);
      fixture.detectChanges();

      expect(component.isExpanded()).toBe(true);
    });

    it('should handle collapse event', () => {
      component.isExpanded.set(true);
      const event = new CustomEvent('expandedChange', {
        detail: { expanded: false },
      });

      component.onExpandedChange(event as any);
      fixture.detectChanges();

      expect(component.isExpanded()).toBe(false);
    });
  });

  describe('Effect - Sync parent value changes', () => {
    it('should reset pending dates when parent dateFrom changes', () => {
      component.pendingDateFrom.set('2024-03-01');
      component.pendingDateTo.set('2024-03-31');

      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();

      expect(component.pendingDateFrom()).toBeUndefined();
      expect(component.pendingDateTo()).toBeUndefined();
    });

    it('should reset hasCleared flag when parent values change', () => {
      component.pendingDateFrom.set(null);
      component.pendingDateTo.set(null);

      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();

      expect(component.hasCleared()).toBe(false);
    });

    it('should not reset if parent values did not actually change', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();

      component.pendingDateFrom.set('2024-02-01');
      fixture.detectChanges();

      // Re-set the same value
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();

      // Pending should still be set because parent value didn't change
      expect(component.pendingDateFrom()).toBe('2024-02-01');
    });

    it('should remount picker instances when parent clears previously applied dates', () => {
      hostComponent.dateFrom = '2024-01-15';
      hostComponent.dateTo = '2024-01-20';
      fixture.detectChanges();

      const previousKey = component.pickerInstanceKeys()[0];

      hostComponent.dateFrom = null;
      hostComponent.dateTo = null;
      fixture.detectChanges();

      expect(component.pickerInstanceKeys()[0]).toBe(previousKey + 1);
      expect(component.dateFromControl.value).toBeNull();
      expect(component.dateToControl.value).toBeNull();
    });
  });

  describe('Effect - Emit validation changes', () => {
    it('should emit validationChanged with valid state', () => {
      jest.spyOn(component.validationChanged, 'emit');

      hostComponent.dateFrom = '2024-02-15';
      hostComponent.dateTo = '2024-01-15';
      fixture.detectChanges();

      hostComponent.dateTo = '2024-03-15';
      fixture.detectChanges();

      expect(component.validationChanged.emit).toHaveBeenCalledWith({
        isValid: true,
        error: null,
      });
    });

    it('should emit validationChanged with invalid state', () => {
      jest.spyOn(component.validationChanged, 'emit');

      hostComponent.dateFrom = '2024-02-15';
      hostComponent.dateTo = '2024-01-15';
      fixture.detectChanges();

      expect(component.validationChanged.emit).toHaveBeenCalledWith({
        isValid: false,
        error: 'From date cannot be after To date',
      });
    });

    it('should be reflected in host component', () => {
      hostComponent.dateFrom = '2024-02-15';
      hostComponent.dateTo = '2024-01-15';
      fixture.detectChanges();

      expect(hostComponent.validationData).toEqual({
        isValid: false,
        error: 'From date cannot be after To date',
      });
    });
  });

  describe('Integration Tests', () => {
    it('should handle complete user workflow: set dates, then clear', () => {
      // Set dateFrom
      component.pendingDateFrom.set('2024-01-15');
      fixture.detectChanges();
      expect(component.currentDateFrom()).toBe('2024-01-15');
      expect(component.hasActiveFilter()).toBe(true);

      // Set dateTo
      component.pendingDateTo.set('2024-02-15');
      fixture.detectChanges();
      expect(component.currentDateTo()).toBe('2024-02-15');
      expect(component.canClear()).toBe(true);

      // Clear
      component.onClearDate();
      fixture.detectChanges();
      expect(component.currentDateFrom()).toBeNull();
      expect(component.currentDateTo()).toBeNull();
      expect(component.hasActiveFilter()).toBe(false);
      expect(component.canClear()).toBe(false);
    });

    it('should transition from invalid to valid on date change', () => {
      hostComponent.dateFrom = '2024-02-15';
      hostComponent.dateTo = '2024-01-15';
      fixture.detectChanges();
      expect(component.isInvalid()).toBe(true);

      hostComponent.dateTo = '2024-03-15';
      fixture.detectChanges();
      expect(component.isInvalid()).toBe(false);
    });

    it('should auto-expand when filter becomes active', () => {
      component.isExpanded.set(null);
      hostComponent.expanded = false;
      fixture.detectChanges();
      expect(component.actualExpanded()).toBe(false);

      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      expect(component.actualExpanded()).toBe(true);
    });

    it('should maintain pending dates independently from parent inputs', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      expect(component.currentDateFrom()).toBe('2024-01-15');

      component.pendingDateFrom.set('2024-02-20');
      fixture.detectChanges();
      expect(component.currentDateFrom()).toBe('2024-02-20');
      expect(component.dateFrom()).toBe('2024-01-15');
    });
  });

  describe('Edge Cases', () => {
    it('should handle null value in onDateFromChange', () => {
      expect(() => {
        component.onDateFromChange(null);
      }).not.toThrow();
    });

    it('should handle null value in onDateToChange', () => {
      expect(() => {
        component.onDateToChange(null);
      }).not.toThrow();
    });

    it('should handle missing detail in expandedChange event', () => {
      const event = new CustomEvent('expandedChange');
      expect(() => {
        component.onExpandedChange(event as any);
      }).not.toThrow();
    });

    it('should parse valid non-ISO date strings in toDate fallback path', () => {
      expect((component as any).toDate('Apr 09, 2026')).toEqual(new Date('Apr 09, 2026'));
    });

    it('should return null for invalid non-ISO date strings in toDate fallback path', () => {
      expect((component as any).toDate('not-a-date')).toBeNull();
    });

  });
});
