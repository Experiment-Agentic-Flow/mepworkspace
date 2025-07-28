
export class TotalsPageItemDto {
  static constraints = {
    subtotalName: { maxLength: 300 }
  };
  
  public id: string;
  public name: string;
  public estimateId:string;
  public value: number;
  public type: number;
  public rowType: number;
  public calcType: number;
  public tag: string;
  public active: boolean;
  public allocatable: boolean;
  public applyToOnlyTaxableItems: boolean;
  public excludeFromReports: boolean;
  public compoundingSubtotal: boolean;
  public restrictToCostTypes: string[]; // array of costTypeCodes
  public applyToMarkupsAndTotals: string[]; // array of Ids for markups/subtotals
  public conditions: string[]; // string representtaion of conditions
  public colorItemText: string;
  public colorItemBkgd: string;
  public isDeleted: boolean;
  public order: number;
  public lastModified: Date;
  public lastModifiedBy: string;
  public lastModifiedById: string;
  public created: Date;
  public createdBy: string;
  public createdById: string;
}



