import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ColumnInfo, DataType } from '@hcworkspace/ecui/utils-common-model';
import { SortingColumnHeadersLogic } from '../../sorting-column-header/sorting-column-header.component';
import { ViewColumnInfo } from '../view/view-info';

import { TablePopupComponent } from './table-popup.component';

describe('TablePopupComponent', () => {
  let component: TablePopupComponent;
  let fixture: ComponentFixture<TablePopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TablePopupComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TablePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  
  it("should emit onCancel", () => {
    const closeEmit = spyOn(component.close, "emit");
    component.onCancel();
    expect(closeEmit).toHaveBeenCalled();
  });

  it("should emit onConfirm", () => {
    const closeEmit = spyOn(component.close, "emit");
    component.onConfirm();
    expect(closeEmit).toHaveBeenCalled();
  });

  it("should initialise data", () => {
    let columnInfo: ColumnInfo = new ViewColumnInfo('abc', 'A B C', DataType.String, 20);
    let columnInfos:ColumnInfo[] = [];
    let deletedMessage = "Item Is Deleted";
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
