import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckboxDropdownComponent } from './checkbox-dropdown.component';
import { DxButtonModule, DxCheckBoxModule } from 'devextreme-angular';
import { ElementRef, Renderer2, provideZoneChangeDetection } from '@angular/core';
import { FilterType } from '@hcworkspace/sxmobile/projects/model';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

describe('CheckboxDropdownComponent', () => {
  let component: CheckboxDropdownComponent;
  let fixture: ComponentFixture<CheckboxDropdownComponent>;
  let renderer: Renderer2;
  let mockElementRef: ElementRef;

  beforeEach(async () => {
    mockElementRef = new ElementRef(document.createElement('div'));

    await TestBed.configureTestingModule({
      declarations: [CheckboxDropdownComponent],
      imports: [DxButtonModule, DxCheckBoxModule, SharedUserInterfaceMepSpinnerModule],
      providers: [Renderer2, { provide: ElementRef, useValue: mockElementRef },
        provideZoneChangeDetection()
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

  it('should get proper string from chevronIcon, dropdownOpen is true', () => {
    component.config = {
      id: FilterType.Material,
      items: [
        {
          name: '',
          value: '',
        },
      ],
      dropdownOpen: true,
    };
    const expectedString = `${FilterType.Material} chevron-icon icon-chevron-down-white chevron-icon-up`;
    expect(component.chevronIcon).toEqual(expectedString);
  });

  it('should get proper string from chevronIcon, dropdownOpen is false', () => {
    component.config = {
      id: FilterType.Material,
      items: [
        {
          name: '',
          value: '',
        },
      ],
      dropdownOpen: false,
    };
    const expectedString = `${FilterType.Material} chevron-icon icon-chevron-down-black`;
    expect(component.chevronIcon).toEqual(expectedString);
  });

  it('should correctly identify when all items are active', () => {
    component.config = {
      id: FilterType.Commodity,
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
      id: FilterType.Commodity,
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
      id: FilterType.Commodity,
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
      id: FilterType.Commodity,
      text: 'Dropdown',
      items: [
        { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: true },
        { id: 2, name: 'Item 2', value: 'Item 2', count: 1, active: true },
      ],
    };
    expect(component.selectedItemsText).toBe('All');

    component.config = {
      id: FilterType.Commodity,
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
      id: FilterType.Commodity,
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
      id: FilterType.Commodity,
      text: 'Dropdown',
      items: [
        { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: true },
        { id: 2, name: 'Item 2', value: 'Item 2', count: 1, active: false },
        { id: 3, name: 'Item 3', value: 'Item 3', count: 1, active: true },
        { id: 4, name: 'Item 4', value: 'Item 4', count: 1, active: false },
      ],
    };
    expect(component.selectedItemsText).toBe(2);
  });

    it('should return the count of active items when multiple are active', () => {
    component.config = {
      id: FilterType.Commodity,
      text: 'Dropdown',
      items: undefined
    };
    expect(component.selectedItemsText).toBe(0);
  });

  it('should toggle item active state and emit selection change', () => {
    jest.spyOn(component.selectionChange, 'emit');
    const item = { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: false };
    component.config = {
      id: FilterType.Manufacturer,
      text: 'Dropdown',
      items: [item],
    };

    component.handleItemClick(item);
    expect(component.config.items[0].active).toBeTruthy();
  });

  it('should toggle item not active state and emit selection change', () => {
    jest.spyOn(component.selectionChange, 'emit');
    const item = { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: false };
    const itemChanged = { id: 2, name: 'Item 1', value: 'Item 1', count: 1, active: false };
    component.config = {
      id: FilterType.Manufacturer,
      text: 'Dropdown',
      items: [item],
    };

    component.handleItemClick(itemChanged);
    expect(component.config.items[0].active).toBeFalsy();
  });

  it('should select all items if not all are active', () => {
    jest.spyOn(component, 'allItemsActive', 'get').mockReturnValue(false);
    const emitSpy = jest.spyOn(component.toggleSelection, 'emit');

    component.toggleItemsSelection();

    expect(component.allSelected).toBe(true);
    expect(emitSpy).toHaveBeenCalledWith(true);
  });

  it('should handle changes when config items exists', () => {
    const item = { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: true };
    const itemInitial = { id: 2, name: 'Item 1', value: 'Item 1', count: 1, active: true };
    component.config = {
      id: FilterType.Manufacturer,
      text: 'Dropdown',
      items: [item],
    };
    component.initialConfig = {
      id: FilterType.Manufacturer,
      text: 'Dropdown',
      items: [itemInitial],
    };
    const result = component.hasChanges();
    expect(result).toBeTruthy();
  });

  describe('onClickOutside', () => {
    let renderer: Renderer2;

    beforeEach(async () => {
      renderer = fixture.debugElement.injector.get(Renderer2);
      const item = { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: false };
      component.config = {
        id: FilterType.Manufacturer,
        text: 'Dropdown',
        items: [item],
        dropdownOpen: true,
      };
      fixture.detectChanges();
    });

    it('should close dropdown and emit selectionChange when clicking outside', () => {
      const changeDropdownOpenSpy = jest.spyOn(component.changeDropdownOpen, 'emit');
      const outsideClickEvent = new MouseEvent('click');
      const outsideElement = document.createElement('div');
      Object.defineProperty(outsideElement, 'classList', {
        value: ['some-other-class'],
      });
      Object.defineProperty(outsideClickEvent, 'target', {
        value: outsideElement,
        writable: false,
      });
      jest.spyOn(component.selectionChange, 'emit');
      jest.spyOn(component['eRef'].nativeElement, 'contains').mockReturnValue(false);
      jest.spyOn(renderer, 'listen').mockImplementation((_, __, callback) => {
        callback(outsideClickEvent);
        return () => {};
      });

      component.menu = {
        nativeElement: document.createElement('div'),
        contains: jest.fn().mockReturnValue(false), // Mock contains method
      } as ElementRef;
      component.onClickOutside();
      expect(changeDropdownOpenSpy).toHaveBeenCalledWith(false);
    });

    it('should emit selectionChange', () => {
      const expectedConfigItems = [
        {
          id: 1,
          name: 'Item 1',
          value: 'Item 1',
          count: 1,
          active: false,
        },
      ];
      jest.spyOn(component.changeDropdownOpen, 'emit');
      const outsideClickEvent = new MouseEvent('click');
      const outsideElement = document.createElement('div');
      Object.defineProperty(outsideElement, 'classList', {
        value: ['some-other-class'],
      });
      Object.defineProperty(outsideClickEvent, 'target', {
        value: outsideElement,
        writable: false,
      });
      const selectionChangeSpy = jest.spyOn(component.selectionChange, 'emit');
      jest.spyOn(component, 'hasChanges').mockReturnValue(true);
      jest.spyOn(component['eRef'].nativeElement, 'contains').mockReturnValue(false);
      jest.spyOn(renderer, 'listen').mockImplementation((_, __, callback) => {
        callback(outsideClickEvent);
        return () => {};
      });

      component.menu = {
        nativeElement: document.createElement('div'),
        contains: jest.fn().mockReturnValue(false),
      } as ElementRef;
      component.onClickOutside();
      expect(selectionChangeSpy).toHaveBeenCalledWith(expectedConfigItems);
    });
  });

  it('should toggle dropdownOpen and emit changeDropdownOpen', () => {
    const changeDropdownOpenSpy = jest.spyOn(component.changeDropdownOpen, 'emit');
    const item = { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: false };
    component.config = {
      id: FilterType.Manufacturer,
      text: 'Dropdown',
      items: [item],
      dropdownOpen: false,
    };
    component.dropdownBtnClick();
    expect(changeDropdownOpenSpy).toHaveBeenCalledWith(true);
  });

  it('should toggle dropdownOpen and emit selectionChange', () => {
    const item = { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: false };
    const config = {
      id: FilterType.Manufacturer,
      text: 'Dropdown',
      items: [item],
      dropdownOpen: true,
    };
    jest.spyOn(component.changeDropdownOpen, 'emit');
    const selectionChangeSpy = jest.spyOn(component.selectionChange, 'emit');
    jest.spyOn(component, 'hasChanges').mockReturnValue(true);
    component.config = config;
    component.dropdownBtnClick();
    expect(selectionChangeSpy).toHaveBeenCalledWith(config.items);
  });
});
