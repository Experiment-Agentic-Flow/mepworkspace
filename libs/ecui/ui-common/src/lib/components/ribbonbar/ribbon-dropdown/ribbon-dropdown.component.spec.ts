import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RibbonDropDownComponent } from './ribbon-dropdown.component';
import { MatIconModule } from '@angular/material/icon';
import { UiCommonModule } from '../../../ui-common.module';
import { EsRibbonCommandTypes, RibbonDropDownCommand } from '../ribbon-commands';
import * as $ from 'jquery';
import { RibbonItemComponent } from '../ribbon-item/ribbon-item.component';

describe(RibbonDropDownComponent.name, () => {
  let component: RibbonDropDownComponent;
  let fixture: ComponentFixture<RibbonDropDownComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [MatIconModule, UiCommonModule],
      declarations: []
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RibbonDropDownComponent);
    component = fixture.componentInstance;
    component.command = new RibbonDropDownCommand('more', null);
    fixture.detectChanges();
  });

  it('should show more dropdown on click', () => {
    component.ngOnInit();
    $("#more-popup").css("display","none");

    component.onClick();
    fixture.detectChanges();
    let dropdown = document.getElementById('dropdown show');
    expect(dropdown).toBeDefined();

    component.onClick();
    fixture.detectChanges();
    dropdown = document.getElementById('dropdown show');
    expect(dropdown).toBeNull();
    expect(component.command.type).toBe(EsRibbonCommandTypes.Dropdown);
  });

  it('on clicking the item, selected index should be updated', () => {
    component.command.items = [];
    component.command.items.push('item1', 'item2');
    component.command.selectedItem = 0;

    component.onClickItem('item2');
    expect(component.command.selectedIndex).toEqual(1);
    expect(component.command.selectedItem).toBe(component.command.items[component.command.selectedIndex]);    
  });

  it('to get icon and matIcon', () => {
    let item1 = {name:'test',icon: 'check'};
    component.command.items = [];
    component.command.items.push(item1);
    component.command.selectedItem = 0;
    component.command.useHorizontalIcons = true;
    component.onClickItem(item1);
    expect(component.command.getIcon).toEqual('check');   

    component.command.useHorizontalIcons = false;
    component.onClickItem(item1);
    expect(component.command.getIcon).toEqual('');  

    let item2 = {name:'test',iconIsMaterial: true};
    component.command.items = [];
    component.command.items.push(item2);
    component.command.selectedItem = 0;
    component.command.useHorizontalIcons = true;
    component.onClickItem(item2);
    expect(component.command.getIconIsMaterial).toEqual(true);
    
    component.command.useHorizontalIcons = false;
    component.onClickItem(item2);
    expect(component.command.getIconIsMaterial).toEqual(false);
  });

  it('the popup should hide on focus out', () => {
    component.onFocusOut();
    fixture.detectChanges();
    const dropdown = document.getElementById('dropdown show');
    expect(dropdown).toBeNull();
  });
  
  afterAll(() => {
    TestBed.resetTestingModule();
  });
});


