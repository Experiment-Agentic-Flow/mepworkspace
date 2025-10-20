import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MepGridContextMenuComponent } from './mep-grid-context-menu.component';
import { MepGridContextMenu } from '../../models/mep-grid-context-menu';

describe('MepGridContextMenuComponent', () => {
  let component: MepGridContextMenuComponent;
  let fixture: ComponentFixture<MepGridContextMenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MepGridContextMenuComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MepGridContextMenuComponent);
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
    const menuOptions: MepGridContextMenu[] = [
      { id: 'menu1', text: 'Menu 1', action: 'action1', items: [] },
    ];

    component.menuOptions = menuOptions;
    fixture.detectChanges();
    const contextMenuContainer = fixture.debugElement.query(By.css('.context-menu-container'));
    expect(contextMenuContainer).toBeTruthy();
  });

  it('should display menu items when items array is empty', () => {
    const menuOptions: MepGridContextMenu[] = [{ id: 'menu1', text: 'Menu 1', action: 'action1', items: [] }];
    component.menuOptions = menuOptions;
    fixture.detectChanges();
    const menuItems = fixture.debugElement.queryAll(By.css('li'));
    expect(menuItems.length).toBe(1);
    expect(menuItems[0].query(By.css('span')).nativeElement.textContent).toBe('Menu 1');
  });

  it('should not display menu item when items array has entries', () => {
    const subMenuItem: MepGridContextMenu = {
      id: 'submenu1',
      text: 'Sub Menu 1',
      action: 'subaction1',
      items: [],
    };

    const menuOptions: MepGridContextMenu[] = [
      { id: 'menu1', text: 'Menu 1', action: 'action1', items: [subMenuItem] },
    ];

    component.menuOptions = menuOptions;
    fixture.detectChanges();
    const menuItems = fixture.debugElement.queryAll(By.css('li'));
    expect(menuItems.length).toBe(0);
  });

  it('should display multiple menu items when they all have empty items arrays', () => {
    const menuOptions: MepGridContextMenu[] = [
      { id: 'menu1', text: 'Menu 1', action: 'action1', items: [] },
      { id: 'menu2', text: 'Menu 2', action: 'action2', items: [] },
    ];

    component.menuOptions = menuOptions;
    fixture.detectChanges();
    const menuItems = fixture.debugElement.queryAll(By.css('li'));
    expect(menuItems.length).toBe(2);
  });

  it('should emit menuItemClicked event with action and rowData when menu item is clicked', () => {
    const rowData = { id: 'row1', name: 'Test Row' };

    const menuOptions: MepGridContextMenu[] = [
      { id: 'menu1', text: 'Menu 1', action: 'action1', items: [] },
    ];

    component.rowData = rowData;
    component.menuOptions = menuOptions;

    let emittedEvent: { action: string; rowData: any } | undefined;
    component.menuItemClicked.subscribe((event) => {
      emittedEvent = event;
    });

    fixture.detectChanges();

    const menuItem = fixture.debugElement.query(By.css('a'));
    menuItem.triggerEventHandler('click');

    expect(emittedEvent).toBeDefined();
    expect(emittedEvent.action).toBe('action1');
    expect(emittedEvent.rowData).toBe(rowData);
  });
});
