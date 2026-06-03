import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { EstimateWbsItemContainerComponent } from './estimate-wbs-item-container.component';
import { EstimateWbsItemRowComponent } from '../estimate-wbs-item-row/estimate-wbs-item-row.component';
import { BrowserListWbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

describe('EstimateWbsItemContainerComponent', () => {
  let component: EstimateWbsItemContainerComponent;
  let fixture: ComponentFixture<EstimateWbsItemContainerComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      declarations: [EstimateWbsItemContainerComponent, EstimateWbsItemRowComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateWbsItemContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('inputs', () => {
    it('should accept wbsItems and leafWbsHierarchyId inputs when they are set', () => {
      const item1 = new BrowserListWbsItem();
      item1.id = 'item-1';
      const item2 = new BrowserListWbsItem();
      item2.id = 'item-2';

      component.wbsItems = [item1, item2];
      component.leafWbsHierarchyId = 'hierarchy-id-123';

      expect(component.wbsItems).toEqual([item1, item2]);
      expect(component.wbsItems.length).toBe(2);
      expect(component.leafWbsHierarchyId).toBe('hierarchy-id-123');
    });
  });

  describe('wbsItemChildClicked', () => {
    it('should emit wbsItemClicked with the clicked child item when a child is clicked', () => {
      const wbsItem = new BrowserListWbsItem();
      wbsItem.id = 'clicked-item-id';
      wbsItem.code = 'CODE-1';
      const clickedSpy = jest.spyOn(component.wbsItemClicked, 'emit');
      const doubleClickedSpy = jest.spyOn(component.wbsItemDoubleClicked, 'emit');

      component.wbsItemChildClicked(wbsItem);

      expect(clickedSpy).toHaveBeenCalledTimes(1);
      expect(clickedSpy).toHaveBeenCalledWith(wbsItem);
      expect(doubleClickedSpy).not.toHaveBeenCalled();
    });

    it('should emit the exact wbsItem reference passed to wbsItemChildClicked when called', () => {
      const wbsItem = new BrowserListWbsItem();
      wbsItem.id = 'ref-check-id';
      const emittedItems: BrowserListWbsItem[] = [];
      component.wbsItemClicked.subscribe((item) => emittedItems.push(item));

      component.wbsItemChildClicked(wbsItem);

      expect(emittedItems.length).toBe(1);
      expect(emittedItems[0]).toBe(wbsItem);
    });
  });

  describe('wbsItemChildDoubleClicked', () => {
    it('should emit wbsItemDoubleClicked with the double-clicked child item when a child is double clicked', () => {
      const wbsItem = new BrowserListWbsItem();
      wbsItem.id = 'double-clicked-item-id';
      wbsItem.code = 'CODE-2';
      const doubleClickedSpy = jest.spyOn(component.wbsItemDoubleClicked, 'emit');
      const clickedSpy = jest.spyOn(component.wbsItemClicked, 'emit');

      component.wbsItemChildDoubleClicked(wbsItem);

      expect(doubleClickedSpy).toHaveBeenCalledTimes(1);
      expect(doubleClickedSpy).toHaveBeenCalledWith(wbsItem);
      expect(clickedSpy).not.toHaveBeenCalled();
    });

    it('should emit the exact wbsItem reference passed to wbsItemChildDoubleClicked when called', () => {
      const wbsItem = new BrowserListWbsItem();
      wbsItem.id = 'ref-check-double-id';
      const emittedItems: BrowserListWbsItem[] = [];
      component.wbsItemDoubleClicked.subscribe((item) => emittedItems.push(item));

      component.wbsItemChildDoubleClicked(wbsItem);

      expect(emittedItems.length).toBe(1);
      expect(emittedItems[0]).toBe(wbsItem);
    });
  });
});
