import { GroupMode, ViewSortInfo } from "libs/ecui/ui-common/src/lib/components/spreadsheet/view/view-info";
import { Guid } from "guid-typescript";
import { FieldListDropdownComponent } from "libs/ecui/ui-common/src/lib/components/field-list-dropdown/field-list-dropdown.component";

export class EditingViewSortInfo {
  viewSortInfo: ViewSortInfo;
  id: string;
  name: string;
  isRowSelected = false;
  fieldComboBox: FieldListDropdownComponent;
  lastFocusElement: HTMLElement;
  divSortGroupRow: HTMLElement;
  isExpanded = true;
  isCreateSave = false;

  grouping = false;
  descending = true;

  get separatorCount(): number {
    return this.viewSortInfo?.separators ?? 0;
  }

  set separatorCount(value: number) {
    if (this.viewSortInfo)
      this.viewSortInfo.separators = (value ?? 0);
  }

  // get separatorChoice(): string {
  //   return (this.viewSortInfo?.separators ?? 0).toString();
  // }

  // set separatorChoice(value: string) {
  //   let count = (value ? parseInt(value) : 0); 
  //   if (this.viewSortInfo)
  //     this.viewSortInfo.separators = count;
  // }  

  constructor() { }

  get isNewSortRow(): boolean {
    return this.id == null || this.id === undefined;
  }

  static fromViewSortInfo(viewSortInfo: ViewSortInfo): EditingViewSortInfo {
    const editingViewSortInfo: EditingViewSortInfo = new EditingViewSortInfo();
    editingViewSortInfo.viewSortInfo = viewSortInfo;
    editingViewSortInfo.name = viewSortInfo.fieldDisplayName;
    editingViewSortInfo.descending = viewSortInfo.descending;
    editingViewSortInfo.grouping = viewSortInfo.grouping === GroupMode.HeadTotals ? true : false;
    return editingViewSortInfo;
  }

  // Not in use
  // static toViewSortInfo(dto: EditingViewSortInfo): ViewSortInfo {
  //   let viewSortInfo: ViewSortInfo;
  //   viewSortInfo.fieldName = dto.viewSortInfo.fieldName || "";
  //   viewSortInfo.fieldDisplayName = dto.viewSortInfo.fieldDisplayName || "";
  //   viewSortInfo.dataType = dto.viewSortInfo.dataType || DataType.String;
  //   viewSortInfo.grouping = dto.viewSortInfo.grouping || GroupMode.None;
  //   return viewSortInfo;
  // }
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
