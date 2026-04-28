import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, signal } from '@angular/core';
import { By } from '@angular/platform-browser';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { Subject } from 'rxjs';
import {
  FabuiLayoutComponent,
  LayoutItemConfig,
  LayoutResponsiveConfig,
  BREAKPOINT_QUERIES,
} from './layout.component';

// ---------------------------------------------------------------------------
// Test host
// ---------------------------------------------------------------------------

@Component({
  standalone: true,
  imports: [FabuiLayoutComponent],
  template: `
    <fabui-layout
      [direction]="direction()"
      [layout]="layout()"
      [fill]="fill()"
      [equal]="equal()"
      [headerConfig]="headerConfig()"
      [footerConfig]="footerConfig()"
      [leftConfig]="leftConfig()"
      [rightConfig]="rightConfig()"
      [contentConfig]="contentConfig()"
      [responsive]="responsive()"
      (layoutChange)="onLayoutChange()"
    >
      <div fabuiHeader>Header</div>
      <div fabuiLeft>Left</div>
      <div fabuiContent>Content</div>
      <div fabuiRight>Right</div>
      <div fabuiFooter>Footer</div>
    </fabui-layout>
  `,
})
class TestHostComponent {
  direction = signal<'row' | 'column'>('column');
  layout = signal<
    | 'header-content-footer'
    | 'left-content-right'
    | 'header-content-footer-right'
    | 'header-left-content-right-footer'
    | undefined
  >(undefined);
  fill = signal<'header' | 'footer' | 'left' | 'right' | 'content' | undefined>(undefined);
  equal = signal(false);
  headerConfig = signal<LayoutItemConfig>({});
  footerConfig = signal<LayoutItemConfig>({});
  leftConfig = signal<LayoutItemConfig>({});
  rightConfig = signal<LayoutItemConfig>({});
  contentConfig = signal<LayoutItemConfig>({});
  responsive = signal<Record<string, LayoutResponsiveConfig>>({});
  layoutChangeCount = signal(0);

  onLayoutChange(): void {
    this.layoutChangeCount.update((c) => c + 1);
  }
}

// ---------------------------------------------------------------------------
// BreakpointObserver mock
// ---------------------------------------------------------------------------

class MockBreakpointObserver {
  private subject = new Subject<BreakpointState>();

  observe() {
    return this.subject.asObservable();
  }

  emit(breakpoints: Record<string, boolean>): void {
    this.subject.next({ matches: Object.values(breakpoints).some(Boolean), breakpoints });
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getLayoutEl(fixture: ComponentFixture<TestHostComponent>): HTMLElement {
  return fixture.debugElement.query(By.directive(FabuiLayoutComponent)).nativeElement;
}

function getSlots(fixture: ComponentFixture<TestHostComponent>): NodeListOf<HTMLElement> {
  return getLayoutEl(fixture).querySelectorAll('.fabui-layout__slot');
}

function getSlotStyle(
  fixture: ComponentFixture<TestHostComponent>,
  index: number
): CSSStyleDeclaration {
  return (getSlots(fixture)[index] as HTMLElement).style;
}

// ---------------------------------------------------------------------------
// Specs
// ---------------------------------------------------------------------------

describe('FabuiLayoutComponent', () => {
  let hostFixture: ComponentFixture<TestHostComponent>;
  let hostComponent: TestHostComponent;
  let mockBreakpointObserver: MockBreakpointObserver;

  beforeEach(async () => {
    mockBreakpointObserver = new MockBreakpointObserver();

    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [
        { provide: BreakpointObserver, useValue: mockBreakpointObserver },
      ],
    }).compileComponents();

    hostFixture = TestBed.createComponent(TestHostComponent);
    hostComponent = hostFixture.componentInstance;
    hostFixture.detectChanges();
  });

  // ---- Slot rendering -------------------------------------------------------

  describe('slot rendering', () => {
    it('should render all 5 slot wrappers', () => {
      expect(getSlots(hostFixture).length).toBe(5);
    });

    it('should project header content into the first slot', () => {
      const headerSlot = getSlots(hostFixture)[0];
      expect(headerSlot.querySelector('[fabuiHeader]')?.textContent).toBe('Header');
    });

    it('should project left content into the second slot', () => {
      const leftSlot = getSlots(hostFixture)[1];
      expect(leftSlot.querySelector('[fabuiLeft]')?.textContent).toBe('Left');
    });

    it('should project content into the third slot', () => {
      const contentSlot = getSlots(hostFixture)[2];
      expect(contentSlot.querySelector('[fabuiContent]')?.textContent).toBe('Content');
    });

    it('should project right content into the fourth slot', () => {
      const rightSlot = getSlots(hostFixture)[3];
      expect(rightSlot.querySelector('[fabuiRight]')?.textContent).toBe('Right');
    });

    it('should project footer content into the fifth slot', () => {
      const footerSlot = getSlots(hostFixture)[4];
      expect(footerSlot.querySelector('[fabuiFooter]')?.textContent).toBe('Footer');
    });
  });

  // ---- Direction ------------------------------------------------------------

  describe('direction', () => {
    it('should default to column direction', () => {
      const layoutEl = getLayoutEl(hostFixture);
      expect(layoutEl.style.flexDirection).toBe('column');
    });

    it('should switch to row direction when direction input is row', () => {
      hostComponent.direction.set('row');
      hostFixture.detectChanges();
      expect(getLayoutEl(hostFixture).style.flexDirection).toBe('row');
    });
  });

  // ---- Shorthand layout -----------------------------------------------------

  describe('shorthand layout input', () => {
    it('should set column direction for header-content-footer', () => {
      hostComponent.layout.set('header-content-footer');
      hostFixture.detectChanges();
      expect(getLayoutEl(hostFixture).style.flexDirection).toBe('column');
    });

    it('should set row direction for left-content-right', () => {
      hostComponent.layout.set('left-content-right');
      hostFixture.detectChanges();
      expect(getLayoutEl(hostFixture).style.flexDirection).toBe('row');
    });

    it('should set row direction for header-content-footer-right', () => {
      hostComponent.layout.set('header-content-footer-right');
      hostFixture.detectChanges();
      expect(getLayoutEl(hostFixture).style.flexDirection).toBe('row');
    });

    it('should set row direction for header-left-content-right-footer', () => {
      hostComponent.layout.set('header-left-content-right-footer');
      hostFixture.detectChanges();
      expect(getLayoutEl(hostFixture).style.flexDirection).toBe('row');
    });

    it('should override direction input when layout shorthand is set', () => {
      hostComponent.direction.set('row');
      hostComponent.layout.set('header-content-footer');
      hostFixture.detectChanges();
      expect(getLayoutEl(hostFixture).style.flexDirection).toBe('column');
    });
  });

  // ---- Default configs ------------------------------------------------------

  describe('default slot configs', () => {
    it('should apply flex-grow: 0 to header slot by default', () => {
      expect(getSlotStyle(hostFixture, 0).getPropertyValue('flex-grow')).toBe('0');
    });

    it('should apply flex-shrink: 0 to header slot by default', () => {
      expect(getSlotStyle(hostFixture, 0).getPropertyValue('flex-shrink')).toBe('0');
    });

    it('should apply flex-grow: 0 to left slot by default', () => {
      expect(getSlotStyle(hostFixture, 1).getPropertyValue('flex-grow')).toBe('0');
    });

    it('should apply flex-grow: 1 to content slot by default', () => {
      expect(getSlotStyle(hostFixture, 2).getPropertyValue('flex-grow')).toBe('1');
    });

    it('should apply flex-shrink: 1 to content slot by default', () => {
      expect(getSlotStyle(hostFixture, 2).getPropertyValue('flex-shrink')).toBe('1');
    });

    it('should apply flex-basis: auto to content slot by default', () => {
      expect(getSlotStyle(hostFixture, 2).getPropertyValue('flex-basis')).toBe('auto');
    });

    it('should apply flex-grow: 0 to right slot by default', () => {
      expect(getSlotStyle(hostFixture, 3).getPropertyValue('flex-grow')).toBe('0');
    });

    it('should apply flex-grow: 0 to footer slot by default', () => {
      expect(getSlotStyle(hostFixture, 4).getPropertyValue('flex-grow')).toBe('0');
    });
  });

  // ---- Per-slot config ------------------------------------------------------

  describe('per-slot config inputs', () => {
    it('should apply headerConfig overrides', () => {
      hostComponent.headerConfig.set({ flexGrow: 1, minHeight: '50px' });
      hostFixture.detectChanges();
      const style = getSlotStyle(hostFixture, 0);
      expect(style.getPropertyValue('flex-grow')).toBe('1');
      expect(style.getPropertyValue('min-height')).toBe('50px');
    });

    it('should apply footerConfig overrides', () => {
      hostComponent.footerConfig.set({ flexShrink: 0, maxHeight: '80px' });
      hostFixture.detectChanges();
      const style = getSlotStyle(hostFixture, 4);
      expect(style.getPropertyValue('flex-shrink')).toBe('0');
      expect(style.getPropertyValue('max-height')).toBe('80px');
    });

    it('should apply leftConfig overrides', () => {
      hostComponent.leftConfig.set({ flexBasis: '200px', minWidth: '150px', maxWidth: '300px' });
      hostFixture.detectChanges();
      const style = getSlotStyle(hostFixture, 1);
      expect(style.getPropertyValue('flex-basis')).toBe('200px');
      expect(style.getPropertyValue('min-width')).toBe('150px');
      expect(style.getPropertyValue('max-width')).toBe('300px');
    });

    it('should apply rightConfig overrides', () => {
      hostComponent.rightConfig.set({ flexBasis: '250px' });
      hostFixture.detectChanges();
      expect(getSlotStyle(hostFixture, 3).getPropertyValue('flex-basis')).toBe('250px');
    });

    it('should apply contentConfig overrides', () => {
      hostComponent.contentConfig.set({ flexGrow: 2, minHeight: '200px' });
      hostFixture.detectChanges();
      const style = getSlotStyle(hostFixture, 2);
      expect(style.getPropertyValue('flex-grow')).toBe('2');
      expect(style.getPropertyValue('min-height')).toBe('200px');
    });
  });

  // ---- Fill / Equal shortcuts -----------------------------------------------

  describe('fill input', () => {
    it('should set flex-grow: 1 on the specified slot', () => {
      hostComponent.fill.set('left');
      hostFixture.detectChanges();
      expect(getSlotStyle(hostFixture, 1).getPropertyValue('flex-grow')).toBe('1');
    });

    it('should not affect other slots when fill is set', () => {
      hostComponent.fill.set('left');
      hostFixture.detectChanges();
      expect(getSlotStyle(hostFixture, 0).getPropertyValue('flex-grow')).toBe('0');
    });
  });

  describe('equal input', () => {
    it('should set flex-grow: 1 on all slots when equal is true', () => {
      hostComponent.equal.set(true);
      hostFixture.detectChanges();
      for (let i = 0; i < 5; i++) {
        expect(getSlotStyle(hostFixture, i).getPropertyValue('flex-grow')).toBe('1');
      }
    });
  });

  // ---- Priority: explicit config overrides fill/equal ----------------------

  describe('priority order', () => {
    it('should let explicit config override fill shorthand', () => {
      hostComponent.fill.set('header');
      hostComponent.headerConfig.set({ flexGrow: 0 });
      hostFixture.detectChanges();
      expect(getSlotStyle(hostFixture, 0).getPropertyValue('flex-grow')).toBe('0');
    });

    it('should let explicit config override equal shorthand', () => {
      hostComponent.equal.set(true);
      hostComponent.leftConfig.set({ flexGrow: 0 });
      hostFixture.detectChanges();
      expect(getSlotStyle(hostFixture, 1).getPropertyValue('flex-grow')).toBe('0');
    });
  });

  // ---- Responsive config ----------------------------------------------------

  describe('responsive config', () => {
    it('should apply responsive direction override when breakpoint matches', () => {
      hostComponent.responsive.set({
        lg: { direction: 'row' },
      });
      hostFixture.detectChanges();

      mockBreakpointObserver.emit({
        [BREAKPOINT_QUERIES['lg']]: true,
        [BREAKPOINT_QUERIES['sm']]: false,
        [BREAKPOINT_QUERIES['md']]: false,
        [BREAKPOINT_QUERIES['xl']]: false,
      });
      hostFixture.detectChanges();

      expect(getLayoutEl(hostFixture).style.flexDirection).toBe('row');
    });

    it('should apply responsive shorthand layout override when breakpoint matches', () => {
      hostComponent.responsive.set({
        sm: { layout: 'header-content-footer' },
      });
      hostFixture.detectChanges();

      mockBreakpointObserver.emit({ [BREAKPOINT_QUERIES['sm']]: true });
      hostFixture.detectChanges();

      expect(getLayoutEl(hostFixture).style.flexDirection).toBe('column');
    });

    it('should apply responsive slot config overrides with highest priority', () => {
      hostComponent.headerConfig.set({ flexGrow: 0 });
      hostComponent.responsive.set({
        lg: { configs: { header: { flexGrow: 1 } } },
      });
      hostFixture.detectChanges();

      mockBreakpointObserver.emit({ [BREAKPOINT_QUERIES['lg']]: true });
      hostFixture.detectChanges();

      expect(getSlotStyle(hostFixture, 0).getPropertyValue('flex-grow')).toBe('1');
    });

    it('should apply responsive fill override', () => {
      hostComponent.responsive.set({
        md: { fill: 'right' },
      });
      hostFixture.detectChanges();

      mockBreakpointObserver.emit({ [BREAKPOINT_QUERIES['md']]: true });
      hostFixture.detectChanges();

      expect(getSlotStyle(hostFixture, 3).getPropertyValue('flex-grow')).toBe('1');
    });

    it('should apply responsive equal override', () => {
      hostComponent.responsive.set({
        xl: { equal: true },
      });
      hostFixture.detectChanges();

      mockBreakpointObserver.emit({ [BREAKPOINT_QUERIES['xl']]: true });
      hostFixture.detectChanges();

      for (let i = 0; i < 5; i++) {
        expect(getSlotStyle(hostFixture, i).getPropertyValue('flex-grow')).toBe('1');
      }
    });

    it('should prefer xl over lg config when both match', () => {
      hostComponent.responsive.set({
        lg: { direction: 'row' },
        xl: { direction: 'column' },
      });
      hostFixture.detectChanges();

      mockBreakpointObserver.emit({
        [BREAKPOINT_QUERIES['lg']]: true,
        [BREAKPOINT_QUERIES['xl']]: true,
      });
      hostFixture.detectChanges();

      expect(getLayoutEl(hostFixture).style.flexDirection).toBe('column');
    });

    it('should return null active config when no breakpoint matches', () => {
      hostComponent.responsive.set({ lg: { direction: 'row' } });
      hostFixture.detectChanges();

      mockBreakpointObserver.emit({ [BREAKPOINT_QUERIES['lg']]: false });
      hostFixture.detectChanges();

      // Falls back to base direction (column)
      expect(getLayoutEl(hostFixture).style.flexDirection).toBe('column');
    });

    it('should use null breakpoint state when responsive config is empty', () => {
      // Default empty responsive config => no breakpoint observation
      expect(getLayoutEl(hostFixture).style.flexDirection).toBe('column');
    });
  });

  // ---- layoutChange output --------------------------------------------------

  describe('layoutChange output', () => {
    it('should not emit layoutChange on construction', () => {
      expect(hostComponent.layoutChangeCount()).toBe(0);
    });

    it('should emit layoutChange when active responsive config transitions', () => {
      hostComponent.responsive.set({ lg: { direction: 'row' } });
      hostFixture.detectChanges();

      mockBreakpointObserver.emit({ [BREAKPOINT_QUERIES['lg']]: true });
      hostFixture.detectChanges();

      expect(hostComponent.layoutChangeCount()).toBe(1);
    });
  });
});
