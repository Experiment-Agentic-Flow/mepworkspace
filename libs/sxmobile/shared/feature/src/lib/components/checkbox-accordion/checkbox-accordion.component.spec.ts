import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckboxAccordionComponent } from './checkbox-accordion.component';
import { DxButtonModule, DxCheckBoxModule } from 'devextreme-angular';
import { ElementRef, Renderer2 } from '@angular/core';
import { FilterType } from '@hcworkspace/sxmobile/projects/model';
import { SharedUserInterfaceMepSpinnerModule } from "@hcworkspace/shared/user-interface/mep-spinner";

describe('CheckboxDropdownComponent', () => {
  let component: CheckboxAccordionComponent;
  let fixture: ComponentFixture<CheckboxAccordionComponent>;
  let mockElementRef: ElementRef;

  beforeEach(async () => {
    mockElementRef = new ElementRef(document.createElement('div'));

    await TestBed.configureTestingModule({
      declarations: [CheckboxAccordionComponent],
      imports: [DxButtonModule, DxCheckBoxModule, SharedUserInterfaceMepSpinnerModule],
      providers: [Renderer2, { provide: ElementRef, useValue: mockElementRef }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CheckboxAccordionComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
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

  it('should select all items if not all are active', () => {
    jest.spyOn(component, 'allItemsActive', 'get').mockReturnValue(false);
    const emitSpy = jest.spyOn(component.selectAll, 'emit');

    component.handleSelectAll();

    expect(component.allSelected).toBe(true);
    expect(emitSpy).toHaveBeenCalledWith(true);
  });

  it('should toggle dropdownOpen and emit changeOpen', () => {
    const changeOpenSpy = jest.spyOn(component.changeOpen, 'emit');
    const item = { id: 1, name: 'Item 1', value: 'Item 1', count: 1, active: false };
    component.config = {
      id: FilterType.Manufacturer,
      text: 'Text',
      items: [item],
      listOpen: false,
    };
    component.listBtnClick();
    expect(changeOpenSpy).toHaveBeenCalledWith(true);
  });
});
