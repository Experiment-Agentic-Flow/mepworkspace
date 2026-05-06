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
    it('should emit onCancel', () => {
      const closeEmit = jest.spyOn(component.close, 'emit');
      component.onCancel();
      expect(closeEmit).toHaveBeenCalled();
    });
  });

  describe('onConfirm', () => {
    it('should emit onConfirm', () => {
      const closeEmit = jest.spyOn(component.close, 'emit');
      component.onConfirm();
      expect(closeEmit).toHaveBeenCalled();
    });
  });

  describe('init', () => {
    it('should initialise data', () => {
      let columnInfo: ColumnInfo = new ViewColumnInfo('abc', 'A B C', DataType.String, 20);
      let columnInfos:ColumnInfo[] = [];
      let deletedMessage = 'Item Is Deleted';
      columnInfos.push(columnInfo);
      let data = {
        columnInfos: columnInfos,
        columnHeadersLogic: new SortingColumnHeadersLogic<Object>(),
        deletedItemMessage:deletedMessage
      };

      component.init(data);
      expect(component.messageText).toEqual(deletedMessage);
    });
  });
});
