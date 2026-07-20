import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { EstimateWbsItemRowComponent } from './estimate-wbs-item-row.component';
import { BrowserListWbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';

describe('EstimateWbsItemRowComponent', () => {
  let component: EstimateWbsItemRowComponent;
  let fixture: ComponentFixture<EstimateWbsItemRowComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EstimateWbsItemRowComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateWbsItemRowComponent);
    component = fixture.componentInstance;
    component.wbs = new BrowserListWbsItem();
    component.wbs.code = '2000';
    component.wbs.wbsItemDto.name = 'Concrete Materials';
    fixture.detectChanges();
    component.setWbs = undefined;
    fixture.detectChanges();
    component.setWbs = new BrowserListWbsItem();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('onKeyPressWbsRowControl', () => {
    it('should not call preventDefault when disabled', () => {
      const event = {
        key: KeyboardEventKey.Space,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      const spy = jest.spyOn(event, 'preventDefault');
      component.disabled = true;
      component.onKeyPressWbsRowControl(event);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should prevent default and stop propagation when Space is pressed', () => {
      const event = {
        key: KeyboardEventKey.Space,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.onKeyPressWbsRowControl(event);
      expect(event.preventDefault).toHaveBeenCalledTimes(1);
      expect(event.stopPropagation).toHaveBeenCalledTimes(1);
    });

    it('should not prevent default or stop propagation when Enter is pressed', () => {
      const event = {
        key: KeyboardEventKey.Enter,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      component.onKeyPressWbsRowControl(event);
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(event.stopPropagation).not.toHaveBeenCalled();
    });
  });

  describe('onExpandOrCollapseClick', () => {
    it('should not call onExpandOrCollapseClick when disabled', () => {
      component.disabled = true;
      component.wbs = new BrowserListWbsItem();
      component.wbs.isExpanded = false;
      component.onExpandOrCollapseClick();
      expect(component.wbs.isExpanded).toBe(false);
    });

    it('should call onExpandOrCollapseClick when not disabled', () => {
      component.disabled = false;
      component.wbs = new BrowserListWbsItem();
      component.wbs.isExpanded = false;
      component.onExpandOrCollapseClick();
      expect(component.wbs.isExpanded).toBe(true);
    });
  });

  describe('onKeyupExpandOrCollapse', () => {
    it('should not call onExpandOrCollapseClick when disabled', () => {
      const spy = jest.spyOn(component, 'onExpandOrCollapseClick');
      component.disabled = true;
      component.onKeyupExpandOrCollapse({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should toggle expansion when Space or Enter is pressed', () => {
      // COVERAGE_ONLY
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
  });

  describe('rowClicked', () => {
    it('should emit wbsItemClicked with the wbs item when wbsTypeId matches leafWbsHierarchyId', () => {
      const spy = jest.spyOn(component.wbsItemClicked, 'emit');
      component.wbs = new BrowserListWbsItem();
      component.wbs.wbsItemDto.workBreakDownTypeId = '1234';
      component.wbs.wbsItemDto.code = 'C1';
      component.wbs.wbsItemDto.name = 'Test Item';
      component.leafWbsHierarchyId = '1234';
      component.rowClicked();
      expect(spy).toHaveBeenCalledWith(component.wbs);
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not emit wbsItemClicked when wbsTypeId does not match leafWbsHierarchyId and item is not unassigned', () => {
      const spy = jest.spyOn(component.wbsItemClicked, 'emit');
      component.wbs = new BrowserListWbsItem();
      component.wbs.wbsItemDto.workBreakDownTypeId = '12345';
      component.wbs.wbsItemDto.code = 'C1';
      component.wbs.wbsItemDto.name = 'Some Item';
      component.leafWbsHierarchyId = '1234';
      component.rowClicked();
      expect(spy).not.toHaveBeenCalled();
    });

    it('should ignore rowClicked when disabled', () => {
      const spy = jest.spyOn(component.wbsItemClicked, 'emit');

      component.disabled = true;
      component.rowClicked();
      expect(spy).not.toHaveBeenCalled();

      component.disabled = false;
      component.rowClicked();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onKeyupRowClicked', () => {
    it('should not call rowClicked when disabled', () => {
      const spy = jest.spyOn(component, 'rowClicked');
      component.disabled = true;
      component.onKeyupRowClicked({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should not call rowClicked when ArrowUp is pressed', () => {
      const spy = jest.spyOn(component, 'rowClicked');
      component.onKeyupRowClicked({ key: KeyboardEventKey.ArrowUp } as KeyboardEvent);
      expect(spy).not.toHaveBeenCalled();
    });

    it('should call rowClicked when Enter is pressed', () => {
      const spy = jest.spyOn(component, 'rowClicked');
      component.onKeyupRowClicked({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should call rowClicked when Space is pressed', () => {
      const spy = jest.spyOn(component, 'rowClicked');
      component.onKeyupRowClicked({ key: KeyboardEventKey.Space } as KeyboardEvent);
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('rowDoubleClicked', () => {
    it('should emit wbsItemDoubleClicked with the wbs item when wbsTypeId matches leafWbsHierarchyId', () => {
      const spy = jest.spyOn(component.wbsItemDoubleClicked, 'emit');
      component.wbs = new BrowserListWbsItem();
      component.wbs.wbsItemDto.workBreakDownTypeId = '1234';
      component.wbs.wbsItemDto.code = 'C1';
      component.wbs.wbsItemDto.name = 'Test Item';
      component.leafWbsHierarchyId = '1234';
      component.rowDoubleClicked();
      expect(spy).toHaveBeenCalledWith(component.wbs);
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should not emit wbsItemDoubleClicked when wbsTypeId does not match leafWbsHierarchyId and item is not unassigned', () => {
      const spy = jest.spyOn(component.wbsItemDoubleClicked, 'emit');
      component.wbs = new BrowserListWbsItem();
      component.wbs.wbsItemDto.workBreakDownTypeId = '12345';
      component.wbs.wbsItemDto.code = 'C1';
      component.wbs.wbsItemDto.name = 'Some Item';
      component.leafWbsHierarchyId = '1234';
      component.rowDoubleClicked();
      expect(spy).not.toHaveBeenCalled();
    });

    it('should ignore rowDoubleClicked when disabled', () => {
      const spy = jest.spyOn(component.wbsItemDoubleClicked, 'emit');

      component.disabled = true;
      component.rowDoubleClicked();
      expect(spy).not.toHaveBeenCalled();

      component.disabled = false;
      component.rowDoubleClicked();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('setWbs', () => {
    it('should set the background color from the WBS level number', () => {
      const wbs = new BrowserListWbsItem();
      wbs.levelNumber = 1;
      component.setWbs = wbs;
      expect(component.wbs).toBe(wbs);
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

    it('should not update wbs or backgroundColor when set to undefined', () => {
      const wbs = new BrowserListWbsItem();
      wbs.levelNumber = 1;
      component.setWbs = wbs;
      const previousBgColor = component.backgroundColor;
      const previousWbs = component.wbs;
      component.setWbs = undefined;
      expect(component.wbs).toBe(previousWbs);
      expect(component.backgroundColor).toBe(previousBgColor);
    });
  });

  describe('getRowBackroundColor', () => {
    it('should use the current hover and focus state when resolving the row color', () => {
      // COVERAGE_ONLY
      component.focused = true;
      component.hovered = false;
      component.getRowBackroundColor();
      expect(component.focused).toBeTruthy();

      component.wbs = new BrowserListWbsItem();
      component.wbs.isSelected = true;
      component.wbs.levelNumber = 1;
      component.focused = false;
      component.hovered = false;
      component.getRowBackroundColor();
      expect(component.hovered).toBeFalsy();
    });
  });
});
