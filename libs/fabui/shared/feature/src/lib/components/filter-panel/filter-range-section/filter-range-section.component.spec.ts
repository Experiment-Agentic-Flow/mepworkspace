import { Component, DebugElement, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { FilterRangeSectionComponent } from './filter-range-section.component';

@Component({
  selector: 'test-host',
  standalone: true,
  imports: [FilterRangeSectionComponent],
  template: `
    <fabui-filter-range-section
      [title]="title"
      [rangeMin]="rangeMin"
      [rangeMax]="rangeMax"
      [currentMin]="currentMin"
      [currentMax]="currentMax"
      [unit]="unit"
      [step]="step"
      [expanded]="expanded"
      [mode]="mode"
      (rangeChanged)="onRangeChanged($event)"
      (clearRange)="onClearRange()"
      (validationChanged)="onValidationChanged($event)"
    >
    </fabui-filter-range-section>
  `,
})
class TestHostComponent {
  title = 'Length';
  rangeMin = 0;
  rangeMax = 100;
  currentMin: number | null = null;
  currentMax: number | null = null;
  unit = 'ft';
  step = 1;
  expanded = false;
  mode: 'simple' | 'feet-inches' = 'simple';

  rangeChangedData: { minValue: number | null; maxValue: number | null } | null = null;
  clearCount = 0;
  validationData: { isValid: boolean; error: string | null } | null = null;

  onRangeChanged(event: { minValue: number | null; maxValue: number | null }): void {
    this.rangeChangedData = event;
  }

  onClearRange(): void {
    this.clearCount++;
  }

  onValidationChanged(event: { isValid: boolean; error: string | null }): void {
    this.validationData = event;
  }
}

describe('FilterRangeSectionComponent', () => {
  let hostComponent: TestHostComponent;
  let fixture: ComponentFixture<TestHostComponent>;
  let component: FilterRangeSectionComponent;
  let componentElement: DebugElement;

  beforeEach(async () => {
    const translationMap: Record<string, string> = {
      'sharedComponents.uiWarnings.noFilterApplied': 'No filter applied',
      'sharedComponents.minValGreaterThanMaxVal': 'Min value cannot be greater than max value',
      'sharedComponents.clear': 'Clear',
      'sharedComponents.min': 'Min',
      'sharedComponents.max': 'Max',
      'sharedComponents.lowerCase.to': 'to',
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
        FilterRangeSectionComponent,
        TestHostComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              sharedComponents: {
                uiWarnings: {
                  noFilterApplied: 'No filter applied',
                },
                minValGreaterThanMaxVal: 'Min value cannot be greater than max value',
                clear: 'Clear',
                min: 'Min',
                max: 'Max',
                lowerCase: {
                  to: 'to',
                },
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
    componentElement = fixture.debugElement.query(By.directive(FilterRangeSectionComponent));
    component = componentElement.componentInstance;
    fixture.detectChanges();
  });

  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with host input values', () => {
      expect(component.title()).toBe('Length');
      expect(component.rangeMin()).toBe(0);
      expect(component.rangeMax()).toBe(100);
      expect(component.currentMin()).toBeNull();
      expect(component.currentMax()).toBeNull();
      expect(component.unit()).toBe('ft');
      expect(component.step()).toBe(1);
      expect(component.expanded()).toBe(false);
      expect(component.mode()).toBe('simple');
    });

    it('should initialize internal state', () => {
      expect(component.minFeet()).toBeNull();
      expect(component.minInches()).toBeNull();
      expect(component.maxFeet()).toBeNull();
      expect(component.maxInches()).toBeNull();
      expect(component.isExpanded()).toBeNull();
      expect(component.hasCleared()).toBe(false);
    });
  });

  describe('Display Title', () => {
    it('should append unit in simple mode', () => {
      hostComponent.title = 'Depth';
      hostComponent.unit = 'mm';
      fixture.detectChanges();

      expect(component.displayTitle()).toBe('Depth (mm)');
    });

    it('should not append unit in feet-inches mode', () => {
      hostComponent.mode = 'feet-inches';
      hostComponent.title = 'Height';
      hostComponent.unit = 'ft';
      fixture.detectChanges();

      expect(component.displayTitle()).toBe('Height');
    });
  });

  describe('Filter State', () => {
    it('should indicate no active filter when min/max are null', () => {
      expect(component.hasActiveFilter()).toBe(false);
    });

    it('should indicate active filter when min has value', () => {
      hostComponent.currentMin = 10;
      fixture.detectChanges();

      expect(component.hasActiveFilter()).toBe(true);
    });

    it('should indicate no active filter when cleared', () => {
      hostComponent.currentMin = 5;
      fixture.detectChanges();

      component.hasCleared.set(true);
      fixture.detectChanges();

      expect(component.hasActiveFilter()).toBe(false);
    });
  });

  describe('Clear Button State', () => {
    it('should disable clear button when no values', () => {
      expect(component.canClear()).toBe(false);
    });

    it('should enable clear button when applied values exist', () => {
      hostComponent.currentMin = 1;
      fixture.detectChanges();

      expect(component.canClear()).toBe(true);
    });

    it('should enable clear button when pending feet/inches values exist', () => {
      hostComponent.mode = 'feet-inches';
      fixture.detectChanges();

      component.minFeet.set(3);
      fixture.detectChanges();

      expect(component.canClear()).toBe(true);
    });
  });

  describe('Validation', () => {
    it('should be valid when min and max are null', () => {
      expect(component.isInvalid()).toBe(false);
      expect(component.validationError()).toBeNull();
    });

    it('should be invalid when min is greater than max in simple mode', () => {
      hostComponent.currentMin = 10;
      hostComponent.currentMax = 5;
      fixture.detectChanges();

      expect(component.isInvalid()).toBe(true);
      expect(component.validationError()).toBe('Min value cannot be greater than max value');
    });

    it('should be valid when min is less than or equal to max in simple mode', () => {
      hostComponent.currentMin = 5;
      hostComponent.currentMax = 10;
      fixture.detectChanges();

      expect(component.isInvalid()).toBe(false);
    });

    it('should be invalid when min exceeds max in feet-inches mode', () => {
      hostComponent.mode = 'feet-inches';
      hostComponent.currentMin = 5.75;
      hostComponent.currentMax = 5.5;
      fixture.detectChanges();

      expect(component.isInvalid()).toBe(true);
    });
  });

  describe('Range Hint', () => {
    it('should show empty state text when no values', () => {
      expect(component.rangeHint()).toBe('No filter applied');
    });

    it('should show formatted simple range with unit', () => {
      hostComponent.currentMin = 2;
      hostComponent.currentMax = 5;
      hostComponent.unit = 'in';
      fixture.detectChanges();

      expect(component.rangeHint()).toBe('2 - 5 in');
    });

    it('should show formatted feet-inches range', () => {
      hostComponent.mode = 'feet-inches';
      hostComponent.currentMin = 5.5;
      hostComponent.currentMax = 6.25;
      fixture.detectChanges();

      expect(component.rangeHint()).toBe('5\' 6" - 6\' 3"');
    });
  });

  describe('Change Handlers', () => {
    it('should emit rangeChanged when min changes in simple mode', () => {
      component.onMinChange({ target: { value: '12' } });
      expect(hostComponent.rangeChangedData).toEqual({ minValue: 12, maxValue: null });
    });

    it('should emit rangeChanged when max changes in simple mode', () => {
      component.onMaxChange({ detail: { target: { value: '20' } } });
      expect(hostComponent.rangeChangedData).toEqual({ minValue: null, maxValue: 20 });
    });

    it('should emit rangeChanged with null when input is empty', () => {
      component.onMinChange({ target: { value: '' } });
      expect(hostComponent.rangeChangedData).toEqual({ minValue: null, maxValue: null });
    });

    it('should emit rangeChanged for feet-inches conversion', () => {
      hostComponent.mode = 'feet-inches';
      fixture.detectChanges();

      component.onMinFeetChange({ target: { value: '5' } });
      component.onMinInchesChange({ target: { value: '6' } });
      component.onMaxFeetChange({ detail: { target: { value: '6' } } });
      component.onMaxInchesChange({ detail: { target: { value: '3' } } });

      expect(hostComponent.rangeChangedData).toEqual({ minValue: 5.5, maxValue: 6.25 });
    });
  });

  describe('Clear and Expand', () => {
    it('should clear internal feet/inches state and emit clearRange', () => {
      component.minFeet.set(2);
      component.minInches.set(4);
      component.maxFeet.set(3);
      component.maxInches.set(6);
      fixture.detectChanges();

      component.onClearRange();

      expect(component.minFeet()).toBeNull();
      expect(component.minInches()).toBeNull();
      expect(component.maxFeet()).toBeNull();
      expect(component.maxInches()).toBeNull();
      expect(component.hasCleared()).toBe(true);
      expect(hostComponent.clearCount).toBe(1);
    });

    it('should update internal expanded state on expandedChange', () => {
      component.onExpandedChange(new CustomEvent('expandedChange', { detail: { expanded: true } }));
      expect(component.isExpanded()).toBe(true);

      component.onExpandedChange(new CustomEvent('expandedChange', { detail: { expanded: false } }));
      expect(component.isExpanded()).toBe(false);
    });
  });

  describe('Validation Output', () => {
    it('should emit validationChanged when invalid', () => {
      hostComponent.currentMin = 10;
      hostComponent.currentMax = 5;
      fixture.detectChanges();

      expect(hostComponent.validationData).toEqual({
        isValid: false,
        error: 'Min value cannot be greater than max value',
      });
    });

    it('should emit validationChanged when valid', () => {
      hostComponent.currentMin = 2;
      hostComponent.currentMax = 10;
      fixture.detectChanges();

      expect(hostComponent.validationData).toEqual({ isValid: true, error: null });
    });
  });
});
