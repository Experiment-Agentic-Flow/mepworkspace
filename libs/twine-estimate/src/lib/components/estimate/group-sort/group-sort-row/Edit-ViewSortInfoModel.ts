import { TextInputLogic, TextInputComponent } from "@hcworkspace/twine-libraries";
import { ViewSortInfo,GroupMode } from "../../spreadsheet/view/ViewInfo";
import { DataType } from "../../spreadsheet/field/DataType";


export class EditingViewSortInfo {
  viewSortInfo: ViewSortInfo;
  isRowSelected: boolean = false;
  //originalCostTypeTemplate: ViewSortInfo;
  //costTypeTemplate: ViewSortInfo;   

  static fromViewSortInfo(viewSortInfo: ViewSortInfo): EditingViewSortInfo {
    let editingViewSortInfo: EditingViewSortInfo = new EditingViewSortInfo();
    editingViewSortInfo.viewSortInfo = viewSortInfo;
    return editingViewSortInfo;
  }

  toViewSortInfo(dto:EditingViewSortInfo): ViewSortInfo {
    let viewSortInfo:ViewSortInfo;
    viewSortInfo.fieldName = dto.viewSortInfo.fieldName || "";
    viewSortInfo.fieldDisplayName = dto.viewSortInfo.fieldDisplayName || "";
    viewSortInfo.dataType = dto.viewSortInfo.dataType || DataType.String;
    viewSortInfo.grouping = dto.viewSortInfo.grouping || GroupMode.None;
    return viewSortInfo;
  }

  
}