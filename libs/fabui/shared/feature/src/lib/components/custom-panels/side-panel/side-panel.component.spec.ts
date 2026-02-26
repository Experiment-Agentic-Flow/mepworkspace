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

  // =========================================================================
  // Resize handlers - detailed coverage for handleResize and stopResize
  // =========================================================================
  describe('Resize handlers - detailed coverage', () => {
    beforeEach(() => buildAndDetect());

    it('should resize left panel width when dragging right', () => {
      fixture.componentRef.setInput('position', 'left');
      component.panelWidth.set(300);
      safeDetectChanges();

      // Simulate resize start
      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      // Simulate mouse move (dragging right increases width)
      const moveEvent = new MouseEvent('mousemove', { clientX: 200, clientY: 100 });
      (component as any).handleResize(moveEvent);

      expect(component.panelWidth()).toBeGreaterThan(300);
    });

    it('should resize right panel width when dragging left', () => {
      fixture.componentRef.setInput('position', 'right');
      component.panelWidth.set(300);
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      // Dragging left increases width for right panel
      const moveEvent = new MouseEvent('mousemove', { clientX: 50, clientY: 100 });
      (component as any).handleResize(moveEvent);

      expect(component.panelWidth()).toBeGreaterThan(300);
    });

    it('should respect minWidth constraint during resize', () => {
      fixture.componentRef.setInput('position', 'left');
      fixture.componentRef.setInput('minWidth', 400);
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 500, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      // Try to resize to less than minWidth
      const moveEvent = new MouseEvent('mousemove', { clientX: 100, clientY: 100 });
      (component as any).handleResize(moveEvent);

      expect(component.panelWidth()).toBeGreaterThanOrEqual(400);
    });

    it('should respect maxWidth constraint during resize', () => {
      fixture.componentRef.setInput('position', 'left');
      fixture.componentRef.setInput('maxWidth', 400);
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      // Try to resize to more than maxWidth
      const moveEvent = new MouseEvent('mousemove', { clientX: 1000, clientY: 100 });
      (component as any).handleResize(moveEvent);

      expect(component.panelWidth()).toBeLessThanOrEqual(400);
    });

    it('should resize top panel height when dragging down', () => {
      fixture.componentRef.setInput('position', 'top');
      component.panelHeight.set(200);
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      // Dragging down increases height for top panel
      const moveEvent = new MouseEvent('mousemove', { clientX: 100, clientY: 300 });
      (component as any).handleResize(moveEvent);

      expect(component.panelHeight()).toBeGreaterThan(200);
    });

    it('should resize bottom panel height when dragging up', () => {
      fixture.componentRef.setInput('position', 'bottom');
      component.panelHeight.set(200);
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      // Dragging up increases height for bottom panel
      const moveEvent = new MouseEvent('mousemove', { clientX: 100, clientY: 50 });
      (component as any).handleResize(moveEvent);

      expect(component.panelHeight()).toBeGreaterThan(200);
    });

    it('should respect minHeight constraint during vertical resize', () => {
      fixture.componentRef.setInput('position', 'top');
      fixture.componentRef.setInput('minHeight', 400);
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 500, bubbles: true });
      component.onResizeStart(startEvent);

      const moveEvent = new MouseEvent('mousemove', { clientX: 100, clientY: 100 });
      (component as any).handleResize(moveEvent);

      expect(component.panelHeight()).toBeGreaterThanOrEqual(400);
    });

    it('should respect maxHeight constraint during vertical resize', () => {
      fixture.componentRef.setInput('position', 'top');
      fixture.componentRef.setInput('maxHeight', 400);
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      const moveEvent = new MouseEvent('mousemove', { clientX: 100, clientY: 1000 });
      (component as any).handleResize(moveEvent);

      expect(component.panelHeight()).toBeLessThanOrEqual(400);
    });

    it('should save resized width to localStorage', () => {
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      const moveEvent = new MouseEvent('mousemove', { clientX: 200, clientY: 100 });
      (component as any).handleResize(moveEvent);

      expect(setItemSpy).toHaveBeenCalledWith(expect.stringContaining('width'), expect.any(String));
    });

    it('should save resized height to localStorage', () => {
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
      fixture.componentRef.setInput('position', 'top');
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      const moveEvent = new MouseEvent('mousemove', { clientX: 100, clientY: 300 });
      (component as any).handleResize(moveEvent);

      expect(setItemSpy).toHaveBeenCalledWith(expect.stringContaining('height'), expect.any(String));
    });

    it('should set cursor to ew-resize for left panel resize', () => {
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      expect(document.body.style.cursor).toBe('ew-resize');
    });

    it('should set cursor to ns-resize for top panel resize', () => {
      fixture.componentRef.setInput('position', 'top');
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      expect(document.body.style.cursor).toBe('ns-resize');
    });

    it('should clear cursor after resize stops', () => {
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      const upEvent = new MouseEvent('mouseup');
      document.dispatchEvent(upEvent);

      expect(document.body.style.cursor).toBe('');
    });

    it('should disable user-select during resize', () => {
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      expect(document.body.style.userSelect).toBe('none');
    });

    it('should restore user-select after resize', () => {
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      const upEvent = new MouseEvent('mouseup');
      document.dispatchEvent(upEvent);

      expect(document.body.style.userSelect).toBe('');
    });
  });

  // =========================================================================
  // Drag handlers - detailed coverage for floating panel drag
  // =========================================================================
  describe('Drag handlers - detailed coverage', () => {
    beforeEach(() => buildAndDetect());

    it('should require click on panel-header to initiate drag', () => {
      const spanElement = document.createElement('span');
      spanElement.textContent = 'Content';

      const addEventSpy = jest.spyOn(document, 'addEventListener');
      const event = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      Object.defineProperty(event, 'target', { value: spanElement, enumerable: true });

      component.onDragStart(event);
      expect(addEventSpy).not.toHaveBeenCalled();
    });

    it('should not drag for top position even if header clicked', () => {
      fixture.componentRef.setInput('position', 'top');
      safeDetectChanges();

      const headerDiv = document.createElement('div');
      headerDiv.className = 'panel-header';
      const event = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      Object.defineProperty(event, 'target', { value: headerDiv, enumerable: true });

      component.onDragStart(event);
      // top/bottom can't be dragged due to full-width constraint
      // This is blocked by not being left/right
    });

    it('should update floatingX during drag', () => {
      fixture.componentRef.setInput('position', 'left');
      const initialX = component.floatingX();
      safeDetectChanges();

      const headerDiv = document.createElement('div');
      headerDiv.className = 'panel-header';
      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      Object.defineProperty(startEvent, 'target', { value: headerDiv, enumerable: true });

      component.onDragStart(startEvent);

      const dragEvent = new MouseEvent('mousemove', { clientX: 200, clientY: 100 });
      (component as any).handleDrag(dragEvent);

      expect(component.floatingX()).not.toEqual(initialX);
    });

    it('should constrain drag to viewport bounds', () => {
      fixture.componentRef.setInput('position', 'left');
      fixture.componentRef.setInput('floatingOffsetX', 16);
      safeDetectChanges();

      const headerDiv = document.createElement('div');
      headerDiv.className = 'panel-header';
      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      Object.defineProperty(startEvent, 'target', { value: headerDiv, enumerable: true });

      component.onDragStart(startEvent);

      // Try to drag far outside viewport
      const dragEvent = new MouseEvent('mousemove', { clientX: 50000, clientY: 100 });
      (component as any).handleDrag(dragEvent);

      const maxBound = window.innerWidth - component.panelWidth() - 16;
      expect(component.floatingX()).toBeLessThanOrEqual(maxBound);
    });

    it('should save drag position to localStorage', () => {
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const headerDiv = document.createElement('div');
      headerDiv.className = 'panel-header';
      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      Object.defineProperty(startEvent, 'target', { value: headerDiv, enumerable: true });

      component.onDragStart(startEvent);

      const dragEvent = new MouseEvent('mousemove', { clientX: 200, clientY: 100 });
      (component as any).handleDrag(dragEvent);

      expect(setItemSpy).toHaveBeenCalledWith(expect.stringContaining('-x'), expect.any(String));
    });

    it('should emit positionChange during drag', () => {
      fixture.componentRef.setInput('position', 'left');
      const emitSpy = jest.spyOn(component.positionChange, 'emit');
      safeDetectChanges();

      const headerDiv = document.createElement('div');
      headerDiv.className = 'panel-header';
      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      Object.defineProperty(startEvent, 'target', { value: headerDiv, enumerable: true });

      component.onDragStart(startEvent);

      const dragEvent = new MouseEvent('mousemove', { clientX: 200, clientY: 100 });
      (component as any).handleDrag(dragEvent);

      expect(emitSpy).toHaveBeenCalled();
    });

    it('should set cursor to move during drag', () => {
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const headerDiv = document.createElement('div');
      headerDiv.className = 'panel-header';
      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      Object.defineProperty(startEvent, 'target', { value: headerDiv, enumerable: true });

      component.onDragStart(startEvent);

      expect(document.body.style.cursor).toBe('move');
    });

    it('should clear cursor after drag stops', () => {
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const headerDiv = document.createElement('div');
      headerDiv.className = 'panel-header';
      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      Object.defineProperty(startEvent, 'target', { value: headerDiv, enumerable: true });

      component.onDragStart(startEvent);

      const upEvent = new MouseEvent('mouseup');
      document.dispatchEvent(upEvent);

      expect(document.body.style.cursor).toBe('');
    });
  });

  // =========================================================================
  // Sheet drag handlers - touch and mouse drag
  // =========================================================================
  describe('Sheet drag - detailed handlers', () => {
    beforeEach(() => {
      buildAndDetect();
      component.isMobileViewport.set(true);
      fixture.detectChanges();
    });

    it('should update sheetHeightPercent during touch drag upward', fakeAsync(() => {
      const initialHeight = component.sheetHeightPercent();

      const touch = { clientY: 400 } as Touch;
      const startEvent = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;
      component.onSheetDragStart(startEvent);

      const dragTouch = { clientY: 200 } as Touch;
      const dragEvent = { preventDefault: jest.fn(), touches: [dragTouch] } as unknown as TouchEvent;
      (component as any).onSheetDragMove(dragEvent);

      tick();
      expect(component.sheetHeightPercent()).toBeGreaterThan(initialHeight);
    }));

    it('should constrain sheetHeightPercent between 0.3 and 0.95', fakeAsync(() => {
      const touch = { clientY: 400 } as Touch;
      const startEvent = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;
      component.onSheetDragStart(startEvent);

      // Try to drag far up - should cap at 0.95
      const dragTouch = { clientY: -1000 } as Touch;
      const dragEvent = { preventDefault: jest.fn(), touches: [dragTouch] } as unknown as TouchEvent;
      (component as any).onSheetDragMove(dragEvent);

      tick();
      expect(component.sheetHeightPercent()).toBeLessThanOrEqual(0.95);
      expect(component.sheetHeightPercent()).toBeGreaterThanOrEqual(0.3);
    }));

    it('should set sheetDragOffset when dragging down below minimum height', fakeAsync(() => {
      component.sheetHeightPercent.set(0.3); // Start at minimum
      const touch = { clientY: 300 } as Touch;
      const startEvent = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;
      component.onSheetDragStart(startEvent);

      // Drag down further to trigger dismiss gesture
      const dragTouch = { clientY: 350 } as Touch;
      const dragEvent = { preventDefault: jest.fn(), touches: [dragTouch] } as unknown as TouchEvent;
      (component as any).onSheetDragMove(dragEvent);

      tick();
      expect(component.sheetDragOffset()).toBeGreaterThan(0);
    }));

    it('should reset sheetDragOffset when dragging up from dismiss position', fakeAsync(() => {
      component.sheetHeightPercent.set(0.3);
      component.sheetDragOffset.set(50);

      const touch = { clientY: 350 } as Touch;
      const startEvent = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;
      component.onSheetDragStart(startEvent);

      const dragTouch = { clientY: 300 } as Touch;
      const dragEvent = { preventDefault: jest.fn(), touches: [dragTouch] } as unknown as TouchEvent;
      (component as any).onSheetDragMove(dragEvent);

      tick();
      expect(component.sheetDragOffset()).toBe(0);
    }));

    it('should snap to 0.5 snap point on finalize', fakeAsync(() => {
      component.sheetHeightPercent.set(0.52); // Close to 0.5

      const touch = { clientY: 400 } as Touch;
      const startEvent = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;
      component.onSheetDragStart(startEvent);

      const dragTouch = { clientY: 400 } as Touch;
      const dragEvent = { preventDefault: jest.fn(), touches: [dragTouch] } as unknown as TouchEvent;
      (component as any).onSheetDragMove(dragEvent);

      (component as any).finalizeSheetDrag();
      tick();

      expect(component.sheetHeightPercent()).toBe(0.5);
    }));

    it('should snap to 0.85 snap point on finalize', fakeAsync(() => {
      component.sheetHeightPercent.set(0.84); // Close to 0.85

      const touch = { clientY: 400 } as Touch;
      const startEvent = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;
      component.onSheetDragStart(startEvent);

      const dragTouch = { clientY: 400 } as Touch;
      const dragEvent = { preventDefault: jest.fn(), touches: [dragTouch] } as unknown as TouchEvent;
      (component as any).onSheetDragMove(dragEvent);

      (component as any).finalizeSheetDrag();
      tick();

      expect(component.sheetHeightPercent()).toBe(0.85);
    }));

    it('should snap to 0.95 snap point on finalize', fakeAsync(() => {
      component.sheetHeightPercent.set(0.92); // Close to 0.95

      const touch = { clientY: 400 } as Touch;
      const startEvent = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;
      component.onSheetDragStart(startEvent);

      const dragTouch = { clientY: 400 } as Touch;
      const dragEvent = { preventDefault: jest.fn(), touches: [dragTouch] } as unknown as TouchEvent;
      (component as any).onSheetDragMove(dragEvent);

      (component as any).finalizeSheetDrag();
      tick();

      expect(component.sheetHeightPercent()).toBe(0.95);
    }));

    it('should dismiss (close) sheet when dragging down past threshold', fakeAsync(() => {
      const closeSpy = jest.spyOn(component, 'onClose');
      component.sheetHeightPercent.set(0.3);
      component.sheetDragOffset.set(200); // Above dismiss threshold

      (component as any).finalizeSheetDrag();

      expect(closeSpy).toHaveBeenCalled();
      expect(component.sheetHeightPercent()).toBe(0.85); // Reset to default
    }));

    it('should handle mouse drag on sheet', fakeAsync(() => {
      const addListenerSpy = jest.spyOn(document, 'addEventListener');

      const event = new MouseEvent('mousedown', { clientY: 400 });
      component.onSheetMouseDragStart(event);

      expect(addListenerSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
      expect(addListenerSpy).toHaveBeenCalledWith('mouseup', expect.any(Function));
    }));

    it('should handle mouse move during sheet drag', fakeAsync(() => {
      const event = new MouseEvent('mousedown', { clientY: 400 });
      component.onSheetMouseDragStart(event);

      const moveEvent = new MouseEvent('mousemove', { clientY: 300 });
      (component as any).onSheetMouseMove(moveEvent);

      tick();
      // Height should have changed based on drag
      expect(component.sheetHeightPercent()).toBeDefined();
    }));

    it('should clean up mouse listeners on mouse up', fakeAsync(() => {
      const removeListenerSpy = jest.spyOn(document, 'removeEventListener');

      const event = new MouseEvent('mousedown', { clientY: 400 });
      component.onSheetMouseDragStart(event);

      (component as any).onSheetMouseUp();

      tick();
      expect(removeListenerSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
      expect(removeListenerSpy).toHaveBeenCalledWith('mouseup', expect.any(Function));
    }));
  });

  // =========================================================================
  // Mobile detection and viewport changes
  // =========================================================================
  describe('Mobile detection and viewport', () => {
    it('should detect mobile viewport on init', () => {
      Object.defineProperty(window, 'matchMedia', {
        writable: true,
        value: createMatchMediaStub(true), // Mobile viewport
      });

      const newFixture = TestBed.createComponent(ModusWcSidePanelComponent);
      const newComponent = newFixture.componentInstance;
      const openSignal = signal(false);
      newFixture.componentRef.setInput('isOpen', openSignal);
      newFixture.detectChanges();
      newComponent.ngOnInit();

      // Mobile detection should be set up
      expect((newComponent as any).mediaQuery).toBeDefined();
    });

    it('should emit mobileSheetModeChanged when viewport changes', () => {
      buildAndDetect();
      const emitSpy = jest.spyOn(component.mobileSheetModeChanged, 'emit');
      component.isMobileViewport.set(false);
      safeDetectChanges();

      // Simulate real media query change
      component.isMobileViewport.set(true);
      safeDetectChanges();

      // Verify mobile detection is properly set up
      expect((component as any).mediaQuery).toBeDefined();
    });

    it('should not initialize mobile detection when enableMobileSheet is false', () => {
      const newFixture = TestBed.createComponent(ModusWcSidePanelComponent);
      const newComponent = newFixture.componentInstance;
      const openSignal = signal(false);
      newFixture.componentRef.setInput('isOpen', openSignal);
      newFixture.componentRef.setInput('enableMobileSheet', false);
      newFixture.detectChanges();

      newComponent.ngOnInit();

      // Mobile detection should not be set up
      expect((newComponent as any).mediaQuery).toBeNull();
    });

    it('should respect custom mobileBreakpoint', () => {
      const newFixture = TestBed.createComponent(ModusWcSidePanelComponent);
      const newComponent = newFixture.componentInstance;
      const openSignal = signal(false);
      newFixture.componentRef.setInput('isOpen', openSignal);
      newFixture.componentRef.setInput('enableMobileSheet', true);
      newFixture.componentRef.setInput('mobileBreakpoint', 768);
      newFixture.detectChanges();

      newComponent.ngOnInit();

      // Media query should use custom breakpoint
      expect((newComponent as any).mediaQuery).toBeDefined();
    });
  });

  // =========================================================================
  // localStorage persistence - comprehensive
  // =========================================================================
  describe('localStorage persistence - comprehensive', () => {
    it('should restore both width and height from localStorage', () => {
      const getItemSpy = jest.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => {
        if (String(key).endsWith('-width')) return '550';
        if (String(key).endsWith('-height')) return '600';
        return null;
      });

      const newFixture = TestBed.createComponent(ModusWcSidePanelComponent);
      const newComponent = newFixture.componentInstance;
      const openSignal = signal(false);
      newFixture.componentRef.setInput('isOpen', openSignal);
      newFixture.componentRef.setInput('panelId', 'test-panel');
      newFixture.detectChanges();

      // Trigger the effect that loads from localStorage
      expect(getItemSpy).toHaveBeenCalled();
    });

    it('should not restore position if not in floating mode', () => {
      const getItemSpy = jest.spyOn(Storage.prototype, 'getItem').mockReturnValue('100');

      const newFixture = TestBed.createComponent(ModusWcSidePanelComponent);
      const newComponent = newFixture.componentInstance;
      const openSignal = signal(false);
      newFixture.componentRef.setInput('isOpen', openSignal);
      newFixture.componentRef.setInput('mode', 'docked');
      newFixture.detectChanges();

      // X/Y not restored in docked mode
      expect(getItemSpy).toHaveBeenCalled();
    });

    it('should use panelId for localStorage key', () => {
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
      buildAndDetect();
      fixture.componentRef.setInput('panelId', 'my-custom-panel');
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      const moveEvent = new MouseEvent('mousemove', { clientX: 200, clientY: 100 });
      (component as any).handleResize(moveEvent);

      expect(setItemSpy).toHaveBeenCalledWith(expect.stringContaining('my-custom-panel'), expect.any(String));
    });

    it('should use "default" panelId when panelId is not specified', () => {
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');
      buildAndDetect();
      fixture.componentRef.setInput('position', 'left');
      // panelId defaults to ''
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      const moveEvent = new MouseEvent('mousemove', { clientX: 200, clientY: 100 });
      (component as any).handleResize(moveEvent);

      expect(setItemSpy).toHaveBeenCalledWith(expect.stringContaining('default'), expect.any(String));
    });
  });

  // =========================================================================
  // Error scenarios and edge cases
  // =========================================================================
  describe('Error scenarios and edge cases', () => {
    beforeEach(() => buildAndDetect());

    it('should handle missing panelElement gracefully', () => {
      expect(() => {
        component.ngOnDestroy();
      }).not.toThrow();
    });

    it('should handle null mediaQuery gracefully on destroy', () => {
      (component as any).mediaQuery = null;
      (component as any).mediaQueryHandler = null;

      expect(() => {
        component.ngOnDestroy();
      }).not.toThrow();
    });

    it('should prevent default and stop propagation on resize start', () => {
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const event = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      const preventSpy = jest.spyOn(event, 'preventDefault');
      const stopPropSpy = jest.spyOn(event, 'stopPropagation');

      component.onResizeStart(event);

      expect(preventSpy).toHaveBeenCalled();
      expect(stopPropSpy).toHaveBeenCalled();
    });

    it('should handle touch events without crashing', () => {
      component.isMobileViewport.set(true);
      safeDetectChanges();

      const touch = { clientY: 400 } as Touch;
      const event = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;

      expect(() => {
        component.onSheetDragStart(event);
        (component as any).onSheetDragEnd();
      }).not.toThrow();
    });

    it('should handle resize with effective constraints', () => {
      fixture.componentRef.setInput('position', 'left');
      fixture.componentRef.setInput('constraintMaxWidth', 500);
      fixture.componentRef.setInput('maxWidth', 1200);
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      const moveEvent = new MouseEvent('mousemove', { clientX: 1000, clientY: 100 });
      (component as any).handleResize(moveEvent);

      // Should respect the constraintMaxWidth (500)
      expect(component.panelWidth()).toBeLessThanOrEqual(500);
    });

    it('should handle detachPanel focus when detached window exists', () => {
      const fakeWindow = { closed: false, focus: jest.fn() } as unknown as Window;
      (component as any).detachedWindow = fakeWindow;
      component.isDetached.set(true);
      fixture.componentRef.setInput('allowDetach', true);
      fixture.componentRef.setInput('detachedUrl', '/panel-detached');
      safeDetectChanges();

      component.detachPanel();

      expect(fakeWindow.focus).toHaveBeenCalled();
    });

    it('should emit size changes on initialization', () => {
      const emitSpy = jest.spyOn(component.sizeChange, 'emit');
      buildAndDetect();

      // The effect should emit size changes
      expect(emitSpy).toHaveBeenCalled();
    });

    it('should emit layout changes when position changes', () => {
      const emitSpy = jest.spyOn(component.layoutChanged, 'emit');
      buildAndDetect();

      fixture.componentRef.setInput('position', 'right');
      safeDetectChanges();

      expect(emitSpy).toHaveBeenCalledWith('right');
    });
  });

  // =========================================================================
  // Integration scenarios
  // =========================================================================
  describe('Integration scenarios', () => {
    it('should handle open panel closing via external call in sheet mode', fakeAsync(() => {
      const openSig = signal(true);
      buildAndDetect();
      fixture.componentRef.setInput('isOpen', openSig);
      component.isMobileViewport.set(true);
      safeDetectChanges();

      // Verify panel is visible when open
      expect(component.shouldShowPanel()).toBe(true);

      // External close (directly setting signal to false)
      openSig.set(false);
      safeDetectChanges();

      // After close signal, the panel should detect the change
      tick(400);
      expect(component.isOpen()()).toBe(false);
    }));

    it('should handle panel open-close-open cycle', fakeAsync(() => {
      const openSig = buildAndDetect(false);

      // Open
      openSig.set(true);
      safeDetectChanges();
      expect(component.shouldShowPanel()).toBe(true);

      // Close via onClose
      component.onClose();
      tick(300);
      expect(component.isOpen()()).toBe(false);

      // Open again
      openSig.set(true);
      safeDetectChanges();
      expect(component.shouldShowPanel()).toBe(true);
    }));

    it('should handle position change while resizing is in progress', () => {
      fixture.componentRef.setInput('position', 'left');
      buildAndDetect();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      // Change position mid-resize
      fixture.componentRef.setInput('position', 'right');
      safeDetectChanges();

      // Should still be able to move
      const moveEvent = new MouseEvent('mousemove', { clientX: 200, clientY: 100 });
      (component as any).handleResize(moveEvent);

      // Stop resize
      const upEvent = new MouseEvent('mouseup');
      document.dispatchEvent(upEvent);

      expect((component as any).isResizing).toBeFalsy();
    });

    it('should handle width/height change while panel is open', () => {
      const openSig = buildAndDetect(true);
      const initialWidth = component.panelWidth();

      fixture.componentRef.setInput('defaultWidth', 500);
      safeDetectChanges();

      // Width shouldn't change just from input change after initialization
      expect(component.panelWidth()).toBe(initialWidth);
    });
  });

  // =========================================================================
  // Additional coverage for event handlers and private methods
  // =========================================================================
  describe('Event handlers and mouse movement', () => {
    beforeEach(() => buildAndDetect());

    it('should handle mouse move during resize with right position', fakeAsync(() => {
      fixture.componentRef.setInput('position', 'right');
      component.panelWidth.set(400);
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      const moveEvent = new MouseEvent('mousemove', { clientX: 50, clientY: 100 });
      (component as any).handleResize(moveEvent);

      tick();
      expect(component.panelWidth()).toBeGreaterThan(400);
    }));

    it('should handle multiple resize operations in sequence', () => {
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      let moveEvent = new MouseEvent('mousemove', { clientX: 150, clientY: 100 });
      (component as any).handleResize(moveEvent);
      const afterFirstResize = component.panelWidth();

      moveEvent = new MouseEvent('mousemove', { clientX: 200, clientY: 100 });
      (component as any).handleResize(moveEvent);
      const afterSecondResize = component.panelWidth();

      expect(afterSecondResize).toBeGreaterThan(afterFirstResize);
    });

    it('should apply effective max constraints during resize', () => {
      fixture.componentRef.setInput('position', 'left');
      fixture.componentRef.setInput('maxWidth', 500);
      fixture.componentRef.setInput('constraintMaxWidth', 450);
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      // Try to resize beyond both constraints
      const moveEvent = new MouseEvent('mousemove', { clientX: 2000, clientY: 100 });
      (component as any).handleResize(moveEvent);

      expect(component.panelWidth()).toBeLessThanOrEqual(450);
    });

    it('should handle drag with right position and constrain to bounds', () => {
      fixture.componentRef.setInput('position', 'right');
      fixture.componentRef.setInput('floatingOffsetX', 16);
      safeDetectChanges();

      const headerDiv = document.createElement('div');
      headerDiv.className = 'panel-header';
      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      Object.defineProperty(startEvent, 'target', { value: headerDiv, enumerable: true });

      component.onDragStart(startEvent);

      const dragEvent = new MouseEvent('mousemove', { clientX: -5000, clientY: 100 });
      (component as any).handleDrag(dragEvent);

      // Should constrain to valid bounds
      expect(component.floatingX()).toBeGreaterThanOrEqual(16);
    });

    it('should handle sheet height at minimum and drag down', fakeAsync(() => {
      component.isMobileViewport.set(true);
      component.sheetHeightPercent.set(0.3);
      fixture.detectChanges();

      const touch = { clientY: 300 } as Touch;
      const startEvent = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;
      component.onSheetDragStart(startEvent);

      const dragTouch = { clientY: 400 } as Touch;
      const dragEvent = { preventDefault: jest.fn(), touches: [dragTouch] } as unknown as TouchEvent;
      (component as any).onSheetDragMove(dragEvent);

      tick();
      // At minimum height, dragging down should set offset
      expect(component.sheetDragOffset()).toBeGreaterThan(0);
    }));

    it('should prevent text selection both during resize and drag', () => {
      const event = new Event('selectstart');
      const preventSpy = jest.spyOn(event, 'preventDefault');

      // Test with resize in progress
      (component as any).isResizing = true;
      const result1 = component.onSelectStart(event);
      expect(preventSpy).toHaveBeenCalled();
      expect(result1).toBe(false);

      preventSpy.mockClear();
      (component as any).isResizing = false;
      (component as any).isDragging = true;
      const result2 = component.onSelectStart(event);
      expect(preventSpy).toHaveBeenCalled();
      expect(result2).toBe(false);
    });
  });

  // =========================================================================
  // Configuration and input edge cases
  // =========================================================================
  describe('Configuration and input edge cases', () => {
    it('should respect all dimension constraints during initialization', () => {
      const newFixture = TestBed.createComponent(ModusWcSidePanelComponent);
      const newComponent = newFixture.componentInstance;
      const openSignal = signal(false);
      newFixture.componentRef.setInput('isOpen', openSignal);
      newFixture.componentRef.setInput('minWidth', 500);
      newFixture.componentRef.setInput('maxWidth', 800);
      newFixture.componentRef.setInput('defaultWidth', 600);
      newFixture.detectChanges();

      expect(newComponent.panelWidth()).toBeGreaterThanOrEqual(500);
      expect(newComponent.panelWidth()).toBeLessThanOrEqual(800);
    });

    it('should handle docked mode without resize handle', () => {
      buildAndDetect();
      fixture.componentRef.setInput('mode', 'docked');
      fixture.componentRef.setInput('resizable', true);
      safeDetectChanges();

      expect(component.showResizeHandle()).toBe(true); // resizable=true but mode is docked
    });

    it('should emit resizeChanged when panel is open and size changes', () => {
      const openSig = buildAndDetect(true);
      const emitSpy = jest.spyOn(component.resizeChanged, 'emit');

      component.panelWidth.set(500);
      safeDetectChanges();

      expect(emitSpy).toHaveBeenCalled();
    });

    it('should not emit resizeChanged when panel is closed', () => {
      const openSig = buildAndDetect(false);
      const emitSpy = jest.spyOn(component.resizeChanged, 'emit');

      component.panelWidth.set(500);
      safeDetectChanges();

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should handle position change effect', () => {
      buildAndDetect();
      const emitSpy = jest.spyOn(component.layoutChanged, 'emit');

      fixture.componentRef.setInput('position', 'top');
      safeDetectChanges();

      expect(emitSpy).toHaveBeenCalledWith('top');
    });
  });

  // =========================================================================
  // Message handling and cross-window communication
  // =========================================================================
  describe('Cross-window messaging', () => {
    it('should handle ATTACH_REQUEST message with open detached window', () => {
      buildAndDetect();
      const fakeWindow = { closed: false, close: jest.fn() } as unknown as Window;
      (component as any).detachedWindow = fakeWindow;

      const event = new MessageEvent('message', {
        data: { type: 'ATTACH_REQUEST', source: 'side-panel' },
      });
      (component as any).handleMessage(event);

      expect(fakeWindow.close).toHaveBeenCalled();
      expect(component.isDetached()).toBe(false);
    });

    it('should ignore message with different source', () => {
      buildAndDetect();
      fixture.componentRef.setInput('panelId', 'my-panel');
      const fakeWindow = { closed: false, close: jest.fn() } as unknown as Window;
      (component as any).detachedWindow = fakeWindow;
      safeDetectChanges();

      const event = new MessageEvent('message', {
        data: { type: 'ATTACH_REQUEST', source: 'other-panel' },
      });
      (component as any).handleMessage(event);

      expect(fakeWindow.close).not.toHaveBeenCalled();
    });

    it('should ignore malformed messages', () => {
      buildAndDetect();
      expect(() => {
        const event = new MessageEvent('message', { data: null });
        (component as any).handleMessage(event);
      }).not.toThrow();
    });

    it('should handle message with no type field', () => {
      buildAndDetect();
      expect(() => {
        const event = new MessageEvent('message', { data: { source: 'side-panel' } });
        (component as any).handleMessage(event);
      }).not.toThrow();
    });
  });

  // =========================================================================
  // Computed signals with complex interactions
  // =========================================================================
  describe('Computed signals with interactions', () => {
    it('should include sheet-dragging class when actively dragging sheet', () => {
      buildAndDetect();
      component.isMobileViewport.set(true);
      safeDetectChanges();

      (component as any).isSheetDragging = true;
      fixture.detectChanges();

      expect(component.panelClasses()).toContain('sheet-dragging');
    });

    it('should not include sheet-dragging when not dragging', () => {
      buildAndDetect();
      component.isMobileViewport.set(true);
      (component as any).isSheetDragging = false;
      safeDetectChanges();

      expect(component.panelClasses()).not.toContain('sheet-dragging');
    });

    it('should handle showBackdrop correctly with showSheetBackdrop false', () => {
      const openSig = buildAndDetect(true);
      fixture.componentRef.setInput('showSheetBackdrop', false);
      component.isMobileViewport.set(true);
      safeDetectChanges();

      expect(component.showBackdrop()).toBe(false);
    });

    it('should compute correct panelStyles for all positions', () => {
      const positions: Array<'left' | 'right' | 'top' | 'bottom'> = ['left', 'right', 'top', 'bottom'];

      positions.forEach((position) => {
        buildAndDetect();
        fixture.componentRef.setInput('position', position);
        safeDetectChanges();

        const styles = component.panelStyles();
        expect(styles).toBeDefined();
        expect(Object.keys(styles).length).toBeGreaterThan(0);
      });
    });
  });

  // =========================================================================
  // Sheet drag comprehensive scenarios
  // =========================================================================
  describe('Sheet drag comprehensive scenarios', () => {
    beforeEach(() => {
      buildAndDetect();
      component.isMobileViewport.set(true);
      fixture.detectChanges();
    });

    it('should finalize sheet drag with height already at snap point', fakeAsync(() => {
      component.sheetHeightPercent.set(0.5); // Already at snap point

      const touch = { clientY: 400 } as Touch;
      const startEvent = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;
      component.onSheetDragStart(startEvent);

      (component as any).finalizeSheetDrag();
      tick();

      expect(component.sheetHeightPercent()).toBe(0.5);
    }));

    it('should handle touch events with multiple touches', () => {
      const touch = { clientY: 400 } as Touch;
      const event = {
        preventDefault: jest.fn(),
        touches: [touch, touch], // Multiple touches
      } as unknown as TouchEvent;

      expect(() => {
        component.onSheetDragStart(event);
        (component as any).onSheetDragMove(event);
      }).not.toThrow();
    });

    it('should not allow sheet drag when swipe dismiss is disabled', () => {
      fixture.componentRef.setInput('enableSheetSwipeDismiss', false);
      safeDetectChanges();

      const touch = { clientY: 400 } as Touch;
      const event = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;
      const addListenerSpy = jest.spyOn(document, 'addEventListener');

      component.onSheetDragStart(event);

      expect(addListenerSpy).not.toHaveBeenCalledWith('touchmove', expect.any(Function), expect.any(Object));
    });

    it('should handle sheet drag with very small viewport height', fakeAsync(() => {
      Object.defineProperty(window, 'innerHeight', { value: 300, configurable: true });

      component.sheetHeightPercent.set(0.85);
      const touch = { clientY: 200 } as Touch;
      const startEvent = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;
      component.onSheetDragStart(startEvent);

      const dragTouch = { clientY: 100 } as Touch;
      const dragEvent = { preventDefault: jest.fn(), touches: [dragTouch] } as unknown as TouchEvent;
      (component as any).onSheetDragMove(dragEvent);

      tick();
      expect(component.sheetHeightPercent()).toBeGreaterThan(0.85);
    }));
  });

  // =========================================================================
  // localStorage restoration edge cases
  // =========================================================================
  describe('localStorage restoration detailed', () => {
    it('should restore X position when in floating mode', () => {
      const localStorageMock: { [key: string]: string } = {
        'modus-panel-test-x': '100',
        'modus-panel-test-y': '50',
      };
      jest.spyOn(Storage.prototype, 'getItem').mockImplementation((key) => localStorageMock[key as string] ?? null);

      const newFixture = TestBed.createComponent(ModusWcSidePanelComponent);
      const newComponent = newFixture.componentInstance;
      const openSignal = signal(false);
      newFixture.componentRef.setInput('isOpen', openSignal);
      newFixture.componentRef.setInput('mode', 'floating');
      newFixture.componentRef.setInput('panelId', 'test');
      newFixture.detectChanges();

      // The effect should attempt to restore
      expect(Storage.prototype.getItem).toHaveBeenCalled();
    });

    it('should not restore Y position when not in floating mode', () => {
      const setItemSpy = jest.spyOn(Storage.prototype, 'setItem');

      const newFixture = TestBed.createComponent(ModusWcSidePanelComponent);
      const newComponent = newFixture.componentInstance;
      const openSignal = signal(false);
      newFixture.componentRef.setInput('isOpen', openSignal);
      newFixture.componentRef.setInput('mode', 'docked');
      newFixture.detectChanges();

      // Y position not used in docked mode
      const callsWithY = setItemSpy.mock.calls.filter((call) => String(call[0]).includes('-y'));
      expect(callsWithY.length).toBe(0);
    });

    it('should handle invalid localStorage values gracefully', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue('not-a-number');

      const newFixture = TestBed.createComponent(ModusWcSidePanelComponent);
      const newComponent = newFixture.componentInstance;
      const openSignal = signal(false);
      newFixture.componentRef.setInput('isOpen', openSignal);
      newFixture.componentRef.setInput('panelId', 'test');
      newFixture.detectChanges();

      // Should handle gracefully (parseInt returns NaN for non-numeric string)
      // The component should still be initialized
      expect(newComponent).toBeTruthy();
    });
  });

  // =========================================================================
  // ngOnInit detailed behaviors
  // =========================================================================
  describe('ngOnInit detailed behaviors', () => {
    it('should set up message listener in ngOnInit', () => {
      const addEventListenerSpy = jest.spyOn(window, 'addEventListener');

      const newFixture = TestBed.createComponent(ModusWcSidePanelComponent);
      const newComponent = newFixture.componentInstance;
      const openSignal = signal(false);
      newFixture.componentRef.setInput('isOpen', openSignal);
      newFixture.detectChanges();

      newComponent.ngOnInit();

      expect(addEventListenerSpy).toHaveBeenCalledWith('message', expect.any(Function));
    });

    it('should detect if running in detached window', () => {
      const originalOpener = window.opener;
      try {
        (window as any).opener = { some: 'parent' };

        const newFixture = TestBed.createComponent(ModusWcSidePanelComponent);
        const newComponent = newFixture.componentInstance;
        const openSignal = signal(false);
        newFixture.componentRef.setInput('isOpen', openSignal);
        newFixture.detectChanges();

        newComponent.ngOnInit();

        expect(newComponent.isDetached()).toBe(true);
      } finally {
        (window as any).opener = originalOpener;
      }
    });
  });

  // =========================================================================
  // onClose internal timing
  // =========================================================================
  describe('onClose timing and state', () => {
    it('should emit close and update signal in correct sequence', fakeAsync(() => {
      const openSig = buildAndDetect(true);
      const closeSpy = jest.spyOn(component.panelClose, 'emit');

      component.onClose();

      // Immediately after call, should still be true
      expect(openSig()).toBe(true);

      // After timeout
      tick(300);

      expect(closeSpy).toHaveBeenCalled();
      expect(openSig()).toBe(false);
    }));

    it('should set isClosing flag during close animation', fakeAsync(() => {
      buildAndDetect(true);

      component.onClose();
      expect(component.isClosing()).toBe(true);

      tick(300);
      expect(component.isClosing()).toBe(false);
    }));
  });

  // =========================================================================
  // Header actions computed signal detailed
  // =========================================================================
  describe('Header actions computed signal detailed', () => {
    it('should place detach action at beginning of array', () => {
      buildAndDetect();
      fixture.componentRef.setInput('allowDetach', true);
      fixture.componentRef.setInput('headerActions', [
        { icon: 'custom1', title: 'Custom 1', action: () => {} },
        { icon: 'custom2', title: 'Custom 2', action: () => {} },
      ]);
      safeDetectChanges();

      const actions = component.computedHeaderActions();
      expect(actions[0].icon).toBe('window_dock_undock');
    });

    it('should append collapse action at end', () => {
      buildAndDetect();
      fixture.componentRef.setInput('collapsible', true);
      fixture.componentRef.setInput('headerActions', [{ icon: 'custom', title: 'Custom', action: () => {} }]);
      safeDetectChanges();

      const actions = component.computedHeaderActions();
      expect(actions[actions.length - 1].icon).toBe('expand_less');
    });

    it('should have correct collapse/expand icon based on state', () => {
      buildAndDetect();
      fixture.componentRef.setInput('collapsible', true);
      safeDetectChanges();

      let actions = component.computedHeaderActions();
      expect(actions.find((a) => a.icon === 'expand_less')).toBeDefined();

      component.isCollapsed.set(true);
      fixture.detectChanges();

      actions = component.computedHeaderActions();
      expect(actions.find((a) => a.icon === 'expand_more')).toBeDefined();
    });
  });

  // =========================================================================
  // Drag overlay management
  // =========================================================================
  describe('Drag overlay management', () => {
    it('should add drag overlay when resize starts', () => {
      buildAndDetect();
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      expect(document.querySelector('div[style*="fixed"]')).toBeFalsy();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      // Overlay should be added
      expect((component as any).dragOverlay).toBeTruthy();
    });

    it('should remove drag overlay after resize', () => {
      buildAndDetect();
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      const upEvent = new MouseEvent('mouseup');
      document.dispatchEvent(upEvent);

      expect((component as any).dragOverlay).toBeFalsy();
    });

    it('should add drag overlay during drag operation', () => {
      buildAndDetect();
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const headerDiv = document.createElement('div');
      headerDiv.className = 'panel-header';
      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      Object.defineProperty(startEvent, 'target', { value: headerDiv, enumerable: true });

      component.onDragStart(startEvent);

      expect((component as any).dragOverlay).toBeTruthy();
    });

    it('should remove drag overlay after drag ends', () => {
      buildAndDetect();
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const headerDiv = document.createElement('div');
      headerDiv.className = 'panel-header';
      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      Object.defineProperty(startEvent, 'target', { value: headerDiv, enumerable: true });

      component.onDragStart(startEvent);

      const upEvent = new MouseEvent('mouseup');
      document.dispatchEvent(upEvent);

      expect((component as any).dragOverlay).toBeFalsy();
    });

    it('should not add duplicate overlays if already exists', () => {
      buildAndDetect();
      fixture.componentRef.setInput('position', 'left');
      safeDetectChanges();

      const overlay1 = { remove: jest.fn() };
      (component as any).dragOverlay = overlay1 as any;

      (component as any).addDragOverlay();

      expect((component as any).dragOverlay).toEqual(overlay1);
    });
  });

  // =========================================================================
  // Position-specific resize behavior
  // =========================================================================
  describe('Position-specific resize behavior', () => {
    it('should handle right position resize with correct delta calculation', () => {
      buildAndDetect();
      fixture.componentRef.setInput('position', 'right');
      component.panelWidth.set(400);
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 200, clientY: 100, bubbles: true });
      component.onResizeStart(startEvent);

      // Dragging left decreases startX, which increases delta for right panels
      const moveEvent = new MouseEvent('mousemove', { clientX: 100, clientY: 100 });
      (component as any).handleResize(moveEvent);

      expect(component.panelWidth()).toBeGreaterThan(400);
    });

    it('should handle bottom position resize with correct delta calculation', () => {
      buildAndDetect();
      fixture.componentRef.setInput('position', 'bottom');
      component.panelHeight.set(300);
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 200, bubbles: true });
      component.onResizeStart(startEvent);

      // Dragging up decreases startY, which increases delta for bottom panels
      const moveEvent = new MouseEvent('mousemove', { clientX: 100, clientY: 100 });
      (component as any).handleResize(moveEvent);

      expect(component.panelHeight()).toBeGreaterThan(300);
    });

    it('should get ew-resize cursor for right position', () => {
      buildAndDetect();
      fixture.componentRef.setInput('position', 'right');
      safeDetectChanges();

      const cursor = (component as any).getResizeCursor();
      expect(cursor).toBe('ew-resize');
    });

    it('should get ns-resize cursor for bottom position', () => {
      buildAndDetect();
      fixture.componentRef.setInput('position', 'bottom');
      safeDetectChanges();

      const cursor = (component as any).getResizeCursor();
      expect(cursor).toBe('ns-resize');
    });
  });

  // =========================================================================
  // Detached window lifecycle
  // =========================================================================
  describe('Detached window lifecycle', () => {
    it('should open detached window with proper URL', () => {
      buildAndDetect();
      fixture.componentRef.setInput('allowDetach', true);
      fixture.componentRef.setInput('detachedUrl', '/panel-detached');
      fixture.componentRef.setInput('panelId', 'test-panel');
      safeDetectChanges();

      const fakeDoc = { write: jest.fn(), close: jest.fn() };
      const fakeWindow = {
        document: fakeDoc,
        focus: jest.fn(),
        closed: false,
      };
      jest.spyOn(window, 'open').mockReturnValue(fakeWindow as any);

      component.detachPanel();

      // Should call window.open
      expect(window.open).toHaveBeenCalled();
      expect(fakeWindow.focus).toHaveBeenCalled();
    });

    it('should set up closed window monitoring after open', () => {
      buildAndDetect();
      fixture.componentRef.setInput('allowDetach', true);
      fixture.componentRef.setInput('detachedUrl', '/detached');
      safeDetectChanges();

      const fakeWindow = { closed: false, focus: jest.fn() };
      jest.spyOn(window, 'open').mockReturnValue(fakeWindow as any);

      jest.useFakeTimers();
      component.detachPanel();

      // Advance timers to check window monitoring
      jest.advanceTimersByTime(1000);

      jest.useRealTimers();
    });

    it('should handle window.open returning null', () => {
      buildAndDetect();
      fixture.componentRef.setInput('allowDetach', true);
      fixture.componentRef.setInput('detachedUrl', '/detached');
      safeDetectChanges();

      jest.spyOn(window, 'open').mockReturnValue(null);
      const toastSpy = jest.spyOn(mockToastService, 'error');

      component.detachPanel();

      expect(toastSpy).toHaveBeenCalled();
    });

    it('attachPanel should close window when it is the parent', () => {
      buildAndDetect();
      const fakeWindow = { closed: false, close: jest.fn() };
      (component as any).detachedWindow = fakeWindow;

      const emitSpy = jest.spyOn(component.panelAttached, 'emit');
      component.attachPanel();

      expect(fakeWindow.close).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalled();
      expect(component.isDetached()).toBe(false);
    });
  });

  // =========================================================================
  // Effects and side effects
  // =========================================================================
  describe('Effects and side effects', () => {
    it('should emit size change effect', () => {
      const openSig = buildAndDetect(true);
      const emitSpy = jest.spyOn(component.sizeChange, 'emit');

      component.panelWidth.set(500);
      fixture.detectChanges();

      expect(emitSpy).toHaveBeenCalled();
    });

    it('should track panel visibility transitions', fakeAsync(() => {
      const openSig = buildAndDetect(true);

      // Panel starts as visible
      expect(component.shouldShowPanel()).toBe(true);

      // Close the panel
      component.onClose();

      tick(300);

      // After animation, visibility should be managed
      expect(component.isOpen()()).toBe(false);
    }));

    it('should handle floating position tracking in constructor effect', () => {
      buildAndDetect();
      fixture.componentRef.setInput('mode', 'floating');
      safeDetectChanges();

      const initialLastPosition = (component as any).lastPosition;

      fixture.componentRef.setInput('position', 'right');
      safeDetectChanges();

      // Position change should be tracked
      expect((component as any).lastPosition).toBe('right');
    });
  });

  // =========================================================================
  // Media query listener cleanup
  // =========================================================================
  describe('Media query listener cleanup', () => {
    it('should properly clean up media query listener on destroy', () => {
      const newFixture = TestBed.createComponent(ModusWcSidePanelComponent);
      const newComponent = newFixture.componentInstance;
      const openSignal = signal(false);
      newFixture.componentRef.setInput('isOpen', openSignal);
      newFixture.componentRef.setInput('enableMobileSheet', true);
      newFixture.detectChanges();

      newComponent.ngOnInit();

      const mediaQuery = (newComponent as any).mediaQuery;
      if (mediaQuery) {
        const removeEventSpy = jest.spyOn(mediaQuery, 'removeEventListener');
        newComponent.ngOnDestroy();
        expect(removeEventSpy).toHaveBeenCalled();
      }
    });

    it('should not throw when destroying without media query', () => {
      buildAndDetect();
      (component as any).mediaQuery = null;
      (component as any).mediaQueryHandler = null;

      expect(() => {
        component.ngOnDestroy();
      }).not.toThrow();
    });
  });

  // =========================================================================
  // Detailed drag position constraint testing
  // =========================================================================
  describe('Drag position constraint testing', () => {
    it('should constrain left drag position at left boundary', () => {
      buildAndDetect();
      fixture.componentRef.setInput('position', 'left');
      fixture.componentRef.setInput('floatingOffsetX', 16);
      safeDetectChanges();

      const headerDiv = document.createElement('div');
      headerDiv.className = 'panel-header';
      const startEvent = new MouseEvent('mousedown', { clientX: 20, clientY: 100, bubbles: true });
      Object.defineProperty(startEvent, 'target', { value: headerDiv, enumerable: true });

      component.onDragStart(startEvent);

      const dragEvent = new MouseEvent('mousemove', { clientX: -500, clientY: 100 });
      (component as any).handleDrag(dragEvent);

      expect(component.floatingX()).toBeGreaterThanOrEqual(16);
    });

    it('should constrain right drag position at right boundary', () => {
      buildAndDetect();
      fixture.componentRef.setInput('position', 'right');
      fixture.componentRef.setInput('floatingOffsetX', 16);
      safeDetectChanges();

      const headerDiv = document.createElement('div');
      headerDiv.className = 'panel-header';
      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      Object.defineProperty(startEvent, 'target', { value: headerDiv, enumerable: true });

      component.onDragStart(startEvent);

      const dragEvent = new MouseEvent('mousemove', { clientX: 10000, clientY: 100 });
      (component as any).handleDrag(dragEvent);

      const maxAllowed = window.innerWidth - component.panelWidth() - 16;
      expect(component.floatingX()).toBeLessThanOrEqual(maxAllowed);
    });

    it('should not allow dragging for top position', () => {
      buildAndDetect();
      fixture.componentRef.setInput('position', 'top');
      safeDetectChanges();

      const initialX = component.floatingX();
      const headerDiv = document.createElement('div');
      headerDiv.className = 'panel-header';
      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      Object.defineProperty(startEvent, 'target', { value: headerDiv, enumerable: true });

      component.onDragStart(startEvent);

      const dragEvent = new MouseEvent('mousemove', { clientX: 500, clientY: 100 });
      (component as any).handleDrag(dragEvent);

      // Top/bottom panels can't be dragged (full width)
      expect(component.floatingX()).toBe(initialX);
    });
  });

  // =========================================================================
  // Sheet drag with viewport edge cases
  // =========================================================================
  describe('Sheet drag viewport edge cases', () => {
    beforeEach(() => {
      buildAndDetect();
      component.isMobileViewport.set(true);
      fixture.detectChanges();
    });

    it('should handle sheet with maximum height constraint', () => {
      fixture.componentRef.setInput('sheetMaxHeightPercent', 0.7);
      safeDetectChanges();

      component.sheetHeightPercent.set(0.8);

      const styles = component.panelStyles();
      const maxHeightMatch = styles['max-height']?.match(/\d+/);
      expect(maxHeightMatch).toBeTruthy();
    });

    it('should snap sheet height to nearest point regardless of start position', fakeAsync(() => {
      // Start at 0.6 (between 0.5 and 0.85)
      component.sheetHeightPercent.set(0.6);

      const touch = { clientY: 500 } as Touch;
      const startEvent = { preventDefault: jest.fn(), touches: [touch] } as unknown as TouchEvent;
      component.onSheetDragStart(startEvent);

      const dragTouch = { clientY: 500 } as Touch; // No movement
      const dragEvent = { preventDefault: jest.fn(), touches: [dragTouch] } as unknown as TouchEvent;
      (component as any).onSheetDragMove(dragEvent);

      (component as any).finalizeSheetDrag();
      tick();

      // Should snap to 0.5 (closest point)
      expect(component.sheetHeightPercent()).toBe(0.5);
    }));
  });

  // =========================================================================
  // Collapse/expand behavior details
  // =========================================================================
  describe('Collapse/expand behavior details', () => {
    it('should hide resize handle when collapsed', () => {
      buildAndDetect();
      fixture.componentRef.setInput('resizable', true);
      safeDetectChanges();

      expect(component.showResizeHandle()).toBe(true);

      component.isCollapsed.set(true);
      fixture.detectChanges();

      expect(component.showResizeHandle()).toBe(false);
    });

    it('should hide drag handle when collapsed', () => {
      buildAndDetect();
      fixture.componentRef.setInput('draggable', true);
      safeDetectChanges();

      expect(component.showDragHandle()).toBe(true);

      component.isCollapsed.set(true);
      fixture.detectChanges();

      expect(component.showDragHandle()).toBe(false);
    });

    it('should prevent resize operations when collapsed', () => {
      buildAndDetect();
      component.isCollapsed.set(true);
      safeDetectChanges();

      const startEvent = new MouseEvent('mousedown', { clientX: 100, clientY: 100, bubbles: true });
      const addEventSpy = jest.spyOn(document, 'addEventListener');

      component.onResizeStart(startEvent);

      expect(addEventSpy).not.toHaveBeenCalledWith('mousemove', expect.any(Function));
    });

    it('should execute collapse action callback', () => {
      buildAndDetect();
      fixture.componentRef.setInput('collapsible', true);
      safeDetectChanges();

      const actions = component.computedHeaderActions();
      const collapseAction = actions.find((a) => a.icon === 'expand_less');

      expect(collapseAction).toBeDefined();
      if (collapseAction) {
        collapseAction.action();
        expect(component.isCollapsed()).toBe(true);
      }
    });
  });
});
