import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckboxDropdownComponent } from './checkbox-dropdown.component';
import { DxButtonModule, DxCheckBoxModule } from 'devextreme-angular';
import { By } from '@angular/platform-browser';

describe('CheckboxDropdownComponent', () => {
  let component: CheckboxDropdownComponent;
  let fixture: ComponentFixture<CheckboxDropdownComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CheckboxDropdownComponent],
      imports: [DxButtonModule, DxCheckBoxModule],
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
      items: [
        { id: 'id', text: 'Item 1', active: true },
        { id: 'id', text: 'Item 2', active: true },
      ],
    };
    expect(component.allItemsActive).toBeTruthy();
  });

  it('should correctly identify when all items are not active', () => {
    component.config = {
      items: [
        { id: 'id', text: 'Item 1', active: false },
        { id: 'id', text: 'Item 2', active: false },
      ],
    };
    expect(component.allItemsNotActive).toBeTruthy();
  });

  it('should filter active items correctly', () => {
    component.config = {
      items: [
        { id: 'id', text: 'Item 1', active: true },
        { id: 'id', text: 'Item 2', active: false },
      ],
    };
    expect(component.activeItems.length).toBe(1);
    expect(component.activeItems[0].text).toBe('Item 1');
  });

  it('should return "All" when all items are active or not active', () => {
    component.config = {
      items: [
        { id: 'id', text: 'Item 1', active: true },
        { id: 'id', text: 'Item 2', active: true },
      ],
    };
    expect(component.selectedItemsText).toBe('All');

    component.config.items = [
      { id: 'id', text: 'Item 1', active: false },
      { id: 'id', text: 'Item 2', active: false },
    ];
    expect(component.selectedItemsText).toBe('All');
  });

  it('should return single active item text if only one item is active', () => {
    component.config = {
      items: [
        { id: 'id', text: 'Item 1', active: true },
        { id: 'id', text: 'Item 2', active: false },
      ],
    };
    expect(component.selectedItemsText).toBe('Item 1');
  });

  it('should return the count of active items when multiple are active', () => {
    component.config = {
      items: [
        { id: 'id', text: 'Item 1', active: true },
        { id: 'id', text: 'Item 2', active: false },
        { id: 'id', text: 'Item 3', active: true },
        { id: 'id', text: 'Item 4', active: false },
      ],
    };
    expect(component.selectedItemsText).toBe(2);
  });

  it('should toggle item active state and emit selection change', () => {
    jest.spyOn(component.selectionChange, 'emit');
    const item = { id: 'id', text: 'Item 1', active: false };
    component.config = { items: [item] };

    component.handleItemClick(item);
    expect(item.active).toBeTruthy();
    expect(component.selectionChange.emit).toHaveBeenCalledWith(component.activeItems);

    component.handleItemClick(item);
    expect(item.active).toBeTruthy();
    expect(component.selectionChange.emit).toHaveBeenCalledWith(component.activeItems);
  });

  it('should toggle dropdownOpen state when button is clicked', () => {
    const item = { id: 'id', text: 'Item 1', active: false };
    component.config = { items: [item] };
    fixture.detectChanges();
    const button = fixture.debugElement.query(By.css('dx-button'));

    expect(component.dropdownOpen).toBeFalsy();
    button.triggerEventHandler('click', null);
    expect(component.dropdownOpen).toBeTruthy();
  });
});
