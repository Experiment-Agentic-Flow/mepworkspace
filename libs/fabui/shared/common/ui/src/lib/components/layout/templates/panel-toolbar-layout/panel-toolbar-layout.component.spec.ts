jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, EventEmitter, HostBinding, HostListener, Input, Output } = jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({ selector: 'modus-wc-button', standalone: true, template: '<ng-content></ng-content>' })
  class ModusWcButton {
    @Input() @HostBinding('attr.color') color?: string;
    @Input() @HostBinding('attr.variant') variant?: string;
    @Input() customClass = '';
    @HostBinding('class') get hostClass() { return this.customClass; }
    @Input() disabled = false;
    @Input() fullWidth = false;
    @Input() pressed = false;
    @Input() shape?: string;
    @Input() size?: string;
    @Input() type?: string;
    @HostListener('click') _onClick() { this.buttonClick.emit(); }
    @Output() buttonClick = new EventEmitter<void>();
  }

  @Component({ selector: 'modus-wc-icon', standalone: true, template: '' })
  class ModusWcIcon {
    @Input() customClass?: string;
    @Input() decorative = false;
    @Input() name?: string;
    @Input() size?: string;
    @Input() variant?: string;
  }

  @Component({ selector: 'modus-wc-tooltip', standalone: true, template: '<ng-content></ng-content>' })
  class ModusWcTooltip {
    @Input() content?: string;
    @Input() customClass?: string;
    @Input() disabled = false;
    @Input() forceOpen = false;
    @Input() position?: string;
    @Input() tooltipId?: string;
    @Output() dismissEscape = new EventEmitter<void>();
  }

  return { ModusWcButton, ModusWcIcon, ModusWcTooltip };
});

import { TestBed } from '@angular/core/testing';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { DxSplitterModule } from 'devextreme-angular';
import { FabuiPanelToolbarLayoutComponent } from './panel-toolbar-layout.component';
import { FabuiLayoutComponent } from '../../layout.component';
import { FabuiToolbarComponent } from '../../../toolbar/toolbar.component';
import type { ToolbarToolId } from '../../../toolbar/toolbar.component';

describe('FabuiPanelToolbarLayoutComponent', () => {
  let breakpointObserverMock: BreakpointObserver;

  function createComponent() {
    return TestBed.createComponent(FabuiPanelToolbarLayoutComponent);
  }

  /**
   * Configures BreakpointObserver to emit specific breakpoint states before
   * creating the component. BehaviorSubjects are scoped to the calling `it` block.
   *
   * @param isSmallHorizontal - controls `isSmallHorizontal` signal (drives orientation)
   * @param horizontal - active horizontal breakpoint seen by `allBreakpoints`
   * @param vertical - active vertical breakpoint seen by `allBreakpoints`
   */
  function setupWithBreakpoints(
    isSmallHorizontal: boolean,
    horizontal: 'sm' | 'md' | 'lg' | 'xl' = 'xl',
    vertical: 'sm' | 'md' | 'lg' | 'xl' = 'xl'
  ) {
    const smallSubject = new BehaviorSubject<BreakpointState>({
      matches: isSmallHorizontal,
      breakpoints: { '(max-width: 768px)': isSmallHorizontal },
    });

    const allBreakpointValues: Record<string, boolean> = {
      '(max-width: 768px)': false,
      '(min-width: 769px) and (max-width: 992px)': false,
      '(min-width: 993px) and (max-width: 1200px)': false,
      '(min-width: 1201px)': false,
      '(max-height: 768px)': false,
      '(min-height: 769px) and (max-height: 992px)': false,
      '(min-height: 993px) and (max-height: 1200px)': false,
      '(min-height: 1201px)': false,
    };

    const horizontalQueryMap: Record<string, string> = {
      sm: '(max-width: 768px)',
      md: '(min-width: 769px) and (max-width: 992px)',
      lg: '(min-width: 993px) and (max-width: 1200px)',
    };
    const verticalQueryMap: Record<string, string> = {
      sm: '(max-height: 768px)',
      md: '(min-height: 769px) and (max-height: 992px)',
      lg: '(min-height: 993px) and (max-height: 1200px)',
    };

    if (horizontal !== 'xl') allBreakpointValues[horizontalQueryMap[horizontal]] = true;
    if (vertical !== 'xl') allBreakpointValues[verticalQueryMap[vertical]] = true;

    const allSubject = new BehaviorSubject<BreakpointState>({
      matches: false,
      breakpoints: allBreakpointValues,
    });

    jest.spyOn(breakpointObserverMock, 'observe').mockImplementation((queries) =>
      (queries as string[]).length === 1
        ? smallSubject.asObservable()
        : allSubject.asObservable()
    );

    return createComponent();
  }

  beforeEach(() => {
    jest.resetAllMocks();
    breakpointObserverMock = MockService(BreakpointObserver, {
      observe: jest.fn().mockReturnValue(EMPTY),
    });
    TestBed.configureTestingModule({
      providers: [{ provide: BreakpointObserver, useValue: breakpointObserverMock }],
    });
    TestBed.overrideComponent(FabuiPanelToolbarLayoutComponent, {
      set: {
        imports: [
          MockModule(DxSplitterModule),
          MockComponent(FabuiLayoutComponent),
          MockComponent(FabuiToolbarComponent),
        ],
      },
    });
  });

  describe('isPanelOpen', () => {
    it('should default to false', () => {
      const fixture = createComponent();

      expect(fixture.componentInstance.isPanelOpen()).toBe(false);
    });
  });

  describe('panelOrientation and toolbarOrientation', () => {
    it('should have horizontal panel and vertical toolbar when not on a small horizontal screen', () => {
      // Arrange - xl breakpoint, resolveBreakpoint returns 'xl' for both dimensions
      const fixture = setupWithBreakpoints(false);

      // Assert
      expect(fixture.componentInstance.panelOrientation()).toBe('horizontal');
      expect(fixture.componentInstance.toolbarOrientation()).toBe('vertical');
    });

    it('should have vertical panel and horizontal toolbar when on a small horizontal screen', () => {
      const fixture = setupWithBreakpoints(true);

      expect(fixture.componentInstance.panelOrientation()).toBe('vertical');
      expect(fixture.componentInstance.toolbarOrientation()).toBe('horizontal');
    });
  });

  describe('panelSize', () => {
    it('should return 0% when isPanelOpen is false', () => {
      const fixture = createComponent();

      expect(fixture.componentInstance.panelSize()).toBe('0%');
    });

    it('should return 75% when isPanelOpen is true and breakpoint is sm', () => {
      const fixture = setupWithBreakpoints(false, 'sm');
      fixture.componentInstance.isPanelOpen.set(true);

      expect(fixture.componentInstance.panelSize()).toBe('75%');
    });

    it('should return 50% when isPanelOpen is true and breakpoint is md', () => {
      const fixture = setupWithBreakpoints(false, 'md');
      fixture.componentInstance.isPanelOpen.set(true);

      expect(fixture.componentInstance.panelSize()).toBe('50%');
    });

    it('should return 25% when isPanelOpen is true and breakpoint is lg', () => {
      // Also covers resolveBreakpoint lg branch (horizontal=lg) and xl branch (vertical=xl)
      const fixture = setupWithBreakpoints(false, 'lg');
      fixture.componentInstance.isPanelOpen.set(true);

      expect(fixture.componentInstance.panelSize()).toBe('25%');
    });

    it('should return 25% when isPanelOpen is true and breakpoint is xl', () => {
      const fixture = createComponent();
      fixture.componentInstance.isPanelOpen.set(true);

      expect(fixture.componentInstance.panelSize()).toBe('25%');
    });

    it('should use the vertical breakpoint for sizing when panel orientation is vertical', () => {
      // Covers activeBreakpoint vertical branch: panelOrientation='vertical', vertical='sm'
      const fixture = setupWithBreakpoints(true, 'xl', 'sm');
      fixture.componentInstance.isPanelOpen.set(true);

      expect(fixture.componentInstance.panelSize()).toBe('75%');
    });
  });

  describe('panelMinSize', () => {
    it('should return 50% when breakpoint is sm', () => {
      const fixture = setupWithBreakpoints(false, 'sm');

      expect(fixture.componentInstance.panelMinSize()).toBe('50%');
    });

    it('should return 30% when breakpoint is md', () => {
      const fixture = setupWithBreakpoints(false, 'md');

      expect(fixture.componentInstance.panelMinSize()).toBe('30%');
    });

    it('should return 20% when breakpoint is lg or xl', () => {
      const fixture = createComponent();

      expect(fixture.componentInstance.panelMinSize()).toBe('20%');
    });
  });

  describe('panelMaxSize', () => {
    it('should return 90% when breakpoint is sm', () => {
      const fixture = setupWithBreakpoints(false, 'sm');

      expect(fixture.componentInstance.panelMaxSize()).toBe('90%');
    });

    it('should return 75% when breakpoint is md', () => {
      const fixture = setupWithBreakpoints(false, 'md');

      expect(fixture.componentInstance.panelMaxSize()).toBe('75%');
    });

    it('should return 50% when breakpoint is lg or xl', () => {
      const fixture = createComponent();

      expect(fixture.componentInstance.panelMaxSize()).toBe('50%');
    });
  });

  describe('onToolSelected', () => {
    it('should emit toolSelected event when called', () => {
      // Arrange
      const fixture = createComponent();
      const emitted: { id: ToolbarToolId }[] = [];
      fixture.componentInstance.toolSelected.subscribe((event) => emitted.push(event));

      // Act
      fixture.componentInstance.onToolSelected({ id: 'info' });

      // Assert
      expect(emitted).toEqual([{ id: 'info' }]);
    });
  });
});