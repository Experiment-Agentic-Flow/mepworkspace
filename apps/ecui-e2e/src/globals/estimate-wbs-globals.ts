import { element, by } from "protractor";

export class EstimateWBSGlobals {

  static estimateBreadcrumb = element(by.id('bcrumb0'));
  
  static estimateWBSName = '';
  static estimateWBSHierarchyLevels: number;
  static estimateWBSLevelNames = new Array();
  static estimateWBSCode = '';
  static estimateWBSDescription = '';
  static existingEstimateWBSTableName = '';
  static listOfEstimateWBSNames: string[];
  static estimateWBSTypeCodeAndDesList = [];
}
