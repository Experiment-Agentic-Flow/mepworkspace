import { element, by } from "protractor";

export class ItemsPageGlobals {

  static wbsCombobox = element.all(by.className('wbs-cell'));
  static wbsDropdownListItems = element.all(by.css("ul[class='wbs-droplist-container'][id*='droplist'] li[class='wbs-droplist-item'][id*='droplistitem']"));

  static costLibraryNameBreadCrumb = "";
  static itemCode = "";
  static costCenterName = "";
  static itemDescription = "";
  static costTypeTabLabel = "";
  static wbsTabFieldLabeltexts = new Array();
  static wbsChipText = "";
  static costCategoryComboboxValue = new Array();
  static unitsComboboxValue = "";
  static costCategoryDropdownListItems = new Array();
  static unitsDropdownListItems = new Array();
  static unitsDropdownFilteredListItems = new Array();
  static costCenterChipCountBeforeAdditionDeletion: number;
  static costCenterChipCountAfterAdditionDeletion: number;
  static retrievedCount: number;
  static equipmentProductivity = "";
  static subcontractorProductivity = "";
  static equipmentUnitCost = "";
  static materialUnitCost = "";
  static subcontractorUnitCost = "";
  static grandUnitCost = "";
  static costLibraryName = "";
  static costCenterOrLocationTextConfModal = "";
  static addWBSSuggestions = new Array();
  static addWBSSuggestionsForGivenSearchTerm = new Array();
  
  // CL Service

  static costLibraryItems = [];
  static itemsAttributedToAWBSMinor = [];
}