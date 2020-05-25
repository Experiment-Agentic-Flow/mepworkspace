import { ViewSortInfo, GroupMode } from "../spreadsheet/view/ViewInfo";
import { DataType } from "../spreadsheet/field/DataType";
import { Guid } from "guid-typescript";
import { BsHierarchicalComboBoxComponent } from "@hcworkspace/twine-libraries";

export class EditingViewSortInfo {
  viewSortInfo: ViewSortInfo;
  id: string;
  name: string;
  isRowSelected: boolean = false;
  fieldComboBox: BsHierarchicalComboBoxComponent;
  lastFocusElement: HTMLElement;
  divSortGroupRow: HTMLElement;
  isExpanded: boolean = true;
  isCreateSave: boolean = false;
  
  grouping: boolean = false;
  descending: boolean = false;

  constructor() { }

  get isNewSortRow(): boolean {
    return this.id == null || this.id == undefined;
  }

  // set itemId(id) {
  //   this.id=id;
  // }

  static fromViewSortInfo(viewSortInfo: ViewSortInfo): EditingViewSortInfo {
    let editingViewSortInfo: EditingViewSortInfo = new EditingViewSortInfo();
    editingViewSortInfo.viewSortInfo = viewSortInfo;
    //editingViewSortInfo.id = Guid.create().toString();
    editingViewSortInfo.name = viewSortInfo.fieldDisplayName;
    editingViewSortInfo.descending = viewSortInfo.descending;
    editingViewSortInfo.grouping = viewSortInfo.grouping == GroupMode.HeadTotals ? true : false;
    return editingViewSortInfo;
  }

  toViewSortInfo(dto: EditingViewSortInfo): ViewSortInfo {
    let viewSortInfo: ViewSortInfo;
    viewSortInfo.fieldName = dto.viewSortInfo.fieldName || "";
    viewSortInfo.fieldDisplayName = dto.viewSortInfo.fieldDisplayName || "";
    viewSortInfo.dataType = dto.viewSortInfo.dataType || DataType.String;
    viewSortInfo.grouping = dto.viewSortInfo.grouping || GroupMode.None;
    return viewSortInfo;
  }
}
