export class WBSGlobals {
  static wbsName = '';
  static wbsHierarchyLevels: number;
  static wbsLevelNames = new Array();
  static onlineWBSTypeCodeAndDesList: string[] = [];
  static wbsItemCode = '';
  static wbsDescription = '';
  static parentWorkBreakdownsFromTheUI = [];
  static childrenWorkBreakdownsFromTheUI = [];
  static wbsTypesUnderAWBSTable = [];

  // WBS Service

  static wbsTypeHeaders = [];
  static wbsTypeNames = [];
  static wbsTypeCodes = [];
  static minorWBSTypeCode = '';
  static workBreakdownsOfSpecificWBSType = [];
  static childWorkBreakdowns = [];
  static rootWBSTypeId = '';
  static wbsTypesHierarchy = [];
  static workBreakdownId = '';
  static parentWorkbreakdownId = '';
  static parentWorkBreakdownIds = [];
  static workBreakdownCodeAndDes = [];
  static wbsHierarchy = [];
  static siblingsThatBelongToGivenWorkBreakdownChoice = [];
  static workBreakdownsThatHaveAtLeastOneChild = [];
  static workBreakdownsThatBelongToGivenRootWorkBreakdownTypeId = [];
}
