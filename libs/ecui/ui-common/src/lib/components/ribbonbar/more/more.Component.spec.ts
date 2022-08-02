import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';
// tslint:disable-next-line: nx-enforce-module-boundaries
import { TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import { MoreComponent } from './more.Component';
import { UiCommonModule } from '../../../ui-common.module';
import { MenuGroup, RibbonDropDownCommand } from '../ribbon-commands';
import { RibbonDropDownComponent } from '../ribbon-dropdown/ribbon-dropdown.component';

describe(MoreComponent.name, () => {
  let component: MoreComponent;
  let fixture: ComponentFixture<MoreComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [MatIconModule, UiCommonModule],
      // Don't declare UiCommonModule's components here
      declarations: []
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(MoreComponent);
    component = fixture.componentInstance;
    component.moreGroups.push(new MenuGroup('test'));
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['more', 'more-popup']);
  });

  it('should show more dropdown on click', () => {
    component.onClick();
    fixture.detectChanges();
    const dropdown = document.getElementById('dropdown show');
    expect(dropdown).toBeDefined();

    component.onClick();
    fixture.detectChanges();
    expect(dropdown).toBeNull();

  });

  it('should move groups', () => {

    const menu = new MenuGroup('test');
    const item = new RibbonDropDownCommand('test',null);
    item.useHorizontalIcons = true;
    menu.items = [];
    menu.items.push(item);
    component.moreGroups = [menu];
    component.moveGroups();

    component.moreGroups = [menu];
    const groups = [];
    groups.push(menu);
    item.useHorizontalIcons = false;
    menu.items = [];
    menu.items.push(item);
    groups.push(menu);
    component.moveGroups(groups);

    expect(groups.length).toEqual(3);
  });

  it('should add groups', () => {
    const menu = new MenuGroup('test');
    menu.items = [];
    component.moreGroups =[];
    component.addGroup(menu);
    expect(component.moreGroups.length).toEqual(1);
  });

  it('hide more menu',()=>{
    component.onClick();
    fixture.detectChanges();
    let dropdown = document.getElementById('dropdown show');
    expect(dropdown).toBeDefined();
    
    component.hidePopup();
    fixture.detectChanges();
    dropdown = document.getElementById('dropdown show');
    expect(dropdown).toBeNull();
  });

  it('ribbon dropdown component - on dropdown click',()=>{
    const ribbondropdown = new RibbonDropDownComponent();
    ribbondropdown.command = new RibbonDropDownCommand('more', null);
    ribbondropdown.command.inMore = true;
    ribbondropdown.ngOnInit();
    ribbondropdown.onClick();
    fixture.detectChanges();
    const dropdown = document.getElementById('dropdown show');
    expect(dropdown).toBeDefined();
  });

  it('ribbon dropdown component- on dropdown click else case',()=>{
    const ribbondropdown = new RibbonDropDownComponent();
    ribbondropdown.command = new RibbonDropDownCommand('more', null);
    ribbondropdown.ngOnInit();
    ribbondropdown.onClick();
    fixture.detectChanges();
    const dropdown = document.getElementById('dropdown show');
    expect(dropdown).toBeDefined();
  });

  afterAll(() => { 
    TestBed.resetTestingModule();
  });
});

