import { ConditionInfo } from "@hcworkspace/ecui/utils-common-model";
import { EstimatingEntity } from './estimating-entity';
import { TotalsPageItemType } from "./totals-page-item-type";
import { MarkupCalcType } from "./markup-calc-type";

export class TotalsPageItemBase extends EstimatingEntity {
  public name: string;
  public value: number;
  public type: TotalsPageItemType;
  public rowType: number; // TODO: Delete this field
  public calcType: MarkupCalcType;
  public tag: string;
  public active: boolean;
  public allocatable: boolean;
  public applyToOnlyTaxableItems: boolean;
  public excludeFromReports: boolean;
  public compoundingSubtotal: boolean;
  //public percentSteps: PercentStep[]; // someday, if we support bonds
  public restrictToCostTypes: string[]; // array of costTypeCodes
  public applyToMarkupsAndTotals: string[]; // array of Ids for markups/subtotals
  public conditions: ConditionInfo[];
  public colorItemText: string;
  public colorItemBkgd: string;
  public lastModifiedOn: Date;
  public lastModifiedBy: string;
  public lastModifiedById: string;
  public createdOn: Date;
  public createdBy: string;
  public createdById: string;
}
