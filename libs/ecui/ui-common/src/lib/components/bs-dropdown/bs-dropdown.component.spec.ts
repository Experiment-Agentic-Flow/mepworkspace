import { waitForAsync, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "libs/ecui/utils-common/src/lib/test/test-helper"

import { BsDropdownComponent } from "./bs-dropdown.component"
import { Router } from "@angular/router";
import { DropdownItem } from "./base-dropdown/base-dropdown";
import { expireMcaaToken } from "@hcworkspace/hcui/mcaa/data-access";

describe(BsDropdownComponent.name, () => {
  let component: BsDropdownComponent;
  let fixture: ComponentFixture<BsDropdownComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule],
      declarations: [BsDropdownComponent]
    })
    .overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
    })
    .compileComponents();
  }));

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
    helper.mustHaveIds([`${component.id}Button`, `${component.id}List`]);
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
    expect(elem.innerText).toBe(component.text);
  });

  it('should create with given char icon', () => {
    component.charIcon = "+";
    fixture.detectChanges();

    const helper = new TestHelper(fixture.debugElement);
    const elem = helper.getById(`${component.id}CharIcon`);
    expect(elem).toBeDefined();
    expect(elem.innerText).toBe(component.charIcon);
  });

  it('should get focus', () => {
    const spy= spyOn(component.focus, 'emit')
    const event = new FocusEvent('');
    component.onFocus(event);
    expect(spy).toHaveBeenCalled();
  })

  it('should get blur', () => {
    const spy= spyOn(component.blur, 'emit')
    const event = new FocusEvent('');
    component.onBlur(event);
    expect(spy).toHaveBeenCalled();
  })

  it('should do actions when item clicked', () => {
    const spy = spyOn(component.onItem, 'emit')
    component.itemClicked({text:'item', key:'1'} as DropdownItem);
    fixture.detectChanges();
    expect(spy).toHaveBeenCalled();

    const router = TestBed.inject(Router);
    const routerSpy = spyOn(router, 'navigate');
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
