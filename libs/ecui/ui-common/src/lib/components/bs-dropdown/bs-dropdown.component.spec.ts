import { ComponentFixture, TestBed } from "@angular/core/testing"
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from "@angular/router/testing"
import { TestHelper } from '../../test-helper';

import { BsDropdownComponent } from "./bs-dropdown.component"
import { Router } from "@angular/router";
import { DropdownItem } from "./base-dropdown/base-dropdown";

describe(BsDropdownComponent.name, () => {
  let component: BsDropdownComponent;
  let fixture: ComponentFixture<BsDropdownComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [BsDropdownComponent, RouterTestingModule],
      providers: [
        provideZoneChangeDetection()
      ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BsDropdownComponent);
    component = fixture.componentInstance;
    component.id = "bsd";
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();

    const helper = new TestHelper(fixture.debugElement);
    // Must have these
    expect(helper.mustHaveIds([`${component.id}Button`, `${component.id}List`])).toEqual([]);
    let fontIcon = helper.getElementById(`${component.id}FontIcon`);
    let svgIcon = helper.getElementById(`${component.id}FontIcon`);
    expect(!!fontIcon || !!svgIcon).toBeTruthy;
  });

  it('should create with given text', () => {
    component.text = "BsDropdown";
    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    const elem = helper.getById(`${component.id}Text`);
    expect(elem).toBeDefined();
    expect(elem.innerHTML).toBe(component.text);
  });

  it('should create with given char icon', () => {
    component.charIcon = "+";
    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    const elem = helper.getById(`${component.id}CharIcon`);
    expect(elem).toBeDefined();
    expect(elem.innerHTML).toBe(component.charIcon);
  });

  it('should get focus', () => {
    const spy= jest.spyOn(component.focus, 'emit')
    const event = new FocusEvent('');
    component.onFocus(event);
    expect(spy).toHaveBeenCalled();
  })

  it('should get blur', () => {
    const spy= jest.spyOn(component.blur, 'emit')
    const event = new FocusEvent('');
    component.onBlur(event);
    expect(spy).toHaveBeenCalled();
  })

  it('should do actions when item clicked', () => {
    const spy = jest.spyOn(component.onItem, 'emit')
    component.itemClicked({text:'item', key:'1'} as DropdownItem);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();

    const router = TestBed.inject(Router);
    const routerSpy = jest.spyOn(router, 'navigate');
    component.itemClicked({text:'item', key:'1', url: 'item', action: () => {}} as DropdownItem);
    fixture.detectChanges();
    expect(routerSpy).toHaveBeenCalled();
    component.itemClicked({text:'item', key:'1', url: undefined, action: () => {}} as DropdownItem);
  });

  it('ngOnChanges', () => {
    component.textPath = "name";
    component.keyPath = "id";
    const available = [{name:"item1", id: "1", text:"item1", key:"1", url: "item1"}, {name:"item2", id: "2", text:"item2", key:"2", url: "item1" }, {name:"item3", id: "3", text:"item3", key:"3", url: "item1", action: (text) => text}]
    component.itemsSource = available;
    component.ngOnChanges({ itemsSource: <any>{ currentValue: available } });
    expect(component.itemsSource.length).toBe(3);
    component.ngOnChanges({ itemsSource: <any>{ currentValue: undefined } });
    expect(component.itemsSource.length).toBe(3);
  });
});
