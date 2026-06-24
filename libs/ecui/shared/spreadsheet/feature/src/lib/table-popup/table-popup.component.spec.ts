import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ColumnInfo, DataType } from '@hcworkspace/ecui/utils-common-model';

import { TablePopupComponent } from './table-popup.component';
import { SortingColumnHeadersLogic, ViewColumnInfo } from '@hcworkspace/ecui/ui-common';

describe('TablePopupComponent', () => {
  let component: TablePopupComponent;
  let fixture: ComponentFixture<TablePopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TablePopupComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(TablePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('onCancel', () => {
    it('should emit undefined when onCancel is called', () => {
      const closeEmit = jest.spyOn(component.close, 'emit');
      component.onCancel();
      expect(closeEmit).toHaveBeenCalledTimes(1);
      expect(closeEmit).toHaveBeenCalledWith(undefined);
    });
  });

  describe('onConfirm', () => {
    it('should emit true when onConfirm is called', () => {
      const closeEmit = jest.spyOn(component.close, 'emit');
      component.onConfirm();
      expect(closeEmit).toHaveBeenCalledTimes(1);
      expect(closeEmit).toHaveBeenCalledWith(true);
    });
  });

  describe('init', () => {
    it('should set all properties when init is called with full data', () => {
      const columnInfo: ColumnInfo = new ViewColumnInfo('abc', 'A B C', DataType.String, 20);
      const columnInfos: ColumnInfo[] = [columnInfo];
      const columnHeadersLogic = new SortingColumnHeadersLogic<object>();
      const data = {
        columnInfos,
        columnHeadersLogic,
        headingText: 'Item Is Deleted',
        titleText: 'Confirm Delete',
        confirmButton: 'Yes',
        cancelButton: 'No'
      };

      component.init(data);

      expect(component.messageText).toEqual('Item Is Deleted');
      expect(component.titleText).toEqual('Confirm Delete');
      expect(component.confirmText).toEqual('Yes');
      expect(component.cancelText).toEqual('No');
      expect(component.columnInfos).toBe(columnInfos);
      expect(component.columnHeadersLogic).toBe(columnHeadersLogic);
    });

    it('should leave optional fields undefined when init is called without optional data', () => {
      const columnInfos: ColumnInfo[] = [];
      const columnHeadersLogic = new SortingColumnHeadersLogic<object>();
      const data = { columnInfos, columnHeadersLogic };

      component.init(data);

      expect(component.columnInfos).toBe(columnInfos);
      expect(component.columnHeadersLogic).toBe(columnHeadersLogic);
      expect(component.messageText).toBeUndefined();
      expect(component.titleText).toBeUndefined();
      expect(component.confirmText).toBeUndefined();
      expect(component.cancelText).toBeUndefined();
    });
  });
});
