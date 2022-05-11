import { CostCategory } from "@hcworkspace/ecui/shared/cost-library/data-access";
import { ViewColumnInfo, ViewState } from "@hcworkspace/ecui/ui-common";
import { DataType, DataTypeUtils, FieldPath, FormatParse } from "@hcworkspace/ecui/utils-common";
import { CostItem } from "../../data/CostItem";
import { Estimate } from "../../data/Estimate";
import { EstimateItem } from "../../data/EstimateItem";
import { TotalsPageItemCalculatedValue } from "../../data/totalspageitem";
import { EstimatingEntity } from "../../data/TwineRec";

export class EstimateStatusBar {
    private _costTypes: {code: string, costCategory: string}[] = [];
    public estimate: Estimate;
    public statusbarEntries: ViewColumnInfo[] = [];
    public statusbarEntriesWithoutItem: ViewColumnInfo[] = [];  
    public prefixGlobal = "global";
    public prefixProject = "project";
    public prefixEstimate = "estimate";
    public prefixEstimateItem = "estimateItem";
    public showCaptionLabels = false;

    defaultStatusbarEntries: ViewColumnInfo[] = [
        {label: "Estimate:", fieldName: "estimate"} as ViewColumnInfo, 
        {label: "Total", fieldName: "estimate." + FieldPath.nameof<Estimate>("total"), format: "C0:Z+", dataType: DataType.Number} as ViewColumnInfo, 
        {label: "Unit Cost", fieldName: "estimate." + FieldPath.nameof<Estimate>("unitCost"), format: "C2:Z+", dataType: DataType.Number} as ViewColumnInfo,
        {label: "Labor Hours", fieldName: "estimate." + FieldPath.nameof<Estimate>("netCostsByCostCode") + ".Labor." + FieldPath.nameof<TotalsPageItemCalculatedValue>("quantity"), format: "N0:Z+", dataType: DataType.Number} as ViewColumnInfo,
        {label: "Item:", fieldName: "estimateItem"} as ViewColumnInfo, 
        {label: "Total", fieldName: "estimateItem." + FieldPath.nameof<EstimateItem>("total"), format: "C2:Z+" , dataType: DataType.Number} as ViewColumnInfo, 
        {label: "Unit Cost", fieldName: "estimateItem." + FieldPath.nameof<EstimateItem>("totalUnitCost"), format: "C2:Z+" , dataType: DataType.Number} as ViewColumnInfo,
        {label: "Labor Hours", fieldName: "estimateItem." + FieldPath.nameof<EstimateItem>("costItemsByCode") + ".Labor." + CostItem.nameof("quantityAdjusted"), format: "N1:Z+" , dataType: DataType.Number} as ViewColumnInfo,
        //{label: "Item Location", fieldName: "estimateItem.Location.name", format: "" , dataType: DataType.String} as ViewColumnInfo 
    ];  

    constructor(public viewState: ViewState) {
        this.loadEntries();
    }

    set costTypes(value: {code: string, costCategory: string}[]) {
        this._costTypes = value;
        this.loadEntries();
    }

    isSectionLabel(columnInfo: ViewColumnInfo): boolean{
        return columnInfo.fieldName.split(".").length <= 1;
    }

    private loadEntries() {
        const laborCostType = this._costTypes ? this._costTypes.firstOrDefault(ct => ct.costCategory == CostCategory.Labor) : undefined;
        const entries: ViewColumnInfo[] = [];      
        this.statusbarEntries = [];
        this.defaultStatusbarEntries.forEach(entry => {
            const copied = {} as ViewColumnInfo;
            Object.assign(copied, entry);
            if (this.showCaptionLabels == true || ! this.isSectionLabel(entry)) {
                entries.push(copied);
            }

            if (this.showCaptionLabels == false) {
                if (copied.fieldName.startsWith(this.prefixEstimateItem + "."))
                    copied.label = "Item " + copied.label;
                if (copied.fieldName.startsWith(this.prefixEstimate + "."))
                    copied.label = "Estimate " + copied.label;
            }

            if (laborCostType && copied.fieldName.indexOf(".Labor.") >= 0) {
                copied.fieldName = copied.fieldName.replace(".Labor.", "." + laborCostType.code + ".");
            }
        });

        this.statusbarEntries = entries; 
        this.statusbarEntriesWithoutItem = entries.filter(ci => ! ci.fieldName.startsWith("estimateItem"));               
    }

    statusbarEntryTextGetter = (columnInfo: ViewColumnInfo) => {
      let text = "";  
      if (columnInfo) {
          const parts = columnInfo.fieldName.split(".");
          if (parts.length > 1) {
              const prefix = parts[0];
              const prefixLength = prefix.length+1;
              const fieldName = columnInfo.fieldName.substr(prefixLength);

              switch (prefix) {
                  case this.prefixEstimate: {
                      if (this.estimate) {  
                        const value = this.estimate.getFieldValue(fieldName) ?? DataTypeUtils.defaultValueFromDataType(columnInfo.dataType);
                        text = FormatParse.getFormattedValueText(value, columnInfo.format);
                      }
                      break;
                  }
                  case this.prefixEstimateItem: {
                    const entity = this.viewState.getActiveViewRec() as EstimatingEntity;
                    if (entity) {
                        const value = entity.getFieldValue(fieldName) ?? DataTypeUtils.defaultValueFromDataType(columnInfo.dataType);
                       
                        text = FormatParse.getFormattedValueText(value, columnInfo.format);
                    }
                    break;
                  }
                  case this.prefixProject: {
                      break;
                  }
                  case this.prefixGlobal: {
                      break;
                  }
              }
          }
      }
      return text;
    }
}