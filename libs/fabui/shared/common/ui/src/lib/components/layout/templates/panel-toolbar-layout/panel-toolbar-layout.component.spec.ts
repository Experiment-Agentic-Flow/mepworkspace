jest.mock('@trimble-oss/moduswebcomponents-angular', () => {
  const { Component, EventEmitter, HostBinding, HostListener, Input, Output } =
    jest.requireActual<typeof import('@angular/core')>('@angular/core');

  @Component({ selector: 'modus-wc-button', standalone: true, template: '<ng-content></ng-content>' })
  class ModusWcButton {
    @Input() @HostBinding('attr.color') color?: string;
    @Input() @HostBinding('attr.variant') variant?: string;
    @Input() customClass = '';
    @HostBinding('class') get hostClass() {
      return this.customClass;
    }
    @Input() disabled = false;
    @Input() fullWidth = false;
    @Input() pressed = false;
    @Input() shape?: string;
    @Input() size?: string;
    @Input() type?: string;
    @HostListener('click') _onClick() {
      this.buttonClick.emit();
    }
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
import { MockComponent, MockModule } from 'ng-mocks';
import { DxSplitterModule } from 'devextreme-angular';
import { FabuiPanelToolbarLayoutComponent } from './panel-toolbar-layout.component';
import { FabuiLayoutComponent } from '../../layout.component';
import { FabuiToolbarComponent } from '../../../toolbar/toolbar.component';
import type { ToolbarToolId } from '../../../toolbar/toolbar.component';

class ResizeObserverMock {
  static instances: ResizeObserverMock[] = [];

  readonly observe = jest.fn();
  readonly unobserve = jest.fn();
  readonly disconnect = jest.fn();

  constructor(private readonly callback: ResizeObserverCallback) {
    ResizeObserverMock.instances.push(this);
  }

  emit(width: number, height: number): void {
    this.callback([{ contentRect: { width, height } } as ResizeObserverEntry], this as unknown as ResizeObserver);
  }

  static emitLatest(width: number, height: number): void {
    ResizeObserverMock.instances.at(-1)?.emit(width, height);
  }
}

describe('FabuiPanelToolbarLayoutComponent', () => {
  function createComponent() {
    return TestBed.createComponent(FabuiPanelToolbarLayoutComponent);
  }

  function breakpointSize(breakpoint: 'sm' | 'md' | 'lg' | 'xl'): number {
    if (breakpoint === 'sm') return 700;
    if (breakpoint === 'md') return 800;
    if (breakpoint === 'lg') return 1000;
    return 1300;
  }

  function emitHostSize(fixture: ReturnType<typeof createComponent>, width: number, height: number): void {
    ResizeObserverMock.emitLatest(width, height);
    fixture.detectChanges();
  }

  /**
   * Configures host dimensions before assertions.
   *
   * @param isSmallHorizontal - drives vertical panel orientation when true
   * @param horizontal - active width breakpoint when the panel stays horizontal
   * @param vertical - active height breakpoint when the panel becomes vertical
   */
  function setupWithBreakpoints(
    isSmallHorizontal: boolean,
    horizontal: 'sm' | 'md' | 'lg' | 'xl' = 'xl',
    vertical: 'sm' | 'md' | 'lg' | 'xl' = 'xl'
  ) {
    const fixture = createComponent();
    emitHostSize(
      fixture,
      isSmallHorizontal ? breakpointSize('sm') : breakpointSize(horizontal),
      breakpointSize(vertical)
    );
    return fixture;
  }

  beforeEach(() => {
    jest.resetAllMocks();
    ResizeObserverMock.instances = [];
    global.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;

    TestBed.configureTestingModule({});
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
      emitHostSize(fixture, breakpointSize('xl'), breakpointSize('xl'));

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
      emitHostSize(fixture, breakpointSize('xl'), breakpointSize('xl'));

      expect(fixture.componentInstance.panelSize()).toBe('0%');
    });

    it('should return 70% when isPanelOpen is true and breakpoint is sm', () => {
      const fixture = setupWithBreakpoints(true, 'xl', 'sm');
      fixture.componentInstance.isPanelOpen.set(true);

      expect(fixture.componentInstance.panelSize()).toBe('70%');
    });

    it('should return 50% when isPanelOpen is true and breakpoint is md', () => {
      const fixture = setupWithBreakpoints(false, 'md');
      fixture.componentInstance.isPanelOpen.set(true);

      expect(fixture.componentInstance.panelSize()).toBe('50%');
    });

    it('should return 40% when isPanelOpen is true and breakpoint is lg', () => {
      // Also covers resolveBreakpoint lg branch (horizontal=lg) and xl branch (vertical=xl)
      const fixture = setupWithBreakpoints(false, 'lg');
      fixture.componentInstance.isPanelOpen.set(true);

      expect(fixture.componentInstance.panelSize()).toBe('40%');
    });

    it('should return 30% when isPanelOpen is true and breakpoint is xl', () => {
      const fixture = createComponent();
      emitHostSize(fixture, breakpointSize('xl'), breakpointSize('xl'));
      fixture.componentInstance.isPanelOpen.set(true);

      expect(fixture.componentInstance.panelSize()).toBe('30%');
    });

    it('should use the vertical breakpoint for sizing when panel orientation is vertical', () => {
      // Covers activeBreakpoint vertical branch: panelOrientation='vertical', vertical='sm'
      const fixture = setupWithBreakpoints(true, 'xl', 'sm');
      fixture.componentInstance.isPanelOpen.set(true);

      expect(fixture.componentInstance.panelSize()).toBe('70%');
    });
  });

  describe('panelMinSize', () => {
    it('should return 70% when breakpoint is sm', () => {
      const fixture = setupWithBreakpoints(true, 'xl', 'sm');

      expect(fixture.componentInstance.panelMinSize()).toBe('70%');
    });

    it('should return 50% when breakpoint is md', () => {
      const fixture = setupWithBreakpoints(false, 'md');

      expect(fixture.componentInstance.panelMinSize()).toBe('50%');
    });

    it('should return 40% when breakpoint is lg', () => {
      const fixture = setupWithBreakpoints(false, 'lg');

      expect(fixture.componentInstance.panelMinSize()).toBe('40%');
    });

    it('should return 30% when breakpoint is xl', () => {
      const fixture = createComponent();
      emitHostSize(fixture, breakpointSize('xl'), breakpointSize('xl'));

      expect(fixture.componentInstance.panelMinSize()).toBe('30%');
    });
  });

  describe('panelMaxSize', () => {
    it('should return 90% when breakpoint is sm', () => {
      const fixture = setupWithBreakpoints(true, 'xl', 'sm');

      expect(fixture.componentInstance.panelMaxSize()).toBe('90%');
    });

    it('should return 80% when breakpoint is md', () => {
      const fixture = setupWithBreakpoints(false, 'md');

      expect(fixture.componentInstance.panelMaxSize()).toBe('80%');
    });

    it('should return 70% when breakpoint is lg', () => {
      const fixture = setupWithBreakpoints(false, 'lg');

      expect(fixture.componentInstance.panelMaxSize()).toBe('70%');
    });

    it('should return 60% when breakpoint is xl', () => {
      const fixture = createComponent();
      emitHostSize(fixture, breakpointSize('xl'), breakpointSize('xl'));

      expect(fixture.componentInstance.panelMaxSize()).toBe('60%');
    });
  });

  describe('onToolSelected', () => {
    it('should emit toolSelected event when called', () => {
      // Arrange
      const fixture = createComponent();
      emitHostSize(fixture, breakpointSize('xl'), breakpointSize('xl'));
      const emitted: { id: ToolbarToolId }[] = [];
      fixture.componentInstance.toolSelected.subscribe((event) => emitted.push(event));

      // Act
      fixture.componentInstance.onToolSelected({ id: 'info' });

      // Assert
      expect(emitted).toEqual([{ id: 'info' }]);
    });
  });

  describe('toolBadges and toolTooltips passthrough', () => {
    it('should default toolBadges to an empty record', () => {
      const fixture = createComponent();
      emitHostSize(fixture, breakpointSize('xl'), breakpointSize('xl'));

      expect(fixture.componentInstance.toolBadges()).toEqual({});
    });

    it('should default toolTooltips to an empty record', () => {
      const fixture = createComponent();
      emitHostSize(fixture, breakpointSize('xl'), breakpointSize('xl'));

      expect(fixture.componentInstance.toolTooltips()).toEqual({});
    });

    it('should expose toolBadges input for passthrough to fabui-toolbar', () => {
      const fixture = createComponent();
      emitHostSize(fixture, breakpointSize('xl'), breakpointSize('xl'));
      const badges: Partial<Record<ToolbarToolId, number>> = { filter: 3 };

      fixture.componentRef.setInput('toolBadges', badges);
      fixture.detectChanges();

      expect(fixture.componentInstance.toolBadges()).toEqual(badges);
    });

    it('should expose toolTooltips input for passthrough to fabui-toolbar', () => {
      const fixture = createComponent();
      emitHostSize(fixture, breakpointSize('xl'), breakpointSize('xl'));
      const tooltips: Partial<Record<ToolbarToolId, string>> = { filter: '2 filter(s) active' };

      fixture.componentRef.setInput('toolTooltips', tooltips);
      fixture.detectChanges();

      expect(fixture.componentInstance.toolTooltips()).toEqual(tooltips);
    });
  });
});
