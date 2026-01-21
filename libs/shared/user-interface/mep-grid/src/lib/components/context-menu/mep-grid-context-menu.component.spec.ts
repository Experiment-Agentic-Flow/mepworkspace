import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { MepGridContextMenu, MepGridContextMenuBaseAction } from '../../models/mep-grid-context-menu';
import { MepGridContextMenuComponent } from './mep-grid-context-menu.component';

describe('MepGridContextMenuComponent', () => {
  let component: MepGridContextMenuComponent<MepGridContextMenuBaseAction>;
  let fixture: ComponentFixture<MepGridContextMenuComponent<MepGridContextMenuBaseAction>;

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
    const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [{ id: 'menu1', text: 'Menu 1', action: 'edit', items: [] }];

    component.menuOptions = menuOptions;
    fixture.detectChanges();
    const contextMenuContainer = fixture.debugElement.query(By.css('.context-menu-container'));
    expect(contextMenuContainer).toBeTruthy();
  });

  it('should display menu items when items array is empty', () => {
    const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [{ id: 'menu1', text: 'Menu 1', action: 'delete', items: [] }];
    component.menuOptions = menuOptions;
    fixture.detectChanges();
    const menuItems = fixture.debugElement.queryAll(By.css('li'));
    expect(menuItems.length).toBe(1);
    expect(menuItems[0].query(By.css('span')).nativeElement.textContent).toBe('Menu 1');
  });

  it('should not display menu item when items array has entries (submenu not yet implemented)', () => {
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
    expect(menuItems.length).toBe(0);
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
    const menuOptions: MepGridContextMenu<MepGridContextMenuBaseAction>[] = [{ id: 'menu1', text: 'Menu 1', action: 'edit', items: [] }];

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

});
