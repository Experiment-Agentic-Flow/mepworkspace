import { element, by, browser, protractor } from 'protractor';
import {
  browserWaitUntilVisibilityOf,
  browserWaitUntilElementIsClickable,
  browserWaitUntilInvisibilityOf,
  browserWaitUntilStalenessOf
} from '../../../../../common_e2e_files/utils/browser-wait-helper.util';
import { EstimateGridGlobals } from '../../globals/estimate-grid-globals';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { SortTableUtil } from '../../common/utils/sort-table-helper.util';
import { WBSItemsPage } from '../../wbsTable/pages/wbs-items.page';
import { WBSGlobals } from '../../globals/wbs-global';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { NavigateToAnEstimateUtil } from '../../estimateLandingPage/utils/navigation-helper.util';
import { CreateEstimateUtil } from '../../estimateCreationWizard/utils/create-estimate-helper.util';
import { GetCCAndItsTypeUtil } from '../../costTypeTable/util/get-list-of-cost-category-along-with-its-type-helper.util';
import { CostTypeTableGlobals } from '../../globals/cost-type-table-global';
import { waitForTextToBePresentInElement } from '../../common/utils/browser-wait-helper.util';
import { async } from 'q';
import {
  AllDetailsView,
  LaborView,
  MaterialView,
  EquipmentView,
  SubcontractorView,
  IncompleteTakeoffView,
  UnitPricesView,
  TakeoffView
} from './viewInfo';

const jsonEstimateGridData = require('../testData/data.json');
const dragAndDrop = require('html-dnd').code;
const jsonCommon = require('../../common/testData/data.json');

const sortTableUtil = new SortTableUtil();
const wbsItemsPage = new WBSItemsPage();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const navigateToAnEstimateUtil = new NavigateToAnEstimateUtil();
const getCCAndItsTypeUtil = new GetCCAndItsTypeUtil();

export class EstimateGridPage {
  static timeout = 30000;

  estimateName = element(by.id('estimate-name'));
  addItems = element(by.xpath("//span[contains(text(),'+ ADD ITEMS')]"));
  availableViewsCombobox = element(by.id('allDetailsViewComboboxButton'));
  availableViewsComboboxSel = element(by.id('allDetailsViewComboboxSel'));
  availableViewsComboboxList = element(by.id('allDetailsViewComboboxList'));
  searchInputViewsDropdown = element(by.id('search-input'));
  searchClearViewsDropdown = element(by.id('ViewsDropdown'));
  availableViewsCount = element(by.id('available-views'));
  manageCurrentView = element(by.id('manage-view'));
  saveAsOption = element(by.id('saveAs'));
  saveOption = element(by.id('save'));
  changeViewNameOption = element(by.id('rename'));
  setAsDefaultOption = element(by.id('default'));
  duplicateView = element(by.id('duplicate'));
  viewPopupInput = element(by.id('view-popup-input'));
  viewPopupOkButton = element(by.id('view-popup-okButton'));
  snackbar = element(by.css("tr td[class='snacktext']"));
  visualCueUnhide = element.all(by.css("div[id*='unhideleft']"));
  takeoffViewOption = element(by.id('takeoff-list'));
  twineViewsSectionHeader = element(by.id('TrimbleSupplied-view'));
  twineViewsOptions = element.all(by.css("div[id='TrimbleSupplied-list'] a span"));
  userDefinedViewsOptions = element.all(by.css("div[id='User-list'] a span"));
  systemViewsSection = element(by.id('views-dropdown-list'));
  systemViewsOptions = element.all(by.className('dropdown-item useEllipses centerVertical justify-content-between'));
  expandCollapseIconTwineViews = element(by.id('TrimbleSupplied-expand-collapse-icon'));
  expandCollapseIconUserDefinedViews = element(by.id('User-expand-collapse-icon'));
  gridColumnHeaders = element.all(
    by.xpath(
      "//div[@class='wj-colheaders']//child::div[@class='wj-cell wj-header']//child::div[contains(@id,'header')][@class='col-auto headerText centerVertical align-items-center text-truncate']"
    )
  );
  itemDescriptionColHeader = element(by.id('headerdescription'));
  itemDesSortIndicator = element(by.css("div[id='headerItemDescription'] span"));
  takeoffQuantityColHeader = element(by.id('headerTakeoffQuantity'));
  takeoffQuantitySortIndicator = element(by.css("div[id='headerTakeoffQuantity'] span"));
  laborHoursColHeader = element(by.id('headerLaborHours'));
  laborTotalColHeader = element(by.id('headercostItemsByCode.Labor.total'));
  laborConversionHeader = element(by.id('headercostItemsByCode.Labor.conversion'));
  materialPriceColHeader = element(by.id('headerMaterialPrice'));
  materialTotalColHeader = element(by.id('headerMaterialTotal'));
  contextMenu = element(by.id('_dropdown'));
  contextMenuItems = element.all(by.css("div[id='_dropdown'] div"));
  takeoffQuantity = element.all(by.id('celltakeoffQuantity'));
  takeoffUnit = element.all(by.id('celltakeoffUnit'));
  materialUnit = element.all(by.id('cellcostItemsByCode.Material.unit'));
  laborHoursItem = element.all(by.id('cellLaborHours'));
  materialPriceItem = element.all(by.id('cellMaterialPrice'));
  materialTotalItem = element.all(by.id('cellMaterialTotal'));
  laborTotalItem = element.all(by.id('cellLaborTotal'));
  addEstimateItemDialog = element(by.id('dialog-add-item-estimate-modal'));
  addEstimateItemDialogTitle = element(by.id('add-estimate-items-title'));
  addEstimateItemDialogCancelButton = element(by.id('estimate-add-item-cancel-buttonButton'));
  selectedCLAddEstDialog = element(by.id('addEstimateItemCostLibrariesSel'));
  selectedWBSAddEstDialog = element(by.id('addEstimateItemWbsHierarchiesSel'));
  expandCollapseIconWBSTree = element.all(by.css("div[id='ExpandCollapseIcon'] i"));
  noItemsSelectedYetAddEstDialog = element(by.id('no-cl-items-selected'));
  takeoffItemsTitleAddEstDialog = element(by.id('takeoff-items-title'));
  wbsItemCodeDesLeftPane = element.all(by.id('estimate-wbs-item-code-description'));
  wbsItemRowLeftPane = element.all(by.id('estimate-wbs-item-row'));
  wbsNodeLeftPaneBgColor = element.all(by.className('row h-100 align-items-center'));
  clItemRowMiddlePane = element.all(by.id('estimate-item-row'));
  clItemRowsInSelectedState = element.all(by.className('row cl-item-row cursor-pointer align-items-center highlight'));
  clItemCodeDesUnitMiddlePane = element.all(by.id('estimate-item-row-code-desc-unit'));
  clItemDescMiddlePane = element.all(by.id('estimate-item-row-description'));
  clDropdownAddEstItemDialog = element(by.id('addEstimateItemCostLibraries'));
  clDropdownListAddEstItemDialog = element(by.id('addEstimateItemCostLibrariesList'));
  clDropdownListItemsAddEstItemDialog = element.all(by.css("ul[id='addEstimateItemCostLibrariesList'] li a"));
  wbsDropdownAddEstItemDialog = element(by.id('addEstimateItemWbsHierarchies'));
  wbsDropdownListAddEstItemDialog = element(by.id('addEstimateItemWbsHierarchiesList'));
  wbsDropdownListItemsAddEstItemDialog = element.all(by.css("ul[id='addEstimateItemWbsHierarchiesList'] li a"));
  takeoffItemsPane = element(by.id('estimate-takeoff-items-card'));
  takeoffItemsCodeDesc = element.all(by.id('takeoff-item-row-code-desc'));
  takeoffItemsXIcon = element.all(by.css("div[id='takeoff-item-cancel-icon'] i"));
  wijimoLicenseCloseButton = element(by.xpath("//button[contains(text(), 'CLOSE')]"));
  estimateColoumnHeader = element.all(by.className('col headerText centerVertical'));
  estimateColoumHeaderFreeze = element(by.css("div[wj-part='ch']"));
  takeoffItemDescription = element.all(by.css("div[class='col-auto h-100 pl-2 pr-5']"));
  takeoffItemDescriptionBar = element.all(by.css("div[class='text-input-div-medium text-input-div-flat-border']"));
  descriptionError = element.all(by.css("span[id*='Error']"));
  addButtonAddEstItemDialog = element(by.id('estimate-add-item-add-buttonButton'));
  itemDescriptionEstGrid = element.all(by.id('celldescription'));
  itemCodeEstGrid = element.all(by.id('cellcode'));
  unitColHeader = element(by.id('headerUnit'));
  unitCell = element.all(by.id('cellUnit'));
  sortColumnAToZ = element(by.xpath("//div[contains(text(),'Sort Column A-Z')]"));
  sortColumnZToA = element(by.xpath("//div[contains(text(),'Sort Column Z-A')]"));
  verticalCue = element.all(by.css("div[class='col-auto h-100 align-items-center']"));
  noWBSAvailable = element(by.xpath("//span[contains(text(),'No WBS available')]"));
  wbsMinorCodeCells = element.all(by.id('cellwbsItemsByCode.UniFormat_3#UniFormat.code'));
  laborConversionCells = element.all(by.id('cellcostItemsByCode.Labor.conversion'));
  subcontractorConversionCells = element.all(by.css("div[id='cellcostItemsByCode.Subcontractor.conversion'] div"));
  materialConversionCells = element.all(by.id('cellcostItemsByCode.Material.conversion'));
  materialWasteCells = element.all(by.id('cellcostItemsByCode.Material.quantityAdjustment'));
  materialQuantityCells = element.all(by.id('cellcostItemsByCode.Material.quantity'));
  equipmentConversionCells = element.all(by.id('cellcostItemsByCode.Equipment.conversion'));
  laborRateCells = element.all(by.id('cellcostItemsByCode.Labor.rate'));
  materialRateCells = element.all(by.id('cellcostItemsByCode.Material.rate'));
  equipmentRateCells = element.all(by.id('cellcostItemsByCode.Equipment.rate'));
  laborUnitCostCells = element.all(by.id('cellcostItemsByCode.Labor.unitCost'));
  subcontractorUnitCostCells = element.all(by.id('cellcostItemsByCode.Subcontractor.unitCost'));
  materialUnitCostCells = element.all(by.id('cellcostItemsByCode.Material.unitCost'));
  equipmentUnitCostCells = element.all(by.id('cellcostItemsByCode.Equipment.unitCost'));
  otherUnitCostCells = element.all(by.id('cellcostItemsByCode.Other.unitCost'));
  grandUnitCostCells = element.all(by.id('celltotalUnitCost'));
  laborHoursCells = element.all(by.id('cellcostItemsByCode.Labor.quantity'));
  subcontractorHoursCells = element.all(by.id('cellcostItemsByCode.Subcontractor.quantity'));
  equipmentHoursCells = element.all(by.id('cellcostItemsByCode.Equipment.quantity'));
  laborTotalCells = element.all(by.id('cellcostItemsByCode.Labor.total'));
  subcontractorTotalCells = element.all(by.id('cellcostItemsByCode.Subcontractor.total'));
  materialTotalCells = element.all(by.id('cellcostItemsByCode.Material.total'));
  equipmentTotalCells = element.all(by.id('cellcostItemsByCode.Equipment.total'));
  otherTotalCells = element.all(by.id('cellcostItemsByCode.Other.total'));
  grandTotalCells = element.all(by.id('celltotal'));
  manageGroupSortIcon = element(by.id('ptb-groupSortSvg'));
  addGroupSortButton = element(by.id('addNewSortButton'));
  manageGroupSortPanel = element(by.id('sidePanel'));
  closeButtonRightPanel = element(by.id('closeButton'));
  newSortRowRightPanel = element.all(by.id('addNewSortRow'));
  insertColumnModal = element(by.id('insert-column-modal'));
  applyButtonInsertColumnModal = element(by.id('insertColumnAddButton'));
  cancelButtonInsertColumnModal = element(by.id('insertColumnCancel'));
  insertColumnModalFieldHeadersExpandCollapseIcon = element.all(by.id('field-expand-collapse-icon'));
  insertColumnFieldHeaders = element.all(by.className('col-auto pl-2 text-truncate field-header-label'));
  flatListOfFields = element.all(by.id('field-row-title'));
  searchTextInputInsertColumnSortGroupBy = element.all(by.id('searchTextInput'));
  searchTextInputBarInsertColSortGroupBy = element.all(by.id('searchTextInputBar'));
  confirmSaveCancelButton = element(by.id('cancel-bs-confirmButton'));
  sortAscendingIcon = element.all(by.css("div[id='sortAscending'] i"));
  sortDescendingIcon = element.all(by.css("div[id='sortDescending'] i"));
  groupByToggle = element.all(by.css("div[id*='toggleGroupingSwitch-'] i"));
  expandCollapseIconSortGroupByRow = element.all(by.id('expandCollapseIcon'));
  editedTag = element(by.id('edited'));
  managecurrentViewOptionsList = element.all(by.css("ul[id='subMenu'] li a span"));
  manageViewModal = element(by.id('dialog-view-modal'));
  manageViewModalTitle = element(by.css('view-popup div div div[class="modal-title"]'));
  manageViewModalInputBar = element(by.id('view-popup-inputBar'));
  modalCancelButton = element(by.id('view-popup-cancelButton'));
  viewPopupTextInputError = element(by.id('view-popup-inputError'));
  selectedSortGroupByFieldLabels = element.all(by.css("div[id='selectedFieldlabel'] div span"));
  confirmDeleteDescription = element.all(by.css('div[id="view-popup-paras"] span')).first();
  doYouWantToReplacePrompt = element(by.className('centerVertical pl-2'));
  deleteViewOption = element(by.id('delete'));
  viewNameTextInputLabel = element(by.id('view-popup-inputLabel'));
  viewTypeTextInputLabel = element(by.id('view-popup-combo-labelLabel'));
  viewTypeComboboxViewPopup = element(by.id('view-popup-comboButton'));
  viewTypeSelectedValueViewPopup = element(by.id('view-popup-comboSel'));
  confirmDeleteViewTypeDeleteLabel = element(
    by.xpath('//span[contains(text(),\'Type "delete" and click OK to confirm.\')]')
  );

  public async getEstimateName(): Promise<string> {
    return await this.estimateName.getText();
  }

  public async clickAddItemsButton() {
    await this.addItems.click();
    await browserWaitUntilVisibilityOf(this.wbsItemCodeDesLeftPane.last(), EstimateGridPage.timeout);
    await browser.sleep(5000);
  }

  public async createNewEstimateAndClickAddItemsButton() {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
    await this.clickAddItemsButton();
  }

  public async navigateToNewlyCreatedEstimateAndClickAddItemsButton() {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await navigateToAnEstimateUtil.navigateToAnEstimate(0);
    await this.clickAddItemsButton();
  }

  public async getAvailableViewsComboboxSelectedValue(): Promise<string> {
    return await this.availableViewsComboboxSel.getText();
  }

  public async getViewTypeComboboxSelectedValue(): Promise<string> {
    return await this.viewTypeSelectedValueViewPopup.getText();
  }

  public async getAvailableViewsComboBoxButtonText(): Promise<string> {
    await browserWaitUntilElementIsClickable(this.availableViewsCombobox, EstimateGridPage.timeout);
    const text = await this.availableViewsCombobox.getText();
    const result = await text.replace(/\n/g, ' ').trim();
    return await result;
  }

  public async clickAvailableViewsCombobox() {
    await this.availableViewsCombobox.click();
  }

  public async clickManageCurrentViewOption() {
    await this.manageCurrentView.click();
  }

  public async clickSaveAs() {
    await this.clickAvailableViewsCombobox();
    await this.clickManageCurrentViewOption();
    await this.saveAsOption.click();
  }

  public async clickSearchInputViewsDropdown() {
    await this.searchInputViewsDropdown.click();
  }

  public async clearSearchInputTextViewsDropdown() {
    try {
      let result = await this.searchClearViewsDropdown.isDisplayed();

      if (result === true) {
        await this.searchClearViewsDropdown.click();
      }
    } catch (error) {}
  }

  public async enterTheSearchTermViewsDropdown(searchTerm: string) {
    await this.clearSearchInputTextViewsDropdown();
    await this.clickSearchInputViewsDropdown();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(searchTerm);
  }

  public async selectAViewFromAvailableViewsSearchResults(viewToBeSelected: string) {
    const view = await element(
      by.xpath("//div[@id='search-result']/child::div/child::a[@title='" + viewToBeSelected + "']")
    );
    await view.click();
  }

  public async clickSetAsDefaultOptionFromManageViews() {
    await this.clickAvailableViewsCombobox();
    await this.clickManageCurrentViewOption();
    try {
      const result = await this.setAsDefaultOption.getAttribute('class');

      if (result !== 'dropdown-item useEllipses centerVertical disabled') {
        await this.setAsDefaultOption.click();
      }
    } catch (error) {}
  }

  public async clickDuplicateViewOption() {
    await this.duplicateView.click();
  }

  public async clickDuplicateViewOptionFromManageViews() {
    await this.clickAvailableViewsCombobox();
    await this.clickManageCurrentViewOption();
    await this.clickDuplicateViewOption();
  }

  public async getManageViewModalTitle(): Promise<string> {
    await browserWaitUntilVisibilityOf(this.manageViewModalTitle, EstimateGridPage.timeout);
    return await this.manageViewModalTitle.getText();
  }

  public async isViewModalTextInputFieldBorderBottomRed(): Promise<boolean> {
    let result = await this.manageViewModalInputBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isViewModalTextInputFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.manageViewModalInputBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isSaveButtonViewModalEnabled(): Promise<boolean> {
    return await this.viewPopupOkButton.isEnabled();
  }

  public async isCancelButtonViewModalEnabled(): Promise<boolean> {
    return await this.modalCancelButton.isEnabled();
  }

  public async isViewTypeComboboxViewPopupEnabled(): Promise<boolean> {
    return await this.viewTypeComboboxViewPopup.isEnabled();
  }

  public async clickViewModalCancelButton() {
    await this.modalCancelButton.click();
  }

  public async getViewModalErrorString(): Promise<string> {
    return await this.viewPopupTextInputError.getText();
  }

  public async createADuplicateView(name: string = generateUniqueName(4)) {
    await this.clickDuplicateViewOptionFromManageViews();
    await this.editViewName(name);
    await this.clickViewPopupOkButton();
  }

  public async setAViewAsDefaultView(viewToBeSelected: string) {
    await this.clickAvailableViewsCombobox();
    await this.enterTheSearchTermViewsDropdown(viewToBeSelected);
    await this.selectAViewFromAvailableViewsSearchResults(viewToBeSelected);
    await this.clickSetAsDefaultOptionFromManageViews();
  }

  public async isDoYouWantReplaceItPromptDisplayed() {
    try {
      return await this.doYouWantToReplacePrompt.isPresent();
    } catch (error) {}
  }

  public async clickSaveOptionFromManageViews() {
    try {
      const result = await this.saveOption.isPresent();

      if (result === true) {
        await this.clickAvailableViewsCombobox();
        await this.clickManageCurrentViewOption();
        await this.saveOption.click();
        await browserWaitUntilStalenessOf(this.editedTag, EstimateGridPage.timeout);
        await waitForTextToBePresentInElement(this.snackbar, jsonEstimateGridData.snackbarText.viewUpdate);
        await browserWaitUntilStalenessOf(this.snackbar, EstimateGridPage.timeout);
      }
    } catch (error) {}
  }

  public async;

  public async clickViewPopupInputText() {
    await this.viewPopupInput.click();
  }

  public async getViewPopupInputText(): Promise<string> {
    EstimateGridGlobals.viewName = await this.viewPopupInput.getAttribute('title');
    return await EstimateGridGlobals.viewName;
  }

  public async clearViewPopupInputText() {
    await this.clickViewPopupInputText();
    await this.getViewPopupInputText();

    for (let i = EstimateGridGlobals.viewName.length; i > 0; i--) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.DELETE);
    }
  }

  public async enterViewName(viewName: string = generateUniqueName(4)) {
    await this.viewPopupInput.sendKeys(viewName);
  }

  public async editViewName(viewName: string = generateUniqueName(4)) {
    await this.clearViewPopupInputText();
    await this.enterViewName(viewName);
    await this.getViewPopupInputText();
  }

  public async clickViewPopupOkButton() {
    const result = await this.getManageViewModalTitle();
    await this.viewPopupOkButton.click();
    if (result === jsonEstimateGridData.viewPopupTitle.deleteView) {
      await waitForTextToBePresentInElement(this.snackbar, jsonEstimateGridData.snackbarText.delete);
    } else {
      await waitForTextToBePresentInElement(this.snackbar, jsonEstimateGridData.snackbarText.viewUpdate);
    }
    await browserWaitUntilInvisibilityOf(this.snackbar, EstimateGridPage.timeout);
  }

  public async saveAsOnlyIfCurrentViewIsAllDetailsView(viewName: string = generateUniqueName(4)) {
    const currentView = await this.getAvailableViewsComboboxSelectedValue();

    try {
      const result = await this.editedTag.isDisplayed();

      if (currentView === jsonEstimateGridData.availableViews.twineViews[0] && result === true) {
        await this.clickSaveAs();
        await this.editViewName(viewName);
        await this.clickViewPopupOkButton();
        await browserWaitUntilStalenessOf(this.editedTag, EstimateGridPage.timeout);
        await waitForTextToBePresentInElement(this.snackbar, jsonEstimateGridData.snackbarText.viewUpdate);
        await browserWaitUntilStalenessOf(this.snackbar, EstimateGridPage.timeout);
      }
    } catch (error) {}
  }

  public async saveCurrentViewAs(viewName: string = generateUniqueName(4)) {
    await this.clickSaveAs();
    await this.editViewName(viewName);
    await this.clickViewPopupOkButton();
    await browserWaitUntilStalenessOf(this.editedTag, EstimateGridPage.timeout);
    await waitForTextToBePresentInElement(this.snackbar, jsonEstimateGridData.snackbarText.viewUpdate);
    await browserWaitUntilStalenessOf(this.snackbar, EstimateGridPage.timeout);
  }

  public async clickDeleteViewOption() {
    await this.deleteViewOption.click();
  }

  public async clickDeleteViewOptionFromManageViews() {
    await this.clickAvailableViewsCombobox();
    await this.clickManageCurrentViewOption();
    await this.clickDeleteViewOption();
  }

  public async getSnackBarText(): Promise<string> {
    return await this.snackbar.getText();
  }

  public async deleteViewByPressingEnterKeyAfterTypingInDeleteText() {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.delete);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await waitForTextToBePresentInElement(this.snackbar, jsonEstimateGridData.snackbarText.delete);
    await browser.sleep(4000);
  }

  public async getConfirmDeleteCurrentViewDialogDescription(): Promise<string> {
    return await this.confirmDeleteDescription.getText();
  }

  public async getTypeDeleteTextInputLabel(): Promise<string> {
    return await this.confirmDeleteViewTypeDeleteLabel.getText();
  }

  public async isManageViewModalDisplayed(): Promise<boolean> {
    return await this.manageViewModal.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async clickManageGroupSort() {
    await this.manageGroupSortIcon.click();
  }

  public async clickAddGroupSort() {
    await this.addGroupSortButton.click();
  }

  public async clickXButtonRightPanel() {
    await this.closeButtonRightPanel.click();
  }

  public async isManageGroupSortPanelDisplayed(): Promise<boolean> {
    return await this.manageGroupSortPanel.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isNewSortRowDisplayedInRightPanel(index: number): Promise<boolean> {
    return await this.newSortRowRightPanel
      .get(index)
      .isDisplayed()
      .then(
        () => {
          return true;
        },
        () => {
          return false;
        }
      );
  }

  public async isAvailableViewsDropdownListDisplayed(): Promise<boolean> {
    return await this.availableViewsComboboxList.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getAvailableViewsCount(): Promise<number> {
    const retrievedText = await this.availableViewsCount.getText();
    const resultantText = await retrievedText.replace(/\n/g, ' ');
    const results = await resultantText.split(':');
    return await Number.parseInt(results[1].trim());
  }

  public async isTakeoffViewOptionAvailable(): Promise<boolean> {
    return await this.takeoffViewOption.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getTwineViewsSectionHeaderText(): Promise<string> {
    return await this.twineViewsSectionHeader.getText();
  }

  public async isListOfTwineViewsDisplayed(): Promise<boolean> {
    const results: boolean[] = [];
    await this.twineViewsOptions.each(async view => {
      const result = await view.isDisplayed();
      results.push(result);
    });
    return results.every(result => result === true);
  }

  public async getListOfViewsUnderTwineViews(): Promise<string[]> {
    EstimateGridGlobals.availableTwineViews = [];
    await this.twineViewsOptions.each(async option => {
      const text = await option.getText();
      await EstimateGridGlobals.availableTwineViews.push(text);
    });
    return EstimateGridGlobals.availableTwineViews;
  }

  public async expandTwineViews() {
    const result = await this.expandCollapseIconTwineViews.getAttribute('class');

    if (result === 'vm-icon ticons ticons-chevron_right') {
      await this.expandCollapseIconTwineViews.click();
    }
  }

  public async collapseTwineViews() {
    const result = await this.expandCollapseIconTwineViews.getAttribute('class');

    if (result === 'vm-icon ticons ticons-chevron_down') {
      await this.expandCollapseIconTwineViews.click();
    }
  }

  public async isTwineViewsCollapsed(): Promise<boolean> {
    const result = await this.expandCollapseIconTwineViews.getAttribute('class');

    if (result === 'vm-icon ticons ticons-chevron_right') {
      return true;
    } else {
      return false;
    }
  }

  public async isTwineViewsExpanded(): Promise<boolean> {
    const result = await this.expandCollapseIconTwineViews.getAttribute('class');

    if (result === 'vm-icon ticons ticons-chevron_down') {
      return true;
    } else {
      return false;
    }
  }

  public async scrollRight() {
    const latestColumnHeader = element
      .all(by.xpath("//div[@class='wj-colheaders']//child::div[@class='wj-cell wj-header']"))
      .last();
    return await browser
      .executeScript('return arguments[0].offsetLeft;', latestColumnHeader.getWebElement())
      .then(offset => {
        browser.executeScript(
          'arguments[0].scrollLeft = arguments[1];',
          element(by.css("div[wj-part='root']")).getWebElement(),
          offset
        );
      });
  }

  public async scrolldown() {
    const latestItemDescription = await this.itemDescriptionEstGrid.last();
    return await browser
      .executeScript('return arguments[0].offsetTop;', latestItemDescription.getWebElement())
      .then(offset => {
        browser.executeScript(
          'arguments[0].scrollTop = arguments[1];',
          element(by.css("div[wj-part='root']")).getWebElement(),
          offset
        );
      });
  }

  public async zoomOut() {
    await browser.executeScript("document.body.style.zoom='33%'").then(() => {
      browser.waitForAngular();
    });
  }

  public async zoomIn() {
    await browser.executeScript("document.body.style.zoom='100%'").then(() => {
      browser.waitForAngular();
    });
  }

  public async getGridColumnHeaders(): Promise<string[]> {
    const arr = await [];
    await this.zoomOut();
    await this.gridColumnHeaders.each(async header => {
      let text = await header.getAttribute('title');
      // if (text === "Code" || "Description") {
      //   const prefix = await "Item ";
      //   const result = await prefix.concat(text);
      //   await arr.push(result);
      // }
      // else if (text === "Takeoff Unit") {
      //   const result = await text.replace('Takeoff ', "");
      //   await arr.push(result);
      // }
      // else {
      //   await arr.push(text);
      // }
      await arr.push(text);
    });
    await this.zoomIn();
    return await arr;
  }

  public async selectATwineView(viewToBeSelected: string) {
    await this.zoomIn();
    await this.clickAvailableViewsCombobox();
    await browser.sleep(3000);
    await this.expandTwineViews();
    await this.twineViewsOptions
      .filter(async view => {
        const twineView = await view.getText();
        return (await twineView) === viewToBeSelected;
      })
      .click();
    await browser.waitForAngular();
  }

  public async selectTakeOffView() {
    await this.clickAvailableViewsCombobox();
    await this.takeoffViewOption.click();
    await browser.waitForAngular();
  }

  public async selectAnyOfTheSystemViewsFromAvailableViewsComboboxList(indexNumber: number) {
    await this.systemViewsOptions.get(indexNumber).click();
  }

  public async isSystemViewsSectionDisplayedOnTheAvailableViewsList(): Promise<boolean> {
    return await this.systemViewsSection.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async clickItemDescriptionColumnHeader() {
    await this.itemDescriptionColHeader.click();
  }

  public async clickTakeoffQuantityColumnHeader() {
    await this.takeoffQuantityColHeader.click();
  }

  public async clickUnitColumnHeader() {
    await this.unitColHeader.click();
  }

  public async clickLaborHoursColumnHeader() {
    await this.laborHoursColHeader.click();
  }

  public async clickLaborTotalColumnHeader() {
    await this.laborTotalColHeader.click();
  }

  public async clickMaterialPriceColumnHeader() {
    await this.materialPriceColHeader.click();
  }

  public async clickMaterialTotalColumnHeader() {
    await this.materialTotalColHeader.click();
  }

  public async rightClickOnColumnHeader(headerText: string) {
    const columnHeader = element(
      by.xpath(
        "//div[@class='wj-colheaders']//child::div[@class='wj-cell wj-header']//child::div[contains(@id,'header')][@class='col-auto headerText centerVertical align-items-center text-truncate'][@title='" +
          headerText +
          "']"
      )
    );
    await browser
      .actions()
      .mouseMove(columnHeader)
      .perform();
    await browser
      .actions()
      .click(protractor.Button.RIGHT)
      .perform();
  }

  public async selectContextMenuOption(columnHeaderText: string, optionToBeSelected: string) {
    await this.rightClickOnColumnHeader(columnHeaderText);
    await this.contextMenuItems
      .filter(async option => {
        const menuItem = await option.getText();
        return (await menuItem) === optionToBeSelected;
      })
      .click();
  }

  public async rightClickOnItemDescriptionColumnHeader() {
    await browser
      .actions()
      .mouseMove(this.itemDescriptionColHeader)
      .perform();
    await browser
      .actions()
      .click(protractor.Button.RIGHT)
      .perform();
  }

  public async rightClickOnTakeoffQuantityColumnHeader() {
    await browser
      .actions()
      .mouseMove(this.takeoffQuantityColHeader)
      .perform();
    await browser
      .actions()
      .click(protractor.Button.RIGHT)
      .perform();
  }

  public async rightClickOnUnitColumnHeader() {
    await browser
      .actions()
      .mouseMove(this.unitColHeader)
      .perform();
    await browser
      .actions()
      .click(protractor.Button.RIGHT)
      .perform();
  }

  public async rightClickOnLaborHoursColumnHeader() {
    await browser
      .actions()
      .mouseMove(this.laborHoursColHeader)
      .perform();
    await browser
      .actions()
      .click(protractor.Button.RIGHT)
      .perform();
  }

  public async rightClickOnLaborTotalColumnHeader() {
    await browser
      .actions()
      .mouseMove(this.laborTotalColHeader)
      .perform();
    await browser
      .actions()
      .click(protractor.Button.RIGHT)
      .perform();
  }

  public async rightClickOnLaborConversionColumnHeader() {
    await browser
      .actions()
      .mouseMove(this.laborConversionHeader)
      .perform();
    await browser
      .actions()
      .click(protractor.Button.RIGHT)
      .perform();
  }

  public async rightClickOnMaterialPriceColumnHeader() {
    await browser
      .actions()
      .mouseMove(this.materialPriceColHeader)
      .perform();
    await browser
      .actions()
      .click(protractor.Button.RIGHT)
      .perform();
  }

  public async rightClickOnMaterialTotalColumnHeader() {
    await browser
      .actions()
      .mouseMove(this.materialTotalColHeader)
      .perform();
    await browser
      .actions()
      .click(protractor.Button.RIGHT)
      .perform();
  }

  public async clickSortColumnAToZ() {
    await this.sortColumnAToZ.click();
  }

  public async clickSortColumnZToA() {
    await this.sortColumnZToA.click();
  }

  public async isContextMenuDisplayed(): Promise<boolean> {
    return await this.contextMenu.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getContextMenuOptions(): Promise<string[]> {
    const arr = await [];
    await this.contextMenuItems.each(async item => {
      const text = await item.getText();
      await arr.push(text);
    });
    return await arr;
  }

  public async getEstimateGridColumnHeaders(): Promise<string[]> {
    const arr = await [];
    await this.gridColumnHeaders.each(async item => {
      const text = await item.getText();
      await arr.push(text);
    });
    return await arr;
  }

  public async clickContextMenuOption(indexNumber: number) {
    await this.contextMenuItems.get(indexNumber).click();
  }

  public async clickInsertColumnModalCancelButton() {
    try {
      let result = await this.cancelButtonInsertColumnModal.isDisplayed();

      if (result === true) {
        await this.cancelButtonInsertColumnModal.click();
      }
    } catch (error) {}
  }

  public async isInsertColumnModalDisplayed(): Promise<boolean> {
    return await this.insertColumnModal.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isApplyButtonInsertColumnModalEnabled(): Promise<boolean> {
    return await this.applyButtonInsertColumnModal.isEnabled();
  }

  public async clickApplyButtonInsertColumnModal() {
    await this.applyButtonInsertColumnModal.click();
  }

  public async isAllTheInsertColumnModalFieldHeadersCollapsed(): Promise<boolean> {
    const results: boolean[] = await [];
    await this.insertColumnModalFieldHeadersExpandCollapseIcon.each(async icon => {
      const result = await icon.getAttribute('class');
      await results.push(result === 'field-icon ticons ticons-chevron_right');
    });
    return await results.every(result => result === true);
  }

  public async expandAllWBSAndCostTypesSectionHeaders() {
    await this.insertColumnModalFieldHeadersExpandCollapseIcon.each(async icon => {
      await browser.driver
        .actions()
        .mouseMove(icon)
        .perform();
      const result = await icon.getAttribute('class');
      if (result === 'field-icon ticons ticons-chevron_right') {
        await icon.click();
      }
    });
  }

  public async getTheListOfInsertColumnModalFieldHeaders(): Promise<string[]> {
    const arr = await [];
    await this.insertColumnFieldHeaders.each(async header => {
      const text = await header.getText();
      await arr.push(text);
    });
    return arr;
  }

  public async isVisibleColumnFieldsDisabledInTheInserColumnModal(visibleColumnsList: string[]): Promise<boolean> {
    const results: boolean[] = [];
    const arr = await visibleColumnsList;

    await this.rightClickOnItemDescriptionColumnHeader();
    await this.clickContextMenuOption(0);
    await this.expandAllWBSAndCostTypesSectionHeaders();

    for (let i = 0; i <= arr.length - 1; i++) {
      const insertColumnField = element(by.xpath("//div[@title='" + arr[i] + "']//parent::div[@id='field-row']"));
      await browser.driver
        .actions()
        .mouseMove(insertColumnField)
        .perform();
      const result = await insertColumnField.getAttribute('class');
      await console.log(result);
      await results.push(
        result === 'row align-items-center field-row-disabled' ||
          result === 'row align-items-center field-row-disabled pl-4'
      );
    }
    return await results.every(result => result === true);
  }

  public async isNewlyAddedColumnFieldDisabledInTheInserColumnModal(newlyAddedColumn): Promise<boolean> {
    const insertColumnField = element(
      by.xpath("//div[@title='" + newlyAddedColumn + "']//parent::div[@id='field-row']")
    );
    await browser.driver
      .actions()
      .mouseMove(insertColumnField)
      .perform();
    const result = await insertColumnField.getAttribute('class');

    if (
      result === 'row align-items-center field-row-disabled' ||
      result === 'row align-items-center field-row-disabled pl-4'
    ) {
      return true;
    } else {
      return false;
    }
  }

  public async getTheFlatListOfWBSAndCostTypesFields(): Promise<string[]> {
    const arr = await [];
    await this.flatListOfFields.each(async field => {
      await browser.driver
        .actions()
        .mouseMove(field)
        .perform();
      const text = await field.getText();
      await arr.push(text);
    });
    return await arr;
  }

  public async getFieldsListedUnderWBSCostTypeHeader(headerName: string): Promise<string[]> {
    const arr = await [];
    const fieldHeaderName = await headerName;
    const fieldsList = element.all(
      by.xpath(
        "//div[@title='" +
          fieldHeaderName +
          "']//parent::div[@class='row align-items-center']//parent::div[@class='col-auto pl-3']//parent::div[@class='row align-items-center field-row']//parent::div[@class='col']//parent::div[@class='row']//following-sibling::div//child::div[@id='field-row-title']"
      )
    );
    await fieldsList.each(async field => {
      await browser.driver
        .actions()
        .mouseMove(field)
        .perform();
      const text = await field.getText();
      await arr.push(text.trim());
    });
    return await arr;
  }

  public async expandFieldHeaderInsertColumnModal(headerName: string) {
    const fieldHeaderName = await headerName;
    const fieldHeaderExpandCollapseIcon = element(
      by.xpath(
        "//div[@title='" +
          fieldHeaderName +
          "']//parent::div[@class='row align-items-center']//parent::div[@class='col-auto pl-3']//following-sibling::div[@class='col-auto']//child::i[@id='field-expand-collapse-icon']"
      )
    );
    const result = await fieldHeaderExpandCollapseIcon.getAttribute('class');
    if (result === 'field-icon ticons ticons-chevron_right') {
      await fieldHeaderExpandCollapseIcon.click();
    }
  }

  public async isAppropriateFieldsDisplayedUnderEachCostType(): Promise<boolean> {
    const results: boolean[] = await [];

    for (let i = 0; i < CostTypeTableGlobals.ccAlongWithItsTypeList.length; i++) {
      let arr = await [];
      arr = await this.getFieldsListedUnderWBSCostTypeHeader(CostTypeTableGlobals.ccAlongWithItsTypeList[i][0]);

      if (CostTypeTableGlobals.ccAlongWithItsTypeList[i][1] === 'Labor') {
        await results.push(
          JSON.stringify(arr) === JSON.stringify(jsonEstimateGridData.costTypesAndWBSFields.laborFields)
        );
      } else if (CostTypeTableGlobals.ccAlongWithItsTypeList[i][1] === 'Equipment') {
        await results.push(
          JSON.stringify(arr) === JSON.stringify(jsonEstimateGridData.costTypesAndWBSFields.equipmentFields)
        );
      } else if (CostTypeTableGlobals.ccAlongWithItsTypeList[i][1] === 'Material') {
        await results.push(
          JSON.stringify(arr) === JSON.stringify(jsonEstimateGridData.costTypesAndWBSFields.materialFields)
        );
      } else if (CostTypeTableGlobals.ccAlongWithItsTypeList[i][1] === 'Subcontractor') {
        await results.push(
          JSON.stringify(arr) === JSON.stringify(jsonEstimateGridData.costTypesAndWBSFields.subcontractorFields)
        );
      } else {
        await results.push(
          JSON.stringify(arr) === JSON.stringify(jsonEstimateGridData.costTypesAndWBSFields.othersFields)
        );
      }
    }
    return await results.every(result => result === true);
  }

  public async getWBSAndCostTypesSuggestionsForGivenSearchTerm(
    entireListOfItems: string[],
    searchTerm: string
  ): Promise<string[]> {
    EstimateGridGlobals.costTypesAndWBSSuggestionsForGivenSearchTerm = await [];
    EstimateGridGlobals.costTypesAndWBSSuggestionsForGivenSearchTerm = await entireListOfItems.filter(
      x =>
        x.toString().includes(searchTerm) ||
        x.toString().includes(searchTerm.toLocaleUpperCase()) ||
        x.toString().includes(searchTerm.toLocaleLowerCase())
    );
    return await EstimateGridGlobals.costTypesAndWBSSuggestionsForGivenSearchTerm;
  }

  public async clickSearchTextInputInsertColumnSortGroupBy(index: number) {
    await this.searchTextInputInsertColumnSortGroupBy.get(index).click();
  }

  public async enterSearchTermWBSAndCostTypeFields(index: number, searchTerm: string) {
    await this.clearSearchTermInsertColumnSortGroupBy(index);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(searchTerm);
  }

  public async clearSearchTermInsertColumnSortGroupBy(index: number) {
    await this.clickSearchTextInputInsertColumnSortGroupBy(index);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.ARROW_LEFT),
        protractor.Key.BACK_SPACE
      );
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.ARROW_RIGHT),
        protractor.Key.BACK_SPACE
      );
  }

  public async isSearchTextInputInsertColSortGroupByBorderBottomBlue(index: number): Promise<boolean> {
    let result = await this.searchTextInputBarInsertColSortGroupBy.get(index).getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async selectAFieldToBeInserted(fieldToBeInserted: string) {
    const field = await element(by.xpath("//div[@title='" + fieldToBeInserted + "']//parent::div[@id='field-row']"));
    await this.expandAllWBSAndCostTypesSectionHeaders();
    await field.click();
    // const columnHeader = element(
    //   by.xpath(
    //     "//div[@class='wj-colheaders']//child::div[@class='wj-cell wj-header']//child::div[contains(@id,'header')][@class='col-auto headerText centerVertical align-items-center text-truncate'][@title='" +
    //     fieldToBeInserted +
    //       "']"
    //   ))
    // await browserWaitUntilVisibilityOf(columnHeader, EstimateGridPage.timeout);
    // await browser.sleep(3000);
  }

  public async selectMultipleFieldsAndClickApplyButtonInsertColumnModal(fieldsToBeInserted: string[]) {
    const arr = fieldsToBeInserted;
    for (let i = 0; i < arr.length; i++) {
      const field = element(by.xpath("//div[@title='" + arr[i] + "']//parent::div[@id='field-row']"));
      await field.click();
    }
    await this.clickApplyButtonInsertColumnModal();
  }

  public async isTakeOffQuantityColumnHeaderDisplayed(): Promise<boolean> {
    return await this.takeoffQuantityColHeader.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isVerticalCueDisplayed(indexNumber: number): Promise<boolean> {
    return await this.verticalCue
      .get(indexNumber)
      .isDisplayed()
      .then(
        () => {
          return true;
        },
        () => {
          return false;
        }
      );
  }

  public async verifyTheBackgroundColourOfVerticalCue(indexNumber: number): Promise<boolean> {
    await this.isVerticalCueDisplayed(indexNumber);

    const result = await this.verticalCue.get(indexNumber).getAttribute('background-color');

    if (result === jsonEstimateGridData.colorCodeRgb.verticalCue) {
      return true;
    } else if (result === jsonEstimateGridData.colorCodeRgba.verticalCue) {
      return true;
    } else {
      return false;
    }
  }

  public async clickVerticalCueInTheColumnHeader(indexNumber: number) {
    await this.verticalCue.get(indexNumber).click();
  }

  public async clickVisualCueUnhide(visualCueIndex: number = 0) {
    await this.visualCueUnhide.get(visualCueIndex).click();
  }

  public async clickItemDescSortIndicator() {
    await this.itemDesSortIndicator.click();
  }

  public async isAscendingSortIndicatorDisplayedNextToItemDescColHeader(): Promise<boolean> {
    const result = await this.itemDesSortIndicator.getAttribute('class');

    if (result === 'ticons ticons-arrow_upward') {
      return true;
    } else {
      return false;
    }
  }

  public async isDescendingSortIndicatorDisplayedNextToItemDescColHeader(): Promise<boolean> {
    const result = await this.itemDesSortIndicator.getAttribute('class');

    if (result === 'ticons ticons-arrow_downward') {
      return true;
    } else {
      return false;
    }
  }

  public async pushAddedItemsToTheTakeoffOrderList(): Promise<string[]> {
    for (let i = 0; i <= EstimateGridGlobals.listOfTakeoffItemDescription.length - 1; i++) {
      await EstimateGridGlobals.listOfItemsInTheTakeoffOrder.push(EstimateGridGlobals.listOfTakeoffItemDescription[i]);
    }
    return await EstimateGridGlobals.listOfItemsInTheTakeoffOrder;
  }

  public async getSelectedCLNameAddEstItemDialog(): Promise<string> {
    return await this.selectedCLAddEstDialog.getText();
  }

  public async getSelectedWBSNameAddEstItemDialog(): Promise<string> {
    return await this.selectedWBSAddEstDialog.getText();
  }

  public async isNoWBSAvailableForTheSelectedCLDisplayed(): Promise<boolean> {
    return await this.noWBSAvailable.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isWBSTreeInTheLeftPaneCollapsed(): Promise<boolean> {
    const results: boolean[] = await [];
    await this.expandCollapseIconWBSTree.each(async icon => {
      const result = await icon.getAttribute('class');
      await results.push(result === 'ticons ticons-chevron_right');
    });
    return await results.every(result => result === true);
  }

  public async isMiddlePaneBlank(): Promise<boolean> {
    return await this.noItemsSelectedYetAddEstDialog.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isLeftPaneBlank(): Promise<boolean> {
    const count = await this.wbsItemCodeDesLeftPane.count();
    if (count === 0) {
      return true;
    } else {
      return false;
    }
  }

  public async getTakeoffItemsCountFromHeader(): Promise<number> {
    const text = await this.takeoffItemsTitleAddEstDialog.getText();
    return (EstimateGridGlobals.takeoffItemsCountFromHeader = await Number.parseInt(text.charAt(15)));
  }

  public async clickAddEstDialogCancelButton() {
    try {
      let result = await this.addEstimateItemDialogCancelButton.isDisplayed();

      if (result === true) {
        await this.addEstimateItemDialogCancelButton.click();
      }
    } catch (error) {}
  }

  public async getWBSTreeItemCodeAndDesInCollapsedStateFromLeftPane() {
    const arr = await [];
    await this.wbsItemCodeDesLeftPane.each(async item => {
      await browser.actions().mouseMove(item);
      const codeDes = await item.getAttribute('title');
      await arr.push(codeDes);
    });
    return await arr;
  }

  public async getParentWorkBreakdownsOfASelectedWBSHeader(wbsName, ParentWBSTypeIndex): Promise<string[]> {
    await wbsItemsPage.getWorkBreakDownsThatBelongsToASpecificWBSTypeUnderAWBSHeader(wbsName, ParentWBSTypeIndex);
    EstimateGridGlobals.parentWorkBreakdownsCodeAndDesLeftPane = await [];

    for (let i = 0; i < WBSGlobals.workBreakdownsOfSpecificWBSType.length; i++) {
      const text = await WBSGlobals.workBreakdownsOfSpecificWBSType[i].join(' - ');
      await text.replace(',', ' - ');
      await EstimateGridGlobals.parentWorkBreakdownsCodeAndDesLeftPane.push(text);
    }
    return await EstimateGridGlobals.parentWorkBreakdownsCodeAndDesLeftPane;
  }

  public async getCLItemDesFromMiddlePane() {
    const arr = await [];
    await this.clItemDescMiddlePane.each(async item => {
      await browser.actions().mouseMove(item);
      const description = await item.getText();
      await arr.push(description);
    });
    return await arr;
  }

  public async clickCLDropdownAddEstItemDialog() {
    await this.clDropdownAddEstItemDialog.click();
  }

  public async clickWBSDropdownAddEstItemDialog() {
    await this.wbsDropdownAddEstItemDialog.click();
  }

  public async getCLDropdownListItemsAddEstItemDialog(): Promise<any> {
    const arr = await [];
    await this.clDropdownListItemsAddEstItemDialog.each(async item => {
      const text = await item.getAttribute('title');
      await arr.push(text);
    });
    return await arr;
  }

  public async getWBSDropdownListItemsAddEstItemDialog(): Promise<any> {
    return await this.wbsDropdownListItemsAddEstItemDialog.getText();
  }

  public async selectACLFromCLDropDownListAddEstItemDialog(libraryName) {
    await this.clickCLDropdownAddEstItemDialog();
    await this.clDropdownListItemsAddEstItemDialog
      .filter(async library => {
        const onlineLibraryName = await library.getText();
        return (await onlineLibraryName) === libraryName;
      })
      .click();
    await browser.sleep(5000);
  }

  public async selectAWBSFromWBSDropDownListAddEstItemDialog(wbsName) {
    const result = await this.wbsDropdownListAddEstItemDialog.isDisplayed();
    if (result === false) {
      await this.clickWBSDropdownAddEstItemDialog();
    }
    await this.wbsDropdownListItemsAddEstItemDialog
      .filter(async wbs => {
        const onlineWBS = await wbs.getText();
        return (await onlineWBS) === wbsName;
      })
      .click();
    await browser.sleep(5000);
  }

  public async clickExpandCollapseIconWBSPane(indexNumber: number) {
    await this.expandCollapseIconWBSTree.get(indexNumber).click();
  }

  public async isWBSNodeExpanded(indexNumber: number): Promise<boolean> {
    let result = await this.expandCollapseIconWBSTree.get(indexNumber).getAttribute('class');

    if (result === 'ticons ticons-chevron_down') {
      return true;
    } else {
      return false;
    }
  }

  public async clickACLItemFromTheMiddlePane(indexNumber) {
    await this.clItemRowMiddlePane.get(indexNumber).click();
  }

  public async shiftClickACLItemFromTheMiddlePane(indexNumber) {
    await browser
      .actions()
      .mouseMove(this.clItemRowMiddlePane.get(indexNumber))
      .keyDown(protractor.Key.SHIFT)
      .click()
      .keyUp(protractor.Key.SHIFT)
      .perform();
  }

  public async ctrlClickACLItemFromTheMiddlePane(indexNumber) {
    await browser
      .actions()
      .mouseMove(this.clItemRowMiddlePane.get(indexNumber))
      .keyDown(protractor.Key.CONTROL)
      .click()
      .keyUp(protractor.Key.CONTROL)
      .perform();
  }

  public async multiSelectContiguousCLItemsFromTheMiddlePane(fromIndex: number, toIndex: number) {
    if (EstimateGridGlobals.clItemRowCountMiddlePane > 2) {
      await this.clickACLItemFromTheMiddlePane(fromIndex);
      await this.shiftClickACLItemFromTheMiddlePane(toIndex);
    } else {
      await console.log('There are only two CL items in the middle pane');
    }
  }

  public async multiSelectNonContiguousCLItemsFromTheMiddlePane(
    fromIndex: number,
    toIndex: number,
    incrementByValue: number = 2
  ) {
    if (EstimateGridGlobals.clItemRowCountMiddlePane > 2) {
      for (let i = fromIndex; i <= toIndex; i += incrementByValue) {
        await this.ctrlClickACLItemFromTheMiddlePane(i);
      }
    } else {
      await console.log('There are only two CL items in the middle pane');
    }
  }

  public async isGivenListOfCLItemsSelected(
    fromIndex: number,
    toIndex: number,
    incrementByValue: number = 1
  ): Promise<boolean> {
    let results: boolean[] = [];
    for (let i = fromIndex; i <= toIndex; i += incrementByValue) {
      let result = await this.clItemRowMiddlePane.get(i).getAttribute('class');
      await results.push(result === 'row cl-item-row cursor-pointer align-items-center highlight');
    }
    return results.every(result => result === true);
  }

  public async isGivenListOfCLItemsDeselected(
    fromIndex: number,
    toIndex: number,
    incrementByValue: number = 1
  ): Promise<boolean> {
    let results: boolean[] = [];
    for (let i = fromIndex; i <= toIndex; i += incrementByValue) {
      let result = await this.clItemRowMiddlePane.get(i).getAttribute('class');
      await results.push(result === 'row cl-item-row cursor-pointer align-items-center');
    }
    return results.every(result => result === true);
  }

  public async isALLTheCLItemsInTheMiddlePaneSelected(): Promise<boolean> {
    let results: boolean[] = [];
    await this.clItemRowMiddlePane.each(async item => {
      let result = await item.getAttribute('class');
      await results.push(result === 'row cl-item-row cursor-pointer align-items-center highlight');
    });
    return results.every(result => result === true);
  }

  public async isALLTheCLItemsInTheMiddlePaneDeselected(): Promise<boolean> {
    let results: boolean[] = [];
    await this.clItemRowMiddlePane.each(async item => {
      let result = await item.getAttribute('class');
      await results.push(result === 'row cl-item-row cursor-pointer align-items-center');
    });
    return results.every(result => result === true);
  }

  public async downArrowSelection(key) {
    await this.clItemRowMiddlePane.each(async item => {
      item.sendKeys(protractor.Key.chord(key, protractor.Key.ARROW_DOWN));
    });
  }

  public async upArrowSelection(key) {
    await this.getClItemsCountFromTheMiddlePane();
    await this.clickACLItemFromTheMiddlePane(EstimateGridGlobals.clItemRowCountMiddlePane - 1);
    for (let i = EstimateGridGlobals.clItemRowCountMiddlePane - 1; i >= 0; i--) {
      await this.clItemRowMiddlePane.get(i).sendKeys(protractor.Key.chord(key, protractor.Key.ARROW_UP));
    }
  }

  public async isACLItemSelectedInTheMiddlePane(indexNumber: number): Promise<boolean> {
    let result = await this.clItemRowMiddlePane.get(indexNumber).getAttribute('class');

    if (result === 'row cl-item-row cursor-pointer align-items-center highlight') {
      return true;
    } else {
      return false;
    }
  }

  public async getClItemsCountFromTheMiddlePane(): Promise<number> {
    return (EstimateGridGlobals.clItemRowCountMiddlePane = await this.clItemRowMiddlePane.count());
  }

  public async dragAndDropSelectedCLItemsFromTheMiddlePane() {
    await this.getListOfCLItemsInSelectedState();
    await browser.executeScript(dragAndDrop, this.clItemRowsInSelectedState.first(), this.takeoffItemsPane);
  }

  public async getACLItemRowCodeDescFromMiddlePane(indexNumber: number): Promise<string> {
    const text = await this.clItemRowMiddlePane.get(indexNumber).getText();
    const textAfterRemovingNewLine = await text.replace(/\n/g, ' ');
    const result = await textAfterRemovingNewLine.split(' ');
    if (result.length > 1) {
      await result.pop();
    }
    return await result.join(' ');
  }

  public async selectACLItemFromTheMiddlePaneByDoubleClickingOnIt(indexNumber: number) {
    EstimateGridGlobals.clItemSelectedThroughDoubleClick = await this.getACLItemRowCodeDescFromMiddlePane(indexNumber);
    await browser
      .actions()
      .doubleClick(this.clItemRowMiddlePane.get(indexNumber))
      .perform();
  }

  public async dragAndDropACLItemFromTheMiddlePane(indexNumber: number) {
    EstimateGridGlobals.droppedCLItem = await this.getACLItemRowCodeDescFromMiddlePane(indexNumber);
    await browser.executeScript(dragAndDrop, this.clItemRowMiddlePane.get(indexNumber), this.takeoffItemsPane);
  }

  public async getListOfCLItemsInSelectedState(): Promise<string[]> {
    EstimateGridGlobals.selectedCLItemsList = await [];
    await this.clItemRowsInSelectedState.each(async row => {
      const text = await row.getText();
      const textAfterRemovingNewLine = await text.replace(/\n/g, ' ');
      const result = await textAfterRemovingNewLine.split(' ');
      await result.pop();
      await EstimateGridGlobals.selectedCLItemsList.push(result.join(' '));
    });
    return EstimateGridGlobals.selectedCLItemsList;
  }

  public async isAllTheSelectedCLItemsDisplayedInTheTakeoffItemsPane(): Promise<boolean> {
    let result: boolean[] = [];
    await this.getSelectedMinorCodeFromLeftPane();
    await this.getListOfTakeOffItems();
    await EstimateGridGlobals.listOfTakeoffItems.forEach(async (item, indexNumber) => {
      await result.push(
        item === EstimateGridGlobals.selectedWBSMinorCode + ':' + EstimateGridGlobals.selectedCLItemsList[indexNumber]
      );
    });
    return result.every(result => result === true);
  }

  public async getSelectedMinorCodeFromLeftPane(): Promise<string> {
    const arr = await [];
    await this.wbsNodeLeftPaneBgColor.each(async node => {
      const bgColor = await node.getCssValue('background-color');
      if (
        bgColor === jsonEstimateGridData.colorCodeRgb.selectedRowAddEstimateDialog ||
        bgColor === jsonEstimateGridData.colorCodeRgba.selectedRowAddEstimateDialog
      ) {
        const text = await node.getText();
        await arr.push(text);
      }
    });
    EstimateGridGlobals.selectedWBSMinor = await arr[arr.length - 1];
    const result = await arr[arr.length - 1].split('-');
    EstimateGridGlobals.selectedWBSMinorCode = await result[0].trim();
    return await EstimateGridGlobals.selectedWBSMinorCode;
  }

  public async getTakeoffPaneItemCodeDesc(indexNumber: number): Promise<string> {
    const text = await this.takeoffItemsCodeDesc.get(indexNumber).getText();
    return await text.replace(/\n/g, ' ').trim();
  }

  public async getListOfTakeOffItems(): Promise<string[]> {
    EstimateGridGlobals.listOfTakeoffItems = await [];
    await this.takeoffItemsCodeDesc.each(async item => {
      const text = await item.getText();
      const result = await text.replace(/\n/g, ' ').trim();
      await EstimateGridGlobals.listOfTakeoffItems.push(result);
    });
    return EstimateGridGlobals.listOfTakeoffItems;
  }

  public async getListOfTakeOffItemDescriptions(): Promise<string[]> {
    EstimateGridGlobals.listOfTakeoffItemDescription = await [];
    await this.takeoffItemDescription.each(async item => {
      const text = await item.getText();
      // const result = await text.replace(/\n/g, " ").trim();
      await EstimateGridGlobals.listOfTakeoffItemDescription.push(text);
    });
    return EstimateGridGlobals.listOfTakeoffItemDescription;
  }

  public async isXIconDisplayedForEveryTakeoffItem(): Promise<boolean> {
    const results: boolean[] = await [];
    await this.takeoffItemsXIcon.each(async icon => {
      const result = await icon.isDisplayed();
      await results.push(result);
    });
    return await results.every(result => result === true);
  }

  public async clickTakeoffItemsPaneHeader() {
    await this.takeoffItemsTitleAddEstDialog.click();
  }

  public async removeAllItemsFromTheTakeoffPane() {
    await this.getTakeoffItemsCountFromHeader();
    if (EstimateGridGlobals.takeoffItemsCountFromHeader >= 1) {
      await this.takeoffItemsXIcon.each(async icon => {
        await icon.click();
      });
    }
    await browser.sleep(2000);
  }

  public async isAWBSMinorDisplaysItsSelectedState(wbsMinorCodeDes: string): Promise<boolean> {
    const title = await wbsMinorCodeDes;
    const wbsMinor = await element(by.xpath("//div[@title='" + title + "']/parent::div"));
    const bgColor = await wbsMinor.getCssValue('background-color');

    if (
      bgColor === jsonEstimateGridData.colorCodeRgb.selectedRowAddEstimateDialog ||
      bgColor === jsonEstimateGridData.colorCodeRgba.selectedRowAddEstimateDialog
    ) {
      return true;
    } else {
      return false;
    }
  }

  public async clickWijimoLicenseCloseButton(): Promise<void> {
    try {
      let result = await this.wijimoLicenseCloseButton.isDisplayed();

      if (result === true) {
        await this.wijimoLicenseCloseButton.click();
      }
    } catch (error) {}
  }

  public async clickIntoATakeoffItemDescriptionField(indexNumber: number) {
    await this.takeoffItemDescription.get(indexNumber).click();
  }

  public async editItemDescriptionInTheTakeoffPane(indexNumber: number, name: string = generateUniqueName(4)) {
    try {
      let result = await this.takeoffItemDescription.get(indexNumber).isDisplayed();

      if (result === true) {
        await this.clickIntoATakeoffItemDescriptionField(indexNumber);
        await this.clearItemDescriptionFieldTakeoffPane(indexNumber);
        await this.enterItemDescriptionForACLItemInTheTakeoffPane(name, indexNumber);
      }
    } catch (error) {}
  }

  public async isTakeoffItemsPaneDescriptionFieldBorderBottomRed(indexNumber: number): Promise<boolean> {
    let result = await this.takeoffItemDescriptionBar.get(indexNumber).getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isTakeoffItemsPaneDescriptionFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    let result = await this.takeoffItemDescriptionBar.get(indexNumber).getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async clearItemDescriptionFieldTakeoffPane(indexNumber: number) {
    await this.clickIntoATakeoffItemDescriptionField(indexNumber);

    for (let i = 301; i > 0; i--) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.DELETE);
    }
  }

  public async getDescriptionErrorString(indexNumber: number): Promise<string> {
    return await this.descriptionError.get(indexNumber).getText();
  }

  public async isAddButtonAddEstimateItemDialogEnabled(): Promise<boolean> {
    return await this.addButtonAddEstItemDialog.isEnabled();
  }

  public async clickAddButtonAddEstimateItemDialog() {
    await this.addButtonAddEstItemDialog.click();
    await browser.sleep(2000);
  }

  public async selectAllItemFromTheMiddlePaneAndClickAddButton() {
    await this.getClItemsCountFromTheMiddlePane();
    await this.multiSelectContiguousCLItemsFromTheMiddlePane(0, EstimateGridGlobals.clItemRowCountMiddlePane - 1);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await this.clickAddButtonAddEstimateItemDialog();
  }

  public async getItemDescriptionFromTakeoffPane(indexNumber: number): Promise<string> {
    return (EstimateGridGlobals.takeoffItemdescription = await this.takeoffItemDescription.get(indexNumber).getText());
  }

  public async enterItemDescriptionForACLItemInTheTakeoffPane(name: string = generateUniqueName(4), indexNumber) {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(name);
    await this.getItemDescriptionFromTakeoffPane(indexNumber);
  }

  public async getListOfWBSMinorCodesFromEstGrid(): Promise<string[]> {
    EstimateGridGlobals.listOfWBSMinorCodesEstGrid = await [];
    await this.wbsMinorCodeCells.each(async item => {
      await browser.actions().mouseMove(item);
      const text = await item.getText();
      await EstimateGridGlobals.listOfWBSMinorCodesEstGrid.push(text);
    });
    return await EstimateGridGlobals.listOfWBSMinorCodesEstGrid;
  }

  public async getListOfItemCodesFromEstGrid(): Promise<string[]> {
    EstimateGridGlobals.listOfItemCodeEstGrid = await [];
    await this.itemCodeEstGrid.each(async item => {
      await browser.actions().mouseMove(item);
      const text = await item.getText();
      if (text !== '') {
        await EstimateGridGlobals.listOfItemCodeEstGrid.push(text);
      }
    });
    return await EstimateGridGlobals.listOfItemCodeEstGrid;
  }

  public async getListOfItemDescriptionFromEstGrid(): Promise<string[]> {
    EstimateGridGlobals.listOfItemDescriptionEstGrid = await [];
    await this.itemDescriptionEstGrid.each(async item => {
      await browser.actions().mouseMove(item);
      const text = await item.getText();
      if (text !== '' && text !== 'Totals for this View') {
        await EstimateGridGlobals.listOfItemDescriptionEstGrid.push(text);
      }
    });
    return await EstimateGridGlobals.listOfItemDescriptionEstGrid;
  }

  public async getTakeoffQuantityValues(): Promise<number[]> {
    EstimateGridGlobals.takeoffQuantity = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.takeoffQuantity.get(i).getText();
      await EstimateGridGlobals.takeoffQuantity.push(Number(text));
    }
    return await EstimateGridGlobals.takeoffQuantity;
  }

  public async getTakeoffUnitValuesFromEstGrid(): Promise<string[]> {
    EstimateGridGlobals.takeoffUnit = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.takeoffUnit.get(i).getText();
      await EstimateGridGlobals.takeoffUnit.push(text);
    }
    return await EstimateGridGlobals.takeoffUnit;
  }

  public async getLaborConversionValues(): Promise<number[]> {
    EstimateGridGlobals.laborConversion = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.laborConversionCells.get(i).getText();
      await EstimateGridGlobals.laborConversion.push(Number(text));
    }
    return await EstimateGridGlobals.laborConversion;
  }

  public async getLaborHoursValuesFromEstGrid(): Promise<number[]> {
    EstimateGridGlobals.laborHours = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.laborHoursCells.get(i).getText();
      await EstimateGridGlobals.laborHours.push(Number(text));
    }
    return await EstimateGridGlobals.laborHours;
  }

  public async getLaborRateValues(): Promise<number[]> {
    EstimateGridGlobals.laborRate = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.laborRateCells.get(i).getText();
      if (text.includes('$')) {
        const rate = await text.replace('$', '');
        await EstimateGridGlobals.laborRate.push(Number(rate));
      } else {
        await EstimateGridGlobals.laborRate.push(Number(text));
      }
    }
    return await EstimateGridGlobals.laborRate;
  }

  public async getLaborUnitCostValues(): Promise<number[]> {
    EstimateGridGlobals.laborUnitCost = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.laborUnitCostCells.get(i).getText();
      if (text.includes('$')) {
        const unitCost = await text.replace('$', '');
        await EstimateGridGlobals.laborUnitCost.push(Number(unitCost));
      } else {
        await EstimateGridGlobals.laborUnitCost.push(Number(text));
      }
    }
    return await EstimateGridGlobals.laborUnitCost;
  }

  public async getLaborTotalValues(): Promise<number[]> {
    EstimateGridGlobals.laborTotal = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.laborTotalCells.get(i).getText();
      if (text.includes('$')) {
        const laborTotal = await text.replace('$', '');
        await EstimateGridGlobals.laborTotal.push(Number(laborTotal));
      } else {
        await EstimateGridGlobals.laborTotal.push(Number(text));
      }
    }
    return await EstimateGridGlobals.laborTotal;
  }

  public async getSubcontractorConversionValues(): Promise<number[]> {
    EstimateGridGlobals.subcontractorConversion = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.subcontractorConversionCells.get(i).getText();
      await EstimateGridGlobals.subcontractorConversion.push(Number(text));
    }
    return await EstimateGridGlobals.subcontractorConversion;
  }

  public async getSubcontractorUnitCostValues(): Promise<number[]> {
    EstimateGridGlobals.subcontractorUnitCost = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.subcontractorUnitCostCells.get(i).getText();
      if (text.includes('$')) {
        const unitCost = await text.replace('$', '');
        await EstimateGridGlobals.subcontractorUnitCost.push(Number(unitCost));
      } else {
        await EstimateGridGlobals.subcontractorUnitCost.push(Number(text));
      }
    }
    return await EstimateGridGlobals.subcontractorUnitCost;
  }

  public async getSubcontractorHoursValuesFromEstGrid(): Promise<number[]> {
    EstimateGridGlobals.subcontractorHours = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.subcontractorHoursCells.get(i).getText();
      await EstimateGridGlobals.subcontractorHours.push(Number(text));
    }
    return await EstimateGridGlobals.subcontractorHours;
  }

  public async getSubcontractorTotalValues(): Promise<number[]> {
    EstimateGridGlobals.subcontractorTotal = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.subcontractorTotalCells.get(i).getText();
      if (text.includes('$')) {
        const subcontractorTotal = await text.replace('$', '');
        await EstimateGridGlobals.subcontractorTotal.push(Number(subcontractorTotal));
      } else {
        await EstimateGridGlobals.subcontractorTotal.push(Number(text));
      }
    }
    return await EstimateGridGlobals.subcontractorTotal;
  }

  public async getMaterialUnitCostValues(): Promise<number[]> {
    EstimateGridGlobals.materialUnitCost = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.materialUnitCostCells.get(i).getText();
      if (text.includes('$')) {
        const unitCost = await text.replace('$', '');
        await EstimateGridGlobals.materialUnitCost.push(Number(unitCost));
      } else {
        await EstimateGridGlobals.materialUnitCost.push(Number(text));
      }
    }
    return await EstimateGridGlobals.materialUnitCost;
  }

  public async getMaterialConversionValues(): Promise<number[]> {
    EstimateGridGlobals.materialConversion = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.materialConversionCells.get(i).getText();
      await EstimateGridGlobals.materialConversion.push(Number(text));
    }
    return await EstimateGridGlobals.materialConversion;
  }

  public async getMaterialWasteValues(): Promise<number[]> {
    EstimateGridGlobals.materialWaste = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.materialWasteCells.get(i).getText();
      await EstimateGridGlobals.materialWaste.push(Number(text));
    }
    return await EstimateGridGlobals.materialWaste;
  }

  public async getMaterialUnitValuesFromEstGrid(): Promise<string[]> {
    EstimateGridGlobals.materialUnit = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.materialUnit.get(i).getText();
      await EstimateGridGlobals.materialUnit.push(text);
    }
    return await EstimateGridGlobals.materialUnit;
  }

  public async getMaterialQuantityValues(): Promise<number[]> {
    EstimateGridGlobals.materialQuantity = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.materialQuantityCells.get(i).getText();
      await EstimateGridGlobals.materialQuantity.push(Number(text));
    }
    return await EstimateGridGlobals.materialQuantity;
  }

  public async getMaterialRateValues(): Promise<number[]> {
    EstimateGridGlobals.materialRate = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.materialRateCells.get(i).getText();
      if (text.includes('$')) {
        const rate = await text.replace('$', '');
        await EstimateGridGlobals.materialRate.push(Number(rate));
      } else {
        await EstimateGridGlobals.materialRate.push(Number(text));
      }
    }
    return await EstimateGridGlobals.materialRate;
  }

  public async getMaterialTotalValues(): Promise<number[]> {
    EstimateGridGlobals.materialTotal = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.materialTotalCells.get(i).getText();
      if (text.includes('$')) {
        const materialTotal = await text.replace('$', '');
        await EstimateGridGlobals.materialTotal.push(Number(materialTotal));
      } else {
        await EstimateGridGlobals.materialTotal.push(Number(text));
      }
    }
    return await EstimateGridGlobals.materialTotal;
  }

  public async getEquipmentConversionValues(): Promise<number[]> {
    EstimateGridGlobals.equipmentConversion = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.equipmentConversionCells.get(i).getText();
      await EstimateGridGlobals.equipmentConversion.push(Number(text));
    }
    return await EstimateGridGlobals.equipmentConversion;
  }

  public async getEquipmentUnitCostValues(): Promise<number[]> {
    EstimateGridGlobals.equipmentUnitCost = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.equipmentUnitCostCells.get(i).getText();
      if (text.includes('$')) {
        const unitCost = await text.replace('$', '');
        await EstimateGridGlobals.equipmentUnitCost.push(Number(unitCost));
      } else {
        await EstimateGridGlobals.equipmentUnitCost.push(Number(text));
      }
    }
    return await EstimateGridGlobals.equipmentUnitCost;
  }

  public async getEquipmentHoursValuesFromEstGrid(): Promise<number[]> {
    EstimateGridGlobals.equipmentHours = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.equipmentHoursCells.get(i).getText();
      await EstimateGridGlobals.equipmentHours.push(Number(text));
    }
    return await EstimateGridGlobals.equipmentHours;
  }

  public async getEquipmentRateValues(): Promise<number[]> {
    EstimateGridGlobals.equipmentRate = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.equipmentRateCells.get(i).getText();
      if (text.includes('$')) {
        const rate = await text.replace('$', '');
        await EstimateGridGlobals.equipmentRate.push(Number(rate));
      } else {
        await EstimateGridGlobals.equipmentRate.push(Number(text));
      }
    }
    return await EstimateGridGlobals.equipmentRate;
  }

  public async getEquipmentTotalValues(): Promise<number[]> {
    EstimateGridGlobals.equipmentTotal = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.equipmentTotalCells.get(i).getText();
      if (text.includes('$')) {
        const equipmentTotal = await text.replace('$', '');
        await EstimateGridGlobals.equipmentTotal.push(Number(equipmentTotal));
      } else {
        await EstimateGridGlobals.equipmentTotal.push(Number(text));
      }
    }
    return await EstimateGridGlobals.equipmentTotal;
  }

  public async getOtherUnitCostValues(): Promise<number[]> {
    EstimateGridGlobals.otherUnitCost = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.otherUnitCostCells.get(i).getText();
      if (text.includes('$')) {
        const unitCost = await text.replace('$', '');
        await EstimateGridGlobals.otherUnitCost.push(Number(unitCost));
      } else {
        await EstimateGridGlobals.otherUnitCost.push(Number(text));
      }
    }
    return await EstimateGridGlobals.otherUnitCost;
  }

  public async getOtherTotalValues(): Promise<number[]> {
    EstimateGridGlobals.otherTotal = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.otherTotalCells.get(i).getText();
      if (text.includes('$')) {
        const equipmentTotal = await text.replace('$', '');
        await EstimateGridGlobals.otherTotal.push(Number(equipmentTotal));
      } else {
        await EstimateGridGlobals.otherTotal.push(Number(text));
      }
    }
    return await EstimateGridGlobals.otherTotal;
  }

  public async getGrandUnitCostValues(): Promise<number[]> {
    EstimateGridGlobals.grandUnitCost = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.grandUnitCostCells.get(i).getText();
      if (text.includes('$')) {
        const unitCost = await text.replace('$', '');
        await EstimateGridGlobals.grandUnitCost.push(Number(unitCost));
      } else {
        await EstimateGridGlobals.grandUnitCost.push(Number(text));
      }
    }
    return await EstimateGridGlobals.grandUnitCost;
  }

  public async getGrandTotalValues(): Promise<number[]> {
    EstimateGridGlobals.grandTotal = await [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.grandTotalCells.get(i).getText();
      if (text.includes('$')) {
        const equipmentTotal = await text.replace('$', '');
        await EstimateGridGlobals.grandTotal.push(Number(equipmentTotal));
      } else {
        await EstimateGridGlobals.grandTotal.push(Number(text));
      }
    }
    return await EstimateGridGlobals.grandTotal;
  }

  public async sortTakeoffViewBasedOnItemCode(takeoffViewData: string[]): Promise<string[]> {
    const arr = await takeoffViewData.slice(0);
    let sortedArr = await [];
    sortedArr = await arr.sort(function(a: any, b: any) {
      if (a[0] < b[0]) return -1;
      if (a[0] > b[0]) return 1;
      return 0;
    });
    return await sortedArr;
  }

  public async getEstimateItemDetails(): Promise<string[]> {
    const arr = await [];
    await this.getListOfItemCodesFromEstGrid();
    await this.getListOfItemDescriptionFromEstGrid();
    await this.getTakeoffQuantityValues();
    await this.getLaborConversionValues();
    await this.getLaborRateValues();
    await this.getLaborUnitCostValues();
    await this.scrollRight();
    await this.getSubcontractorConversionValues();
    await this.getSubcontractorUnitCostValues();
    await this.getMaterialUnitCostValues();
    await this.getMaterialConversionValues();
    await this.getMaterialRateValues();
    await this.scrollRight();
    await this.getEquipmentConversionValues();
    await this.getEquipmentUnitCostValues();
    await this.getEquipmentRateValues();

    for (let i = 0; i < EstimateGridGlobals.listOfItemDescriptionEstGrid.length; i++) {
      await arr.push([
        EstimateGridGlobals.listOfItemCodeEstGrid[i],
        EstimateGridGlobals.listOfItemDescriptionEstGrid[i],
        EstimateGridGlobals.takeoffQuantity[i],
        EstimateGridGlobals.laborConversion[i],
        EstimateGridGlobals.laborRate[i],
        EstimateGridGlobals.laborUnitCost[i],
        EstimateGridGlobals.subcontractorConversion[i],
        EstimateGridGlobals.subcontractorUnitCost[i],
        EstimateGridGlobals.materialUnitCost[i],
        EstimateGridGlobals.materialConversion[i],
        EstimateGridGlobals.materialRate[i],
        EstimateGridGlobals.equipmentConversion[i],
        EstimateGridGlobals.equipmentUnitCost[i],
        EstimateGridGlobals.equipmentRate[i]
      ]);
    }

    EstimateGridGlobals.estimateGridItemDetails = await this.sortTakeoffViewBasedOnItemCode(arr);
    return await EstimateGridGlobals.estimateGridItemDetails;
  }

  public async getEstimateItemsInfoTakeoffView(): Promise<TakeoffView[]> {
    EstimateGridGlobals.takeoffItemsInfo = await [];

    await this.getListOfWBSMinorCodesFromEstGrid();
    await this.getListOfItemCodesFromEstGrid();
    await this.getListOfItemDescriptionFromEstGrid();
    await this.getTakeoffQuantityValues();
    await this.getTakeoffUnitValuesFromEstGrid();
    await this.getLaborConversionValues();
    await this.getLaborUnitCostValues();
    await this.getLaborHoursValuesFromEstGrid();
    await this.getLaborRateValues();
    await this.scrollRight();
    await this.getLaborTotalValues();
    await this.getSubcontractorConversionValues();
    await this.getSubcontractorUnitCostValues();
    await this.getSubcontractorHoursValuesFromEstGrid();
    await this.getSubcontractorTotalValues();
    await this.getMaterialUnitCostValues();
    await this.getMaterialWasteValues();
    await this.getMaterialUnitValuesFromEstGrid();
    await this.getMaterialConversionValues();
    await this.getMaterialQuantityValues();
    await this.getMaterialRateValues();
    await this.scrollRight();
    await this.getMaterialTotalValues();
    await this.getEquipmentConversionValues();
    await this.getEquipmentUnitCostValues();
    await this.getEquipmentHoursValuesFromEstGrid();
    await this.getEquipmentRateValues();
    await this.getEquipmentTotalValues();
    await this.getOtherUnitCostValues();
    await this.getOtherTotalValues();
    await this.getGrandUnitCostValues();
    await this.getGrandTotalValues();

    for (let i = 0; i < EstimateGridGlobals.listOfItemDescriptionEstGrid.length; i++) {
      await EstimateGridGlobals.takeoffItemsInfo.push({
        'UniFormat: UniFormat 3 Code': EstimateGridGlobals.listOfWBSMinorCodesEstGrid[i],
        Code: EstimateGridGlobals.listOfItemCodeEstGrid[i],
        Description: EstimateGridGlobals.listOfItemDescriptionEstGrid[i],
        'Takeoff Quantity': EstimateGridGlobals.takeoffQuantity[i],
        'Takeoff Unit': EstimateGridGlobals.takeoffUnit[i],
        'Labor Productivity': EstimateGridGlobals.laborConversion[i],
        'Labor Unit Cost': EstimateGridGlobals.laborUnitCost[i],
        'Labor Hours': EstimateGridGlobals.laborHours[i],
        'Labor Rate': EstimateGridGlobals.laborRate[i],
        'Labor Total': EstimateGridGlobals.laborTotal[i],
        'Subcontractor Productivity': EstimateGridGlobals.subcontractorConversion[i],
        'Subcontractor Unit Cost': EstimateGridGlobals.subcontractorUnitCost[i],
        'Subcontractor Hours': EstimateGridGlobals.subcontractorHours[i],
        'Subcontractor Total': EstimateGridGlobals.subcontractorTotal[i],
        'Material Unit Cost': EstimateGridGlobals.materialUnitCost[i],
        'Material Waste': EstimateGridGlobals.materialWaste[i],
        'Material Unit': EstimateGridGlobals.materialUnit[i],
        'Material Conversion': EstimateGridGlobals.materialConversion[i],
        'Material Quantity': EstimateGridGlobals.materialQuantity[i],
        'Material Price': EstimateGridGlobals.materialRate[i],
        'Material Total': EstimateGridGlobals.materialTotal[i],
        'Equipment Productivity': EstimateGridGlobals.equipmentConversion[i],
        'Equipment Unit Cost': EstimateGridGlobals.equipmentUnitCost[i],
        'Equipment Hours': EstimateGridGlobals.equipmentHours[i],
        'Equipment Rate': EstimateGridGlobals.equipmentRate[i],
        'Equipment Total': EstimateGridGlobals.equipmentTotal[i],
        'Other Unit Cost': EstimateGridGlobals.otherUnitCost[i],
        'Other Total': EstimateGridGlobals.otherTotal[i],
        'Grand Unit Cost': EstimateGridGlobals.grandUnitCost[i],
        'Grand Total': EstimateGridGlobals.grandTotal[i]
      });
    }
    return await EstimateGridGlobals.takeoffItemsInfo;
  }

  public async getEstimateItemsInfoAllDetailsView(): Promise<AllDetailsView[]> {
    EstimateGridGlobals.allDetailsItemsInfo = await [];

    await this.getListOfWBSMinorCodesFromEstGrid();
    await this.getListOfItemCodesFromEstGrid();
    await this.getListOfItemDescriptionFromEstGrid();
    await this.getTakeoffQuantityValues();
    await this.getTakeoffUnitValuesFromEstGrid();
    await this.getLaborConversionValues();
    await this.getLaborUnitCostValues();
    await this.getLaborHoursValuesFromEstGrid();
    await this.getLaborRateValues();
    await this.scrollRight();
    await this.getLaborTotalValues();
    await this.getMaterialUnitCostValues();
    await this.getMaterialUnitValuesFromEstGrid();
    await this.getMaterialWasteValues();
    await this.getMaterialConversionValues();
    await this.getMaterialQuantityValues();
    await this.getMaterialRateValues();
    await this.getMaterialTotalValues();
    await this.getSubcontractorConversionValues();
    await this.getSubcontractorUnitCostValues();
    await this.getSubcontractorHoursValuesFromEstGrid();
    await this.scrollRight();
    await this.getSubcontractorTotalValues();
    await this.getEquipmentConversionValues();
    await this.getEquipmentUnitCostValues();
    await this.getEquipmentHoursValuesFromEstGrid();
    await this.getEquipmentRateValues();
    await this.getEquipmentTotalValues();
    await this.getOtherUnitCostValues();
    await this.getOtherTotalValues();
    await this.getGrandUnitCostValues();
    await this.getGrandTotalValues();

    for (let i = 0; i < EstimateGridGlobals.listOfItemDescriptionEstGrid.length; i++) {
      await EstimateGridGlobals.allDetailsItemsInfo.push({
        'UniFormat: UniFormat 3 Code': EstimateGridGlobals.listOfWBSMinorCodesEstGrid[i],
        Code: EstimateGridGlobals.listOfItemCodeEstGrid[i],
        Description: EstimateGridGlobals.listOfItemDescriptionEstGrid[i],
        'Takeoff Quantity': EstimateGridGlobals.takeoffQuantity[i],
        'Takeoff Unit': EstimateGridGlobals.takeoffUnit[i],
        'Labor Productivity': EstimateGridGlobals.laborConversion[i],
        'Labor Unit Cost': EstimateGridGlobals.laborUnitCost[i],
        'Labor Hours': EstimateGridGlobals.laborHours[i],
        'Labor Rate': EstimateGridGlobals.laborRate[i],
        'Labor Total': EstimateGridGlobals.laborTotal[i],
        'Material Unit Cost': EstimateGridGlobals.materialUnitCost[i],
        'Material Unit': EstimateGridGlobals.materialUnit[i],
        'Material Waste': EstimateGridGlobals.materialWaste[i],
        'Material Conversion': EstimateGridGlobals.materialConversion[i],
        'Material Quantity': EstimateGridGlobals.materialQuantity[i],
        'Material Price': EstimateGridGlobals.materialRate[i],
        'Material Total': EstimateGridGlobals.materialTotal[i],
        'Subcontractor Productivity': EstimateGridGlobals.subcontractorConversion[i],
        'Subcontractor Unit Cost': EstimateGridGlobals.subcontractorUnitCost[i],
        'Subcontractor Hours': EstimateGridGlobals.subcontractorHours[i],
        'Subcontractor Total': EstimateGridGlobals.subcontractorTotal[i],
        'Equipment Productivity': EstimateGridGlobals.equipmentConversion[i],
        'Equipment Unit Cost': EstimateGridGlobals.equipmentUnitCost[i],
        'Equipment Hours': EstimateGridGlobals.equipmentHours[i],
        'Equipment Rate': EstimateGridGlobals.equipmentRate[i],
        'Equipment Total': EstimateGridGlobals.equipmentTotal[i],
        'Other Unit Cost': EstimateGridGlobals.otherUnitCost[i],
        'Other Total': EstimateGridGlobals.otherTotal[i],
        'Grand Unit Cost': EstimateGridGlobals.grandUnitCost[i],
        'Grand Total': EstimateGridGlobals.grandTotal[i]
      });
    }
    return await EstimateGridGlobals.allDetailsItemsInfo;
  }

  public async getEstimateItemsInfoLaborView(): Promise<LaborView[]> {
    EstimateGridGlobals.laborItemsInfo = await [];

    await this.selectContextMenuOption(
      jsonEstimateGridData.defaultColumns.allDetailsView[0],
      jsonEstimateGridData.contextMenu.whenMoreThan1Column[1]
    );
    await this.selectAFieldToBeInserted(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
    await this.clickApplyButtonInsertColumnModal();

    await this.getListOfWBSMinorCodesFromEstGrid();
    await this.getListOfItemCodesFromEstGrid();
    await this.getListOfItemDescriptionFromEstGrid();
    await this.getTakeoffQuantityValues();
    await this.getTakeoffUnitValuesFromEstGrid();
    await this.getLaborConversionValues();
    await this.getLaborHoursValuesFromEstGrid();
    await this.getLaborRateValues();
    await this.getLaborUnitCostValues();
    await this.getLaborTotalValues();

    for (let i = 0; i < EstimateGridGlobals.listOfItemDescriptionEstGrid.length; i++) {
      await EstimateGridGlobals.laborItemsInfo.push({
        'UniFormat: UniFormat 3 Code': EstimateGridGlobals.listOfWBSMinorCodesEstGrid[i],
        Code: EstimateGridGlobals.listOfItemCodeEstGrid[i],
        Description: EstimateGridGlobals.listOfItemDescriptionEstGrid[i],
        'Takeoff Quantity': EstimateGridGlobals.takeoffQuantity[i],
        'Takeoff Unit': EstimateGridGlobals.takeoffUnit[i],
        'Labor Productivity': EstimateGridGlobals.laborConversion[i],
        'Labor Hours': EstimateGridGlobals.laborHours[i],
        'Labor Rate': EstimateGridGlobals.laborRate[i],
        'Labor Unit Cost': EstimateGridGlobals.laborUnitCost[i],
        'Labor Total': EstimateGridGlobals.laborTotal[i]
      });
    }
    return await EstimateGridGlobals.laborItemsInfo;
  }

  public async getEstimateItemsInfoMaterialsView(): Promise<MaterialView[]> {
    EstimateGridGlobals.materialItemsInfo = await [];

    await this.selectContextMenuOption(
      jsonEstimateGridData.defaultColumns.allDetailsView[0],
      jsonEstimateGridData.contextMenu.whenMoreThan1Column[1]
    );
    await this.selectAFieldToBeInserted(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
    await this.clickApplyButtonInsertColumnModal();

    await this.getListOfWBSMinorCodesFromEstGrid();
    await this.getListOfItemCodesFromEstGrid();
    await this.getListOfItemDescriptionFromEstGrid();
    await this.getTakeoffQuantityValues();
    await this.getTakeoffUnitValuesFromEstGrid();
    await this.getMaterialUnitCostValues();
    await this.getMaterialWasteValues();
    await this.getMaterialUnitValuesFromEstGrid();
    await this.getMaterialConversionValues();
    await this.getMaterialQuantityValues();
    await this.scrollRight();
    await this.getMaterialRateValues();
    await this.getMaterialTotalValues();

    for (let i = 0; i < EstimateGridGlobals.listOfItemDescriptionEstGrid.length; i++) {
      await EstimateGridGlobals.materialItemsInfo.push({
        'UniFormat: UniFormat 3 Code': EstimateGridGlobals.listOfWBSMinorCodesEstGrid[i],
        Code: EstimateGridGlobals.listOfItemCodeEstGrid[i],
        Description: EstimateGridGlobals.listOfItemDescriptionEstGrid[i],
        'Takeoff Quantity': EstimateGridGlobals.takeoffQuantity[i],
        'Takeoff Unit': EstimateGridGlobals.takeoffUnit[i],
        'Material Unit Cost': EstimateGridGlobals.materialUnitCost[i],
        'Material Waste': EstimateGridGlobals.materialWaste[i],
        'Material Unit': EstimateGridGlobals.materialUnit[i],
        'Material Conversion': EstimateGridGlobals.materialConversion[i],
        'Material Quantity': EstimateGridGlobals.materialQuantity[i],
        'Material Price': EstimateGridGlobals.materialRate[i],
        'Material Total': EstimateGridGlobals.materialTotal[i]
      });
    }
    return await EstimateGridGlobals.materialItemsInfo;
  }

  public async getEstimateItemsInfoEquipmentView(): Promise<EquipmentView[]> {
    EstimateGridGlobals.equipmentItemsInfo = await [];

    await this.selectContextMenuOption(
      jsonEstimateGridData.defaultColumns.allDetailsView[0],
      jsonEstimateGridData.contextMenu.whenMoreThan1Column[1]
    );
    await this.selectAFieldToBeInserted(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
    await this.clickApplyButtonInsertColumnModal();

    await this.getListOfWBSMinorCodesFromEstGrid();
    await this.getListOfItemCodesFromEstGrid();
    await this.getListOfItemDescriptionFromEstGrid();
    await this.getTakeoffQuantityValues();
    await this.getTakeoffUnitValuesFromEstGrid();
    await this.getEquipmentConversionValues();
    await this.getEquipmentUnitCostValues();
    await this.getEquipmentHoursValuesFromEstGrid();
    await this.getEquipmentRateValues();
    await this.getEquipmentTotalValues();

    for (let i = 0; i < EstimateGridGlobals.listOfItemDescriptionEstGrid.length; i++) {
      await EstimateGridGlobals.equipmentItemsInfo.push({
        'UniFormat: UniFormat 3 Code': EstimateGridGlobals.listOfWBSMinorCodesEstGrid[i],
        Code: EstimateGridGlobals.listOfItemCodeEstGrid[i],
        Description: EstimateGridGlobals.listOfItemDescriptionEstGrid[i],
        'Takeoff Quantity': EstimateGridGlobals.takeoffQuantity[i],
        'Takeoff Unit': EstimateGridGlobals.takeoffUnit[i],
        'Equipment Productivity': EstimateGridGlobals.equipmentConversion[i],
        'Equipment Hours': EstimateGridGlobals.equipmentHours[i],
        'Equipment Rate': EstimateGridGlobals.equipmentRate[i],
        'Equipment Unit Cost': EstimateGridGlobals.equipmentUnitCost[i],
        'Equipment Total': EstimateGridGlobals.equipmentTotal[i]
      });
    }
    return await EstimateGridGlobals.equipmentItemsInfo;
  }

  public async getEstimateItemsInfoSubcontractorView(): Promise<SubcontractorView[]> {
    EstimateGridGlobals.subcontractorItemsInfo = await [];

    await this.selectContextMenuOption(
      jsonEstimateGridData.defaultColumns.allDetailsView[0],
      jsonEstimateGridData.contextMenu.whenMoreThan1Column[1]
    );
    await this.selectAFieldToBeInserted(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
    await this.clickApplyButtonInsertColumnModal();

    await this.getListOfWBSMinorCodesFromEstGrid();
    await this.getListOfItemCodesFromEstGrid();
    await this.getListOfItemDescriptionFromEstGrid();
    await this.getTakeoffQuantityValues();
    await this.getTakeoffUnitValuesFromEstGrid();
    await this.getSubcontractorConversionValues();
    await this.getSubcontractorUnitCostValues();
    await this.getSubcontractorHoursValuesFromEstGrid();
    await this.getSubcontractorTotalValues();

    for (let i = 0; i < EstimateGridGlobals.listOfItemDescriptionEstGrid.length; i++) {
      await EstimateGridGlobals.subcontractorItemsInfo.push({
        'UniFormat: UniFormat 3 Code': EstimateGridGlobals.listOfWBSMinorCodesEstGrid[i],
        Code: EstimateGridGlobals.listOfItemCodeEstGrid[i],
        Description: EstimateGridGlobals.listOfItemDescriptionEstGrid[i],
        'Takeoff Quantity': EstimateGridGlobals.takeoffQuantity[i],
        'Takeoff Unit': EstimateGridGlobals.takeoffUnit[i],
        'Subcontractor Productivity': EstimateGridGlobals.subcontractorConversion[i],
        'Subcontractor Hours': EstimateGridGlobals.subcontractorHours[i],
        'Subcontractor Unit Cost': EstimateGridGlobals.subcontractorUnitCost[i],
        'Subcontractor Total': EstimateGridGlobals.subcontractorTotal[i]
      });
    }
    return await EstimateGridGlobals.subcontractorItemsInfo;
  }

  public async getEstimateItemsInfoIncompleteTakeoffView(): Promise<IncompleteTakeoffView[]> {
    EstimateGridGlobals.incompleteTakeoffItemsInfo = await [];

    await this.selectContextMenuOption(
      jsonEstimateGridData.defaultColumns.allDetailsView[0],
      jsonEstimateGridData.contextMenu.whenMoreThan1Column[1]
    );
    await this.selectAFieldToBeInserted(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
    await this.clickApplyButtonInsertColumnModal();

    await this.getListOfWBSMinorCodesFromEstGrid();
    await this.getListOfItemCodesFromEstGrid();
    await this.getListOfItemDescriptionFromEstGrid();
    await this.getTakeoffQuantityValues();
    await this.getTakeoffUnitValuesFromEstGrid();
    await this.getLaborTotalValues();
    await this.getMaterialTotalValues();
    await this.getSubcontractorTotalValues();
    await this.getEquipmentTotalValues();
    await this.scrollRight();
    await this.getOtherTotalValues();
    await this.getGrandUnitCostValues();
    await this.getGrandTotalValues();

    for (let i = 0; i < EstimateGridGlobals.listOfItemDescriptionEstGrid.length; i++) {
      await EstimateGridGlobals.incompleteTakeoffItemsInfo.push({
        'UniFormat: UniFormat 3 Code': EstimateGridGlobals.listOfWBSMinorCodesEstGrid[i],
        Code: EstimateGridGlobals.listOfItemCodeEstGrid[i],
        Description: EstimateGridGlobals.listOfItemDescriptionEstGrid[i],
        'Takeoff Quantity': EstimateGridGlobals.takeoffQuantity[i],
        'Takeoff Unit': EstimateGridGlobals.takeoffUnit[i],
        'Labor Total': EstimateGridGlobals.laborTotal[i],
        'Material Total': EstimateGridGlobals.materialTotal[i],
        'Subcontractor Total': EstimateGridGlobals.subcontractorTotal[i],
        'Equipment Total': EstimateGridGlobals.equipmentTotal[i],
        'Other Total': EstimateGridGlobals.otherTotal[i],
        'Grand Unit Cost': EstimateGridGlobals.grandUnitCost[i],
        'Grand Total': EstimateGridGlobals.grandTotal[i]
      });
    }
    return await EstimateGridGlobals.incompleteTakeoffItemsInfo;
  }

  public async getEstimateItemsInfoUnitPricesView(): Promise<UnitPricesView[]> {
    EstimateGridGlobals.unitCostsItemsInfo = await [];

    await this.getListOfWBSMinorCodesFromEstGrid();
    await this.getListOfItemCodesFromEstGrid();
    await this.getListOfItemDescriptionFromEstGrid();
    await this.getTakeoffQuantityValues();
    await this.getTakeoffUnitValuesFromEstGrid();
    await this.getLaborUnitCostValues();
    await this.getMaterialUnitCostValues();
    await this.getSubcontractorUnitCostValues();
    await this.getEquipmentUnitCostValues();
    await this.scrollRight();
    await this.getOtherUnitCostValues();
    await this.getGrandUnitCostValues();
    await this.getGrandTotalValues();

    for (let i = 0; i < EstimateGridGlobals.listOfItemDescriptionEstGrid.length; i++) {
      await EstimateGridGlobals.unitCostsItemsInfo.push({
        'UniFormat: UniFormat 3 Code': EstimateGridGlobals.listOfWBSMinorCodesEstGrid[i],
        Code: EstimateGridGlobals.listOfItemCodeEstGrid[i],
        Description: EstimateGridGlobals.listOfItemDescriptionEstGrid[i],
        'Takeoff Quantity': EstimateGridGlobals.takeoffQuantity[i],
        'Takeoff Unit': EstimateGridGlobals.takeoffUnit[i],
        'Labor Unit Cost': EstimateGridGlobals.laborUnitCost[i],
        'Material Unit Cost': EstimateGridGlobals.materialUnitCost[i],
        'Subcontractor Unit Cost': EstimateGridGlobals.subcontractorUnitCost[i],
        'Equipment Unit Cost': EstimateGridGlobals.equipmentUnitCost[i],
        'Other Unit Cost': EstimateGridGlobals.otherUnitCost[i],
        'Grand Unit Cost': EstimateGridGlobals.grandUnitCost[i],
        'Grand Total': EstimateGridGlobals.grandTotal[i]
      });
    }
    return await EstimateGridGlobals.unitCostsItemsInfo;
  }

  public dynamicSort(property: string) {
    let sortOrder = 1;
    if (property[0] === '-') {
      sortOrder = -1;
      property = property.substr(1);
    }
    return (a, b) => {
      let result = 0;
      if (typeof a[property] === 'string' && typeof b[property] === 'string') {
        result = SortTableUtil.compareStrings(a[property], b[property]);
      } else {
        result = a[property] < b[property] ? -1 : a[property] > b[property] ? 1 : 0;
      }
      return result * sortOrder;
    };
  }

  public sortMultiple(sortInfo: string[]) {
    const props = sortInfo;
    return (obj1, obj2) => {
      let i = 0;
      let result = 0;
      const numberOfProperties = props.length;
      while (result === 0 && i < numberOfProperties) {
        result = this.dynamicSort(props[i])(obj1, obj2);
        i++;
      }
      return result;
    };
  }

  public async dynamicSortMultiple(estItems, sortInfo: string[]) {
    const arr = await estItems.slice(0);
    await arr.sort(this.sortMultiple(sortInfo));
    return await arr;
  }

  public async getSortInfoFromRightPanel(): Promise<string[]> {
    await this.clickManageGroupSort();
    EstimateGridGlobals.sortInfo = await [];
    await this.selectedSortGroupByFieldLabels.each(async field => {
      const text = await field.getText();
      const descendingIcon = await element(by.xpath("//div[contains(@id,'sortDescending-" + text + "')]//child::i"));
      let result;
      try {
        result = await descendingIcon.getAttribute('class');
      } catch (error) {}
      if (result === 'ticons ticons-sort_decending sort-icon sort-selected') {
        const prefix = await '-';
        const resultantStr = await prefix.concat(text);
        await EstimateGridGlobals.sortInfo.push(resultantStr);
      } else {
        await EstimateGridGlobals.sortInfo.push(text);
      }
    });
    return await EstimateGridGlobals.sortInfo;
  }

  public async extractLaborItemsFromTakeoffItems(): Promise<string[]> {
    EstimateGridGlobals.extractedLaborItems = await [];
    for (let i = 0; i < EstimateGridGlobals.estimateGridItemDetails.length; i++) {
      if (
        Number(EstimateGridGlobals.estimateGridItemDetails[i][3]) !== 0 ||
        Number(EstimateGridGlobals.estimateGridItemDetails[i][4]) !== 0 ||
        Number(EstimateGridGlobals.estimateGridItemDetails[i][5]) !== 0
      ) {
        await EstimateGridGlobals.extractedLaborItems.push(EstimateGridGlobals.estimateGridItemDetails[i][1]);
      }
    }
    return await EstimateGridGlobals.extractedLaborItems;
  }

  public async extractItemCodeOfLaborItemFromTakeoffView(): Promise<string[]> {
    EstimateGridGlobals.extractedItemCodeOfLaborItem = await [];
    for (let i = 0; i < EstimateGridGlobals.estimateGridItemDetails.length; i++) {
      if (
        Number(EstimateGridGlobals.estimateGridItemDetails[i][3]) !== 0 ||
        Number(EstimateGridGlobals.estimateGridItemDetails[i][4]) !== 0 ||
        Number(EstimateGridGlobals.estimateGridItemDetails[i][5]) !== 0
      ) {
        await EstimateGridGlobals.extractedItemCodeOfLaborItem.push(EstimateGridGlobals.estimateGridItemDetails[i][0]);
      }
    }
    return await EstimateGridGlobals.extractedItemCodeOfLaborItem;
  }

  public async extractSubcontractorItemsFromTakeoffItems(): Promise<string[]> {
    EstimateGridGlobals.extractedSubcontractorItems = await [];
    for (let i = 0; i < EstimateGridGlobals.estimateGridItemDetails.length; i++) {
      if (
        Number(EstimateGridGlobals.estimateGridItemDetails[i][6]) !== 0 ||
        Number(EstimateGridGlobals.estimateGridItemDetails[i][7]) !== 0
      ) {
        await EstimateGridGlobals.extractedSubcontractorItems.push(EstimateGridGlobals.estimateGridItemDetails[i][1]);
      }
    }
    return await EstimateGridGlobals.extractedSubcontractorItems;
  }

  public async extractIncompleteTakeoffItemsFromTakeoffItems(): Promise<string[]> {
    EstimateGridGlobals.extractedIncompleteTakeoffItems = await [];
    for (let i = 0; i < EstimateGridGlobals.estimateGridItemDetails.length; i++) {
      if (Number(EstimateGridGlobals.estimateGridItemDetails[i][2]) === 0) {
        await EstimateGridGlobals.extractedIncompleteTakeoffItems.push(
          EstimateGridGlobals.estimateGridItemDetails[i][1]
        );
      }
    }
    return await EstimateGridGlobals.extractedIncompleteTakeoffItems;
  }

  public async extractItemDescriptionColumnFromEstGridItemDetails(): Promise<string[]> {
    const arr = await [];
    for (let i = 0; i < EstimateGridGlobals.estimateGridItemDetails.length; i++) {
      await arr.push(EstimateGridGlobals.estimateGridItemDetails[i][1]);
    }
    return await arr;
  }

  public async extractMaterialItemsFromTakeoffItems(): Promise<string[]> {
    EstimateGridGlobals.extractedMaterialItems = await [];
    for (let i = 0; i < EstimateGridGlobals.estimateGridItemDetails.length; i++) {
      if (
        Number(EstimateGridGlobals.estimateGridItemDetails[i][8]) !== 0 ||
        Number(EstimateGridGlobals.estimateGridItemDetails[i][9]) !== 0 ||
        Number(EstimateGridGlobals.estimateGridItemDetails[i][10]) !== 0
      ) {
        await EstimateGridGlobals.extractedMaterialItems.push(EstimateGridGlobals.estimateGridItemDetails[i][1]);
      }
    }
    return await EstimateGridGlobals.extractedMaterialItems;
  }

  public async extractEquipmentItemsFromTakeoffItems(): Promise<string[]> {
    EstimateGridGlobals.extractedEquipmentItems = await [];
    for (let i = 0; i < EstimateGridGlobals.estimateGridItemDetails.length; i++) {
      if (
        Number(EstimateGridGlobals.estimateGridItemDetails[i][11]) !== 0 ||
        Number(EstimateGridGlobals.estimateGridItemDetails[i][12]) !== 0 ||
        Number(EstimateGridGlobals.estimateGridItemDetails[i][13]) !== 0
      ) {
        await EstimateGridGlobals.extractedEquipmentItems.push(EstimateGridGlobals.estimateGridItemDetails[i][1]);
      }
    }
    return await EstimateGridGlobals.extractedEquipmentItems;
  }

  public async addSampleCostLibraryItemsToEstimateGrid(indexNumber: number) {
    await this.clickAddItemsButton();
    await this.clickExpandCollapseIconWBSPane(indexNumber);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await this.getClItemsCountFromTheMiddlePane();
    await this.shiftClickACLItemFromTheMiddlePane(EstimateGridGlobals.clItemRowCountMiddlePane - 1);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await this.getListOfTakeOffItemDescriptions();
    await this.clickAddButtonAddEstimateItemDialog();
  }

  public async doubleClickOnAItemDescriptionEstGrid(indexNumber: number) {
    await browser
      .actions()
      .doubleClick(this.itemDescriptionEstGrid.get(indexNumber))
      .perform();
  }

  public async doubleClickOnAtakeoffQuantityCell(indexNumber: number) {
    await browser
      .actions()
      .doubleClick(this.takeoffQuantity.get(indexNumber))
      .perform();
  }

  public async doubleClickOnMaterialPriceOfEstItem(indexNumber: number) {
    await browser
      .actions()
      .doubleClick(this.materialPriceItem.get(indexNumber))
      .perform();
  }

  public async clickItemDescriptionCell(indexNumber: number) {
    await this.itemDescriptionEstGrid.get(indexNumber).click();
  }

  public async clicklaborHoursCell(indexNumber: number) {
    await this.laborHoursItem.get(indexNumber).click();
  }

  public async clickMaterialPriceCell(indexNumber: number) {
    await this.materialPriceItem.get(indexNumber).click();
  }

  public async getAnItemDescriptionOfAnEstItem(indexNumber: number): Promise<string> {
    return await this.itemDescriptionEstGrid.get(indexNumber).getText();
  }

  public async getTakeoffQuantityValueOfAnEstItem(indexNumber: number): Promise<number> {
    const text = await this.takeoffQuantity.get(indexNumber).getText();
    EstimateGridGlobals.takeoffQuantityValue = await Number.parseInt(text);
    return await EstimateGridGlobals.takeoffQuantityValue;
  }

  public async getLaborHoursValueOfAnEstItem(indexNumber: number): Promise<number> {
    const text = await this.laborHoursItem.get(indexNumber).getText();
    EstimateGridGlobals.laborHoursItemValue = await Number.parseInt(text);
    return await EstimateGridGlobals.laborHoursItemValue;
  }

  public async getLaborTotalValueOfAnEstItem(indexNumber: number): Promise<number> {
    const text = await this.laborTotalItem.get(indexNumber).getText();
    EstimateGridGlobals.laborTotalItemValue = await Number.parseInt(text);
    return await EstimateGridGlobals.laborTotalItemValue;
  }

  public async getMaterialTotalValueOfAnEstItem(indexNumber: number): Promise<number> {
    const text = await this.materialTotalItem.get(indexNumber).getText();
    EstimateGridGlobals.materialTotalItemValue = await Number.parseFloat(text);
    return await EstimateGridGlobals.materialTotalItemValue;
  }

  public async getMaterialPriceValueOfAnEstItem(indexNumber: number): Promise<number> {
    const text = await this.materialPriceItem.get(indexNumber).getText();
    EstimateGridGlobals.materialPriceItemValue = await Number.parseFloat(text);
    return await EstimateGridGlobals.materialPriceItemValue;
  }

  public async editTakeoffQuantityByDoubleClickingOnIt(indexNumber: number, newQuantity: number) {
    await this.getLaborHoursValueOfAnEstItem(indexNumber);
    await this.getMaterialPriceValueOfAnEstItem(indexNumber);
    await this.doubleClickOnAtakeoffQuantityCell(indexNumber);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE, newQuantity, protractor.Key.TAB);
    await this.getLaborTotalValueOfAnEstItem(indexNumber);
    await this.getMaterialTotalValueOfAnEstItem(indexNumber);
  }

  public async editLaborHoursOfAnEstimateItemByClickingOnIt(indexNumber: number, laborHours: number) {
    await this.getTakeoffQuantityValueOfAnEstItem(indexNumber);
    await this.clicklaborHoursCell(indexNumber);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(laborHours, protractor.Key.ENTER);
    await this.getLaborTotalValueOfAnEstItem(indexNumber);
  }

  public async iskeystrokeStopsUponReaching300CharactersInItemDescriptionCell(indexNumber: number): Promise<boolean> {
    const text = await this.itemDescriptionEstGrid.get(indexNumber).getText();
    if (text.length === 300) {
      return true;
    } else {
      return false;
    }
  }

  public async sortTheEstimateGridBasedOnItemDescription(sortOrder?: string) {
    await sortTableUtil.sortTheTable(this.itemDescriptionEstGrid, sortOrder);
  }

  public async sortTheEstimateGridBasedOnTakeoffQuantity(sortOrder?: string) {
    return await sortTableUtil.sortTheTable(this.takeoffQuantity, sortOrder);
  }

  public async sortTheEstimateGridBasedOnUnit(sortOrder?: string) {
    return await sortTableUtil.sortTheTable(this.unitCell, sortOrder);
  }

  public async sortTheEstimateGridBasedOnLaborHours(sortOrder?: string) {
    return await sortTableUtil.sortTheTable(this.laborHoursItem, sortOrder);
  }

  public async sortTheEstimateGridBasedOnLaborTotal(sortOrder?: string) {
    return await sortTableUtil.sortTheTable(this.laborTotalItem, sortOrder);
  }

  public async sortTheEstimateGridBasedOnMaterialPrice(sortOrder?: string) {
    return await sortTableUtil.sortTheTable(this.materialPriceItem, sortOrder);
  }

  public async sortTheEstimateGridBasedOnMaterialTotal(sortOrder?: string) {
    return await sortTableUtil.sortTheTable(this.materialTotalItem, sortOrder);
  }

  public async clickCancelButtonConfirmSaveModal() {
    try {
      const result = await this.confirmSaveCancelButton.isDisplayed();

      if (result === true) {
        await this.confirmSaveCancelButton.click();
      }
    } catch (error) {}
  }

  public async clickDeleteCurrentViewModalCancelButton() {
    try {
      const result = await this.modalCancelButton.isDisplayed();

      if (result === true) {
        await this.modalCancelButton.click();
      }
    } catch (error) {}
  }

  public async clickSortAscendingIcon(index: number) {
    await this.sortAscendingIcon.get(index).click();
  }

  public async clickSortDescendingIcon(index: number) {
    await this.sortDescendingIcon.get(index).click();
  }

  public async isSortAscendingIconInSelectedState(index: number): Promise<boolean> {
    const result = await this.sortAscendingIcon.get(index).getAttribute('class');

    if (result === 'ticons ticons-sort_ascending sort-icon sort-selected') {
      return true;
    } else {
      return false;
    }
  }

  public async turnOnOrOffGroupByToggle(index: number) {
    await this.groupByToggle.get(index).click();
  }

  public async isGroupByToggleEnabled(index: number): Promise<boolean> {
    const result = await this.groupByToggle.get(index).getAttribute('class');

    if (result === 'col-auto toggle-icon ticons ticons-toggle_on') {
      return true;
    } else {
      return false;
    }
  }

  public async isNewlyAddedSortGroupRowExpanded(index: number): Promise<boolean> {
    const result = await this.expandCollapseIconSortGroupByRow.get(index).getAttribute('class');

    if (result === 'cursor-pointer ticons ticons-chevron_down') {
      return true;
    } else {
      return false;
    }
  }

  public async getListOfManageCurrentViewOptions(): Promise<string[]> {
    EstimateGridGlobals.currentViewOptionsList = await [];
    await this.managecurrentViewOptionsList.each(async item => {
      await browser.actions().mouseMove(item);
      const text = await item.getText();
      await EstimateGridGlobals.currentViewOptionsList.push(text);
    });
    return await EstimateGridGlobals.currentViewOptionsList;
  }

  public async expandUserDefinedViews() {
    try {
      const result = await this.expandCollapseIconUserDefinedViews.getAttribute('class');

      if (result === 'vm-icon ticons ticons-chevron_right') {
        await this.expandCollapseIconUserDefinedViews.click();
      } 
    } catch (error) {
      
    }
  }

  public async isExpandCollapseIconOfUserDefinedViewsDisplayed() {
    try {
      return await this.expandCollapseIconUserDefinedViews.isDisplayed().then(
        () => {
          return true;
        },
        () => {
          return false;
        }
      );
    } catch (error) {}
  }

  public async getListOfViewsUnderUserDefinedViews(): Promise<string[]> {
    EstimateGridGlobals.availableUserDefinedViews = await [];
    await this.clickAvailableViewsCombobox();
    try {
      const result = await this.isExpandCollapseIconOfUserDefinedViewsDisplayed();
      if (result === true) {
        await this.expandUserDefinedViews();
        await this.userDefinedViewsOptions.each(async option => {
          const text = await option.getText();
          await EstimateGridGlobals.availableUserDefinedViews.push(text);
        });
      } else {
        EstimateGridGlobals.availableUserDefinedViews = await [];
      }
    } catch (error) {}
    await this.clickAvailableViewsCombobox();
    return await EstimateGridGlobals.availableUserDefinedViews;
  }

  public async selectAnUserDefinedView(viewToBeSelected: string) {
    await this.clickAvailableViewsCombobox();
    await this.expandUserDefinedViews();
    await this.userDefinedViewsOptions
      .filter(async view => {
        const userDefinedView = await view.getText();
        return (await userDefinedView) === viewToBeSelected;
      })
      .click();
    await browser.waitForAngular();
  }

  public async isSetAsDefaultViewOptionEnabled(): Promise<boolean> {
    const result = await this.setAsDefaultOption.getAttribute('class');

    if (result === 'dropdown-item useEllipses centerVertical disabled') {
      return false;
    } else {
      return true;
    }
  }

  public async clickUserDefinedView(indexNumber: number) {
    try {
      let result = await this.userDefinedViewsOptions.get(indexNumber).isDisplayed();

      if (result === true) {
        await this.userDefinedViewsOptions.get(indexNumber).click();
      }
    } catch (error) {}
  }

  public async getViewNameTextInputLabel(): Promise<string> {
    return await this.viewNameTextInputLabel.getText();
  }

  public async getViewTypeTextInputLabel(): Promise<string> {
    return await this.viewTypeTextInputLabel.getText();
  }

  public async changeCurrentViewName(viewName: string = generateUniqueName(4)) {
    await this.editViewName(viewName);
    await this.clickViewPopupOkButton();
    await waitForTextToBePresentInElement(this.snackbar, jsonEstimateGridData.snackbarText.viewUpdate);
    await browserWaitUntilStalenessOf(this.snackbar, EstimateGridPage.timeout);
  }

  public async clickChangeViewNameOptionFromManageViews() {
    await this.clickAvailableViewsCombobox();
    await this.clickManageCurrentViewOption();
    await this.changeViewNameOption.click();
  }
}
