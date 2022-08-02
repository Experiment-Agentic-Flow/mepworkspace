import { element, by, browser, protractor } from 'protractor';
import {
  browserWaitUntilVisibilityOf,
  browserWaitUntilElementIsClickable,
  browserWaitUntilInvisibilityOf,
  browserWaitUntilStalenessOf
} from '../../common/utils/browser-wait-helper.util';
import { EstimateGridGlobals } from '../../globals/estimate-grid-globals';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { SortTableUtil } from '../../common/utils/sort-table-helper.util';
import { LeftNavigationPage } from '../../leftNavigationPanel/pages/left-navigation.page';
import { CreateEstimateUtil } from '../../estimateCreationWizard/utils/create-estimate-helper.util';
import { CostTypeTableGlobals } from '../../globals/cost-type-table-global';
import { waitForTextToBePresentInElement } from '../../common/utils/browser-wait-helper.util';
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
import { AddEstimateItemDialogPage } from './add-item-to-estimate-dialog.page';
import { AddEstimateItemDialogGlobals } from '../../globals/add-estimate-item-dialog-global';
import { CommonGlobals } from '../../globals/common-global';
import { ItemDescriptionTextAndItsColor } from './groupInfo';
import { pageScrollTop } from '../../common/utils/page-scroll-helper.util';
import { EstimateServiceUtil } from '../../serviceHelper/estimate-service-helper.util';
import { async } from 'q';

const jsonEstimateGridData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

const sortTableUtil = new SortTableUtil();
const leftNavigationPage = new LeftNavigationPage();
const createEstimateUtil = new CreateEstimateUtil();
const addEstimateItemDialogPage = new AddEstimateItemDialogPage();
const estimateServiceUtil = new EstimateServiceUtil();

export class EstimateGridPage {
  static timeout = 30000;

  addItems = element(by.xpath("//span[contains(text(),'+ ADD')]"));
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
  fieldHeaderIcon = element.all(
    by.xpath(
      "//div[@class='col-auto pl-3']//child::div[@class='row align-items-center']//child::div[@class='col-auto']//child::div[@id,'field-header-icon']"
    )
  );

  gridColumnHeaders = element.all(
    by.xpath(
      "//div[@class='wj-colheaders']//child::div[@class='wj-cell wj-header']//child::div[contains(@id,'header')][@class='col-auto headerText centerVertical align-items-center text-truncate']"
    )
  );

  itemDescriptionColHeader = element(by.id('headerdescription'));
  itemCodeColHeader = element(by.id('headercode'));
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
  wbsItemRowLeftPane = element.all(by.id('estimate-wbs-item-row'));
  clItemCodeDesUnitMiddlePane = element.all(by.id('estimate-item-row-code-desc-unit'));
  clDropdownListAddEstItemDialog = element(by.id('addEstimateItemCostLibrariesList'));
  wijimoLicenseCloseButton = element(by.xpath("//button[contains(text(), 'CLOSE')]"));
  estimateColoumnHeader = element.all(by.className('col headerText centerVertical'));
  estimateColoumHeaderFreeze = element(by.css("div[wj-part='ch']"));
  itemCodeEstGrid = element.all(by.id('cellcode'));
  unitColHeader = element(by.id('headerUnit'));
  unitCell = element.all(by.id('cellUnit'));
  verticalCue = element.all(by.css("div[class='col-auto h-100 align-items-center']"));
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
  insertColumnModal = element(by.id('insert-column-modal'));
  applyButtonInsertColumnModal = element(by.id('insertColumnAddButton'));
  cancelButtonInsertColumnModal = element(by.id('insertColumnCancel'));
  insertColumnModalFieldHeadersExpandCollapseIcon = element.all(by.id('field-expand-collapse-icon'));
  insertColumnFieldHeaders = element.all(by.className('col-auto pl-2 text-truncate field-header-label'));
  flatListOfFields = element.all(by.id('field-row-title'));
  searchTextInputInsertColumnSortGroupBy = element.all(by.id('searchTextInput'));
  searchTextInputBarInsertColSortGroupBy = element.all(by.id('searchTextInputBar'));
  confirmSaveCancelButton = element(by.id('cancel-bs-confirmButton'));
  sortRowToggleOff = element.all(by.id('sortRow-toggleOff'));
  sortRowToggleOn = element.all(by.id('sortRow-toggleOn'));
  editedTag = element(by.id('edited'));
  managecurrentViewOptionsList = element.all(by.css("ul[id='subMenu'] li a span"));
  manageViewModal = element(by.id('dialog-view-modal'));
  manageViewModalTitle = element(by.id('view-popup-id'));
  confirmSaveViewPromptTitle = element(by.id('title-bs-confirm'));
  manageViewModalInputBar = element(by.id('view-popup-inputBar'));
  modalCancelButton = element(by.id('view-popup-cancelButton'));
  viewPopupTextInputError = element(by.id('view-popup-inputError'));
  confirmDeleteDescription = element.all(by.css('div[id="view-popup-paras"] span')).first();
  doYouWantToReplacePrompt = element(by.className('centerVertical pl-2'));
  yesCheckbox = element(by.id('yes'));
  deleteViewOption = element(by.id('delete'));
  viewNameTextInputLabel = element(by.id('view-popup-inputLabel'));
  viewTypeTextInputLabel = element(by.id('view-popup-combo-labelLabel'));
  viewTypeComboboxViewPopup = element(by.id('view-popup-comboButton'));
  viewTypeSelectedValueViewPopup = element(by.id('view-popup-comboSel'));
  confirmDeleteViewTypeDeleteLabel = element(
    by.xpath('//span[contains(text(),\'Type "delete" and click OK to confirm.\')]')
  );
  confirmSaveViewOkButton = element(by.id('ok-bs-confirmButton'));
  confirmSaveViewDescription = element(by.id('paragraphs-bs-confirm'));
  rowHeaderCell = element.all(by.css("div[class*='wj-cell wj-header wj-'] div div"));
  activeCell = element(by.css("div[class*='wj-state-selected wj-state-active']"));
  activeDescriptionCell = element(by.css("div[class*='wj-cell'][aria-selected='true'] div div[id='celldescription']"));
  estimateTitleDropdownArrow = element(by.css("span[id='estimateNameIdSvg'] mat-icon"));
  navigateToEstHyperLink = element(by.id('navigateToEstimate'));

  public async getEstimateName(): Promise<string> {
    return await EstimateGridGlobals.estimateNameTitle.getText();
  }

  public async clickAddItemsButton() {
    await browserWaitUntilElementIsClickable(this.addItems, EstimateGridPage.timeout);
    await this.addItems.click();
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, EstimateGridPage.timeout);
    await browserWaitUntilElementIsClickable(addEstimateItemDialogPage.clDropdown, EstimateGridPage.timeout);
  }

  public async createNewEstimateAndClickAddItemsButton() {
    await leftNavigationPage.selectEstimatesFromLeftNav();
    await createEstimateUtil.createNewEstimate();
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
      const result = await this.searchClearViewsDropdown.isDisplayed();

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

  public async getConfirmSaveViewPromptTitle(): Promise<string> {
    await browserWaitUntilVisibilityOf(this.confirmSaveViewPromptTitle, EstimateGridPage.timeout);
    return await this.confirmSaveViewPromptTitle.getText();
  }

  public async isViewModalTextInputFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.manageViewModalInputBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isViewModalTextInputFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.manageViewModalInputBar.getCssValue('border-bottom-color');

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

  public async isYesCheckboxSelected(): Promise<boolean> {
    const result = await this.yesCheckbox.getAttribute('class');

    if (result === 'mx-2 ng-valid ng-dirty ng-touched') {
      return true;
    } else {
      return false;
    }
  }

  public async clickYesCheckbox() {
    await this.yesCheckbox.click();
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
      await waitForTextToBePresentInElement(this.snackbar, jsonEstimateGridData.snackbarText.viewDelete);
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
      }
    } catch (error) {}
    await browser.sleep(2000);
  }

  public async saveCurrentViewAs(viewName: string = generateUniqueName(4)) {
    await this.clickSaveAs();
    await this.editViewName(viewName);
    await this.clickViewPopupOkButton();
    await browserWaitUntilStalenessOf(this.editedTag, EstimateGridPage.timeout);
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
    await waitForTextToBePresentInElement(this.snackbar, jsonEstimateGridData.snackbarText.viewDelete);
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

  public async isAvailableViewsDropdownListDisplayed(): Promise<boolean> {
    return await this.availableViewsComboboxList.isPresent().then(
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
    return await Number.parseInt(results[1].trim(), 10);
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
    const results: boolean[] = await [];
    await this.twineViewsOptions.each(async view => {
      const result = await view.isDisplayed();
      await results.push(result);
    });
    return await results.every(result => result === true);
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
    const latestItemDescription = await EstimateGridGlobals.itemDescriptionEstGrid.last();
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
      const text = await header.getAttribute('title');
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

  public async selectTakeoffView() {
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

  public async isItemCodeColumnInserted(): Promise<boolean> {
    return await this.itemCodeColHeader.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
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
      const result = await this.cancelButtonInsertColumnModal.isDisplayed();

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

  public async isAllTheInsertColumnModalFieldHeadersExpanded(): Promise<boolean> {
    const results: boolean[] = await [];
    await this.insertColumnModalFieldHeadersExpandCollapseIcon.each(async icon => {
      const result = await icon.getAttribute('class');
      await results.push(result === 'field-icon ticons ticons-chevron_down');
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

  public async collapseFieldHeaderInsertColumnModal(headerName: string) {
    const fieldHeaderName = await headerName;
    const fieldHeaderExpandCollapseIcon = element(
      by.xpath(
        "//div[@title='" +
          fieldHeaderName +
          "']//parent::div[@class='row align-items-center']//parent::div[@class='col-auto pl-3']//following-sibling::div[@class='col-auto']//child::i[@id='field-expand-collapse-icon']"
      )
    );
    const result = await fieldHeaderExpandCollapseIcon.getAttribute('class');
    if (result === 'field-icon ticons ticons-chevron_down') {
      await fieldHeaderExpandCollapseIcon.click();
    }
  }

  public async isFieldHeaderInsertColumnModalCollapsed(headerName: string): Promise<boolean> {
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
      return true;
    }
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
    console.log('Index: ', index);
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

  public async isSearchTextInputInsertColModalOrSortGroupByDropdownBorderBottomBlue(index: number): Promise<boolean> {
    const result = await this.searchTextInputBarInsertColSortGroupBy.get(index).getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async selectAFieldToBeInsertedOrSortOn(fieldToBeInserted: string) {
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

  public async isTakeoffQuantityColumnHeaderDisplayed(): Promise<boolean> {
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
    for (let i = 0; i <= AddEstimateItemDialogGlobals.listOfTakeoffItemDescription.length - 1; i++) {
      await EstimateGridGlobals.listOfItemsInTheTakeoffOrder.push(
        AddEstimateItemDialogGlobals.listOfTakeoffItemDescription[i]
      );
    }
    return await EstimateGridGlobals.listOfItemsInTheTakeoffOrder;
  }

  public async clickWijimoLicenseCloseButton(): Promise<void> {
    try {
      const result = await this.wijimoLicenseCloseButton.isDisplayed();

      if (result === true) {
        await this.wijimoLicenseCloseButton.click();
      }
    } catch (error) {}
  }

  public async getListOfWBSMinorCodesFromEstGrid(): Promise<string[]> {
    EstimateGridGlobals.listOfWBSMinorCodesEstGrid = await [];
    await this.wbsMinorCodeCells.each(async item => {
      browser.actions().mouseMove(item);
      const text = await item.getText();
      EstimateGridGlobals.listOfWBSMinorCodesEstGrid.push(text);
    });
    return EstimateGridGlobals.listOfWBSMinorCodesEstGrid;
  }

  public async getListOfItemCodesFromEstGrid(): Promise<string[]> {
    EstimateGridGlobals.listOfItemCodeEstGrid = [];
    await this.itemCodeEstGrid.each(async item => {
      browser.actions().mouseMove(item);
      const text = await item.getText();
      if (text !== '') {
        EstimateGridGlobals.listOfItemCodeEstGrid.push(text);
      }
    });
    return EstimateGridGlobals.listOfItemCodeEstGrid;
  }

  // Think twice before changing any existing logic, if you are unsure about its usage, then please don't make a change
  // There can be several other reasons and usecases behind every logic
  // Don't just think of the use case that you are automating
  // Please revert your changes

  // public async getListOfItemDescriptionFromEstGrid(): Promise<string[]> {
  //   let text: string;
  //   EstimateGridGlobals.listOfItemDescriptionEstGrid = await [];
  //   await this.clickItemDescriptionCell(0);
  //   await this.activeDescriptionCell.each(async des => {
  //     browser.actions().mouseMove(des);
  //     text = await des.getText();
  //     if (text !== '' && text !== 'Totals for this View') {
  //       EstimateGridGlobals.listOfItemDescriptionEstGrid.push(text);
  //     }
  //   });
  //   return EstimateGridGlobals.listOfItemDescriptionEstGrid;
  // }

  public async getListOfItemDescriptionFromEstGrid(): Promise<string[]> {
    let text: string;
    EstimateGridGlobals.listOfItemDescriptionEstGrid = await [];
    await this.clickItemDescriptionCell(0);
    do {
      try {
        text = await this.activeDescriptionCell.getText();
      } catch (error) {}
      if (text !== '' && text !== 'Totals for this View') {
        EstimateGridGlobals.listOfItemDescriptionEstGrid.push(text);
      }
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.ARROW_DOWN);
    } while (text === '');
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.CONTROL, protractor.Key.HOME));
    return EstimateGridGlobals.listOfItemDescriptionEstGrid;
  }

  public async getListOfItemDescriptionTextAndItsColor(): Promise<ItemDescriptionTextAndItsColor[]> {
    let text: string;
    let color: string;
    let nextPossibleItemDescription: string;
    EstimateGridGlobals.listOfItemDescriptionTextAndItsColor = [];
    await pageScrollTop();
    await this.clickItemDescriptionCell(0);
    do {
      try {
        text = await browser.driver
          .switchTo()
          .activeElement()
          .getText();
      } catch (error) {
        console.log(error);
      }
      if (text !== '' && text !== 'Totals for this View') {
        color = await browser.driver
          .switchTo()
          .activeElement()
          .findElement(by.css("div div[id='celldescription'] div[class='col cellText useEllipses text-display']"))
          .getCssValue('color');
        try {
          await browser.driver
            .switchTo()
            .activeElement()
            .sendKeys(protractor.Key.ARROW_DOWN);
        } catch (error) {}
        nextPossibleItemDescription = await browser.driver
          .switchTo()
          .activeElement()
          .getText();
        EstimateGridGlobals.listOfItemDescriptionTextAndItsColor.push({ description: text, color: color });
      }
    } while (
      text !== '' &&
      text !== 'Totals for this View' &&
      nextPossibleItemDescription !==
        EstimateGridGlobals.listOfItemDescriptionTextAndItsColor[
          EstimateGridGlobals.listOfItemDescriptionTextAndItsColor.length - 1
        ].description
    );
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.chord(protractor.Key.CONTROL, protractor.Key.HOME));
    console.log('TestData:', EstimateGridGlobals.listOfItemDescriptionTextAndItsColor);
    return EstimateGridGlobals.listOfItemDescriptionTextAndItsColor;
  }

  public async getTakeoffQuantityValues(): Promise<number[]> {
    EstimateGridGlobals.takeoffQuantity = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.takeoffQuantity.get(i).getText();
      EstimateGridGlobals.takeoffQuantity.push(Number(text));
    }
    return EstimateGridGlobals.takeoffQuantity;
  }

  public async getTakeoffUnitValuesFromEstGrid(): Promise<string[]> {
    EstimateGridGlobals.takeoffUnit = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.takeoffUnit.get(i).getText();
      EstimateGridGlobals.takeoffUnit.push(text);
    }
    return EstimateGridGlobals.takeoffUnit;
  }

  public async getEstimateUnitFromTotalsBar(): Promise<string> {
    return (EstimateGridGlobals.estimateUnitTotalsBar = await this.takeoffUnit.last().getText());
  }

  public async getLaborConversionValues(): Promise<number[]> {
    EstimateGridGlobals.laborConversion = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.laborConversionCells.get(i).getText();
      EstimateGridGlobals.laborConversion.push(Number(text));
    }
    return EstimateGridGlobals.laborConversion;
  }

  public async getLaborHoursValuesFromEstGrid(): Promise<number[]> {
    EstimateGridGlobals.laborHours = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.laborHoursCells.get(i).getText();
      EstimateGridGlobals.laborHours.push(Number(text));
    }
    return EstimateGridGlobals.laborHours;
  }

  public async getLaborRateValues(): Promise<number[]> {
    EstimateGridGlobals.laborRate = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.laborRateCells.get(i).getText();
      if (text.includes('$')) {
        const rate = text.replace('$', '');
        EstimateGridGlobals.laborRate.push(Number(rate));
      } else {
        EstimateGridGlobals.laborRate.push(Number(text));
      }
    }
    return EstimateGridGlobals.laborRate;
  }

  public async getLaborUnitCostValues(): Promise<number[]> {
    EstimateGridGlobals.laborUnitCost = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.laborUnitCostCells.get(i).getText();
      if (text.includes('$')) {
        const unitCost = text.replace('$', '');
        EstimateGridGlobals.laborUnitCost.push(Number(unitCost));
      } else {
        EstimateGridGlobals.laborUnitCost.push(Number(text));
      }
    }
    return EstimateGridGlobals.laborUnitCost;
  }

  public async getLaborTotalValues(): Promise<number[]> {
    EstimateGridGlobals.laborTotal = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.laborTotalCells.get(i).getText();
      if (text.includes('$')) {
        const laborTotal = await text.replace('$', '');
        EstimateGridGlobals.laborTotal.push(Number(laborTotal));
      } else {
        EstimateGridGlobals.laborTotal.push(Number(text));
      }
    }
    return EstimateGridGlobals.laborTotal;
  }

  public async getSubcontractorConversionValues(): Promise<number[]> {
    EstimateGridGlobals.subcontractorConversion = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.subcontractorConversionCells.get(i).getText();
      EstimateGridGlobals.subcontractorConversion.push(Number(text));
    }
    return EstimateGridGlobals.subcontractorConversion;
  }

  public async getSubcontractorUnitCostValues(): Promise<number[]> {
    EstimateGridGlobals.subcontractorUnitCost = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.subcontractorUnitCostCells.get(i).getText();
      if (text.includes('$')) {
        const unitCost = text.replace('$', '');
        EstimateGridGlobals.subcontractorUnitCost.push(Number(unitCost));
      } else {
        EstimateGridGlobals.subcontractorUnitCost.push(Number(text));
      }
    }
    return EstimateGridGlobals.subcontractorUnitCost;
  }

  public async getSubcontractorHoursValuesFromEstGrid(): Promise<number[]> {
    EstimateGridGlobals.subcontractorHours = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.subcontractorHoursCells.get(i).getText();
      EstimateGridGlobals.subcontractorHours.push(Number(text));
    }
    return EstimateGridGlobals.subcontractorHours;
  }

  public async getSubcontractorTotalValues(): Promise<number[]> {
    EstimateGridGlobals.subcontractorTotal = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.subcontractorTotalCells.get(i).getText();
      if (text.includes('$')) {
        const subcontractorTotal = text.replace('$', '');
        EstimateGridGlobals.subcontractorTotal.push(Number(subcontractorTotal));
      } else {
        EstimateGridGlobals.subcontractorTotal.push(Number(text));
      }
    }
    return EstimateGridGlobals.subcontractorTotal;
  }

  public async getMaterialUnitCostValues(): Promise<number[]> {
    EstimateGridGlobals.materialUnitCost = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.materialUnitCostCells.get(i).getText();
      if (text.includes('$')) {
        const unitCost = text.replace('$', '');
        EstimateGridGlobals.materialUnitCost.push(Number(unitCost));
      } else {
        EstimateGridGlobals.materialUnitCost.push(Number(text));
      }
    }
    return EstimateGridGlobals.materialUnitCost;
  }

  public async getMaterialConversionValues(): Promise<number[]> {
    EstimateGridGlobals.materialConversion = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.materialConversionCells.get(i).getText();
      EstimateGridGlobals.materialConversion.push(Number(text));
    }
    return EstimateGridGlobals.materialConversion;
  }

  public async getMaterialWasteValues(): Promise<number[]> {
    EstimateGridGlobals.materialWaste = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.materialWasteCells.get(i).getText();
      EstimateGridGlobals.materialWaste.push(Number(text));
    }
    return EstimateGridGlobals.materialWaste;
  }

  public async getMaterialUnitValuesFromEstGrid(): Promise<string[]> {
    EstimateGridGlobals.materialUnit = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.materialUnit.get(i).getText();
      EstimateGridGlobals.materialUnit.push(text);
    }
    return EstimateGridGlobals.materialUnit;
  }

  public async getMaterialQuantityValues(): Promise<number[]> {
    EstimateGridGlobals.materialQuantity = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.materialQuantityCells.get(i).getText();
      EstimateGridGlobals.materialQuantity.push(Number(text));
    }
    return EstimateGridGlobals.materialQuantity;
  }

  public async getMaterialRateValues(): Promise<number[]> {
    EstimateGridGlobals.materialRate = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.materialRateCells.get(i).getText();
      if (text.includes('$')) {
        const rate = text.replace('$', '');
        EstimateGridGlobals.materialRate.push(Number(rate));
      } else {
        EstimateGridGlobals.materialRate.push(Number(text));
      }
    }
    return EstimateGridGlobals.materialRate;
  }

  public async getMaterialTotalValues(): Promise<number[]> {
    EstimateGridGlobals.materialTotal = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.materialTotalCells.get(i).getText();
      if (text.includes('$')) {
        const materialTotal = text.replace('$', '');
        EstimateGridGlobals.materialTotal.push(Number(materialTotal));
      } else {
        EstimateGridGlobals.materialTotal.push(Number(text));
      }
    }
    return EstimateGridGlobals.materialTotal;
  }

  public async getEquipmentConversionValues(): Promise<number[]> {
    EstimateGridGlobals.equipmentConversion = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.equipmentConversionCells.get(i).getText();
      EstimateGridGlobals.equipmentConversion.push(Number(text));
    }
    return EstimateGridGlobals.equipmentConversion;
  }

  public async getEquipmentUnitCostValues(): Promise<number[]> {
    EstimateGridGlobals.equipmentUnitCost = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.equipmentUnitCostCells.get(i).getText();
      if (text.includes('$')) {
        const unitCost = text.replace('$', '');
        EstimateGridGlobals.equipmentUnitCost.push(Number(unitCost));
      } else {
        EstimateGridGlobals.equipmentUnitCost.push(Number(text));
      }
    }
    return EstimateGridGlobals.equipmentUnitCost;
  }

  public async getEquipmentHoursValuesFromEstGrid(): Promise<number[]> {
    EstimateGridGlobals.equipmentHours = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.equipmentHoursCells.get(i).getText();
      EstimateGridGlobals.equipmentHours.push(Number(text));
    }
    return EstimateGridGlobals.equipmentHours;
  }

  public async getEquipmentRateValues(): Promise<number[]> {
    EstimateGridGlobals.equipmentRate = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.equipmentRateCells.get(i).getText();
      if (text.includes('$')) {
        const rate = text.replace('$', '');
        EstimateGridGlobals.equipmentRate.push(Number(rate));
      } else {
        EstimateGridGlobals.equipmentRate.push(Number(text));
      }
    }
    return EstimateGridGlobals.equipmentRate;
  }

  public async getEquipmentTotalValues(): Promise<number[]> {
    EstimateGridGlobals.equipmentTotal = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.equipmentTotalCells.get(i).getText();
      if (text.includes('$')) {
        const equipmentTotal = text.replace('$', '');
        EstimateGridGlobals.equipmentTotal.push(Number(equipmentTotal));
      } else {
        EstimateGridGlobals.equipmentTotal.push(Number(text));
      }
    }
    return EstimateGridGlobals.equipmentTotal;
  }

  public async getOtherUnitCostValues(): Promise<number[]> {
    EstimateGridGlobals.otherUnitCost = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.otherUnitCostCells.get(i).getText();
      if (text.includes('$')) {
        const unitCost = text.replace('$', '');
        EstimateGridGlobals.otherUnitCost.push(Number(unitCost));
      } else {
        EstimateGridGlobals.otherUnitCost.push(Number(text));
      }
    }
    return EstimateGridGlobals.otherUnitCost;
  }

  public async getOtherTotalValues(): Promise<number[]> {
    EstimateGridGlobals.otherTotal = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.otherTotalCells.get(i).getText();
      if (text.includes('$')) {
        const equipmentTotal = text.replace('$', '');
        EstimateGridGlobals.otherTotal.push(Number(equipmentTotal));
      } else {
        EstimateGridGlobals.otherTotal.push(Number(text));
      }
    }
    return EstimateGridGlobals.otherTotal;
  }

  public async getGrandUnitCostValues(): Promise<number[]> {
    EstimateGridGlobals.grandUnitCost = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.grandUnitCostCells.get(i).getText();
      if (text.includes('$')) {
        const unitCost = text.replace('$', '');
        EstimateGridGlobals.grandUnitCost.push(Number(unitCost));
      } else {
        EstimateGridGlobals.grandUnitCost.push(Number(text));
      }
    }
    return EstimateGridGlobals.grandUnitCost;
  }

  public async getGrandTotalValues(): Promise<number[]> {
    EstimateGridGlobals.grandTotal = [];
    for (let i = 0; i <= EstimateGridGlobals.listOfItemCodeEstGrid.length; i++) {
      const text = await this.grandTotalCells.get(i).getText();
      if (text.includes('$')) {
        const equipmentTotal = text.replace('$', '');
        EstimateGridGlobals.grandTotal.push(Number(equipmentTotal));
      } else {
        EstimateGridGlobals.grandTotal.push(Number(text));
      }
    }
    return EstimateGridGlobals.grandTotal;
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
    EstimateGridGlobals.allDetailsItemsInfo = [];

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
      EstimateGridGlobals.allDetailsItemsInfo.push({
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
    return EstimateGridGlobals.allDetailsItemsInfo;
  }

  public async getEstimateItemsInfoLaborView(): Promise<LaborView[]> {
    EstimateGridGlobals.laborItemsInfo = [];

    const result = await this.isItemCodeColumnInserted();

    if (result === false) {
      await this.selectContextMenuOption(
        jsonEstimateGridData.defaultColumns.allDetailsView[0],
        jsonEstimateGridData.contextMenu.whenMoreThan1Column[1]
      );
      await this.selectAFieldToBeInsertedOrSortOn(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
      await this.clickApplyButtonInsertColumnModal();
    }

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
      EstimateGridGlobals.laborItemsInfo.push({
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
    return EstimateGridGlobals.laborItemsInfo;
  }

  public async getEstimateItemsInfoMaterialsView(): Promise<MaterialView[]> {
    EstimateGridGlobals.materialItemsInfo = await [];

    await this.selectContextMenuOption(
      jsonEstimateGridData.defaultColumns.allDetailsView[0],
      jsonEstimateGridData.contextMenu.whenMoreThan1Column[1]
    );
    await this.selectAFieldToBeInsertedOrSortOn(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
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
    await this.selectAFieldToBeInsertedOrSortOn(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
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
    await this.selectAFieldToBeInsertedOrSortOn(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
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
    await this.selectAFieldToBeInsertedOrSortOn(jsonEstimateGridData.costTypesAndWBSFields.flatListOfFields[0]);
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
    await addEstimateItemDialogPage.clickExpandCollapseIconLeftPane(indexNumber);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.ENTER);
    await addEstimateItemDialogPage.getItemRowsCountFromTheMiddlePane();
    await addEstimateItemDialogPage.holdShiftKeyAndClickAnItemInTheMiddlePane(
      AddEstimateItemDialogGlobals.itemRowsCountMiddlePane - 1
    );
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await addEstimateItemDialogPage.getListOfTakeoffItemDescriptions();
    await addEstimateItemDialogPage.clickAddButton();
  }

  public async doubleClickOnAItemDescriptionEstGrid(indexNumber: number) {
    await browser
      .actions()
      .doubleClick(EstimateGridGlobals.itemDescriptionEstGrid.get(indexNumber))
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
    await EstimateGridGlobals.itemDescriptionEstGrid.get(indexNumber).click();
  }

  public async clicklaborHoursCell(indexNumber: number) {
    await this.laborHoursItem.get(indexNumber).click();
  }

  public async clickMaterialPriceCell(indexNumber: number) {
    await this.materialPriceItem.get(indexNumber).click();
  }

  public async getAnItemDescriptionOfAnEstItem(indexNumber: number): Promise<string> {
    return await EstimateGridGlobals.itemDescriptionEstGrid.get(indexNumber).getText();
  }

  public async getTakeoffQuantityValueOfAnEstItem(indexNumber: number): Promise<number> {
    const text = await this.takeoffQuantity.get(indexNumber).getText();
    EstimateGridGlobals.takeoffQuantityValue = await Number.parseInt(text, 10);
    return await EstimateGridGlobals.takeoffQuantityValue;
  }

  public async getLaborHoursValueOfAnEstItem(indexNumber: number): Promise<number> {
    const text = await this.laborHoursItem.get(indexNumber).getText();
    EstimateGridGlobals.laborHoursItemValue = await Number.parseInt(text, 10);
    return await EstimateGridGlobals.laborHoursItemValue;
  }

  public async getLaborTotalValueOfAnEstItem(indexNumber: number): Promise<number> {
    const text = await this.laborTotalItem.get(indexNumber).getText();
    EstimateGridGlobals.laborTotalItemValue = await Number.parseInt(text, 10);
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
    const text = await EstimateGridGlobals.itemDescriptionEstGrid.get(indexNumber).getText();
    if (text.length === 300) {
      return true;
    } else {
      return false;
    }
  }

  public async sortTheEstimateGridBasedOnItemDescription(sortOrder?: string) {
    await sortTableUtil.sortTheTable(EstimateGridGlobals.itemDescriptionEstGrid, sortOrder);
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

  public async clickViewModalCancelButton() {
    try {
      const result = await this.modalCancelButton.isDisplayed();

      if (result === true) {
        await this.modalCancelButton.click();
      }
    } catch (error) {}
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
    } catch (error) {}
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
      const result = await this.userDefinedViewsOptions.get(indexNumber).isDisplayed();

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

  public async isConfirmSaveViewOkButtonEnabled(): Promise<boolean> {
    return await this.confirmSaveViewOkButton.isEnabled();
  }

  public async isConfirmSaveViewCancelButtonEnabled(): Promise<boolean> {
    return await this.confirmSaveCancelButton.isEnabled();
  }

  public async getConfirmSaveViewDescription(): Promise<string> {
    return await this.confirmSaveViewDescription.getText();
  }

  public async clickConfirmSaveViewOkButton() {
    try {
      const result = await this.confirmSaveViewOkButton.isPresent();

      if (result === true) {
        await this.confirmSaveViewOkButton.click();
      }
    } catch (error) {}
  }

  public async getTextFromActiveCell(): Promise<string> {
    return (EstimateGridGlobals.activeCellText = await this.activeCell.getText());
  }

  public async doubleClickOnRowHeaderCell(indexNumber: number) {
    await browser
      .actions()
      .doubleClick(this.rowHeaderCell.get(indexNumber))
      .perform();
  }

  public async clickEstimateTitleDropdownArrow() {
    await this.estimateTitleDropdownArrow.click();
  }

  public async clickNavigateToEstimateHyperlink() {
    await this.navigateToEstHyperLink.click();
  }

  public async getEstimateDetailsFromService(estimateName: string): Promise<{}[]> {
    await estimateServiceUtil.getEstInfoByEstimateName(estimateName);
    await estimateServiceUtil.getTakeoffRecords(estimateName);
    await estimateServiceUtil.getDetailsAboutEstTotalsByEstName(estimateName);

    const propertiesToBeDeletedFromEstInfoObj = ['id', 'name', 'createdDate', 'modifiedDate', 'customPayload'];

    const propertiesToBeDeletedFromTakeoffRecord = ['id', 'groupId', 'itemId'];

    const propertiesToBeDeletedFromTakeoffRecordSecondaryPayload = ['id', 'estimateId'];

    const propertiesToBeDeletedFromEstimateTotals = ['id', 'estimateId'];

    propertiesToBeDeletedFromEstInfoObj?.forEach(prop => {
      delete EstimateGridGlobals.estInfo[prop];
    });

    EstimateGridGlobals.takeoffRecords['auditList']?.forEach(obj => {
      propertiesToBeDeletedFromTakeoffRecord?.forEach(prop => {
        delete obj[prop];
      })
      const parsedJson = JSON.parse(obj['secondaryPayload']);
      propertiesToBeDeletedFromTakeoffRecordSecondaryPayload?.forEach(prop => {
        delete parsedJson[prop];
      });
      obj['secondaryPayload'] = parsedJson;
    });

    EstimateGridGlobals.estTotalsInfo?.forEach(obj => {
      propertiesToBeDeletedFromEstimateTotals?.forEach(prop => {
        delete obj[prop];
      });
    });

    return [
      EstimateGridGlobals.estInfo,
      EstimateGridGlobals.takeoffRecords,
      EstimateGridGlobals.estTotalsInfo
    ];
  }
}
