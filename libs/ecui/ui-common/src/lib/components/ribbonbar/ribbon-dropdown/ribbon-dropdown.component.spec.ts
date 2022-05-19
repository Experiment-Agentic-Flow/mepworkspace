import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RibbonDropDownComponent } from './ribbon-dropdown.component';
import { MatIconModule } from '@angular/material/icon';
import { UiCommonModule } from '../../../ui-common.module';
import { RibbonDropDownCommand } from '../ribbon-commands';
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
  });

  it('on clicking the item, selected index should be updated', () => {
    component.command.items = [];
    component.command.items.push('item1', 'item2');

    component.onClickItem('item2');
    expect(component.command.selectedIndex).toEqual(1);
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


