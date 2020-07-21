import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIconModule } from '@angular/material/icon';

import { GroupSortPanelComponent } from './group-sort-panel.component';
import { GroupSortRowComponent } from '../group-sort-row/group-sort-row.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TwineCommonModule, BsHierarchicalComboBoxComponent, TextInputComponent } from '@hcworkspace/twine-libraries';
import { EditingViewSortInfo } from '../group-sort-model';
import { ViewSortInfo, GroupMode } from '../../spreadsheet/view/ViewInfo';
import { EstimateItem } from '../../spreadsheet/data/EstimateItem';
import { DataType } from '../../spreadsheet/field/DataType';
import { ChangeDetectorRef, ElementRef } from '@angular/core';
import { FieldListDropdownComponent } from 'libs/twine-libraries/src/lib/common/FieldListDropdownComponent';

// Todo Later
describe('GroupSortPanelComponent', () => {
  let component: GroupSortPanelComponent;
  let fixture: ComponentFixture<GroupSortPanelComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, MatIconModule, TwineCommonModule],
      declarations: [GroupSortPanelComponent, GroupSortRowComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupSortPanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check add sort row 1', () => {
    component.allEditingViewSortInfo = [];
    component.addNewSortRow();
    expect(component.allEditingViewSortInfo.length).toBe(1);
    expect(component.hasNewSortRow).toBeTruthy();
    component.addNewSortRow();
    expect(component.allEditingViewSortInfo.length).toBe(1);
  });

  it('should check add sort row 2', () => {
    component.selectedView = "Takeoff View"
    let sortInfo = new EditingViewSortInfo();
    sortInfo.id = "2";
    sortInfo.viewSortInfo = new ViewSortInfo(EstimateItem.typeId, component.selectedView, "description", DataType.String, GroupMode.HeadTotals);
    sortInfo.viewSortInfo.fieldDisplayName = "Code";
    component.allEditingViewSortInfo = [sortInfo];
    component.addNewSortRow();
    expect(component.allEditingViewSortInfo.length).toBe(2);
  });

  it('should check add sort - mock editing sort row to check focus', () => {
    component.allEditingViewSortInfo = [];
    let sortInfo = new EditingViewSortInfo();
    sortInfo.id = undefined;
    sortInfo.fieldComboBox = new FieldListDropdownComponent();
    sortInfo.fieldComboBox.fieldListButton = { input: { nativeElement: document.createElement('div') } } as TextInputComponent;
    let fromViewSortInfo = spyOn(EditingViewSortInfo, 'fromViewSortInfo');
    fromViewSortInfo.and.returnValue(sortInfo);
    component.addNewSortRow();
    expect(component.allEditingViewSortInfo.length).toBe(1);
  });

  it('should check add sort- mock editing sort row to check scrollIntoView', () => {
    let sortInfo = new EditingViewSortInfo();
    component.allEditingViewSortInfo = [];
    let newSort = sortInfo;
    newSort.id = undefined;
    newSort.divSortGroupRow = document.createElement('div');
    let fromSortVM = spyOn(EditingViewSortInfo, 'fromViewSortInfo');
    fromSortVM.and.returnValue(newSort)
    component.addNewSortRow();
    expect(component.allEditingViewSortInfo.length).toBe(1);
  });

  it('should update new sort row', () => {
    component.selectedView = "Takeoff View"
    let sortInfo = new EditingViewSortInfo();
    sortInfo.id = "2";
    sortInfo.viewSortInfo = new ViewSortInfo(EstimateItem.typeId, component.selectedView, "description", DataType.String, GroupMode.HeadTotals);
    sortInfo.viewSortInfo.fieldDisplayName = "Code";
    component.allEditingViewSortInfo = [sortInfo];
    component.updateSortRow(component.allEditingViewSortInfo[0]);
    expect(component.allEditingViewSortInfo.length).toBe(1);

    let sortData = new EditingViewSortInfo();
    sortData.id = "3";
    sortData.viewSortInfo = new ViewSortInfo(EstimateItem.typeId, component.selectedView, "description", DataType.String, GroupMode.HeadTotals);
    sortData.viewSortInfo.fieldDisplayName = "Takeoff Quantity";
    component.updateSortRow(sortData);
    expect(component.allEditingViewSortInfo.length).toBe(1);
    expect(component.allEditingViewSortInfo[0].viewSortInfo.fieldDisplayName).not.toEqual(sortData.viewSortInfo.fieldDisplayName);
  });

  it('restrictSidePanelClosing',()=>{
    let spy = spyOn(component.keepSidePanelOpen,'emit');
    component.restrictSidePanelClosing(true);
    expect(spy).toHaveBeenCalled();
  });

  it('restrictSidePanelClosing',()=>{
    let spy = spyOn(component.keepSidePanelOpen,'emit');
    component.onFocusOut({} as FocusEvent);
    expect(spy).toHaveBeenCalled();
  });
});
