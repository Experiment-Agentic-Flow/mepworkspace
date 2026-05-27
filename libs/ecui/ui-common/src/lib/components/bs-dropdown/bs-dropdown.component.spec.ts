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
    jest.resetAllMocks();
    fixture = TestBed.createComponent(BsDropdownComponent);
    component = fixture.componentInstance;
    component.id = "bsd";
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create and render required elements when initialized', () => {
      expect(component).toBeTruthy();

      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds([`${component.id}Button`, `${component.id}List`])).toEqual([]);
      const fontIcon = helper.getElementById(`${component.id}FontIcon`);
      const svgIcon = helper.getElementById(`${component.id}FontIcon`);
      expect(!!fontIcon || !!svgIcon).toBeTruthy();
    });

    it('should render text when text is provided', () => {
      component.text = "BsDropdown";
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById(`${component.id}Text`);
      expect(elem).toBeDefined();
      expect(elem.innerHTML).toBe(component.text);
    });

    it('should render char icon when charIcon is provided', () => {
      component.charIcon = "+";
      fixture.detectChanges();

      const helper = new TestHelper(fixture.debugElement);
      const elem = helper.getById(`${component.id}CharIcon`);
      expect(elem).toBeDefined();
      expect(elem.innerHTML).toBe(component.charIcon);
    });
  });

  describe('onFocus', () => {
    it('should emit the focus event when onFocus is called', () => {
      const spy = jest.spyOn(component.focus, 'emit');
      const event = new FocusEvent('focus');
      component.onFocus(event);
      expect(spy).toHaveBeenCalledWith(event);
    });
  });

  describe('onBlur', () => {
    it('should emit the blur event when onBlur is called', () => {
      const spy = jest.spyOn(component.blur, 'emit');
      const event = new FocusEvent('blur');
      component.onBlur(event);
      expect(spy).toHaveBeenCalledWith(event);
    });
  });

  describe('itemClicked', () => {
    it('should navigate to the url when item has a url', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const item = { text: 'item', key: '1', url: '/some-route' } as DropdownItem;

      component.itemClicked(item);

      expect(routerSpy).toHaveBeenCalledWith(['/some-route']);
    });

    it('should invoke the action when item has an action but no url', () => {
      const action = jest.fn();
      const item = { text: 'item', key: '1', url: undefined, action } as DropdownItem;

      component.itemClicked(item);

      expect(action).toHaveBeenCalled();
    });

    it('should emit the item key when item has neither url nor action', () => {
      const onItemSpy = jest.spyOn(component.onItem, 'emit');
      const item = { text: 'item', key: '42' } as DropdownItem;

      component.itemClicked(item);

      expect(onItemSpy).toHaveBeenCalledWith('42');
    });

    it('should prefer url over action when item has both url and action', () => {
      const router = TestBed.inject(Router);
      const routerSpy = jest.spyOn(router, 'navigate');
      const action = jest.fn();
      const item = { text: 'item', key: '1', url: '/route', action } as DropdownItem;

      component.itemClicked(item);

      expect(routerSpy).toHaveBeenCalledWith(['/route']);
      expect(action).not.toHaveBeenCalled();
    });
  });

  describe('ngOnChanges', () => {
    it('should map itemsSource to items using textPath and keyPath when itemsSource changes', () => {
      component.textPath = "name";
      component.keyPath = "id";
      const available = [
        { name: "item1", id: "1" },
        { name: "item2", id: "2" },
        { name: "item3", id: "3" }
      ];
      component.itemsSource = available;

      component.ngOnChanges({ itemsSource: <any>{ currentValue: available } });

      expect(component.items.length).toBe(3);
      expect(component.items[0].text).toBe("item1");
      expect(component.items[0].key).toBe("1");
      expect(component.items[2].text).toBe("item3");
      expect(component.items[2].key).toBe("3");
    });

    it('should not update items when itemsSource change has no currentValue', () => {
      component.textPath = "name";
      component.keyPath = "id";
      component.items = [{ text: "existing", key: "0" } as DropdownItem];

      component.ngOnChanges({ itemsSource: <any>{ currentValue: undefined } });

      expect(component.items.length).toBe(1);
      expect(component.items[0].text).toBe("existing");
    });
  });

});
