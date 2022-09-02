import {
  AllDetailsView,
  LaborView,
  MaterialView,
  EquipmentView,
  SubcontractorView,
  IncompleteTakeoffView,
  UnitPricesView,
  TakeoffView
} from '../estimateGrid/pages/viewInfo';
import { element, by } from 'protractor';
import { ItemDescriptionTextAndItsColor } from '../estimateGrid/pages/groupInfo';

export class EstimateGridGlobals {
  static estimateNameTitle = element(by.id('title-header-text'));
  static itemDescriptionEstGrid = element.all(by.id('celldescription'));

  static estimateUnitTotalsBar = '';
  static listOfWBSMinorCodesEstGrid: string[];
  static listOfItemDescriptionEstGrid: string[];
  static listOfItemCodeEstGrid: string[];
  static laborConversion: number[];
  static laborHours: number[];
  static takeoffQuantity: number[];
  static takeoffUnit: string[];
  static subcontractorConversion: number[];
  static subcontractorHours: number[];
  static materialConversion: number[];
  static materialQuantity: number[];
  static equipmentConversion: number[];
  static laborRate: number[];
  static laborTotal: number[];
  static equipmentTotal: number[];
  static subcontractorTotal: number[];
  static materialRate: number[];
  static materialTotal: number[];
  static equipmentRate: number[];
  static laborUnitCost: number[];
  static subcontractorUnitCost: number[];
  static materialUnitCost: number[];
  static materialWaste: number[];
  static materialUnit: string[];
  static equipmentUnitCost: number[];
  static equipmentHours: number[];
  static otherUnitCost: number[];
  static otherTotal: number[];
  static grandUnitCost: number[];
  static grandTotal: number[];
  static estimateGridItemDetails = [];
  static takeoffItemsInfo: Array<TakeoffView>;
  static allDetailsItemsInfo: Array<AllDetailsView>;
  static laborItemsInfo: Array<LaborView>;
  static materialItemsInfo: Array<MaterialView>;
  static equipmentItemsInfo: Array<EquipmentView>;
  static subcontractorItemsInfo: Array<SubcontractorView>;
  static incompleteTakeoffItemsInfo: Array<IncompleteTakeoffView>;
  static unitCostsItemsInfo: Array<UnitPricesView>;
  static listOfItemDescriptionTextAndItsColor: Array<ItemDescriptionTextAndItsColor>;
  static sortInfo = [];
  static extractedLaborItems = [];
  static extractedItemCodeOfLaborItem = [];
  static extractedEquipmentItems = [];
  static extractedMaterialItems = [];
  static extractedSubcontractorItems = [];
  static extractedIncompleteTakeoffItems = [];
  static costTypesAndWBSSuggestionsForGivenSearchTerm = [];
  static availableTwineViews = [];
  static availableUserDefinedViews = [];
  static listOfItemsInTheTakeoffOrder = [];
  static laborHoursItemValue: number;
  static laborTotalItemValue: number;
  static materialPriceItemValue: number;
  static materialTotalItemValue: number;
  static takeoffQuantityValue: number;
  static viewName = '';
  static currentViewOptionsList = [];
  static activeCellText = '';
  static listOfSortGroupChips = [];
  static minorWBSTypeCodeFieldName = '';

  // Estimate Service

  static estimatesList = [];
  static estimateId = '';
  static takeoffRecords: [{}] = [{}];
  static takeoffRecordSecondaryPayload = {};
  static takeoffRecordSelectedCostTypes = [];
  static wbsesAttributedToTheTakeoffRecord = [];
  static WBSMinorIdsLinkedToTakeoffRecord = [];
  static estInfo = {};
  static estTotalsInfo: [{}] = [{}];
}
