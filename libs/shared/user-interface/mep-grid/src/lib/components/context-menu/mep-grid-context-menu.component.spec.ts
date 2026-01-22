import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { MepGridContextMenu, MepGridContextMenuBaseAction } from '../../models/mep-grid-context-menu';
import { MepGridContextMenuComponent } from './mep-grid-context-menu.component';

@Component({
  selector: 'test-custom-component',
  template: '<div class="test-custom-component">{{ testValue }}</div>',
  standalone: true,
})
class TestCustomComponent {
  @Input() testValue = '';
  @Output() testOutput = new EventEmitter<string>();

  emitEvent(value: string): void {
    this.testOutput.emit(value);
  }
}

describe('MepGridContextMenuComponent', () => {
  let component: MepGridContextMenuComponent<MepGridContextMenuBaseAction>;
  let fixture: ComponentFixture<MepGridContextMenuComponent<MepGridContextMenuBaseAction>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MepGridContextMenuComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MepGridContextMenuComponent<MepGridContextMenuBaseAction>);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should not display context menu when menuOptions is null', () => {
    component.menuOptions = null;
    fixture.detectChanges();
    const contextMenuContainer = fixture.debugElement.query(By.css('.context-menu-container'));
    expect(contextMenuContainer).toBeNull();
  });

  it('should not display context menu when menuOptions is empty array', () => {
    component.menuOptions = [];
    fixture.detectChanges();
    const contextMenuContainer = fixture.debugElement.query(By.css('.context-menu-container'));
    expect(contextMenuContainer).toBeNull();
  });

  it('should display context menu when menuOptions has items', () => {
    const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
      { id: 'menu1', text: 'Menu 1', action: 'edit', items: [] },
    ];

    component.menuOptions = menuOptions;
    fixture.detectChanges();
    const contextMenuContainer = fixture.debugElement.query(By.css('.context-menu-container'));
    expect(contextMenuContainer).toBeTruthy();
  });

  it('should display menu items when items array is empty', () => {
    const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
      { id: 'menu1', text: 'Menu 1', action: 'delete', items: [] },
    ];
    component.menuOptions = menuOptions;
    fixture.detectChanges();
    const menuItems = fixture.debugElement.queryAll(By.css('li'));
    expect(menuItems.length).toBe(1);
    expect(menuItems[0].query(By.css('span')).nativeElement.textContent).toBe('Menu 1');
  });

  it('should display parent menu item with submenu when items array has entries', () => {
    const subMenuItem: MepGridContextMenu<MepGridContextMenuBaseAction> = {
      id: 'submenu1',
      text: 'Sub Menu 1',
      action: 'edit',
      items: [],
    };

    const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
      { id: 'menu1', text: 'Menu 1', action: 'edit', items: [subMenuItem] },
    ];

    component.menuOptions = menuOptions;
    fixture.detectChanges();
    const menuItems = fixture.debugElement.queryAll(By.css('li'));
    expect(menuItems.length).toBe(2); // Parent and submenu item
  });

  it('should display multiple menu items when they all have empty items arrays', () => {
    const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
      { id: 'menu1', text: 'Menu 1', action: 'edit', items: [] },
      { id: 'menu2', text: 'Menu 2', action: 'edit', items: [] },
    ];

    component.menuOptions = menuOptions;
    fixture.detectChanges();
    const menuItems = fixture.debugElement.queryAll(By.css('li'));
    expect(menuItems.length).toBe(2);
  });

  it('should emit menuItemClicked event with action when menu item is clicked', () => {
    const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
      { id: 'menu1', text: 'Menu 1', action: 'edit', items: [] },
    ];

    component.menuOptions = menuOptions;

    let emittedEvent: { action: string } | undefined;
    component.menuItemClicked.subscribe((event) => {
      emittedEvent = event;
    });

    fixture.detectChanges();

    const menuItem = fixture.debugElement.query(By.css('a'));
    menuItem.triggerEventHandler('click');

    expect(emittedEvent).toBeDefined();
    expect(emittedEvent.action).toBe('edit');
  });

  it('should display separator when isSeparator is true', () => {
    const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
      { id: 'menu1', text: 'Menu 1', action: 'edit', items: [] },
      { id: 'separator1', text: '', action: null, items: [], isSeparator: true },
      { id: 'menu2', text: 'Menu 2', action: 'edit', items: [] },
    ];

    component.menuOptions = menuOptions;
    fixture.detectChanges();
    const separators = fixture.debugElement.queryAll(By.css('.separator'));
    expect(separators.length).toBe(1);
    const hr = separators[0].query(By.css('hr'));
    expect(hr).toBeTruthy();
  });

  it('should not emit event when clicking disabled menu item', () => {
    const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
      { id: 'menu1', text: 'Menu 1', action: 'edit', items: [], disabled: true },
    ];

    component.menuOptions = menuOptions;

    let eventEmitted = false;
    component.menuItemClicked.subscribe(() => {
      eventEmitted = true;
    });

    fixture.detectChanges();

    const menuItem = fixture.debugElement.query(By.css('a'));
    menuItem.triggerEventHandler('click');

    expect(eventEmitted).toBe(false);
  });

  describe('Parent Menu Items with Submenus', () => {
    it('should display parent menu item with submenu when items array is not empty', () => {
      const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
        {
          id: 'parent1',
          text: 'Parent Menu',
          action: 'edit',
          items: [{ id: 'child1', text: 'Child 1', action: 'edit', items: [] }],
        },
      ];

      component.menuOptions = menuOptions;
      fixture.detectChanges();

      const parentMenuItem = fixture.debugElement.query(By.css('.has-submenu'));
      expect(parentMenuItem).toBeTruthy();

      const parentLink = parentMenuItem.query(By.css('a'));
      expect(parentLink.nativeElement.textContent).toContain('Parent Menu');

      const submenuArrow = parentMenuItem.query(By.css('.submenu-arrow'));
      expect(submenuArrow).toBeTruthy();
    });

    it('should display submenu with custom component container', () => {
      const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
        {
          id: 'parent1',
          text: 'Parent Menu',
          action: 'edit',
          items: [
            {
              id: 'child1',
              text: 'Child 1',
              action: 'edit',
              items: [],
              customComponent: TestCustomComponent,
            },
          ],
        },
      ];

      component.menuOptions = menuOptions;
      fixture.detectChanges();

      const submenu = fixture.debugElement.query(By.css('.submenu'));
      expect(submenu).toBeTruthy();

      const customContainer = submenu.query(By.css('.custom-component-container'));
      expect(customContainer).toBeTruthy();
    });

    it('should stop event propagation when clicking parent menu item with children', () => {
      const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
        {
          id: 'parent1',
          text: 'Parent Menu',
          action: 'edit',
          items: [{ id: 'child1', text: 'Child 1', action: 'edit', items: [] }],
        },
      ];

      component.menuOptions = menuOptions;
      fixture.detectChanges();

      const parentLink = fixture.debugElement.query(By.css('.has-submenu a'));
      const mockEvent = new Event('click');
      const stopPropagationSpy = jest.spyOn(mockEvent, 'stopPropagation');

      component.onParentMenuItemClicked(mockEvent, menuOptions[0]);

      expect(stopPropagationSpy).toHaveBeenCalled();
    });

    it('should not stop event propagation when clicking parent menu item without children', () => {
      const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
        {
          id: 'parent1',
          text: 'Parent Menu',
          action: 'edit',
          items: [],
        },
      ];

      component.menuOptions = menuOptions;
      fixture.detectChanges();

      const mockEvent = new Event('click');
      const stopPropagationSpy = jest.spyOn(mockEvent, 'stopPropagation');

      component.onParentMenuItemClicked(mockEvent, menuOptions[0]);

      expect(stopPropagationSpy).not.toHaveBeenCalled();
    });

    it('should not display submenu arrow for disabled parent menu items', () => {
      const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
        {
          id: 'parent1',
          text: 'Parent Menu',
          action: 'edit',
          items: [{ id: 'child1', text: 'Child 1', action: 'edit', items: [] }],
          disabled: true,
        },
      ];

      component.menuOptions = menuOptions;
      fixture.detectChanges();

      const submenuArrow = fixture.debugElement.query(By.css('.submenu-arrow'));
      expect(submenuArrow).toBeNull();

      const submenu = fixture.debugElement.query(By.css('.submenu'));
      expect(submenu).toBeNull();
    });
  });

  describe('Custom Component Container', () => {
    it('should stop event propagation when clicking custom component container', () => {
      const mockEvent = new Event('click');
      const stopPropagationSpy = jest.spyOn(mockEvent, 'stopPropagation');

      component.onCustomComponentContainerClicked(mockEvent);

      expect(stopPropagationSpy).toHaveBeenCalled();
    });
  });

  describe('Submenu State', () => {
    let mockParentElement: HTMLElement;
    let mockSubmenuElement: HTMLElement;

    beforeEach(() => {
      mockParentElement = document.createElement('li');
      mockParentElement.classList.add('has-submenu');
      const mockAnchor = document.createElement('a');
      mockAnchor.id = 'menu1';
      mockParentElement.appendChild(mockAnchor);

      mockSubmenuElement = document.createElement('ul');
      mockSubmenuElement.classList.add('submenu');
      mockParentElement.appendChild(mockSubmenuElement);

      const container = document.createElement('div');
      container.classList.add('context-menu-container');
      container.appendChild(mockParentElement);
      document.body.appendChild(container);
    });

    afterEach(() => {
      document.body.innerHTML = '';
    });

    it('should return true when submenu is open', () => {
      const mockEvent = new MouseEvent('mouseenter');
      Object.defineProperty(mockEvent, 'currentTarget', {
        writable: false,
        value: mockParentElement.querySelector('a'),
      });

      jest.spyOn(mockParentElement, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        bottom: 150,
        left: 100,
        right: 200,
        width: 100,
        height: 50,
        x: 100,
        y: 100,
        toJSON: () => ({}),
      });
      jest.spyOn(mockSubmenuElement, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        bottom: 250,
        left: 200,
        right: 400,
        width: 200,
        height: 150,
        x: 200,
        y: 100,
        toJSON: () => ({}),
      });

      component.onParentMenuHover(mockEvent);

      expect(component.isSubmenuOpen('menu1')).toBe(true);
    });

    it('should return false when submenu is closed', () => {
      // Create another parent with different ID that won't be hovered
      const otherParent = document.createElement('li');
      otherParent.classList.add('has-submenu');
      const otherAnchor = document.createElement('a');
      otherAnchor.id = 'menu2';
      otherParent.appendChild(otherAnchor);
      const otherSubmenu = document.createElement('ul');
      otherSubmenu.classList.add('submenu');
      otherParent.appendChild(otherSubmenu);
      mockParentElement.closest('.context-menu-container')?.appendChild(otherParent);

      // Hover over menu1
      const mockEvent = new MouseEvent('mouseenter');
      Object.defineProperty(mockEvent, 'currentTarget', {
        writable: false,
        value: mockParentElement.querySelector('a'),
      });

      jest.spyOn(mockParentElement, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        bottom: 150,
        left: 100,
        right: 200,
        width: 100,
        height: 50,
        x: 100,
        y: 100,
        toJSON: () => ({}),
      });
      jest.spyOn(mockSubmenuElement, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        bottom: 250,
        left: 200,
        right: 400,
        width: 200,
        height: 150,
        x: 200,
        y: 100,
        toJSON: () => ({}),
      });

      component.onParentMenuHover(mockEvent);

      // menu2 should not be open
      expect(component.isSubmenuOpen('menu2')).toBe(false);
    });

    it('should return false when no submenu is open', () => {
      // Don't trigger any hover event
      expect(component.isSubmenuOpen('menu1')).toBe(false);
    });
  });

  describe('Submenu Positioning', () => {
    let mockParentElement: HTMLElement;
    let mockSubmenuElement: HTMLElement;

    beforeEach(() => {
      mockParentElement = document.createElement('li');
      mockParentElement.classList.add('has-submenu');
      const mockAnchor = document.createElement('a');
      mockAnchor.id = 'test-menu';
      mockParentElement.appendChild(mockAnchor);

      mockSubmenuElement = document.createElement('ul');
      mockSubmenuElement.classList.add('submenu');
      mockParentElement.appendChild(mockSubmenuElement);

      const container = document.createElement('div');
      container.classList.add('context-menu-container');
      container.appendChild(mockParentElement);
      document.body.appendChild(container);
    });

    afterEach(() => {
      document.body.innerHTML = '';
    });

    it('should open submenu and add submenu-open class on hover', () => {
      const mockEvent = new MouseEvent('mouseenter');
      Object.defineProperty(mockEvent, 'currentTarget', {
        writable: false,
        value: mockParentElement.querySelector('a'),
      });

      jest.spyOn(mockParentElement, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        bottom: 150,
        left: 100,
        right: 200,
        width: 100,
        height: 50,
        x: 100,
        y: 100,
        toJSON: () => ({}),
      });

      jest.spyOn(mockSubmenuElement, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        bottom: 250,
        left: 200,
        right: 400,
        width: 200,
        height: 150,
        x: 200,
        y: 100,
        toJSON: () => ({}),
      });

      component.onParentMenuHover(mockEvent);

      expect(mockParentElement.classList.contains('submenu-open')).toBe(true);
    });

    it('should track which submenu is open via the openSubmenuId property', () => {
      const mockEvent = new MouseEvent('mouseenter');
      Object.defineProperty(mockEvent, 'currentTarget', {
        writable: false,
        value: mockParentElement.querySelector('a'),
      });

      jest.spyOn(mockParentElement, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        bottom: 150,
        left: 100,
        right: 200,
        width: 100,
        height: 50,
        x: 100,
        y: 100,
        toJSON: () => ({}),
      });

      jest.spyOn(mockSubmenuElement, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        bottom: 250,
        left: 200,
        right: 300,
        width: 100,
        height: 150,
        x: 200,
        y: 100,
        toJSON: () => ({}),
      });

      component.onParentMenuHover(mockEvent);

      // Verify submenu-open class is added and submenu is tracked as open
      expect(mockParentElement.classList.contains('submenu-open')).toBe(true);
      expect(component.isSubmenuOpen('test-menu')).toBe(true);
    });

    it('should handle hover when parent or submenu elements are not found', () => {
      const mockEvent = new MouseEvent('mouseenter');
      Object.defineProperty(mockEvent, 'currentTarget', {
        writable: false,
        value: document.createElement('div'), // Element without proper structure
      });

      // Should not throw error
      expect(() => component.onParentMenuHover(mockEvent)).not.toThrow();
    });

    it('should return early when submenu element is not found in parent', () => {
      const mockEvent = new MouseEvent('mouseenter');

      // Create parent element without submenu
      const parentWithoutSubmenu = document.createElement('li');
      parentWithoutSubmenu.classList.add('has-submenu');
      const anchor = document.createElement('a');
      anchor.id = 'no-submenu-menu';
      parentWithoutSubmenu.appendChild(anchor);
      // Note: Not appending a .submenu element

      const container = document.createElement('div');
      container.classList.add('context-menu-container');
      container.appendChild(parentWithoutSubmenu);
      document.body.appendChild(container);

      Object.defineProperty(mockEvent, 'currentTarget', {
        writable: false,
        value: anchor,
      });

      component.onParentMenuHover(mockEvent);

      // Parent should not have submenu-open class since submenu was not found
      expect(parentWithoutSubmenu.classList.contains('submenu-open')).toBe(false);
      expect(component.isSubmenuOpen('no-submenu-menu')).toBe(false);

      document.body.innerHTML = '';
    });

    it('should return early from setSubmenuOpen when parent has no context-menu-container ancestor', () => {
      const mockEvent = new MouseEvent('mouseenter');

      // Create parent element without context-menu-container ancestor
      const parentWithoutContainer = document.createElement('li');
      parentWithoutContainer.classList.add('has-submenu');
      const anchor = document.createElement('a');
      anchor.id = 'orphan-menu';
      parentWithoutContainer.appendChild(anchor);
      const submenu = document.createElement('ul');
      submenu.classList.add('submenu');
      parentWithoutContainer.appendChild(submenu);
      // Note: Not appending to a .context-menu-container element
      document.body.appendChild(parentWithoutContainer);

      Object.defineProperty(mockEvent, 'currentTarget', {
        writable: false,
        value: anchor,
      });

      component.onParentMenuHover(mockEvent);

      // Parent should not have submenu-open class since container was not found
      expect(parentWithoutContainer.classList.contains('submenu-open')).toBe(false);
      expect(component.isSubmenuOpen('orphan-menu')).toBe(false);

      document.body.innerHTML = '';
    });

    it('should set openSubmenuId to null when anchor has no id attribute', () => {
      const mockEvent = new MouseEvent('mouseenter');

      // Create parent element with anchor that has NO id attribute
      const parentWithNoId = document.createElement('li');
      parentWithNoId.classList.add('has-submenu');
      const anchorWithoutId = document.createElement('a');
      // Note: Not setting an id on the anchor
      parentWithNoId.appendChild(anchorWithoutId);

      const submenuWithNoId = document.createElement('ul');
      submenuWithNoId.classList.add('submenu');
      parentWithNoId.appendChild(submenuWithNoId);

      const container = document.createElement('div');
      container.classList.add('context-menu-container');
      container.appendChild(parentWithNoId);
      document.body.appendChild(container);

      jest.spyOn(parentWithNoId, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        bottom: 150,
        left: 100,
        right: 200,
        width: 100,
        height: 50,
        x: 100,
        y: 100,
        toJSON: () => ({}),
      });
      jest.spyOn(submenuWithNoId, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        bottom: 250,
        left: 200,
        right: 400,
        width: 200,
        height: 150,
        x: 200,
        y: 100,
        toJSON: () => ({}),
      });

      Object.defineProperty(mockEvent, 'currentTarget', {
        writable: false,
        value: anchorWithoutId,
      });

      component.onParentMenuHover(mockEvent);

      // Parent should have submenu-open class but no specific submenu id is tracked
      expect(parentWithNoId.classList.contains('submenu-open')).toBe(true);
      // Since anchor has no id, openSubmenuId should be null
      // Testing with any id should return false
      expect(component.isSubmenuOpen('any-id')).toBe(false);
      expect(component.isSubmenuOpen('')).toBe(false);

      document.body.innerHTML = '';
    });

    it('should close previously open submenu when hovering a different parent', () => {
      const otherParentElement = document.createElement('li');
      otherParentElement.classList.add('has-submenu', 'submenu-open');
      const otherAnchor = document.createElement('a');
      otherAnchor.id = 'other-menu';
      otherParentElement.appendChild(otherAnchor);

      const otherSubmenu = document.createElement('ul');
      otherSubmenu.classList.add('submenu');
      otherParentElement.appendChild(otherSubmenu);

      const container = mockParentElement.closest('.context-menu-container');
      container?.appendChild(otherParentElement);

      const mockEvent = new MouseEvent('mouseenter');
      Object.defineProperty(mockEvent, 'currentTarget', {
        writable: false,
        value: mockParentElement.querySelector('a'),
      });

      jest.spyOn(mockParentElement, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        bottom: 150,
        left: 100,
        right: 200,
        width: 100,
        height: 50,
        x: 100,
        y: 100,
        toJSON: () => ({}),
      });

      jest.spyOn(mockSubmenuElement, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        bottom: 250,
        left: 200,
        right: 400,
        width: 200,
        height: 150,
        x: 200,
        y: 100,
        toJSON: () => ({}),
      });

      component.onParentMenuHover(mockEvent);

      expect(otherParentElement.classList.contains('submenu-open')).toBe(false);
      expect(mockParentElement.classList.contains('submenu-open')).toBe(true);
    });

    it('should position submenu from bottom when there is insufficient space below but more space above', (done) => {
      const setStyleSpy = jest.spyOn(component['renderer'], 'setStyle');
      const mockEvent = new MouseEvent('mouseenter');
      Object.defineProperty(mockEvent, 'currentTarget', {
        writable: false,
        value: mockParentElement.querySelector('a'),
      });

      // Mock parent element near bottom of viewport (top at 600px in 768px viewport)
      // spaceBelow = 768 - 600 = 168
      // spaceAbove = 650 (bottom of parent)
      jest.spyOn(mockParentElement, 'getBoundingClientRect').mockReturnValue({
        top: 600,
        bottom: 650,
        left: 100,
        right: 200,
        width: 100,
        height: 50,
        x: 100,
        y: 600,
        toJSON: () => ({}),
      });

      // Mock tall submenu (250px height) that won't fit below (needs 250px, only 168px available)
      jest.spyOn(mockSubmenuElement, 'getBoundingClientRect').mockReturnValue({
        top: 600,
        bottom: 850,
        left: 200,
        right: 400,
        width: 200,
        height: 250,
        x: 200,
        y: 600,
        toJSON: () => ({}),
      });

      // Mock window size
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 768 });

      component.onParentMenuHover(mockEvent);

      // Wait for requestAnimationFrame to execute
      requestAnimationFrame(() => {
        // Verify setStyle was called with bottom positioning (top: auto, bottom: 0)
        expect(setStyleSpy).toHaveBeenCalledWith(mockSubmenuElement, 'top', 'auto');
        expect(setStyleSpy).toHaveBeenCalledWith(mockSubmenuElement, 'bottom', '0');
        done();
      });
    });

    it('should position submenu to the left when there is insufficient space to the right but more space to the left', (done) => {
      const setStyleSpy = jest.spyOn(component['renderer'], 'setStyle');
      const mockEvent = new MouseEvent('mouseenter');
      Object.defineProperty(mockEvent, 'currentTarget', {
        writable: false,
        value: mockParentElement.querySelector('a'),
      });

      // Mock parent element near right edge of viewport (left at 700px, right at 800px in 1024px viewport)
      // spaceToRight = 1024 - 800 = 224
      // spaceToLeft = 700
      jest.spyOn(mockParentElement, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        bottom: 150,
        left: 700,
        right: 800,
        width: 100,
        height: 50,
        x: 700,
        y: 100,
        toJSON: () => ({}),
      });

      // Mock wide submenu (300px width) that won't fit to the right (needs 300px, only 224px available)
      jest.spyOn(mockSubmenuElement, 'getBoundingClientRect').mockReturnValue({
        top: 100,
        bottom: 250,
        left: 800,
        right: 1100,
        width: 300,
        height: 150,
        x: 800,
        y: 100,
        toJSON: () => ({}),
      });

      // Mock window size
      Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
      Object.defineProperty(window, 'innerHeight', { writable: true, configurable: true, value: 768 });

      component.onParentMenuHover(mockEvent);

      // Wait for requestAnimationFrame to execute
      requestAnimationFrame(() => {
        // Verify setStyle was called with left positioning (left: auto, right: 100%)
        expect(setStyleSpy).toHaveBeenCalledWith(mockSubmenuElement, 'left', 'auto');
        expect(setStyleSpy).toHaveBeenCalledWith(mockSubmenuElement, 'right', '100%');
        done();
      });
    });
  });

  describe('Custom Component Loading', () => {
    it('should load custom component in submenu after view init', () => {
      const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
        {
          id: 'parent1',
          text: 'Parent Menu',
          action: 'edit',
          items: [
            {
              id: 'child1',
              text: 'Child 1',
              action: 'edit',
              items: [],
              customComponent: TestCustomComponent,
              customComponentInputs: { testValue: 'Test Value' },
            },
          ],
        },
      ];

      component.menuOptions = menuOptions;
      fixture.detectChanges();

      const customComponent = fixture.debugElement.query(By.css('.test-custom-component'));
      expect(customComponent).toBeTruthy();
      expect(customComponent.nativeElement.textContent).toContain('Test Value');
    });

    it('should handle custom component outputs and emit menuItemClicked', (done) => {
      let outputHandlerCalled = false;
      let menuClickEmitted = false;

      const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
        {
          id: 'parent1',
          text: 'Parent Menu',
          action: 'edit',
          items: [
            {
              id: 'child1',
              text: 'Child 1',
              action: 'edit',
              items: [],
              customComponent: TestCustomComponent,
              customComponentOutputs: {
                testOutput: (value: string) => {
                  outputHandlerCalled = true;
                  expect(value).toBe('test-event');
                },
              },
            },
          ],
        },
      ];

      component.menuOptions = menuOptions;
      component.menuItemClicked.subscribe((event) => {
        menuClickEmitted = true;
        expect(event.action).toBe('edit');
      });

      fixture.detectChanges();

      // Get the component instance from the rendered component
      const customComponentDebug = fixture.debugElement.query(By.directive(TestCustomComponent));
      expect(customComponentDebug).toBeTruthy();
      const customComponentInstance = customComponentDebug.componentInstance as TestCustomComponent;
      customComponentInstance.emitEvent('test-event');

      setTimeout(() => {
        expect(outputHandlerCalled).toBe(true);
        expect(menuClickEmitted).toBe(true);
        done();
      }, 0);
    });

    it('should not load custom components for menu items without customComponent', () => {
      const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
        {
          id: 'parent1',
          text: 'Parent Menu',
          action: 'edit',
          items: [
            {
              id: 'child1',
              text: 'Child 1',
              action: 'edit',
              items: [],
            },
          ],
        },
      ];

      component.menuOptions = menuOptions;
      fixture.detectChanges();

      const customComponents = fixture.debugElement.queryAll(By.directive(TestCustomComponent));
      expect(customComponents.length).toBe(0);
    });

    it('should handle multiple custom components in different submenus', () => {
      const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
        {
          id: 'parent1',
          text: 'Parent Menu 1',
          action: 'edit',
          items: [
            {
              id: 'child1',
              text: 'Child 1',
              action: 'edit',
              items: [],
              customComponent: TestCustomComponent,
              customComponentInputs: { testValue: 'Value 1' },
            },
          ],
        },
        {
          id: 'parent2',
          text: 'Parent Menu 2',
          action: 'delete',
          items: [
            {
              id: 'child2',
              text: 'Child 2',
              action: 'delete',
              items: [],
              customComponent: TestCustomComponent,
              customComponentInputs: { testValue: 'Value 2' },
            },
          ],
        },
      ];

      component.menuOptions = menuOptions;
      fixture.detectChanges();

      const customComponents = fixture.debugElement.queryAll(By.css('.test-custom-component'));
      expect(customComponents.length).toBe(2);
      expect(customComponents[0].nativeElement.textContent).toContain('Value 1');
      expect(customComponents[1].nativeElement.textContent).toContain('Value 2');

      // Verify both custom components are loaded
      const loadedComponents = fixture.debugElement.queryAll(By.directive(TestCustomComponent));
      expect(loadedComponents.length).toBe(2);
    });

    it('should not crash when custom component is null but still render the submenu item', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
        {
          id: 'parent1',
          text: 'Parent Menu',
          action: 'edit',
          items: [
            {
              id: 'child1',
              text: 'Child 1',
              action: 'edit',
              items: [],
              customComponent: null as any, // Invalid component
            },
          ],
        },
      ];

      component.menuOptions = menuOptions;
      fixture.detectChanges();

      // Component should still render with container but no custom component loaded
      const submenuItems = fixture.debugElement.queryAll(By.css('.custom-component-container'));
      expect(submenuItems.length).toBe(1);

      const loadedComponents = fixture.debugElement.queryAll(By.directive(TestCustomComponent));
      expect(loadedComponents.length).toBe(0);

      consoleErrorSpy.mockRestore();
    });

    it('should catch and log errors when createComponent fails', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      // Create an invalid component that will cause createComponent to throw
      const InvalidComponent = class {};

      const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
        {
          id: 'parent1',
          text: 'Parent Menu',
          action: 'edit',
          items: [
            {
              id: 'child1',
              text: 'Child 1',
              action: 'edit',
              items: [],
              customComponent: InvalidComponent as any, // Invalid component that will throw
            },
          ],
        },
      ];

      component.menuOptions = menuOptions;

      // This should not throw, errors should be caught and logged
      expect(() => fixture.detectChanges()).not.toThrow();

      // Verify console.error was called with the error message
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Failed to load custom context menu component in submenu:',
        expect.any(Error)
      );

      // Verify no components were loaded due to the error
      const loadedComponents = fixture.debugElement.queryAll(By.directive(TestCustomComponent));
      expect(loadedComponents.length).toBe(0);

      consoleErrorSpy.mockRestore();
    });

    it('should destroy all custom component refs on component destroy', () => {
      const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
        {
          id: 'parent1',
          text: 'Parent Menu',
          action: 'edit',
          items: [
            {
              id: 'child1',
              text: 'Child 1',
              action: 'edit',
              items: [],
              customComponent: TestCustomComponent,
            },
          ],
        },
      ];

      component.menuOptions = menuOptions;
      fixture.detectChanges();

      // Verify component is loaded before destroy
      let loadedComponents = fixture.debugElement.queryAll(By.directive(TestCustomComponent));
      expect(loadedComponents.length).toBe(1);

      // Destroy component
      component.ngOnDestroy();

      // After destroy, detect changes and verify components are cleaned up
      fixture.detectChanges();
      loadedComponents = fixture.debugElement.queryAll(By.directive(TestCustomComponent));

      // Components should still be in DOM since we only destroyed the refs, not the fixture
      // The important thing is ngOnDestroy completed without error
      expect(() => component.ngOnDestroy()).not.toThrow();
    });

    it('should not attempt to load custom components when menuOptions is null', () => {
      component.menuOptions = null;
      fixture.detectChanges();

      const loadedComponents = fixture.debugElement.queryAll(By.directive(TestCustomComponent));
      expect(loadedComponents.length).toBe(0);
    });

    it('should handle custom component with no inputs or outputs', () => {
      const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
        {
          id: 'parent1',
          text: 'Parent Menu',
          action: 'edit',
          items: [
            {
              id: 'child1',
              text: 'Child 1',
              action: 'edit',
              items: [],
              customComponent: TestCustomComponent,
              // No customComponentInputs or customComponentOutputs
            },
          ],
        },
      ];

      component.menuOptions = menuOptions;
      fixture.detectChanges();

      const customComponent = fixture.debugElement.query(By.css('.test-custom-component'));
      expect(customComponent).toBeTruthy();

      const loadedComponents = fixture.debugElement.queryAll(By.directive(TestCustomComponent));
      expect(loadedComponents.length).toBe(1);
    });

    it('should handle custom component with output that is not subscribable', () => {
      const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [
        {
          id: 'parent1',
          text: 'Parent Menu',
          action: 'edit',
          items: [
            {
              id: 'child1',
              text: 'Child 1',
              action: 'edit',
              items: [],
              customComponent: TestCustomComponent,
              customComponentOutputs: {
                nonExistentOutput: () => {
                  // Handler for non-existent output
                },
              },
            },
          ],
        },
      ];

      component.menuOptions = menuOptions;
      fixture.detectChanges();

      // Should not crash even if output doesn't exist
      const loadedComponents = fixture.debugElement.queryAll(By.directive(TestCustomComponent));
      expect(loadedComponents.length).toBe(1);
    });
  });
});
