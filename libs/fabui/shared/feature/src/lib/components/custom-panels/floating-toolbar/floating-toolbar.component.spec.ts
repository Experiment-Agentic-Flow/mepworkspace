import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FloatingToolbarItem } from '../component-interfaces';
import { ModusWcFloatingToolbarComponent, MOBILE_BREAKPOINT } from './floating-toolbar.component';

describe('ModusWcFloatingToolbarComponent', () => {
  let component: ModusWcFloatingToolbarComponent;
  let fixture: ComponentFixture<ModusWcFloatingToolbarComponent>;

  const mockItems: FloatingToolbarItem[] = [
    { id: 'item1', icon: 'home', label: 'Home', tooltip: 'Go to home' },
    { id: 'item2', icon: 'settings', label: 'Settings', disabled: false },
    { id: 'item3', icon: 'help', label: 'Help', active: true },
    { id: 'filters', icon: 'filter', label: 'Filters', badge: 2 },
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcFloatingToolbarComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcFloatingToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should re-export the mobile breakpoint constant', () => {
    expect(MOBILE_BREAKPOINT).toBe(768);
  });

  describe('Input Signals', () => {
    it('should have default values for all inputs', () => {
      expect(component.items()).toEqual([]);
      expect(component.position()).toBe('top-left');
      expect(component.orientation()).toBe('horizontal');
      expect(component.offsetX()).toBe(8);
      expect(component.offsetY()).toBe(16);
      expect(component.customX()).toBeNull();
      expect(component.customY()).toBeNull();
      expect(component.draggable()).toBe(false);
      expect(component.compact()).toBe(false);
      expect(component.showLabels()).toBe(false);
      expect(component.rounded()).toBe(true);
      expect(component.elevated()).toBe(true);
      expect(component.docked()).toBe(false);
      expect(component.variant()).toBe('white');
      expect(component.ariaLabel()).toBe('Floating toolbar');
      expect(component.fabMode()).toBe(false);
      expect(component.fabPosition()).toBe('bottom-right');
      expect(component.fabOffset()).toBe(16);
      expect(component.fabExpanded()).toBe(true);
    });
  });

  describe('toolbarClasses computed signal', () => {
    it('should return base class', () => {
      const classes = component.toolbarClasses();
      expect(classes).toContain('floating-toolbar');
    });

    it('should include position class for standard mode', () => {
      fixture.componentRef.setInput('position', 'top-right');
      fixture.detectChanges();
      const classes = component.toolbarClasses();
      expect(classes).toContain('position-top-right');
    });

    it('should include orientation class for standard mode', () => {
      fixture.componentRef.setInput('orientation', 'vertical');
      fixture.detectChanges();
      const classes = component.toolbarClasses();
      expect(classes).toContain('orientation-vertical');
    });

    it('should include compact class when compact is true', () => {
      fixture.componentRef.setInput('compact', true);
      fixture.detectChanges();
      const classes = component.toolbarClasses();
      expect(classes).toContain('compact');
    });

    it('should include with-labels class when showLabels is true', () => {
      fixture.componentRef.setInput('showLabels', true);
      fixture.detectChanges();
      const classes = component.toolbarClasses();
      expect(classes).toContain('with-labels');
    });

    it('should include rounded class when rounded is true', () => {
      fixture.componentRef.setInput('rounded', true);
      fixture.detectChanges();
      const classes = component.toolbarClasses();
      expect(classes).toContain('rounded');
    });

    it('should include elevated class when elevated is true', () => {
      fixture.componentRef.setInput('elevated', true);
      fixture.detectChanges();
      const classes = component.toolbarClasses();
      expect(classes).toContain('elevated');
    });

    it('should include docked class when docked is true', () => {
      fixture.componentRef.setInput('docked', true);
      fixture.detectChanges();
      const classes = component.toolbarClasses();
      expect(classes).toContain('docked');
    });

    it('should include draggable class when draggable is true', () => {
      fixture.componentRef.setInput('draggable', true);
      fixture.detectChanges();
      const classes = component.toolbarClasses();
      expect(classes).toContain('draggable');
    });

    it('should include variant class', () => {
      fixture.componentRef.setInput('variant', 'light-gray');
      fixture.detectChanges();
      const classes = component.toolbarClasses();
      expect(classes).toContain('variant-light-gray');
    });

    describe('FAB mode', () => {
      beforeEach(() => {
        fixture.componentRef.setInput('fabMode', true);
        fixture.detectChanges();
      });

      it('should include fab-mode class', () => {
        const classes = component.toolbarClasses();
        expect(classes).toContain('fab-mode');
      });

      it('should include fab position class', () => {
        fixture.componentRef.setInput('fabPosition', 'bottom-left');
        fixture.detectChanges();
        const classes = component.toolbarClasses();
        expect(classes).toContain('fab-bottom-left');
      });

      it('should include fab-collapsed class when not expanded', () => {
        fixture.componentRef.setInput('fabExpanded', false);
        fixture.detectChanges();
        const classes = component.toolbarClasses();
        expect(classes).toContain('fab-collapsed');
      });

      it('should always include compact, rounded, and elevated in FAB mode', () => {
        const classes = component.toolbarClasses();
        expect(classes).toContain('compact');
        expect(classes).toContain('rounded');
        expect(classes).toContain('elevated');
      });

      it('should use horizontal orientation for bottom FAB positions', () => {
        fixture.componentRef.setInput('fabPosition', 'bottom-right');
        fixture.detectChanges();
        let classes = component.toolbarClasses();
        expect(classes).toContain('orientation-horizontal');

        fixture.componentRef.setInput('fabPosition', 'bottom-left');
        fixture.detectChanges();
        classes = component.toolbarClasses();
        expect(classes).toContain('orientation-horizontal');
      });

      it('should use vertical orientation for side FAB positions', () => {
        fixture.componentRef.setInput('fabPosition', 'top-right');
        fixture.detectChanges();
        let classes = component.toolbarClasses();
        expect(classes).toContain('orientation-vertical');

        fixture.componentRef.setInput('fabPosition', 'top-left');
        fixture.detectChanges();
        classes = component.toolbarClasses();
        expect(classes).toContain('orientation-vertical');
      });
    });
  });

  describe('toolbarStyles computed signal', () => {
    it('should return position styles for top-left', () => {
      fixture.componentRef.setInput('position', 'top-left');
      fixture.componentRef.setInput('offsetX', 10);
      fixture.componentRef.setInput('offsetY', 20);
      fixture.detectChanges();
      const styles = component.toolbarStyles();
      expect(styles['top']).toBe('20px');
      expect(styles['left']).toBe('10px');
    });

    it('should return position styles for top-center with transform', () => {
      fixture.componentRef.setInput('position', 'top-center');
      fixture.componentRef.setInput('offsetY', 20);
      fixture.detectChanges();
      const styles = component.toolbarStyles();
      expect(styles['top']).toBe('20px');
      expect(styles['left']).toBe('50%');
      expect(styles['transform']).toBe('translateX(-50%)');
    });

    it('should return position styles for top-right', () => {
      fixture.componentRef.setInput('position', 'top-right');
      fixture.componentRef.setInput('offsetX', 10);
      fixture.componentRef.setInput('offsetY', 20);
      fixture.detectChanges();
      const styles = component.toolbarStyles();
      expect(styles['top']).toBe('20px');
      expect(styles['right']).toBe('10px');
    });

    it('should return position styles for bottom-left', () => {
      fixture.componentRef.setInput('position', 'bottom-left');
      fixture.componentRef.setInput('offsetX', 10);
      fixture.componentRef.setInput('offsetY', 20);
      fixture.detectChanges();
      const styles = component.toolbarStyles();
      expect(styles['bottom']).toBe('20px');
      expect(styles['left']).toBe('10px');
    });

    it('should return position styles for bottom-center with transform', () => {
      fixture.componentRef.setInput('position', 'bottom-center');
      fixture.componentRef.setInput('offsetY', 20);
      fixture.detectChanges();
      const styles = component.toolbarStyles();
      expect(styles['bottom']).toBe('20px');
      expect(styles['left']).toBe('50%');
      expect(styles['transform']).toBe('translateX(-50%)');
    });

    it('should return position styles for bottom-right', () => {
      fixture.componentRef.setInput('position', 'bottom-right');
      fixture.componentRef.setInput('offsetX', 10);
      fixture.componentRef.setInput('offsetY', 20);
      fixture.detectChanges();
      const styles = component.toolbarStyles();
      expect(styles['bottom']).toBe('20px');
      expect(styles['right']).toBe('10px');
    });

    it('should return position styles for left-center with transform', () => {
      fixture.componentRef.setInput('position', 'left-center');
      fixture.componentRef.setInput('offsetX', 10);
      fixture.detectChanges();
      const styles = component.toolbarStyles();
      expect(styles['left']).toBe('10px');
      expect(styles['top']).toBe('50%');
      expect(styles['transform']).toBe('translateY(-50%)');
    });

    it('should return position styles for right-center with transform', () => {
      fixture.componentRef.setInput('position', 'right-center');
      fixture.componentRef.setInput('offsetX', 10);
      fixture.detectChanges();
      const styles = component.toolbarStyles();
      expect(styles['right']).toBe('10px');
      expect(styles['top']).toBe('50%');
      expect(styles['transform']).toBe('translateY(-50%)');
    });

    it('should handle custom position with both X and Y', () => {
      fixture.componentRef.setInput('position', 'custom');
      fixture.componentRef.setInput('customX', 100);
      fixture.componentRef.setInput('customY', 200);
      fixture.detectChanges();
      const styles = component.toolbarStyles();
      expect(styles['left']).toBe('100px');
      expect(styles['top']).toBe('200px');
    });

    it('should handle custom position with only X (auto-center vertically)', () => {
      fixture.componentRef.setInput('position', 'custom');
      fixture.componentRef.setInput('customX', 100);
      fixture.componentRef.setInput('customY', null);
      fixture.detectChanges();
      const styles = component.toolbarStyles();
      expect(styles['left']).toBe('100px');
      expect(styles['top']).toBe('50%');
      expect(styles['transform']).toBe('translateY(-50%)');
    });

    it('should use drag position when draggable and position changed', () => {
      fixture.componentRef.setInput('draggable', true);
      fixture.detectChanges();
      component.currentX.set(150);
      component.currentY.set(250);
      const styles = component.toolbarStyles();
      expect(styles['left']).toBe('150px');
      expect(styles['top']).toBe('250px');
      expect(styles['right']).toBe('auto');
      expect(styles['bottom']).toBe('auto');
    });

    describe('FAB mode styles', () => {
      it('should return fixed position styles for bottom-right FAB', () => {
        fixture.componentRef.setInput('fabMode', true);
        fixture.componentRef.setInput('fabPosition', 'bottom-right');
        fixture.componentRef.setInput('fabOffset', 24);
        fixture.detectChanges();
        const styles = component.toolbarStyles();
        expect(styles['position']).toBe('fixed');
        expect(styles['bottom']).toContain('24px');
        expect(styles['right']).toBe('24px');
        expect(styles['left']).toBe('auto');
        expect(styles['top']).toBe('auto');
      });

      it('should return fixed position styles for bottom-left FAB', () => {
        fixture.componentRef.setInput('fabMode', true);
        fixture.componentRef.setInput('fabPosition', 'bottom-left');
        fixture.componentRef.setInput('fabOffset', 24);
        fixture.detectChanges();
        const styles = component.toolbarStyles();
        expect(styles['position']).toBe('fixed');
        expect(styles['bottom']).toContain('24px');
        expect(styles['left']).toBe('24px');
        expect(styles['right']).toBe('auto');
        expect(styles['top']).toBe('auto');
      });

      it('should return fixed position styles for top-right FAB', () => {
        fixture.componentRef.setInput('fabMode', true);
        fixture.componentRef.setInput('fabPosition', 'top-right');
        fixture.componentRef.setInput('fabOffset', 24);
        fixture.detectChanges();
        const styles = component.toolbarStyles();
        expect(styles['position']).toBe('fixed');
        expect(styles['top']).toContain('24px');
        expect(styles['right']).toBe('24px');
        expect(styles['left']).toBe('auto');
        expect(styles['bottom']).toBe('auto');
      });

      it('should return fixed position styles for top-left FAB', () => {
        fixture.componentRef.setInput('fabMode', true);
        fixture.componentRef.setInput('fabPosition', 'top-left');
        fixture.componentRef.setInput('fabOffset', 24);
        fixture.detectChanges();
        const styles = component.toolbarStyles();
        expect(styles['position']).toBe('fixed');
        expect(styles['top']).toContain('24px');
        expect(styles['left']).toBe('24px');
        expect(styles['right']).toBe('auto');
        expect(styles['bottom']).toBe('auto');
      });
    });
  });

  describe('ngOnInit', () => {
    it('should initialize currentX and currentY when custom position is provided', () => {
      const testComponent = TestBed.createComponent(ModusWcFloatingToolbarComponent);
      testComponent.componentRef.setInput('position', 'custom');
      testComponent.componentRef.setInput('customX', 100);
      testComponent.componentRef.setInput('customY', 200);
      testComponent.detectChanges();

      testComponent.componentInstance.ngOnInit();

      expect(testComponent.componentInstance.currentX()).toBe(100);
      expect(testComponent.componentInstance.currentY()).toBe(200);
    });

    it('should not initialize currentX/Y when position is not custom', () => {
      const testComponent = TestBed.createComponent(ModusWcFloatingToolbarComponent);
      testComponent.componentRef.setInput('position', 'top-left');
      testComponent.detectChanges();

      testComponent.componentInstance.ngOnInit();

      expect(testComponent.componentInstance.currentX()).toBe(0);
      expect(testComponent.componentInstance.currentY()).toBe(0);
    });
  });

  describe('onItemClick', () => {
    it('should emit itemClick event when item is clicked and not disabled', () => {
      const testItem: FloatingToolbarItem = mockItems[0];
      const emitSpy = jest.spyOn(component.itemClick, 'emit');

      component.onItemClick(testItem);

      expect(emitSpy).toHaveBeenCalledWith(testItem);
    });

    it('should not emit itemClick event when item is disabled', () => {
      const disabledItem: FloatingToolbarItem = {
        id: 'disabled',
        icon: 'test',
        label: 'Disabled',
        disabled: true,
      };
      const emitSpy = jest.spyOn(component.itemClick, 'emit');

      component.onItemClick(disabledItem);

      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('getItemClasses', () => {
    it('should return base toolbar-item class', () => {
      const item: FloatingToolbarItem = { id: 'test', icon: 'home', label: 'Test' };
      const classes = component.getItemClasses(item);
      expect(classes).toContain('toolbar-item');
    });

    it('should include active class when item is active', () => {
      const item: FloatingToolbarItem = { id: 'test', icon: 'home', label: 'Test', active: true };
      const classes = component.getItemClasses(item);
      expect(classes).toContain('active');
    });

    it('should include disabled class when item is disabled', () => {
      const item: FloatingToolbarItem = { id: 'test', icon: 'home', label: 'Test', disabled: true };
      const classes = component.getItemClasses(item);
      expect(classes).toContain('disabled');
    });

    it('should include has-divider class when item has divider', () => {
      const item: FloatingToolbarItem = { id: 'test', icon: 'home', label: 'Test', divider: true };
      const classes = component.getItemClasses(item);
      expect(classes).toContain('has-divider');
    });

    it('should include filter-has-active class for filters item with badge > 0', () => {
      const item: FloatingToolbarItem = { id: 'filters', icon: 'filter', label: 'Filters', badge: 3 };
      const classes = component.getItemClasses(item);
      expect(classes).toContain('filter-has-active');
    });

    it('should not include filter-has-active class for filters item with badge = 0', () => {
      const item: FloatingToolbarItem = { id: 'filters', icon: 'filter', label: 'Filters', badge: 0 };
      const classes = component.getItemClasses(item);
      expect(classes).not.toContain('filter-has-active');
    });

    it('should not include filter-has-active class for non-filters item', () => {
      const item: FloatingToolbarItem = { id: 'other', icon: 'home', label: 'Other', badge: 5 };
      const classes = component.getItemClasses(item);
      expect(classes).not.toContain('filter-has-active');
    });
  });

  describe('Drag functionality', () => {
    let mockMouseEvent: MouseEvent;

    beforeEach(() => {
      fixture.componentRef.setInput('draggable', true);
      fixture.detectChanges();

      mockMouseEvent = new MouseEvent('mousedown', {
        clientX: 100,
        clientY: 100,
        bubbles: true,
        cancelable: true,
      });
    });

    it('should not start dragging when draggable is false', () => {
      fixture.componentRef.setInput('draggable', false);
      fixture.detectChanges();

      component.onDragStart(mockMouseEvent);

      expect(component['isDragging']).toBe(false);
    });

    it('should not start dragging when clicking on a toolbar item', () => {
      const mockElement = document.createElement('div');
      mockElement.classList.add('toolbar-item');

      const mockTarget = document.createElement('span');
      jest.spyOn(mockMouseEvent, 'target', 'get').mockReturnValue(mockTarget);
      jest.spyOn(mockTarget, 'closest').mockReturnValue(mockElement);

      component.onDragStart(mockMouseEvent);

      expect(component['isDragging']).toBe(false);
    });

    it('should not update position during mouse move if not dragging', () => {
      const moveEvent = new MouseEvent('mousemove', { clientX: 150, clientY: 175 });

      // Ensure we're not dragging
      expect(component['isDragging']).toBe(false);

      component['onMouseMove'](moveEvent);

      // Position should remain unchanged
      expect(component.currentX()).toBe(0);
      expect(component.currentY()).toBe(0);
    });

    it('should start dragging and prevent default event', () => {
      const preventDefaultSpy = jest.spyOn(mockMouseEvent, 'preventDefault');
      const stopPropagationSpy = jest.spyOn(mockMouseEvent, 'stopPropagation');

      const mockToolbar = document.createElement('div');
      mockToolbar.classList.add('floating-toolbar');
      Object.defineProperty(mockToolbar, 'getBoundingClientRect', {
        value: jest.fn(() => ({
          left: 50,
          top: 75,
          right: 0,
          bottom: 0,
          width: 0,
          height: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        })),
      });

      const mockDiv = document.createElement('div');
      jest.spyOn(mockMouseEvent, 'target', 'get').mockReturnValue(mockDiv);
      let closestCallCount = 0;
      jest.spyOn(mockDiv, 'closest').mockImplementation((selector: string) => {
        closestCallCount++;
        // First call checks for .toolbar-item (should return null)
        // Second call gets .floating-toolbar (should return mockToolbar)
        return closestCallCount === 1 ? null : mockToolbar;
      });

      component.onDragStart(mockMouseEvent);

      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(stopPropagationSpy).toHaveBeenCalled();
      expect(component['isDragging']).toBe(true);
      expect(component['dragStartX']).toBe(100);
      expect(component['dragStartY']).toBe(100);
      expect(component['initialX']).toBe(50);
      expect(component['initialY']).toBe(75);

      // Cleanup
      component['stopDrag']();
    });

    it('should add event listeners and update cursor on drag start', () => {
      const addEventListenerSpy = jest.spyOn(document, 'addEventListener');

      const mockToolbar = document.createElement('div');
      mockToolbar.classList.add('floating-toolbar');
      Object.defineProperty(mockToolbar, 'getBoundingClientRect', {
        value: jest.fn(() => ({
          left: 0,
          top: 0,
          right: 0,
          bottom: 0,
          width: 0,
          height: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        })),
      });

      const mockDiv = document.createElement('div');
      jest.spyOn(mockMouseEvent, 'target', 'get').mockReturnValue(mockDiv);
      let closestCallCount = 0;
      jest.spyOn(mockDiv, 'closest').mockImplementation((selector: string) => {
        closestCallCount++;
        return closestCallCount === 1 ? null : mockToolbar;
      });

      component.onDragStart(mockMouseEvent);

      expect(addEventListenerSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
      expect(addEventListenerSpy).toHaveBeenCalledWith('mouseup', expect.any(Function));
      expect(document.body.style.userSelect).toBe('none');
      expect(document.body.style.cursor).toBe('grabbing');

      // Cleanup
      component['stopDrag']();
    });

    it('should update position during mouse move', () => {
      // Start drag
      const mockToolbar = document.createElement('div');
      mockToolbar.classList.add('floating-toolbar');
      Object.defineProperty(mockToolbar, 'getBoundingClientRect', {
        value: jest.fn(() => ({
          left: 50,
          top: 75,
          right: 0,
          bottom: 0,
          width: 0,
          height: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        })),
      });
      const mockDiv = document.createElement('div');
      jest.spyOn(mockMouseEvent, 'target', 'get').mockReturnValue(mockDiv);
      let closestCallCount = 0;
      jest.spyOn(mockDiv, 'closest').mockImplementation((selector: string) => {
        closestCallCount++;
        return closestCallCount === 1 ? null : mockToolbar;
      });

      component.onDragStart(mockMouseEvent);

      // Simulate mouse move
      const moveEvent = new MouseEvent('mousemove', { clientX: 150, clientY: 175 });
      component['onMouseMove'](moveEvent);

      expect(component.currentX()).toBe(100); // 50 + (150 - 100)
      expect(component.currentY()).toBe(150); // 75 + (175 - 100)

      // Cleanup
      component['stopDrag']();
    });

    it('should constrain position to viewport bounds', () => {
      // Mock window dimensions
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1000 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 800 });

      const mockToolbar = document.createElement('div');
      mockToolbar.classList.add('floating-toolbar');
      Object.defineProperty(mockToolbar, 'getBoundingClientRect', {
        value: jest.fn(() => ({
          left: 0,
          top: 0,
          right: 0,
          bottom: 0,
          width: 0,
          height: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        })),
      });
      const mockDiv = document.createElement('div');
      jest.spyOn(mockMouseEvent, 'target', 'get').mockReturnValue(mockDiv);
      let closestCallCount = 0;
      jest.spyOn(mockDiv, 'closest').mockImplementation((selector: string) => {
        closestCallCount++;
        return closestCallCount === 1 ? null : mockToolbar;
      });

      component.onDragStart(mockMouseEvent);

      // Try to move beyond max bounds
      const moveEvent = new MouseEvent('mousemove', { clientX: 2000, clientY: 2000 });
      component['onMouseMove'](moveEvent);

      expect(component.currentX()).toBe(950); // maxX = 1000 - 50
      expect(component.currentY()).toBe(750); // maxY = 800 - 50

      // Cleanup
      component['stopDrag']();
    });

    it('should emit positionChange on mouse up', () => {
      const emitSpy = jest.spyOn(component.positionChange, 'emit');
      const mockToolbar = document.createElement('div');
      mockToolbar.classList.add('floating-toolbar');
      Object.defineProperty(mockToolbar, 'getBoundingClientRect', {
        value: jest.fn(() => ({
          left: 50,
          top: 75,
          right: 0,
          bottom: 0,
          width: 0,
          height: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        })),
      });
      const mockDiv = document.createElement('div');
      jest.spyOn(mockMouseEvent, 'target', 'get').mockReturnValue(mockDiv);
      let closestCallCount = 0;
      jest.spyOn(mockDiv, 'closest').mockImplementation((selector: string) => {
        closestCallCount++;
        return closestCallCount === 1 ? null : mockToolbar;
      });

      component.onDragStart(mockMouseEvent);

      const moveEvent = new MouseEvent('mousemove', { clientX: 150, clientY: 175 });
      component['onMouseMove'](moveEvent);

      component['onMouseUp']();

      expect(emitSpy).toHaveBeenCalledWith({ x: 100, y: 150 });
    });

    it('should cleanup event listeners on mouse up', () => {
      const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');
      const mockToolbar = document.createElement('div');
      mockToolbar.classList.add('floating-toolbar');
      Object.defineProperty(mockToolbar, 'getBoundingClientRect', {
        value: jest.fn(() => ({
          left: 0,
          top: 0,
          right: 0,
          bottom: 0,
          width: 0,
          height: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        })),
      });
      const mockDiv = document.createElement('div');
      jest.spyOn(mockMouseEvent, 'target', 'get').mockReturnValue(mockDiv);
      let closestCallCount = 0;
      jest.spyOn(mockDiv, 'closest').mockImplementation((selector: string) => {
        closestCallCount++;
        return closestCallCount === 1 ? null : mockToolbar;
      });

      component.onDragStart(mockMouseEvent);
      component['onMouseUp']();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
      expect(removeEventListenerSpy).toHaveBeenCalledWith('mouseup', expect.any(Function));
      expect(document.body.style.userSelect).toBe('');
      expect(document.body.style.cursor).toBe('');
      expect(component['isDragging']).toBe(false);
    });

    it('should not emit positionChange on mouse up if position unchanged', () => {
      const emitSpy = jest.spyOn(component.positionChange, 'emit');
      const mockToolbar = document.createElement('div');
      mockToolbar.classList.add('floating-toolbar');
      Object.defineProperty(mockToolbar, 'getBoundingClientRect', {
        value: jest.fn(() => ({
          left: 0,
          top: 0,
          right: 0,
          bottom: 0,
          width: 0,
          height: 0,
          x: 0,
          y: 0,
          toJSON: () => ({}),
        })),
      });
      const mockDiv = document.createElement('div');
      jest.spyOn(mockMouseEvent, 'target', 'get').mockReturnValue(mockDiv);
      let closestCallCount = 0;
      jest.spyOn(mockDiv, 'closest').mockImplementation((selector: string) => {
        closestCallCount++;
        return closestCallCount === 1 ? null : mockToolbar;
      });

      component.onDragStart(mockMouseEvent);
      // Don't move, just mouse up
      component['onMouseUp']();

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should call stopDrag multiple times safely', () => {
      // First call
      component['stopDrag']();
      expect(component['isDragging']).toBe(false);

      // Second call should not throw
      expect(() => component['stopDrag']()).not.toThrow();
    });
  });

  describe('ngOnDestroy', () => {
    it('should call stopDrag to cleanup event listeners', () => {
      const stopDragSpy = jest.spyOn(component as any, 'stopDrag');

      component.ngOnDestroy();

      expect(stopDragSpy).toHaveBeenCalled();
    });
  });

  describe('Keyboard navigation', () => {
    it('should trigger onItemClick when Enter key is pressed', () => {
      const testItem: FloatingToolbarItem = mockItems[0];
      const onItemClickSpy = jest.spyOn(component, 'onItemClick');
      const event = new KeyboardEvent('keydown', { key: 'Enter' });
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

      component.onKeyDown(event, testItem);

      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(onItemClickSpy).toHaveBeenCalledWith(testItem);
    });

    it('should trigger onItemClick when Space key is pressed', () => {
      const testItem: FloatingToolbarItem = mockItems[0];
      const onItemClickSpy = jest.spyOn(component, 'onItemClick');
      const event = new KeyboardEvent('keydown', { key: ' ' });
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

      component.onKeyDown(event, testItem);

      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(onItemClickSpy).toHaveBeenCalledWith(testItem);
    });

    it('should not trigger onItemClick for other keys', () => {
      const testItem: FloatingToolbarItem = mockItems[0];
      const onItemClickSpy = jest.spyOn(component, 'onItemClick');
      const event = new KeyboardEvent('keydown', { key: 'Tab' });
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');

      component.onKeyDown(event, testItem);

      expect(preventDefaultSpy).not.toHaveBeenCalled();
      expect(onItemClickSpy).not.toHaveBeenCalled();
    });
  });

  describe('Internal state signals', () => {
    it('should have currentX and currentY signals initialized to 0', () => {
      expect(component.currentX()).toBe(0);
      expect(component.currentY()).toBe(0);
    });

    it('should allow updating currentX and currentY', () => {
      component.currentX.set(100);
      component.currentY.set(200);

      expect(component.currentX()).toBe(100);
      expect(component.currentY()).toBe(200);
    });
  });
});
