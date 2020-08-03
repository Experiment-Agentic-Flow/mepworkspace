import { ViewSortInfo, GroupMode } from "../spreadsheet/view/ViewInfo";
import { DataType } from "../spreadsheet/field/DataType";
import { Guid } from "guid-typescript";
import { FieldListDropdownComponent } from "libs/twine-libraries/src/lib/common/FieldListDropdownComponent";

export class EditingViewSortInfo {
  viewSortInfo: ViewSortInfo;
  id: string;
  name: string;
  isRowSelected: boolean = false;
  fieldComboBox: FieldListDropdownComponent;
  lastFocusElement: HTMLElement;
  divSortGroupRow: HTMLElement;
  isExpanded: boolean = true;
  isCreateSave: boolean = false;

  grouping: boolean = false;
  descending: boolean = true;

  constructor() { }

  get isNewSortRow(): boolean {
    return this.id == null || this.id == undefined;
  }

  static fromViewSortInfo(viewSortInfo: ViewSortInfo): EditingViewSortInfo {
    let editingViewSortInfo: EditingViewSortInfo = new EditingViewSortInfo();
    editingViewSortInfo.viewSortInfo = viewSortInfo;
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

export class SortData {
  public name: string;
  public id: string;
  public disabled: boolean;
  constructor(public categoryName: string,
    public iconName: string,
    public members?: any[],
    public memberNameProperty?: string,
    public memberKeyProperty?: string,
    isDisabled: boolean = false
  ) {
    this.id = Guid.create().toString();
    this.name = categoryName;
    this.disabled = isDisabled;
  }
}
