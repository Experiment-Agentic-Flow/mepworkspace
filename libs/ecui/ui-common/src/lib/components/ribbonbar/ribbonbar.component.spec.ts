import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';

import { RibbonBarComponent } from './ribbonbar.component';
import { UiCommonModule } from '../../ui-common.module';
import {
  EsRibbonCommandTypes,
  MenuGroup,
  RibbonButtonCommand,
  RibbonCheckableButtonCommand,
  RibbonColorPickerCommand,
  RibbonDropDownCommand,
  RibbonMenuCommand
} from './ribbon-commands';

describe(RibbonBarComponent.name, () => {
  let component: RibbonBarComponent;
  let fixture: ComponentFixture<RibbonBarComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [MatIconModule, UiCommonModule],
      // Don't declare UiCommonModule's components here
      declarations: []
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RibbonBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['ribbonbar', 'toolbar']);
  });

  it('to cover ngAfterViewInit If case', () => {
    component.moreComponent = null;
    expect(() => component.ngAfterViewInit()).toThrow("Missing MoreComponent named 'moreComponent'");
  });

  it('on Resize - if more component do not have group', () => {
    component.onResize();
    const menu = new MenuGroup('more', 'more');
    component.menuItem = new RibbonMenuCommand('more', null);
    component.menuItem.groups = [];
    component.menuItem.groups.push(menu);

    component.onResize();
    expect(component.moreComponent.moreGroups.length).toEqual(0);
    component.moreComponent.moreGroups.push(menu);
    component.onResize();

    expect(component.menuItem.type).toEqual('menu');

    const menuItem = new MenuGroup('item1', 'item');
    menuItem.name = 'more-item1';
    expect(component.menuItem.addGroupByName('item1', 'item')).toEqual(menuItem);
  });

  it('on Resize - if more component have group', () => {
    const menu = new MenuGroup('more');
    component.moreComponent.moreGroups = [];
    component.moreComponent.moreGroups.push(menu);
    component.menuItem = new RibbonMenuCommand('more', null);
    component.menuItem.groups = [];
    component.menuItem.groups.push(menu);

    component.onResize();
    expect(component.menuItem.groups.length).toEqual(1);
  });

  it('Ribbon Checkable Button Command creation ', () => {
    const checkableButton = new RibbonCheckableButtonCommand('name', null);

    expect(checkableButton.type).toEqual('checkablebutton');
    expect(checkableButton.checkable).toBeTruthy();
  });

  //TODO: Random build failure issue
  xit('Ribbon DropDown Command - creation and its property check', () => {
    const dropdown = new RibbonDropDownCommand('name', null);
    expect(dropdown.type).toEqual(EsRibbonCommandTypes.Dropdown);

    dropdown.items = [];
    const item = { icon: 'icon', iconIsMaterial: true };
    dropdown.items.push(item);
    dropdown.selectedItem = dropdown.items[0];
    expect(dropdown.selectedItem).toEqual(undefined);
    expect(dropdown.icon).toEqual('');
    expect(dropdown.iconIsMaterial).toBeFalsy();

    dropdown.selectedIndex = 0;
    expect(dropdown.selectedIndex).toEqual(0);
    dropdown.useHorizontalIcons = true;
    expect(dropdown.icon).toEqual('icon');
    expect(dropdown.iconIsMaterial).toBeTruthy();
  });

  it('Ribbon Color Picker Command- creation ', () => {
    const colorPicker = new RibbonColorPickerCommand('color picker', null);
    expect(colorPicker.type).toEqual(EsRibbonCommandTypes.ColorPicker);
    expect(colorPicker.items).toEqual([]);
  });

  it('Ribbon Button Command - creation ', () => {
    const button = new RibbonButtonCommand('button', null);
    expect(button.type).toEqual(EsRibbonCommandTypes.Button);
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
