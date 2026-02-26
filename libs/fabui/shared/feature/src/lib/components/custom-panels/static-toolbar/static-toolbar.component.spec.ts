import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FloatingToolbarItem, MOBILE_BREAKPOINT } from '../component-interfaces';
import { ModusWcStaticToolbarComponent } from './static-toolbar.component';

describe('ModusWcStaticToolbarComponent', () => {
  let component: ModusWcStaticToolbarComponent;
  let fixture: ComponentFixture<ModusWcStaticToolbarComponent>;

  const mockItems: FloatingToolbarItem[] = [
    { id: 'home', icon: 'home', label: 'Home', tooltip: 'Go to home' },
    { id: 'layers', icon: 'layers', label: 'Layers', tooltip: 'Toggle layers', active: true },
    { id: 'settings', icon: 'settings', label: 'Settings', tooltip: 'Settings', divider: true },
  ];

  beforeEach(async () => {
    // Mock window.matchMedia before creating the component
    const mockMediaQuery = {
      matches: false,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    } as unknown as MediaQueryList;

    (window.matchMedia as jest.Mock) = jest.fn(() => mockMediaQuery);

    await TestBed.configureTestingModule({
      imports: [ModusWcStaticToolbarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcStaticToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    // Clean up media query listeners
    if (component) {
      component.ngOnDestroy();
    }
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Orientation Resolution', () => {
    it('should resolve orientation to vertical for left dock position', () => {
      fixture.componentRef.setInput('dockPosition', 'left');
      fixture.detectChanges();
      expect(component.resolvedOrientation()).toBe('vertical');
    });

    it('should resolve orientation to vertical for right dock position', () => {
      fixture.componentRef.setInput('dockPosition', 'right');
      fixture.detectChanges();
      expect(component.resolvedOrientation()).toBe('vertical');
    });

    it('should resolve orientation to horizontal for top dock position', () => {
      fixture.componentRef.setInput('dockPosition', 'top');
      fixture.detectChanges();
      expect(component.resolvedOrientation()).toBe('horizontal');
    });

    it('should resolve orientation to horizontal for bottom dock position', () => {
      fixture.componentRef.setInput('dockPosition', 'bottom');
      fixture.detectChanges();
      expect(component.resolvedOrientation()).toBe('horizontal');
    });
  });

  describe('Toolbar Classes', () => {
    it('should compute correct toolbar classes with compact flag', () => {
      fixture.componentRef.setInput('dockPosition', 'left');
      fixture.componentRef.setInput('variant', 'light-gray');
      fixture.componentRef.setInput('compact', true);
      fixture.detectChanges();

      const classes = component.toolbarClasses();
      expect(classes).toContain('static-toolbar');
      expect(classes).toContain('dock-left');
      expect(classes).toContain('orientation-vertical');
      expect(classes).toContain('variant-light-gray');
      expect(classes).toContain('compact');
    });

    it('should compute correct toolbar classes with spacious flag', () => {
      fixture.componentRef.setInput('dockPosition', 'right');
      fixture.componentRef.setInput('variant', 'blue');
      fixture.componentRef.setInput('spacious', true);
      fixture.detectChanges();

      const classes = component.toolbarClasses();
      expect(classes).toContain('static-toolbar');
      expect(classes).toContain('dock-right');
      expect(classes).toContain('orientation-vertical');
      expect(classes).toContain('variant-blue');
      expect(classes).toContain('spacious');
      expect(classes).not.toContain('compact');
    });

    it('should compute correct toolbar classes with showLabels flag', () => {
      fixture.componentRef.setInput('dockPosition', 'top');
      fixture.componentRef.setInput('showLabels', true);
      fixture.detectChanges();

      const classes = component.toolbarClasses();
      expect(classes).toContain('with-labels');
      expect(classes).toContain('orientation-horizontal');
    });

    it('should compute correct toolbar classes without compact and spacious flags', () => {
      fixture.componentRef.setInput('dockPosition', 'bottom');
      fixture.componentRef.setInput('variant', 'light-blue');
      fixture.componentRef.setInput('compact', false);
      fixture.componentRef.setInput('spacious', false);
      fixture.detectChanges();

      const classes = component.toolbarClasses();
      expect(classes).toContain('dock-bottom');
      expect(classes).toContain('variant-light-blue');
      expect(classes).not.toContain('compact');
      expect(classes).not.toContain('spacious');
    });

    it('should include alignment class in toolbar classes', () => {
      fixture.componentRef.setInput('dockPosition', 'left');
      fixture.componentRef.setInput('alignment', 'end');
      fixture.detectChanges();

      const classes = component.toolbarClasses();
      expect(classes).toContain('align-end');
    });

    it('should include all class combinations', () => {
      fixture.componentRef.setInput('dockPosition', 'left');
      fixture.componentRef.setInput('variant', 'gray');
      fixture.componentRef.setInput('compact', true);
      fixture.componentRef.setInput('spacious', true);
      fixture.componentRef.setInput('showLabels', true);
      fixture.componentRef.setInput('alignment', 'center');
      fixture.detectChanges();

      const classes = component.toolbarClasses();
      expect(classes).toContain('compact');
      expect(classes).toContain('spacious');
      expect(classes).toContain('with-labels');
      expect(classes).toContain('align-center');
    });
  });

  describe('Item Click Handling', () => {
    it('should emit itemClick when a non-disabled item is clicked', () => {
      const spy = jest.spyOn(component.itemClick, 'emit');
      const item: FloatingToolbarItem = { id: 'home', icon: 'home', label: 'Home' };

      component.onItemClick(item);

      expect(spy).toHaveBeenCalledWith(item);
      expect(spy).toHaveBeenCalledTimes(1);
      spy.mockRestore();
    });

    it('should not emit itemClick when a disabled item is clicked', () => {
      const spy = jest.spyOn(component.itemClick, 'emit');
      const item: FloatingToolbarItem = { id: 'home', icon: 'home', label: 'Home', disabled: true };

      component.onItemClick(item);

      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    });

    it('should return early when disabled item is clicked', () => {
      const spy = jest.spyOn(component.itemClick, 'emit');
      const item: FloatingToolbarItem = { id: 'test', icon: 'test', label: 'Test', disabled: true };

      component.onItemClick(item);

      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
    });
  });

  describe('Item Classes', () => {
    it('should return correct item classes for an active item', () => {
      const item: FloatingToolbarItem = { id: 'layers', icon: 'layers', label: 'Layers', active: true };
      const classes = component.getItemClasses(item);
      expect(classes).toContain('toolbar-item');
      expect(classes).toContain('active');
    });

    it('should return correct item classes for a disabled item', () => {
      const item: FloatingToolbarItem = { id: 'test', icon: 'test', label: 'Test', disabled: true };
      const classes = component.getItemClasses(item);
      expect(classes).toContain('toolbar-item');
      expect(classes).toContain('disabled');
    });

    it('should return correct item classes for an item with divider', () => {
      const item: FloatingToolbarItem = { id: 'divider', icon: 'divider', label: 'Divider', divider: true };
      const classes = component.getItemClasses(item);
      expect(classes).toContain('toolbar-item');
      expect(classes).toContain('has-divider');
    });

    it('should return correct item classes for a filters item with badge', () => {
      const item: FloatingToolbarItem = { id: 'filters', icon: 'filters', label: 'Filters', badge: 5 };
      const classes = component.getItemClasses(item);
      expect(classes).toContain('toolbar-item');
      expect(classes).toContain('filter-has-active');
    });

    it('should not include filter-has-active class when badge is 0', () => {
      const item: FloatingToolbarItem = { id: 'filters', icon: 'filters', label: 'Filters', badge: 0 };
      const classes = component.getItemClasses(item);
      expect(classes).not.toContain('filter-has-active');
    });

    it('should not include filter-has-active class when badge is undefined', () => {
      const item: FloatingToolbarItem = { id: 'filters', icon: 'filters', label: 'Filters' };
      const classes = component.getItemClasses(item);
      expect(classes).not.toContain('filter-has-active');
    });

    it('should handle multiple flags at once', () => {
      const item: FloatingToolbarItem = {
        id: 'complex',
        icon: 'complex',
        label: 'Complex',
        active: true,
        disabled: true,
        divider: true,
      };
      const classes = component.getItemClasses(item);
      expect(classes).toContain('toolbar-item');
      expect(classes).toContain('active');
      expect(classes).toContain('disabled');
      expect(classes).toContain('has-divider');
    });

    it('should return only toolbar-item class for a basic item', () => {
      const item: FloatingToolbarItem = { id: 'basic', icon: 'basic', label: 'Basic' };
      const classes = component.getItemClasses(item);
      expect(classes).toBe('toolbar-item');
    });
  });

  describe('Keyboard Navigation', () => {
    it('should handle keyboard Enter to trigger item click', () => {
      const spy = jest.spyOn(component.itemClick, 'emit');
      const item: FloatingToolbarItem = { id: 'home', icon: 'home', label: 'Home' };
      const event = new KeyboardEvent('keydown', { key: 'Enter' });
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

      component.onKeyDown(event, item);

      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(spy).toHaveBeenCalledWith(item);
      spy.mockRestore();
      preventDefaultSpy.mockRestore();
    });

    it('should handle keyboard Space to trigger item click', () => {
      const spy = jest.spyOn(component.itemClick, 'emit');
      const item: FloatingToolbarItem = { id: 'home', icon: 'home', label: 'Home' };
      const event = new KeyboardEvent('keydown', { key: ' ' });
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

      component.onKeyDown(event, item);

      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(spy).toHaveBeenCalledWith(item);
      spy.mockRestore();
      preventDefaultSpy.mockRestore();
    });

    it('should not prevent default for non-trigger keys', () => {
      const spy = jest.spyOn(component.itemClick, 'emit');
      const item: FloatingToolbarItem = { id: 'home', icon: 'home', label: 'Home' };
      const event = new KeyboardEvent('keydown', { key: 'a' });
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

      component.onKeyDown(event, item);

      expect(preventDefaultSpy).not.toHaveBeenCalled();
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
      preventDefaultSpy.mockRestore();
    });

    it('should not emit itemClick for disabled item on Enter key', () => {
      const spy = jest.spyOn(component.itemClick, 'emit');
      const item: FloatingToolbarItem = { id: 'disabled', icon: 'disabled', label: 'Disabled', disabled: true };
      const event = new KeyboardEvent('keydown', { key: 'Enter' });
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

      component.onKeyDown(event, item);

      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
      preventDefaultSpy.mockRestore();
    });

    it('should not emit itemClick for disabled item on Space key', () => {
      const spy = jest.spyOn(component.itemClick, 'emit');
      const item: FloatingToolbarItem = { id: 'disabled', icon: 'disabled', label: 'Disabled', disabled: true };
      const event = new KeyboardEvent('keydown', { key: ' ' });
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

      component.onKeyDown(event, item);

      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(spy).not.toHaveBeenCalled();
      spy.mockRestore();
      preventDefaultSpy.mockRestore();
    });
  });

  describe('Lifecycle Hooks', () => {
    it('should initialize mobile detection on init', () => {
      expect(window.matchMedia).toHaveBeenCalledWith(`(max-width: ${MOBILE_BREAKPOINT}px)`);
    });

    it('should set isMobileViewport based on media query matches', () => {
      const mockMediaQuery = {
        matches: true,
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
      } as unknown as MediaQueryList;

      (window.matchMedia as jest.Mock).mockReturnValue(mockMediaQuery);

      component.ngOnInit();

      expect(component.isMobileViewport()).toBe(true);
    });

    it('should update isMobileViewport on media query change', () => {
      let mediaQueryChangeHandler: ((e: MediaQueryListEvent) => void) | null = null;
      const mockMediaQuery = {
        matches: false,
        addEventListener: (event: string, handler: (e: MediaQueryListEvent) => void) => {
          if (event === 'change') {
            mediaQueryChangeHandler = handler;
          }
        },
        removeEventListener: jest.fn(),
      } as unknown as MediaQueryList;

      (window.matchMedia as jest.Mock).mockReturnValue(mockMediaQuery);

      component.ngOnInit();
      expect(component.isMobileViewport()).toBe(false);

      // Simulate media query change event
      const changeEvent = new MouseEvent('change') as unknown as MediaQueryListEvent;
      Object.defineProperty(changeEvent, 'matches', { value: true });
      if (mediaQueryChangeHandler) {
        mediaQueryChangeHandler(changeEvent);
      }

      expect(component.isMobileViewport()).toBe(true);
    });

    it('should remove media query listener on destroy', () => {
      const mockRemoveEventListener = jest.fn();
      const mockMediaQuery = {
        matches: false,
        addEventListener: jest.fn(),
        removeEventListener: mockRemoveEventListener,
      } as unknown as MediaQueryList;

      (window.matchMedia as jest.Mock).mockReturnValue(mockMediaQuery);

      component.ngOnInit();
      component.ngOnDestroy();

      expect(mockRemoveEventListener).toHaveBeenCalledWith('change', expect.any(Function));
    });

    it('should handle ngOnDestroy safely when mediaQuery is null', () => {
      const component2 = fixture.componentInstance;

      expect(() => {
        component2.ngOnDestroy();
      }).not.toThrow();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty items array', () => {
      fixture.componentRef.setInput('items', []);
      fixture.detectChanges();

      expect(component.items()).toEqual([]);
    });

    it('should handle different variant values', () => {
      const variants: Array<'white' | 'light-gray' | 'light-blue' | 'blue' | 'gray'> = [
        'white',
        'light-gray',
        'light-blue',
        'blue',
        'gray',
      ];

      variants.forEach((variant) => {
        fixture.componentRef.setInput('variant', variant);
        fixture.detectChanges();
        const classes = component.toolbarClasses();
        expect(classes).toContain(`variant-${variant}`);
      });
    });

    it('should handle all alignment options', () => {
      const alignments: Array<'start' | 'center' | 'end'> = ['start', 'center', 'end'];

      alignments.forEach((alignment) => {
        fixture.componentRef.setInput('alignment', alignment);
        fixture.detectChanges();
        const classes = component.toolbarClasses();
        expect(classes).toContain(`align-${alignment}`);
      });
    });

    it('should handle all dock positions with alignment', () => {
      const dockPositions: Array<'left' | 'right' | 'top' | 'bottom'> = ['left', 'right', 'top', 'bottom'];

      dockPositions.forEach((position) => {
        fixture.componentRef.setInput('dockPosition', position);
        fixture.detectChanges();
        const classes = component.toolbarClasses();
        expect(classes).toContain(`dock-${position}`);
      });
    });
  });
});
