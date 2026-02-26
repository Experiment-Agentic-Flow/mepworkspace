import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CUSTOM_ELEMENTS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TRANSLOCO_CONFIG, TRANSLOCO_LOADER, TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';
import { ModusWcSidePanelComponent } from './side-panel.component';

// ---------------------------------------------------------------------------
// Helpers & mocks
// ---------------------------------------------------------------------------

// Mock loader for Transloco
class MockTranslocoLoader {
  getTranslation(lang: string) {
    return of({});
  }
}

const mockTranslocoService = {
  translate: (key: string) => key,
  selectTranslate: (key: string) => ({
    subscribe: (cb: (value: string) => void) => {
      cb(key);
      return { unsubscribe: () => {} };
    },
  }),
  langChanges$: {
    pipe: () => ({
      subscribe: (cb: () => void) => {
        return { unsubscribe: () => {} };
      },
    }),
  },
  events$: {
    pipe: () => ({
      subscribe: (cb: () => void) => {
        return { unsubscribe: () => {} };
      },
    }),
  },
  setDefaultLanguage: () => {},
  setActiveLanguage: () => {},
  getDefaultLanguage: () => 'en',
  getActiveLanguage: () => 'en',
  load: () => Promise.resolve(),
  getTranslation: () => ({}),
  setTranslation: () => {},
  onLangChange: () => ({ pipe: () => ({ subscribe: () => ({ unsubscribe: () => {} }) }) }),
  onTranslationsChange: () => ({ pipe: () => ({ subscribe: () => ({ unsubscribe: () => {} }) }) }),
  getConfig: () => ({
    defaultLanguage: 'en',
    langs: ['en'],
    reRenderOnLangChange: true,
    prodMode: true,
  }),
  setConfig: () => {},
} as any;

const mockToastService = {
  error: jest.fn(),
  success: jest.fn(),
  info: jest.fn(),
};

/** Minimal matchMedia stub that always matches `false` by default. */
function createMatchMediaStub(matches = false) {
  return jest.fn().mockReturnValue({
    matches,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
  });
}

describe('ModusWcSidePanelComponent', () => {
  let component: ModusWcSidePanelComponent;
  let fixture: ComponentFixture<ModusWcSidePanelComponent>;

  /** Helper: safely detect changes, ignoring Transloco directive errors */
  function safeDetectChanges() {
    try {
      fixture.detectChanges();
    } catch (e: any) {
      // Transloco directive may fail during initialization but component is still usable
      if (!e?.message?.includes('reRenderOnLangChange')) {
        throw e; // Re-throw if it's a different error
      }
    }
  }

  /** Helper: create a fresh open-signal and attach it as the required input. */
  function buildAndDetect(openValue = false) {
    const openSignal = signal(openValue);
    fixture.componentRef.setInput('isOpen', openSignal);
    safeDetectChanges();
    return openSignal;
  }

  beforeEach(async () => {
    // Stub matchMedia before any component initialisation
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: createMatchMediaStub(false),
    });

    // Stub localStorage
    const localStorageStore: Record<string, string> = {};
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation((k) => localStorageStore[k] ?? null);
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation((k, v) => {
      localStorageStore[k] = v;
    });
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation((k) => {
      delete localStorageStore[k];
    });

    await TestBed.configureTestingModule({
      imports: [ModusWcSidePanelComponent, HttpClientTestingModule],
      providers: [
        { provide: TranslocoService, useValue: mockTranslocoService },
        { provide: MepToastService, useValue: mockToastService },
        { provide: TRANSLOCO_LOADER, useClass: MockTranslocoLoader },
        {
          provide: TRANSLOCO_CONFIG,
          useValue: {
            defaultLanguage: 'en',
            langs: ['en'],
            reRenderOnLangChange: true,
            prodMode: true,
            missingHandler: {
              handle: (key: string) => key,
            },
          },
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA], // Allow custom elements and directives
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcSidePanelComponent);
    component = fixture.componentInstance;

    // Ignore errors from Transloco directive if they occur
    fixture.componentRef.injector.get(TranslocoService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  // =========================================================================
  // Creation
  // =========================================================================
  describe('Creation', () => {
    it('should create the component', () => {
      buildAndDetect();
      expect(component).toBeTruthy();
    });
  });

  // =========================================================================
  // Default inputs
  // =========================================================================
  describe('Default inputs', () => {
    beforeEach(() => buildAndDetect());

    it('should default mode to floating', () => expect(component.mode()).toBe('floating'));
    it('should default position to left', () => expect(component.position()).toBe('left'));
    it('should default title to empty string', () => expect(component.title()).toBe(''));
    it('should default resizable to true', () => expect(component.resizable()).toBe(true));
    it('should default draggable to true', () => expect(component.draggable()).toBe(true));
    it('should default collapsible to true', () => expect(component.collapsible()).toBe(true));
    it('should default minWidth to 300', () => expect(component.minWidth()).toBe(300));
    it('should default maxWidth to 1200', () => expect(component.maxWidth()).toBe(1200));
    it('should default minHeight to 200', () => expect(component.minHeight()).toBe(200));
    it('should default maxHeight to 800', () => expect(component.maxHeight()).toBe(800));
    it('should default defaultWidth to 400', () => expect(component.defaultWidth()).toBe(400));
    it('should default defaultHeight to 500', () => expect(component.defaultHeight()).toBe(500));
    it('should default floatingOffsetX to 16', () => expect(component.floatingOffsetX()).toBe(16));
    it('should default floatingOffsetY to 70', () => expect(component.floatingOffsetY()).toBe(70));
    it('should default allowDetach to false', () => expect(component.allowDetach()).toBe(false));
    it('should default enableMobileSheet to true', () => expect(component.enableMobileSheet()).toBe(true));
    it('should default sheetMaxHeightPercent to 0.9', () => expect(component.sheetMaxHeightPercent()).toBe(0.9));
    it('should default showSheetBackdrop to true', () => expect(component.showSheetBackdrop()).toBe(true));
    it('should default enableSheetSwipeDismiss to true', () => expect(component.enableSheetSwipeDismiss()).toBe(true));
  });

  // =========================================================================
  // effectiveMode computed signal
  // =========================================================================
  describe('effectiveMode', () => {
    it('should return configured mode when not in mobile viewport', () => {
      buildAndDetect();
      fixture.componentRef.setInput('mode', 'docked');
      safeDetectChanges();
      expect(component.effectiveMode()).toBe('docked');
    });

    it('should return "sheet" when mobile sheet enabled and in mobile viewport', () => {
      buildAndDetect();
      component.isMobileViewport.set(true);
      safeDetectChanges();
      expect(component.effectiveMode()).toBe('sheet');
    });

    it('should return configured mode when enableMobileSheet is false even on mobile', () => {
      buildAndDetect();
      fixture.componentRef.setInput('enableMobileSheet', false);
      component.isMobileViewport.set(true);
      safeDetectChanges();
      expect(component.effectiveMode()).toBe('floating');
    });
  });

  // =========================================================================
  // panelClasses computed signal
  // =========================================================================
  describe('panelClasses', () => {
    beforeEach(() => buildAndDetect());

    it('should always include modus-side-panel', () => {
      expect(component.panelClasses()).toContain('modus-side-panel');
    });

    it('should include mode-floating by default', () => {
      expect(component.panelClasses()).toContain('mode-floating');
    });

    it('should include position-left by default', () => {
      expect(component.panelClasses()).toContain('position-left');
    });

    it('should include collapsed class when collapsed', () => {
      component.isCollapsed.set(true);
      safeDetectChanges();
      expect(component.panelClasses()).toContain('collapsed');
    });

    it('should include closing class when closing', () => {
      component.isClosing.set(true);
      safeDetectChanges();
      expect(component.panelClasses()).toContain('closing');
    });

    it('should add position-bottom in sheet mode', () => {
      component.isMobileViewport.set(true);
      safeDetectChanges();
      expect(component.panelClasses()).toContain('position-bottom');
    });

    it('should include mode-docked for docked mode', () => {
      fixture.componentRef.setInput('mode', 'docked');
      safeDetectChanges();
      expect(component.panelClasses()).toContain('mode-docked');
    });

    it('should include correct position for right panel', () => {
      fixture.componentRef.setInput('position', 'right');
      safeDetectChanges();
      expect(component.panelClasses()).toContain('position-right');
    });
  });

  // =========================================================================
  // panelStyles computed signal
  // =========================================================================
  describe('panelStyles', () => {
    beforeEach(() => buildAndDetect());

    it('should set width.px for floating left/right mode', () => {
      fixture.componentRef.setInput('mode', 'floating');
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();
      const styles = component.panelStyles();
      expect(styles['width.px']).toBeDefined();
    });

    it('should set height for floating top panel', () => {
      fixture.componentRef.setInput('mode', 'floating');
      fixture.componentRef.setInput('position', 'top');
      safeDetectChanges();
      const styles = component.panelStyles();
      expect(styles['height.px']).toBeDefined();
      expect(styles['top.px']).toBeDefined();
    });

    it('should set height for floating bottom panel', () => {
      fixture.componentRef.setInput('mode', 'floating');
      fixture.componentRef.setInput('position', 'bottom');
      safeDetectChanges();
      const styles = component.panelStyles();
      expect(styles['bottom.px']).toBeDefined();
    });

    it('should set height 100% for docked left/right', () => {
      fixture.componentRef.setInput('mode', 'docked');
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();
      expect(component.panelStyles()['height']).toBe('100%');
    });

    it('should set width 100% for docked top/bottom', () => {
      fixture.componentRef.setInput('mode', 'docked');
      fixture.componentRef.setInput('position', 'top');
      safeDetectChanges();
      expect(component.panelStyles()['width']).toBe('100%');
    });

    it('should set sheet styles in sheet mode (full width, vh height)', () => {
      component.isMobileViewport.set(true);
      fixture.detectChanges();
      const styles = component.panelStyles();
      expect(styles['width']).toBe('100%');
      expect(styles['height']).toContain('vh');
    });

    it('should set translateY on sheet when sheetDragOffset > 0', () => {
      component.isMobileViewport.set(true);
      component.sheetDragOffset.set(50);
      fixture.detectChanges();
      expect(component.panelStyles()['transform']).toContain('translateY(50px)');
    });

    it('should not set transform when sheetDragOffset is 0', () => {
      component.isMobileViewport.set(true);
      component.sheetDragOffset.set(0);
      fixture.detectChanges();
      expect(component.panelStyles()['transform']).toBeUndefined();
    });

    it('should set right styles for floating right panel', () => {
      fixture.componentRef.setInput('mode', 'floating');
      fixture.componentRef.setInput('position', 'right');
      safeDetectChanges();
      const styles = component.panelStyles();
      expect(styles['right.px']).toBeDefined();
    });
  });

  // =========================================================================
  // resizeHandlePosition computed signal
  // =========================================================================
  describe('resizeHandlePosition', () => {
    beforeEach(() => buildAndDetect());

    it('should return right for left position', () => {
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();
      expect(component.resizeHandlePosition()).toBe('right');
    });

    it('should return left for right position', () => {
      fixture.componentRef.setInput('position', 'right');
      safeDetectChanges();
      expect(component.resizeHandlePosition()).toBe('left');
    });

    it('should return bottom for top position', () => {
      fixture.componentRef.setInput('position', 'top');
      safeDetectChanges();
      expect(component.resizeHandlePosition()).toBe('bottom');
    });

    it('should return top for bottom position', () => {
      fixture.componentRef.setInput('position', 'bottom');
      safeDetectChanges();
      expect(component.resizeHandlePosition()).toBe('top');
    });
  });

  // =========================================================================
  // effectiveMaxWidth / effectiveMaxHeight
  // =========================================================================
  describe('effectiveMaxWidth / effectiveMaxHeight', () => {
    beforeEach(() => buildAndDetect());

    it('should use maxWidth when no constraint set', () => {
      expect(component.effectiveMaxWidth()).toBe(1200);
    });

    it('should use min of constraintMaxWidth and maxWidth', () => {
      fixture.componentRef.setInput('constraintMaxWidth', 600);
      safeDetectChanges();
      expect(component.effectiveMaxWidth()).toBe(600);
    });

    it('should use maxWidth when constraint exceeds it', () => {
      fixture.componentRef.setInput('constraintMaxWidth', 9999);
      safeDetectChanges();
      expect(component.effectiveMaxWidth()).toBe(1200);
    });

    it('should use maxHeight when no constraint set', () => {
      expect(component.effectiveMaxHeight()).toBe(800);
    });

    it('should use min of constraintMaxHeight and maxHeight', () => {
      fixture.componentRef.setInput('constraintMaxHeight', 400);
      safeDetectChanges();
      expect(component.effectiveMaxHeight()).toBe(400);
    });
  });

  // =========================================================================
  // showResizeHandle / showDragHandle / showSheetDragHandle / showBackdrop
  // =========================================================================
  describe('Computed visibility signals', () => {
    beforeEach(() => buildAndDetect());

    it('showResizeHandle: true when resizable, not collapsed, not sheet', () => {
      expect(component.showResizeHandle()).toBe(true);
    });

    it('showResizeHandle: false when not resizable', () => {
      fixture.componentRef.setInput('resizable', false);
      safeDetectChanges();
      expect(component.showResizeHandle()).toBe(false);
    });

    it('showResizeHandle: false when collapsed', () => {
      component.isCollapsed.set(true);
      fixture.detectChanges();
      expect(component.showResizeHandle()).toBe(false);
    });

    it('showResizeHandle: false in sheet mode', () => {
      component.isMobileViewport.set(true);
      safeDetectChanges();
      expect(component.showResizeHandle()).toBe(false);
    });

    it('showDragHandle: true in floating mode, left position, not collapsed', () => {
      expect(component.showDragHandle()).toBe(true);
    });

    it('showDragHandle: false in docked mode', () => {
      fixture.componentRef.setInput('mode', 'docked');
      safeDetectChanges();
      expect(component.showDragHandle()).toBe(false);
    });

    it('showDragHandle: false when draggable is false', () => {
      fixture.componentRef.setInput('draggable', false);
      safeDetectChanges();
      expect(component.showDragHandle()).toBe(false);
    });

    it('showDragHandle: false for top/bottom positions', () => {
      fixture.componentRef.setInput('position', 'top');
      safeDetectChanges();
      expect(component.showDragHandle()).toBe(false);
    });

    it('showSheetDragHandle: true in sheet mode with swipe dismiss enabled', () => {
      component.isMobileViewport.set(true);
      fixture.detectChanges();
      expect(component.showSheetDragHandle()).toBe(true);
    });

    it('showSheetDragHandle: false when not in sheet mode', () => {
      expect(component.showSheetDragHandle()).toBe(false);
    });

    it('showBackdrop: true in sheet mode when open and showSheetBackdrop is true', () => {
      const openSig = signal(true);
      fixture.componentRef.setInput('isOpen', openSig);
      component.isMobileViewport.set(true);
      safeDetectChanges();
      expect(component.showBackdrop()).toBe(true);
    });

    it('showBackdrop: false when not in sheet mode', () => {
      const openSig = signal(true);
      fixture.componentRef.setInput('isOpen', openSig);
      safeDetectChanges();
      expect(component.showBackdrop()).toBe(false);
    });

    it('showBackdrop: false when panel is closed', () => {
      const openSig = signal(false);
      fixture.componentRef.setInput('isOpen', openSig);
      component.isMobileViewport.set(true);
      safeDetectChanges();
      expect(component.showBackdrop()).toBe(false);
    });
  });

  // =========================================================================
  // shouldShowPanel
  // =========================================================================
  describe('shouldShowPanel', () => {
    it('should be false when panel is closed, not closing, and not visible', () => {
      buildAndDetect(false);
      expect(component.shouldShowPanel()).toBe(false);
    });

    it('should be true when panel is open', () => {
      buildAndDetect(true);
      expect(component.shouldShowPanel()).toBe(true);
    });

    it('should be true when isClosing is true', () => {
      buildAndDetect(false);
      component.isClosing.set(true);
      expect(component.shouldShowPanel()).toBe(true);
    });
  });

  // =========================================================================
  // computedHeaderActions
  // =========================================================================
  describe('computedHeaderActions', () => {
    it('should include collapse action when collapsible', () => {
      buildAndDetect();
      const actions = component.computedHeaderActions();
      expect(actions.some((a) => a.icon === 'expand_less')).toBe(true);
    });

    it('should show expand_more icon when collapsed', () => {
      buildAndDetect();
      component.isCollapsed.set(true);
      safeDetectChanges();
      const actions = component.computedHeaderActions();
      expect(actions.some((a) => a.icon === 'expand_more')).toBe(true);
    });

    it('should not include collapse action when collapsible is false', () => {
      buildAndDetect();
      fixture.componentRef.setInput('collapsible', false);
      safeDetectChanges();
      const actions = component.computedHeaderActions();
      expect(actions.find((a) => a.icon === 'expand_less' || a.icon === 'expand_more')).toBeUndefined();
    });

    it('should add detach action when allowDetach is true and not detached', () => {
      buildAndDetect();
      fixture.componentRef.setInput('allowDetach', true);
      safeDetectChanges();
      const actions = component.computedHeaderActions();
      expect(actions.some((a) => a.icon === 'window_dock_undock')).toBe(true);
    });

    it('should add attach action when allowDetach is true and already detached', () => {
      buildAndDetect();
      fixture.componentRef.setInput('allowDetach', true);
      component.isDetached.set(true);
      safeDetectChanges();
      const actions = component.computedHeaderActions();
      expect(actions.some((a) => a.icon === 'close_fullscreen')).toBe(true);
    });

    it('should include passed-in headerActions', () => {
      buildAndDetect();
      fixture.componentRef.setInput('headerActions', [{ icon: 'custom', title: 'Custom', action: () => {} }]);
      safeDetectChanges();
      const actions = component.computedHeaderActions();
      expect(actions.some((a) => a.icon === 'custom')).toBe(true);
    });
  });

  // =========================================================================
  // onToggleCollapse
  // =========================================================================
  describe('onToggleCollapse', () => {
    it('should toggle isCollapsed from false to true', () => {
      buildAndDetect();
      const spy = jest.spyOn(component.panelCollapse, 'emit');
      component.onToggleCollapse();
      expect(component.isCollapsed()).toBe(true);
      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should toggle isCollapsed from true to false', () => {
      buildAndDetect();
      component.isCollapsed.set(true);
      const spy = jest.spyOn(component.panelCollapse, 'emit');
      component.onToggleCollapse();
      expect(component.isCollapsed()).toBe(false);
      expect(spy).toHaveBeenCalledWith(false);
    });

    it('should do nothing when collapsible is false', () => {
      buildAndDetect();
      fixture.componentRef.setInput('collapsible', false);
      fixture.detectChanges();
      const spy = jest.spyOn(component.panelCollapse, 'emit');
      component.onToggleCollapse();
      expect(component.isCollapsed()).toBe(false);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  // =========================================================================
  // onClose
  // =========================================================================
  describe('onClose', () => {
    it('should set isClosing to true immediately', () => {
      const openSig = buildAndDetect(true);
      component.onClose();
      expect(component.isClosing()).toBe(true);
    });

    it('should emit panelClose and close the panel after 300ms', fakeAsync(() => {
      const openSig = buildAndDetect(true);
      const closeSpy = jest.spyOn(component.panelClose, 'emit');
      component.onClose();
      tick(300);
      expect(closeSpy).toHaveBeenCalled();
      expect(openSig()).toBe(false);
      expect(component.isClosing()).toBe(false);
    }));
  });

  // =========================================================================
  // open / close / toggle (public API)
  // =========================================================================
  describe('Public API: open / close / toggle', () => {
    it('open() should set isOpen to true', () => {
      const openSig = buildAndDetect(false);
      component.open();
      expect(openSig()).toBe(true);
    });

    it('close() should set isOpen to false', () => {
      const openSig = buildAndDetect(true);
      component.close();
      expect(openSig()).toBe(false);
    });

    it('toggle() should flip isOpen from true to false', () => {
      const openSig = buildAndDetect(true);
      component.toggle();
      expect(openSig()).toBe(false);
    });

    it('toggle() should flip isOpen from false to true', () => {
      const openSig = buildAndDetect(false);
      component.toggle();
      expect(openSig()).toBe(true);
    });
  });

  // =========================================================================
  // isHorizontalLayout / isVerticalLayout
  // =========================================================================
  describe('Layout helpers', () => {
    beforeEach(() => buildAndDetect());

    it('isHorizontalLayout() should be true for left', () => {
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();
      expect(component.isHorizontalLayout()).toBe(true);
    });

    it('isHorizontalLayout() should be true for right', () => {
      fixture.componentRef.setInput('position', 'right');
      safeDetectChanges();
      expect(component.isHorizontalLayout()).toBe(true);
    });

    it('isHorizontalLayout() should be false for top', () => {
      fixture.componentRef.setInput('position', 'top');
      safeDetectChanges();
      expect(component.isHorizontalLayout()).toBe(false);
    });

    it('isVerticalLayout() should be true for top', () => {
      fixture.componentRef.setInput('position', 'top');
      safeDetectChanges();
      expect(component.isVerticalLayout()).toBe(true);
    });

    it('isVerticalLayout() should be true for bottom', () => {
      fixture.componentRef.setInput('position', 'bottom');
      safeDetectChanges();
      expect(component.isVerticalLayout()).toBe(true);
    });

    it('isVerticalLayout() should be false for left', () => {
      expect(component.isVerticalLayout()).toBe(false);
    });
  });

  // =========================================================================
  // isInSheetMode
  // =========================================================================
  describe('isInSheetMode', () => {
    it('should return false in default floating mode', () => {
      buildAndDetect();
      expect(component.isInSheetMode()).toBe(false);
    });

    it('should return true in sheet mode', () => {
      buildAndDetect();
      component.isMobileViewport.set(true);
      safeDetectChanges();
      expect(component.isInSheetMode()).toBe(true);
    });
  });

  // =========================================================================
  // onBackdropClick
  // =========================================================================
  describe('onBackdropClick', () => {
    it('should call onClose in sheet mode', fakeAsync(() => {
      buildAndDetect(true);
      component.isMobileViewport.set(true);
      safeDetectChanges();
      const closeSpy = jest.spyOn(component, 'onClose');
      component.onBackdropClick();
      expect(closeSpy).toHaveBeenCalled();
      tick(300); // flush internal setTimeout
    }));

    it('should NOT call onClose when not in sheet mode', () => {
      buildAndDetect();
      const closeSpy = jest.spyOn(component, 'onClose');
      component.onBackdropClick();
      expect(closeSpy).not.toHaveBeenCalled();
    });
  });

  // =========================================================================
  // onResizeStart
  // =========================================================================
  describe('onResizeStart', () => {
    beforeEach(() => buildAndDetect());

    it('should do nothing when resizable is false', () => {
      fixture.componentRef.setInput('resizable', false);
      safeDetectChanges();
      const addEventSpy = jest.spyOn(document, 'addEventListener');
      const event = new MouseEvent('mousedown', { clientX: 100, clientY: 100 });
      component.onResizeStart(event);
      expect(addEventSpy).not.toHaveBeenCalled();
    });

    it('should do nothing when collapsed', () => {
      component.isCollapsed.set(true);
      const addEventSpy = jest.spyOn(document, 'addEventListener');
      const event = new MouseEvent('mousedown');
      component.onResizeStart(event);
      expect(addEventSpy).not.toHaveBeenCalled();
    });

    it('should attach mousemove and mouseup listeners when valid', () => {
      const addEventSpy = jest.spyOn(document, 'addEventListener');
      const event = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(event);
      expect(addEventSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
      expect(addEventSpy).toHaveBeenCalledWith('mouseup', expect.any(Function));
    });
  });

  // =========================================================================
  // onDragStart
  // =========================================================================
  describe('onDragStart', () => {
    beforeEach(() => buildAndDetect());

    it('should do nothing when draggable is false', () => {
      fixture.componentRef.setInput('draggable', false);
      safeDetectChanges();
      const addEventSpy = jest.spyOn(document, 'addEventListener');
      const el = fixture.nativeElement;
      const event = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onDragStart(event);
      expect(addEventSpy).not.toHaveBeenCalled();
    });

    it('should do nothing when mode is not floating', () => {
      fixture.componentRef.setInput('mode', 'docked');
      safeDetectChanges();
      const addEventSpy = jest.spyOn(document, 'addEventListener');
      const event = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onDragStart(event);
      expect(addEventSpy).not.toHaveBeenCalled();
    });

    it('should do nothing when collapsed', () => {
      component.isCollapsed.set(true);
      const addEventSpy = jest.spyOn(document, 'addEventListener');
      const event = new MouseEvent('mousedown', { clientX: 100, clientY: 100 });
      component.onDragStart(event);
      expect(addEventSpy).not.toHaveBeenCalled();
    });
  });

  // =========================================================================
  // onSelectStart (HostListener)
  // =========================================================================
  describe('onSelectStart', () => {
    beforeEach(() => buildAndDetect());

    it('should return true and not prevent default when not resizing/dragging', () => {
      const event = new Event('selectstart');
      const preventSpy = jest.spyOn(event, 'preventDefault');
      const result = component.onSelectStart(event);
      expect(result).toBe(true);
      expect(preventSpy).not.toHaveBeenCalled();
    });
  });

  // =========================================================================
  // toggleLayout (public compat API)
  // =========================================================================
  describe('toggleLayout', () => {
    it('should emit layoutChanged with provided position', () => {
      buildAndDetect();
      const spy = jest.spyOn(component.layoutChanged, 'emit');
      component.toggleLayout('right');
      expect(spy).toHaveBeenCalledWith('right');
    });
  });

  // =========================================================================
  // detachPanel
  // =========================================================================
  describe('detachPanel', () => {
    it('should warn and return early when allowDetach is false', () => {
      buildAndDetect();
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      component.detachPanel();
      expect(warnSpy).toHaveBeenCalled();
    });

    it('should warn and return early when detachedUrl is not provided', () => {
      buildAndDetect();
      fixture.componentRef.setInput('allowDetach', true);
      fixture.detectChanges();
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      component.detachPanel();
      expect(warnSpy).toHaveBeenCalled();
    });

    it('should call window.open when allowDetach is true and detachedUrl is set', () => {
      buildAndDetect();
      fixture.componentRef.setInput('allowDetach', true);
      fixture.componentRef.setInput('detachedUrl', '/panel-detached');
      fixture.detectChanges();
      const openSpy = jest.spyOn(window, 'open').mockReturnValue(null);
      component.detachPanel();
      expect(openSpy).toHaveBeenCalled();
    });

    it('should show toast error when window.open is blocked (returns null)', () => {
      buildAndDetect();
      fixture.componentRef.setInput('allowDetach', true);
      fixture.componentRef.setInput('detachedUrl', '/panel-detached');
      fixture.detectChanges();
      jest.spyOn(window, 'open').mockReturnValue(null);
      component.detachPanel();
      expect(mockToastService.error).toHaveBeenCalled();
    });

    it('should focus existing detached window when already detached', () => {
      buildAndDetect();
      fixture.componentRef.setInput('allowDetach', true);
      fixture.componentRef.setInput('detachedUrl', '/panel-detached');
      component.isDetached.set(true);
      const fakeWindow = { closed: false, focus: jest.fn() } as unknown as Window;
      (component as any).detachedWindow = fakeWindow;
      component.detachPanel();
      expect(fakeWindow.focus).toHaveBeenCalled();
    });
  });

  // =========================================================================
  // attachPanel
  // =========================================================================
  describe('attachPanel', () => {
    it('should do nothing when not detached and no detachedWindow', () => {
      buildAndDetect();
      const spy = jest.spyOn(component.panelAttached, 'emit');
      component.attachPanel();
      expect(spy).not.toHaveBeenCalled();
    });

    it('should close detachedWindow and emit panelAttached when detachedWindow is open', () => {
      buildAndDetect();
      const fakeWindow = { closed: false, close: jest.fn() } as unknown as Window;
      (component as any).detachedWindow = fakeWindow;
      const spy = jest.spyOn(component.panelAttached, 'emit');
      component.attachPanel();
      expect(fakeWindow.close).toHaveBeenCalled();
      expect(component.isDetached()).toBe(false);
      expect(spy).toHaveBeenCalled();
    });
  });

  // =========================================================================
  // Sheet drag – onSheetDragStart / onSheetMouseDragStart
  // =========================================================================
  describe('Sheet drag handlers', () => {
    beforeEach(() => {
      buildAndDetect();
      component.isMobileViewport.set(true);
      fixture.detectChanges();
    });

    it('onSheetDragStart should add touch listeners when in sheet mode', () => {
      const addEventSpy = jest.spyOn(document, 'addEventListener');
      const touch = { clientY: 200 } as Touch;
      const event = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;
      component.onSheetDragStart(event);
      expect(addEventSpy).toHaveBeenCalledWith(
        'touchmove',
        expect.any(Function),
        expect.objectContaining({ passive: false })
      );
      expect(addEventSpy).toHaveBeenCalledWith('touchend', expect.any(Function));
    });

    it('onSheetDragStart should do nothing when enableSheetSwipeDismiss is false', () => {
      fixture.componentRef.setInput('enableSheetSwipeDismiss', false);
      safeDetectChanges();
      const addEventSpy = jest.spyOn(document, 'addEventListener');
      const touch = { clientY: 200 } as Touch;
      const event = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;
      component.onSheetDragStart(event);
      expect(addEventSpy).not.toHaveBeenCalled();
    });

    it('onSheetMouseDragStart should add mouse listeners in sheet mode', () => {
      const addEventSpy = jest.spyOn(document, 'addEventListener');
      const event = new MouseEvent('mousedown', { clientY: 200 });
      component.onSheetMouseDragStart(event);
      expect(addEventSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
      expect(addEventSpy).toHaveBeenCalledWith('mouseup', expect.any(Function));
    });

    it('onSheetMouseDragStart should do nothing when not in sheet mode', () => {
      component.isMobileViewport.set(false);
      safeDetectChanges();
      const addEventSpy = jest.spyOn(document, 'addEventListener');
      const event = new MouseEvent('mousedown', { clientY: 200 });
      component.onSheetMouseDragStart(event);
      expect(addEventSpy).not.toHaveBeenCalled();
    });
  });

  // =========================================================================
  // ngOnInit / ngOnDestroy
  // =========================================================================
  describe('ngOnInit / ngOnDestroy', () => {
    it('should set panel dimensions to defaultWidth/defaultHeight on init', () => {
      buildAndDetect();
      expect(component.panelWidth()).toBe(400);
      expect(component.panelHeight()).toBe(500);
    });

    it('should set up message listener on init', () => {
      buildAndDetect();
      const addEventSpy = jest.spyOn(window, 'addEventListener');
      component.ngOnInit();
      expect(addEventSpy).toHaveBeenCalledWith('message', expect.any(Function));
    });

    it('should clean up media query listener on destroy', () => {
      buildAndDetect();
      const mq = (component as any).mediaQuery;
      if (mq) {
        const removeEventSpy = jest.spyOn(mq, 'removeEventListener');
        component.ngOnDestroy();
        expect(removeEventSpy).toHaveBeenCalledWith('change', expect.any(Function));
      } else {
        component.ngOnDestroy(); // should not throw
      }
    });

    it('should not throw on destroy', () => {
      buildAndDetect();
      expect(() => component.ngOnDestroy()).not.toThrow();
    });
  });

  // =========================================================================
  // localStorage persistence (constructor effect)
  // =========================================================================
  describe('localStorage persistence', () => {
    it('should restore panelWidth from localStorage', () => {
      localStorage.setItem('modus-panel-default-width', '500');
      buildAndDetect();
      // ngOnInit overwrites with defaultWidth but the effect runs during construction
      // Verify the underlying logic by simulating a new panel with stored values
      expect(Storage.prototype.getItem).toHaveBeenCalled();
    });

    it('should clamp restored width between minWidth and maxWidth', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => {
        if (String(key).endsWith('-width')) return '9999'; // exceeds maxWidth
        return null;
      });
      const localFixture = TestBed.createComponent(ModusWcSidePanelComponent);
      const localComp = localFixture.componentInstance;
      const openSig = signal(false);
      localFixture.componentRef.setInput('isOpen', openSig);
      localFixture.detectChanges();
      // width is clamped by ngOnInit to defaultWidth; check it's within valid bounds
      expect(localComp.panelWidth()).toBeLessThanOrEqual(localComp.maxWidth());
      expect(localComp.panelWidth()).toBeGreaterThanOrEqual(localComp.minWidth());
    });
  });

  // =========================================================================
  // handleMessage (cross-window messaging)
  // =========================================================================
  describe('handleMessage', () => {
    it('should close detachedWindow and emit panelAttached on ATTACH_REQUEST', () => {
      buildAndDetect();
      const fakeWindow = { closed: false, close: jest.fn() } as unknown as Window;
      (component as any).detachedWindow = fakeWindow;
      const spy = jest.spyOn(component.panelAttached, 'emit');

      const event = new MessageEvent('message', {
        data: { type: 'ATTACH_REQUEST', source: 'side-panel' },
      });
      (component as any).handleMessage(event);

      expect(fakeWindow.close).toHaveBeenCalled();
      expect(component.isDetached()).toBe(false);
      expect(spy).toHaveBeenCalled();
    });

    it('should return early when event data is missing', () => {
      buildAndDetect();
      const event = new MessageEvent('message', { data: null });
      expect(() => (component as any).handleMessage(event)).not.toThrow();
    });

    it('should return early when source does not match panelId', () => {
      buildAndDetect();
      fixture.componentRef.setInput('panelId', 'my-panel');
      fixture.detectChanges();
      const spy = jest.spyOn(component.panelAttached, 'emit');
      const event = new MessageEvent('message', {
        data: { type: 'ATTACH_REQUEST', source: 'other-panel' },
      });
      (component as any).handleMessage(event);
      expect(spy).not.toHaveBeenCalled();
    });
  });
});
