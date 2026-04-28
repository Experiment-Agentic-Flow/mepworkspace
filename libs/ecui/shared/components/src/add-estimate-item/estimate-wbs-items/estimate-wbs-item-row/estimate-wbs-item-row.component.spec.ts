import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { EstimateWbsItemRowComponent } from './estimate-wbs-item-row.component';
import { BrowserListWbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';

describe('EstimateWbsItemRowComponent', () => {
  let component: EstimateWbsItemRowComponent;
  let fixture: ComponentFixture<EstimateWbsItemRowComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [EstimateWbsItemRowComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateWbsItemRowComponent);
    component = fixture.componentInstance;
    component.wbs = new BrowserListWbsItem();
    component.wbs.code = "2000";
    component.wbs.wbsItemDto.name = "Concrete Materials";
    fixture.detectChanges();
    component.setWbs = undefined;
    fixture.detectChanges();
    component.setWbs = new BrowserListWbsItem();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check onkeypress expand or collapse', () => {
    let event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPressWbsRowControl(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
    event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyPressWbsRowControl(event);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });

  it('should validate onKeyUp Expand or collapse', () => {
    component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);
    component.onExpandOrCollapseClick();
    fixture.detectChanges();

    component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    component.onExpandOrCollapseClick();
    expect(component.onExpandOrCollapseClick).toBeTruthy();
    fixture.detectChanges();

    component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Space } as KeyboardEvent);
    component.onExpandOrCollapseClick();
    expect(component.onExpandOrCollapseClick).toBeTruthy();
    fixture.detectChanges();
  });

  it('should validate onKeyUp Expand or collapse 1', () => {
    component.wbs = new BrowserListWbsItem();
    component.wbs.wbsItemDto.workBreakDownTypeId = '12345';
    component.leafWbsHierarchyId = '1234';
    component.rowClicked();
    expect(component.wbs.wbsTypeId).not.toEqual(component.leafWbsHierarchyId);
    fixture.detectChanges();

    component.wbs = new BrowserListWbsItem();
    component.wbs.wbsItemDto.workBreakDownTypeId = '1234';
    component.leafWbsHierarchyId = '1234';
    component.rowClicked();
    component.wbsItemClicked.emit(component.wbs);
    expect(component.wbs.wbsTypeId).toEqual(component.leafWbsHierarchyId);

    const spy = spyOn(component, 'rowClicked');
    component.onKeyupRowClicked({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);
    expect(spy).not.toHaveBeenCalled();

    component.onKeyupRowClicked({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    expect(spy).toHaveBeenCalled();
    fixture.detectChanges();

    component.onKeyupRowClicked({ key: KeyboardEventKey.Space } as KeyboardEvent);
    expect(spy).toHaveBeenCalled();
    fixture.detectChanges();
  });

  it('should rowDoubleClicked', () => {
    const spy = spyOn(component.wbsItemDoubleClicked, 'emit');
    component.rowDoubleClicked();
    expect(spy).toHaveBeenCalled();
  });

  it('should check background color', () => {
    const wbs = new BrowserListWbsItem();
    wbs.isSelected = true;
    wbs.levelNumber = 1;
    component.setWbs = wbs;
    expect(component.backgroundColor).toBe('#E0E0E0');
    wbs.levelNumber = 2;
    component.setWbs = wbs;
    expect(component.backgroundColor).toBe('#E5E5E5');
    wbs.levelNumber = 3;
    component.setWbs = wbs;
    expect(component.backgroundColor).toBe('#E8E8E8');
    wbs.levelNumber = 4;
    component.setWbs = wbs;
    expect(component.backgroundColor).toBe('#F0F0F0');
    wbs.levelNumber = 5;
    component.setWbs = wbs;
    expect(component.backgroundColor).toBe('#F5F5F5');
    wbs.levelNumber = 6;
    component.setWbs = wbs;
    expect(component.backgroundColor).toBe('#F8F8F8');
    wbs.levelNumber = 7;
    component.setWbs = wbs;
    expect(component.backgroundColor).toBe('#FBFAFA');
  });

  it('should check getRowBackroundColor', () => {
    component.focused = true;
    component.hovered = false;
    component.getRowBackroundColor();
    expect(component.focused).toBeTruthy()

    component.wbs = new BrowserListWbsItem();
    component.wbs.isSelected = true;
    component.wbs.levelNumber = 1;
    component.focused = false;
    component.hovered = false;
    component.getRowBackroundColor();
    expect(component.hovered).toBeFalsy();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
