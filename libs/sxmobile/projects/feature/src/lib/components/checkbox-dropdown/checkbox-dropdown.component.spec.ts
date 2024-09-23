import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckboxDropdownComponent } from './checkbox-dropdown.component';
import { DxButtonModule, DxCheckBoxModule } from 'devextreme-angular';
import { By } from '@angular/platform-browser';
import { ElementRef, Renderer2 } from "@angular/core";

describe('CheckboxDropdownComponent', () => {
  let component: CheckboxDropdownComponent;
  let fixture: ComponentFixture<CheckboxDropdownComponent>;
  let renderer: Renderer2;
  let mockElementRef: ElementRef;

  beforeEach(async () => {
    mockElementRef = new ElementRef(document.createElement('div'));

    await TestBed.configureTestingModule({
      declarations: [CheckboxDropdownComponent],
      imports: [DxButtonModule, DxCheckBoxModule],
      providers: [
        Renderer2,
        { provide: ElementRef, useValue: mockElementRef },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CheckboxDropdownComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize dropdownOpen as false', () => {
    expect(component.dropdownOpen).toBeFalsy();
  });

  it('should correctly identify when all items are active', () => {
    component.config = {
      id: '1',
      text: 'Dropdown',
      items: [
        { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: true },
        { id: 2, name: 'Item 2', value: 'Item 2', count: 1, active: true },
      ],
    };
    expect(component.allItemsActive).toBeTruthy();
  });

  it('should correctly identify when all items are not active', () => {
    component.config = {
      id: '1',
      text: 'Dropdown',
      items: [
        { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: false },
        { id: 2, name: 'Item 2', value: 'Item 2', count: 1, active: false },
      ],
    };
    expect(component.allItemsNotActive).toBeTruthy();
  });

  it('should filter active items correctly', () => {
    component.config = {
      id: '1',
      text: 'Dropdown',
      items: [
        { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: true },
        { id: 2, name: 'Item 2', value: 'Item 2', count: 1, active: false },
      ],
    };
    expect(component.activeItems.length).toBe(1);
    expect(component.activeItems[0].name).toBe('Item 1');
  });

  it('should return "All" when all items are active or not active', () => {
    component.config = {
      id: '1',
      text: 'Dropdown',
      items: [
        { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: true },
        { id: 2, name: 'Item 2', value: 'Item 2', count: 1, active: true },
      ],
    };
    expect(component.selectedItemsText).toBe('All');

    component.config = {
      id: '1',
      text: 'Dropdown',
      items: [
        { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: false },
        { id: 2, name: 'Item 2', value: 'Item 2', count: 1, active: false },
      ],
    };
    expect(component.selectedItemsText).toBe('All');
  });

  it('should return single active item text if only one item is active', () => {
    component.config = {
      id: '1',
      text: 'Dropdown',
      items: [
        { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: true },
        { id: 2, name: 'Item 2', value: 'Item 2', count: 1, active: false },
      ],
    };
    expect(component.selectedItemsText).toBe('Item 1');
  });

  it('should return the count of active items when multiple are active', () => {
    component.config = {
      id: '1',
      text: 'Dropdown',
      items: [
        { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: true },
        { id: 2, name: 'Item 2', value: 'Item 2', count: 1, active: false },
        { id: 1, name: 'Item 3', value: 'Item 3', count: 1, active: true },
        { id: 2, name: 'Item 4', value: 'Item 4', count: 1, active: false },
      ],
    };
    expect(component.selectedItemsText).toBe(2);
  });

  it('should toggle item active state and emit selection change', () => {
    jest.spyOn(component.selectionChange, 'emit');
    const item = { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: false };
    component.config = {
      id: '1',
      text: 'Dropdown',
      items: [item],
    };

    component.handleItemClick(item);
    expect(component.selectionChange.emit).toHaveBeenCalledWith({ ...item, active: true });
  });

  it('should toggle dropdownOpen state when button is clicked', () => {
    const item = { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: false };
    component.config = {
      id: 'id',
      text: 'Dropdown',
      items: [item],
    };
    fixture.detectChanges();
    const button = fixture.debugElement.query(By.css('#id'));

    expect(component.dropdownOpen).toBeFalsy();
    button.triggerEventHandler('click', null);
    expect(component.dropdownOpen).toBeTruthy();
  });

  describe('Click outside', () => {

    beforeEach(() => {
      fixture = TestBed.createComponent(CheckboxDropdownComponent);
      renderer = fixture.componentRef.injector.get(Renderer2);
      jest.spyOn(renderer, 'listen').mockImplementation(() => jest.fn());
      component = fixture.componentInstance;
      component.config = {
        id: '1',
        text: 'Dropdown',
        items: [
          { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: true },
          { id: 2, name: 'Item 2', value: 'Item 2', count: 1, active: true },
        ],
      };
    });

    it('should call onClickOutside when a document click occurs outside the component', () => {
      jest.spyOn(component, 'onClickOutside');
      component.dropdownOpen = true;

      const outsideEvent = new MouseEvent('click', {
        bubbles: true,
      });

      document.dispatchEvent(outsideEvent);
      fixture.detectChanges();

      expect(component.onClickOutside).toHaveBeenCalled();
    });

    it('should close the dropdown when clicking outside', () => {
      component.dropdownOpen = true;

      const outsideEvent = new MouseEvent('click', {
        bubbles: true,
      });

      document.dispatchEvent(outsideEvent);
      fixture.detectChanges();

      expect(component.dropdownOpen).toBe(false);
    });

    it('should not close the dropdown when clicking inside', () => {
      component.dropdownOpen = true;

      const insideEvent = new MouseEvent('click', {
        bubbles: true,
      });

      const nativeElement = fixture.debugElement.nativeElement;
      nativeElement.dispatchEvent(insideEvent);
      fixture.detectChanges();

      expect(component.dropdownOpen).toBe(true);
    });
  });
});
