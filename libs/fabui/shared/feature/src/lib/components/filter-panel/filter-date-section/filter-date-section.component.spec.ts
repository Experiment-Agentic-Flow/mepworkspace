import { Component, DebugElement, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ModusWcDateFormatPipe } from '@hcworkspace/fabui/shared/util';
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
  let modusDateFormatPipe: ModusWcDateFormatPipe;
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
      providers: [
        ModusWcDateFormatPipe,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
    modusDateFormatPipe = TestBed.inject(ModusWcDateFormatPipe);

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
      component.hasCleared.set(true);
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
      component.hasCleared.set(true);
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
      component.hasCleared.set(true);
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
      component.hasCleared.set(true);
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
    it('should return undefined when no dateFrom', () => {
      expect(component.minDateTo()).toBeUndefined();
    });

    it('should return currentDateFrom as minimum', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      expect(component.minDateTo()).toBe('2024-01-15');
    });

    it('should use pending dateFrom if set', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      component.pendingDateFrom.set('2024-01-20');
      fixture.detectChanges();
      expect(component.minDateTo()).toBe('2024-01-20');
    });
  });

  describe('dateHint Computed Property', () => {
    it('should show no filter message when no dates set', () => {
      expect(component.dateHint()).toBe('No filter applied');
    });

    it('should format date range hint when both dates are set', () => {
      hostComponent.dateFrom = '2024-01-15';
      hostComponent.dateTo = '2024-02-15';
      fixture.detectChanges();
      const hint = component.dateHint();
      expect(hint).toContain('-');
    });

    it('should handle partial date range (only from)', () => {
      hostComponent.dateFrom = '2024-01-15';
      fixture.detectChanges();
      const hint = component.dateHint();
      expect(hint).toContain('-');
    });
  });

  describe('Event Handlers - onDateFromChange', () => {
    it('should update pendingDateFrom on date change', () => {
      const event = {
        target: { value: '01/15/2024' },
      };
      const expected = modusDateFormatPipe.transform('01/15/2024', component.detectedDateFormat(), 'iso8601');

      component.onDateFromChange(event);
      fixture.detectChanges();

      expect(component.pendingDateFrom()).toBe(expected);
    });

    it('should clear hasCleared flag on date change', () => {
      component.hasCleared.set(true);
      const event = {
        target: { value: '01/15/2024' },
      };

      component.onDateFromChange(event);
      fixture.detectChanges();

      expect(component.hasCleared()).toBe(false);
    });

    it('should emit dateChanged event on date change', () => {
      jest.spyOn(component.dateChanged, 'emit');
      const event = {
        target: { value: '01/15/2024' },
      };
      const expected = modusDateFormatPipe.transform('01/15/2024', component.detectedDateFormat(), 'iso8601');

      component.onDateFromChange(event);

      expect(component.dateChanged.emit).toHaveBeenCalledWith({
        dateFrom: expected,
        dateTo: null,
      });
    });
  });

  describe('Event Handlers - onDateToChange', () => {
    it('should update pendingDateTo on date change', () => {
      const event = {
        target: { value: '02/15/2024' },
      };
      const expected = modusDateFormatPipe.transform('02/15/2024', component.detectedDateFormat(), 'iso8601');

      component.onDateToChange(event);
      fixture.detectChanges();

      expect(component.pendingDateTo()).toBe(expected);
    });

    it('should clear hasCleared flag on date change', () => {
      component.hasCleared.set(true);
      const event = {
        target: { value: '02/15/2024' },
      };

      component.onDateToChange(event);
      fixture.detectChanges();

      expect(component.hasCleared()).toBe(false);
    });

    it('should emit dateChanged event on date change', () => {
      jest.spyOn(component.dateChanged, 'emit');
      const event = {
        target: { value: '02/15/2024' },
      };
      const expected = modusDateFormatPipe.transform('02/15/2024', component.detectedDateFormat(), 'iso8601');

      component.onDateToChange(event);

      expect(component.dateChanged.emit).toHaveBeenCalledWith({
        dateFrom: null,
        dateTo: expected,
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
      component.hasCleared.set(true);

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
    it('should handle null event values in date change', () => {
      const event = {
        target: { value: null },
      };
      expect(() => {
        component.onDateFromChange(event);
      }).not.toThrow();
    });

    it('should handle empty string event values in date change', () => {
      const event = {
        target: { value: '' },
      };
      expect(() => {
        component.onDateFromChange(event);
      }).not.toThrow();
    });

    it('should handle alternative event structure (detail.value)', () => {
      const event = {
        detail: { value: '01/15/2024' },
      };
      expect(() => {
        component.onDateFromChange(event);
      }).not.toThrow();
    });

    it('should handle missing detail in expandedChange event', () => {
      const event = new CustomEvent('expandedChange');
      expect(() => {
        component.onExpandedChange(event as any);
      }).not.toThrow();
    });

    it('should handle invalid date strings gracefully in dateHint', () => {
      component.pendingDateFrom.set('invalid-date');
      fixture.detectChanges();
      expect(() => {
        component.dateHint();
      }).not.toThrow();
    });
  });
});
