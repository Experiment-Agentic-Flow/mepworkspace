import { element, by, protractor, browser, promise } from "protractor";
import { ItemsPageGlobals } from "../../globals/items-page-global";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { WBSService } from "../../wbsTable/util/wbs-service-helper.util";
import { WBSGlobals } from "../../globals/wbs-global";

const wbsService = new WBSService();
const jsonCommon = require('../../common/testData/data.json');
const jsonItems = require('../../itemsPage/testData/data.json');

export class ItemsPage {
  static timeout = 60000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbCLName = element(by.id("bcrumb1"));
  gearIcon = element(by.id("settingsButton"));
  gearPanelCLNameInput = element(by.id("name-"));
  gearPanelCLNameBar = element(by.id("name-Bar"));
  gearPanelError = element(by.className("speech-bubble speech-bubble-overlay"));
  statusText = element(by.id("online-text"));
  multiPricingStatusText = element(by.id("enabled-text"));
  sharingToggle = element(by.css("[id='toggleOnlineSwitch'] > i"));
  multiPricingToggle = element(by.css("[id='togglePricingSwitch'] > i"));
  confirmationModal = element(by.id("dialog-bs-confirm"));
  confirmationModalTitle = element(by.id("title-bs-confirm"));
  confirmationModalDescription = element.all(by.xpath("//div[@id='paragraphs-bs-confirm']//child::div"));
  confirmationModalTextInputLabel = element(by.id("label-bs-confirm"));
  confirmationModalTextInputBorderBottom = element(by.id("name-text-bs-confirm"));
  confirmationModalCancelButton = element(by.id("cancel-bs-confirmButton"));
  confirmationModalRemoveOkButton = element(by.id("ok-bs-confirmButton"));
  confirmationModalTextbox = element(by.id("logic-bs-confirm"));
  settingsPanelWBSChips = element.all(by.xpath("//div[contains(@id,'-wbsType-label')]"));
  settingsPanelCostCenterChips = element.all(by.xpath("//div[contains(@id,'-costCenter-label')]"));
  costCenterChipDeleteIcon = element.all(by.xpath("//mat-icon[contains(@id,'-costCenter-icon')]"));
  wbsChipDeleteIcon = element.all(by.xpath("//mat-icon[contains(@id,'-wbsType-icon')]"));
  costCenterChips = element.all(by.css("chip > div[id*='panelCostCenters-']"));
  chipDeleteIcon = element.all(by.className("mat-icon notranslate twine icon-cancel mat-icon-no-color"));
  noWBSInfoAvailable = element(by.css("table[id*='exp-nowbs']"));
  pencilIconGearPanel = element(by.id("edit-btn"));
  unableToDisableMultiPricingTitle = element(by.id("title-bs-simple"));
  unableToDisableMultiPricingDescription = element.all(by.xpath("//div[@id='paragraphs-bs-simple']//child::div"));
  unableToDisableMultiPricingOkButton = element(by.id("ok-bs-simpleButton"));
  addItemButton = element(by.id("add-itemButton"));
  addItemButtonText = element(by.css("button[id='add-itemButton'] > span"));
  addCostCenterButton = element(by.id("panelCostCentersAddButton"));
  addCostCenterButtonText = element(by.css("button[id='panelCostCentersAddButton'] span"));
  itemCodeBar = element.all(by.css("div[id*='codeBar']"));
  itemCodeInputText = element.all(by.css("input[id*=':code']"));
  newItemCodeInputText = element(by.id("item::code"));
  itemRow = element.all(by.css("div[class='item-row centerVertical']"));
  newItemRow = element(by.id("ircundefinedexp"));
  itemCodeError = element(by.id("item::codeError"));
  costCenterError = element.all(by.id("panelCostCentersError"));
  expandCollapseIcon = element.all(by.css("div[id*=':expand-collapse'] i"));
  moreButton = element.all(by.id("Button"));
  moreMenu = element.all(by.css("ul[id='List']"));
  moreMenuOptions = element.all(by.css("ul[id='List']")).first().all(by.css("a[id*='bsdropdown-noroute-item-']"));
  deleteOption = element.all(by.id("bsdropdown-noroute-item-Delete"));
  duplicateOption = element.all(by.id("bsdropdown-noroute-item-Duplicate"));
  itemDescriptionInputText = element.all(by.css("input[id*=':description']"));
  itemDescriptionBar = element.all(by.css("div[id*='item::descriptionBar']"));
  itemDescriptionError = element(by.id("item::descriptionError"));
  snackbar = element(by.css("table[id='snackbar']"));
  snackbarText = element(by.css("tr td[class='snacktext']"));
  snackbarUndoButton = element(by.css("td span[id='snackbar-btn-txt']"));
  costCategoryCombobox = element.all(by.css("button[id*=':costTypesButton']"));
  costCategoryComboboxValue = element.all(by.css("button[id*=':costTypesButton'] > div > div > span"));
  costCategoryComboboxList = element.all(by.css("ul[id*='costTypesList']"));
  costCategoryDropdownListItem = element.all(by.css("span[id*=':costTypesSuggestions-checkbox-label-']"));
  costTypeTabLabel = element.all(by.css("span[id*=':COSTLABEL']"));
  unitsComboBox = element.all(by.css("input[id*=':takeOffUnitInput']"));
  unitsComboboxDropdownIcon = element.all(by.css("div[id*=':takeOffUnitInput'] i"));
  unitsComboboxList = element.all(by.css("ul[id*=':takeOffUnitDropDown']"));
  unitsComboboxListItems = element.all(by.css("ul[id*=':takeOffUnitDropDown'] li"));
  unitsComboboxError = element(by.id("item::takeOffUnitError"));
  wbsChips = element.all(by.css("chip > div[id*='panelWbsTypes-']"));
  wbsTab = element(by.css("div[class='tab-headers'] [id*='-tab2']"));
  wbsTabLabel = element.all(by.css("div[class='hierarchy-name']"));
  removeConfDialog = element(by.id("dialog-bs-confirm"));
  ccChipContainerLabel = element(by.id("panelCostCenters-title"));
  costCenterTextBox = element(by.id("panelCostCenters-editor"));
  costCenterTextBorderBottom = element(by.id("panelCostCenters-editorBar"));
  costTypeTab = element(by.css("div[class='tab-headers'] [id*='-tab1']"));
  costFieldPlaceholder = element.all(by.css("div[class='nocost-text']"));
  unitCostTextInput = element.all(by.css("input[id*=':unitCost']"));
  conversionTextInput = element.all(by.css("input[id*=':conversion']"));
  rateTextInput = element.all(by.css("input[id*=':rate']"));
  unitCostInput = element.all(by.css("input[id*=':unitCost']"));
  grandUnitCostInput = element.all(by.css("input[id*=':grand:unitCost']"));
  wbsCombobox = element.all(by.className("wbs-cell"));
  wbsDropdownList = element.all(by.css("ul[class='wbs-droplist-container'][id*='droplist']"));
  wbsDropdownListItems = element.all(by.css("li[class='wbs-droplist-item'][id*='droplistitem']"));
  wbsChipText = element.all(by.css("div[class='chip-text useEllipses'][id*='panelWbsTypes-']"));
  settingsPanel = element(by.id("panel"));
  costTabLaborFieldLabels = element.all(by.css("label[class*='magic-label'][id*=':cost:Labor']"));
  laborProductivity = element(by.css("input[id*='cost:Labor:conversion']"));
  laborRate = element(by.css("input[id*='cost:Labor:rate']"));
  laborUnitCost = element.all(by.css("input[id*=':unitCost']"));
  costTabEquipmentFieldLabels = element.all(by.css("label[class*='magic-label'][id*=':cost:Equipment:']"));
  equipmentProductivity = element(by.css("input[id*='cost:Equipment:conversion']"));
  equipmentRate = element(by.css("input[id*='cost:Equipment:rate']"));
  equipmentUnitCost = element.all(by.css("input[id*='unitCost']"));
  costTabMaterialFieldLabels = element.all(by.css("label[class*='magic-label'][id*=':cost:Material']"));
  materialConversion = element(by.css("input[id*='cost:Material:conversion']"));
  materialPrice = element(by.className("text-input-medium placeholder-text ng-pristine ng-valid ng-touched"));
  materialWaste = element.all(by.css("input[id*=':quantityAdjustment']"));
  materialUnitCost = element.all(by.css("input[id*=':unitCost']"));
  costTabSubcontractorFieldLabels = element.all(by.css("label[class*='magic-label'][id*=':cost:Subcontractor']"));
  subcontractorConversion = element(by.css("input[id*='cost:Subcontractor:conversion']"));
  subcontractorUnitCost = element.all(by.css("input[id*=':unitCost']"));
  grandUnitCost = element(by.css("[id='grow-'] div:nth-child(2) input[id*=':unitCost']"));
  addWBSButton = element(by.id("panelWbsTypesAddButton"));
  addWBSTextInput = element(by.id("panelWbsTypes-editor"));
  addWBSTextInputBorderBottom = element(by.xpath("//simple-text-input-with-auto-suggest-options[@id='panelWbsTypes-editor']//parent::div"))
  addWBSSuggestionBox = element(by.id("panelWbsTypes-editor-input-suggestions"));
  addWBSSuggestionOptions = element.all(by.css("li[id*='panelWbsTypes-editor-input-suggestions-option-']"));
  expandCollapseWBSContainer = element(by.id("panelWbsTypes-expando-expandoRowButton"));
  wbsChipsWBSContainer = element.all(by.css("div[id*='panelWbsTypes-'][class='chip-text useEllipses']"));
  addCostCenter = element(by.id("panelCostCentersAddButton"));
  expandCollapseCCContainer = element(by.id("panelCostCenters-expando-expandoRowButton"));
  costCenterEditBar = element(by.id("center-editorBar"));
  costCenterEditBarTextInput = element(by.id("center-editor"));
  SettingsPanelcostCenterError = element(by.id("center-editorError"));


  public async getBreadCrumbCLNameText(): Promise<string> {
    return await this.bcrumbCLName.getText();
  };

  public async clickBreadCrumb() {
    await this.breadcrumb.click();
    await browser.sleep(2000);
  };

  public async clickCLNameBreadCrumb() {
    await this.bcrumbCLName.click();
    await browser.sleep(2000);
  };

  public async isItemRowExpanded(indexNumber): Promise<boolean> {
    const result = await this.expandCollapseIcon.get(indexNumber).getAttribute("class");

    if (result === "ticons ticons-chevron_down") {
      return true;
    }
    else {
      return false;
    };
  };

  public async clickExpandCollapseIcon(indexNumber) {
    await this.expandCollapseIcon.get(indexNumber).click();
    await browser.sleep(3000);
  };

  public async enterConversion(index: number, value: number = Number(generateUniqueName(1, "numeric"))) {
    try {

      let result = await this.conversionTextInput.get(index).isDisplayed();

      if (result === true) {
        await this.conversionTextInput.get(index).click();
        await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE, protractor.Key.DELETE);
        await browser.sleep(1000);
        await browser.driver.switchTo().activeElement().sendKeys(value, protractor.Key.TAB);
        await browser.sleep(2000);
      }

    } catch (error) {

    }
  }

  public async enterRate(index: number, value: number = Number(generateUniqueName(1, "numeric"))) {
    try {

      let result = await this.rateTextInput.get(index).isDisplayed();

      if (result === true) {
        await this.rateTextInput.get(index).click();
        await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE, protractor.Key.DELETE);
        await browser.sleep(1000);
        await browser.driver.switchTo().activeElement().sendKeys(value, protractor.Key.TAB);
        await browser.sleep(2000);
      }

    } catch (error) {

    }
  }

  public async enterUnitCost(index: number, value = Number (generateUniqueName(1, "numeric"))) {
    await this.unitCostTextInput.get(index).click();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE, protractor.Key.DELETE);
    await browser.sleep(2000);
    await browser.driver.switchTo().activeElement().sendKeys(value, protractor.Key.TAB);
  }

  public async enterUnitCostIfExistingValueIsNonZero(index: number, value = Number (generateUniqueName(1, "numeric"))) {
    try {

      let result = await this.unitCostTextInput.get(index).isDisplayed();

      if (result === true) {
        const existingValue = await this.unitCostTextInput.get(index).getAttribute("title");
        if (Number.parseInt(existingValue) === 0) {
          await this.unitCostTextInput.get(index).click();
          await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE, protractor.Key.BACK_SPACE);
          await browser.sleep(2000);
          await browser.driver.switchTo().activeElement().sendKeys(value, protractor.Key.TAB);
        }
      }

    } catch (error) {

    }
  }

  public async isNewItemRowDisplayed(): Promise<boolean> {
    return await this.newItemRow.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isAnItemRowExists(itemCode: string): Promise<boolean> {
    const title = itemCode;
    const itemRow = element(by.xpath("//input[@title='" + title + "']"));
    return await itemRow.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isNoCostFieldsDisplayed(indexNumber: number): Promise<boolean> {
    return await this.costFieldPlaceholder.get(indexNumber).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isCostTypeTabDisplayed(): Promise<boolean> {
    return await this.costTypeTab.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async clickCCContainerExpandCollapseIcon() {
    await this.expandCollapseCCContainer.click();
  };

  public async isCCContainerExpanded(): Promise<boolean> {
    const result = await this.expandCollapseCCContainer.getAttribute("class");

    if (result === "ticons expando-row-btn ticons-unfold_less") {
      return true;
    }

    else {
      return true;
    }
  };

  public async isCCContainerCollapsed(): Promise<boolean> {
    const result = await this.expandCollapseCCContainer.getAttribute("class");

    if (result === "ticons expando-row-btn ticons-unfold_more") {
      return true;
    }

    else {
      return true;
    }
  };

  public async isCostCategoryComboboxListDisplayed(indexNumber: number): Promise<boolean> {
    return await this.costCategoryComboboxList.get(indexNumber).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isUnitsComboboxListDisplayed(indexNumber: number): Promise<boolean> {
    return await this.unitsComboboxList.get(indexNumber).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };


  public async isSnackBarDisplayed(): Promise<boolean> {
    return await this.snackbar.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isSnackbarUndoButtonDisplayed(): Promise<boolean> {
    return await this.snackbarUndoButton.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getMoreMenuOptions(indexNumber: number): Promise<any> {
    await this.clickMoreButton(indexNumber);
    return await this.moreMenuOptions.getText();
  };

  public async isItemCodeFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    const result = await this.itemCodeBar.get(indexNumber).getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isItemCodeFieldBorderBottomRed(indexNumber: number): Promise<boolean> {
    const result = await this.itemCodeBar.get(indexNumber).getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isItemDescriptionFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    const result = await this.itemDescriptionBar.get(indexNumber).getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isItemDescriptionFieldBorderBottomRed(indexNumber: number): Promise<boolean> {
    const result = await this.itemDescriptionBar.get(indexNumber).getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };


  public async isCostsTabSelected(): Promise<boolean> {
    const result = await this.costTypeTab.getCssValue("border-bottom-color");

    if (result === jsonItems.colorCodeRgb.blackBorderBottom) {
      return true;
    }

    else if (result === jsonItems.colorCodeRgba.blackBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async getItemCodeErrorString(): Promise<string> {
    return await this.itemCodeError.getText();
  };

  public async getItemDescriptionErrorString(): Promise<string> {
    return await this.itemDescriptionError.getText();
  };

  public async getUnitsFieldErrorString(): Promise<string> {
    return await this.unitsComboboxError.getText();
  };

  public async getSnackbarText(): Promise<string> {
    return await this.snackbarText.getText();
  };

  public async isAddItemButtonInFocus(): Promise<boolean> {
    const result = await this.addItemButton.getCssValue("background-color");

    if (result === jsonItems.colorCodeRgb.addItemButtonFocused) {
      return true;
    }

    else if (result === jsonItems.colorCodeRgba.addItemButtonFocused) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isCostCenterChipSelected(indexNumber: number): Promise<boolean> {
    const result = await this.costCenterChips.get(indexNumber).getCssValue("background-color");

    if (result === jsonItems.colorCodeRgb.chipSelected) {
      return true;
    }

    else if (result === jsonItems.colorCodeRgba.chipSelected) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isWBSChipSelected(indexNumber: number): Promise<boolean> {
    const result = await this.wbsChips.get(indexNumber).getCssValue("background-color");

    if (result === jsonItems.colorCodeRgb.chipSelected) {
      return true;
    }

    else if (result === jsonItems.colorCodeRgba.chipSelected) {
      return true;
    }

    else {
      return false;
    }
  };


  public async isDescriptionForBothItemsSame(indexNumber1: number, indexNumber2: number): Promise<boolean> {
    const result1 = await this.itemDescriptionInputText.get(indexNumber1).getAttribute("title");
    const result2 = await this.itemDescriptionInputText.get(indexNumber2).getAttribute("title");

    if (result1 === result2) {
      return true
    }

    else {
      return false;
    }
  }

  public async isUnitForBothItemsSame(indexNumber1: number, indexNumber2: number): Promise<boolean> {
    const result1 = await this.unitsComboBox.get(indexNumber1).getAttribute("title");
    const result2 = await this.unitsComboBox.get(indexNumber2).getAttribute("title");

    if (result1 === result2) {
      return true
    }

    else {
      return false;
    }
  }

  public async isCCValueForBothItemsSame(indexNumber1: number, indexNumber2: number): Promise<boolean> {
    const result1 = await this.costCategoryComboboxValue.get(indexNumber1).getAttribute("title");
    const result2 = await this.costCategoryComboboxValue.get(indexNumber2).getAttribute("title");

    if (result1 === result2) {
      return true
    }

    else {
      return false;
    }
  }

  public async isDescriptionFieldEnabled(): Promise<boolean> {
    const results: boolean[] = [];
    await this.itemDescriptionInputText.each(async (descriptionInputField) => {
      const result = await descriptionInputField.isEnabled();
      results.push(result);
    });
    return results.every(result => (result === true));
  };

  public async isUnitsDropboxFieldEnabled(): Promise<boolean> {
    const results: boolean[] = [];
    await this.unitsComboBox.each(async (unitsField) => {
      const result = await unitsField.isEnabled();
      results.push(result);
    });
    return results.every(result => (result === true));
  };

  public async isCostCategoryFieldEnabled(): Promise<boolean> {
    const results: boolean[] = [];
    await this.costCategoryCombobox.each(async (ccField) => {
      const result = await ccField.isEnabled();
      results.push(result);
    });
    return results.every(result => (result === true));
  };

  public async isKeystrokeStopOnReachingMaxLengthPlusOneCharInItemCode(): Promise<boolean> {
    await this.getItemCode(0);
    if (ItemsPageGlobals.itemCode.length === 31) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isKeystrokeStopOnReachingMaxLengthPlusOneCharInItemDescription(): Promise<boolean> {
    await this.getDescriptionText(0);
    if (ItemsPageGlobals.itemDescription.length === 301) {
      return true;
    }

    else {
      return false;
    }
  };

  public async clickAddItemButton() {
    await this.addItemButton.click();
    await browserWaitUntilVisibilityOf(this.newItemRow, ItemsPage.timeout);
  };

  public async clickItemCodeField(indexNumber: number) {
    await this.itemCodeInputText.get(indexNumber).click();
  };

  public async clickDescriptionField(indexNumber: number): Promise<any> {
    await this.itemDescriptionInputText.get(indexNumber).click();
  };

  public async clickCostCategoryCombobox(indexNumber: number) {
    await this.costCategoryCombobox.get(indexNumber).click();
    await browser.sleep(2000);
  };

  public async clickUnitsCombobox(indexNumber: number) {
    await this.unitsComboBox.get(indexNumber).click();
  };

  public async clickUnitsExpandIcon(indexNumber: number) {
    await this.unitsComboboxDropdownIcon.get(indexNumber).click();
  };

  public async assignUnassignACostCategory(comboBoxIndex: number, listItemIndex: number) {
    await this.clickCostCategoryCombobox(comboBoxIndex);
    await this.costCategoryDropdownListItem.get(listItemIndex).click();
  };

  public async assignAnUnit(indexNumber: number) {
    await this.clickUnitsCombobox(indexNumber);
    await this.unitsComboboxListItems.get(indexNumber).click();
  };

  public async getUnitsComboBoxValue(indexNumber: number): Promise<any> {
    return ItemsPageGlobals.unitsComboboxValue = await this.unitsComboBox.get(indexNumber).getAttribute("title");
  };

  public async getUnitsPlaceholderText(indexNumber: number): Promise<any> {
    await this.unitsComboBox.get(indexNumber).getAttribute("placeholder");
  };

  public async clearTheUnitsField(indexNumber: number) {
    await this.clickUnitsCombobox(indexNumber);
    await browser.sleep(2000);

    for (let i = 16; i > 0; i--) {
      await this.unitsComboBox.sendKeys(protractor.Key.BACK_SPACE);
      await this.unitsComboBox.sendKeys(protractor.Key.DELETE);
    }
  };

  public async isCLItemDisplayed(itemCode: string): Promise<boolean> {
    const title = itemCode
    const clItem = element(by.xpath("//input[text()='" + title + "']"));
    return await clItem.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async clickMoreDelete(indexNumber: number) {
    await this.clickMoreButton(indexNumber);
    const moreMenu = await this.moreMenuOptions.getText();
    await this.deleteOption.get(indexNumber).click();
    if (moreMenu === jsonItems.dropDownMenu.moreMenuItems) {
      await browserWaitUntilVisibilityOf(this.snackbar, ItemsPage.timeout);
      await waitForTextToBePresentInElement(this.snackbar, jsonItems.expectedText.deleteSnackBarText);
    }
  };

  public async clickMoreDuplicate(indexNumber: number) {
    await this.clickMoreButton(indexNumber);
    await this.duplicateOption.get(indexNumber).click();
  };

  public async getAddItemButtonText(): Promise<string> {
    return await this.addItemButtonText.getText();
  };

  public async clickCostCenterChip(indexNumber: number) {
    return await this.costCenterChips.get(indexNumber).click();
  };

  public async getCostCenterText(indexNumber: number) {
    return ItemsPageGlobals.costCenterName = await this.costCenterChips.get(indexNumber).getText();
  };

  public async getCostCenterButtonText(): Promise<string> {
    return await this.addCostCenterButtonText.getText();
  };

  public async getCostCenterContainerLabelText(): Promise<string> {
    return await this.ccChipContainerLabel.getText();
  };

  public async verifyOnHoverStateinSelectedCostCenterChip(indexNumber: number): Promise<boolean> {
    await browser.actions().mouseMove(this.costCenterChips.get(indexNumber));
    const result = await this.costCenterChips.get(indexNumber).getCssValue("background-color");

    if (result === jsonCommon.colorCodeRgb.selectedChipBgColor) {
      return true;
    }

    else if (result === jsonCommon.colorCodeRgba.selectedChipBgColor) {
      return true;
    }

    else {
      return false;
    }
  };

  public async verifyOnHoverStateinDeSelectedCostCenterChip(indexNumber: number): Promise<boolean> {
    await browser.actions().mouseMove(this.costCenterChips.get(indexNumber));
    const result = await this.costCenterChips.get(indexNumber).getCssValue("border-top-color");

    if (result === jsonCommon.colorCodeRgb.selectedChipBgColor) {
      return true;
    }

    else if (result === jsonCommon.colorCodeRgba.selectedChipBgColor) {
      return true;
    }

    else {
      return false;
    }
  };

  public async verifyCostCenterChipIsInSelectedState(indexNumber: number): Promise<boolean> {
    const result = await this.costCenterChips.get(indexNumber).getCssValue("background-color");

    if (result === jsonCommon.colorCodeRgb.selectedChipBgColor) {
      return true;
    }

    else if (result === jsonCommon.colorCodeRgba.selectedChipBgColor) {
      return true;
    }

    else {
      return false;
    }
  };

  public async verifyCostCenterChipIsInDeSelectedState(indexNumber: number): Promise<boolean> {
    const result = await this.costCenterChips.get(indexNumber).getCssValue("background-color");

    if (result === jsonCommon.colorCodeRgb.deselectedChipBgColor) {
      return true;
    }

    else if (result === jsonCommon.colorCodeRgba.deselectedChipBgColor) {
      return true;
    }

    else {
      return false;
    }
  };

  public async verifyCostCenterChipIsInEnabledState(indexNumber: number): Promise<boolean> {
    const result = await this.costCenterChips.get(indexNumber).getCssValue("background-color");

    if (result === jsonCommon.colorCodeRgb.defaultChipBgColor) {
      return true;
    }

    else if (result === jsonCommon.colorCodeRgba.defaultChipBgColor) {
      return true;
    }

    else {
      return false;
    }
  };

  public async clickCostCenterFieldLabelText() {
    await this.ccChipContainerLabel.click();
    await browser.sleep(2000);
  };

  public async clickAddCostCenterButton() {
    await this.addCostCenterButton.click();
  };

  public async clickCostCenterTextBox() {
    await this.costCenterTextBox.click();
  };


  public async addNewCostCenter(indexNumber: number) {
    await this.clickAddCostCenterButton();
    await this.costCenterTextBox.sendKeys(generateUniqueName(4), protractor.Key.ENTER);
    await browser.sleep(6000);
    return ItemsPageGlobals.costCenterName = await this.costCenterChips.get(indexNumber).getAttribute("title");
  };

  public async isCostCenterTextBoxDisplayed(): Promise<boolean> {
    return await this.costCenterTextBox.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isNewlyAddedCCChipPopulatedInTheCostCenterBoundingBox(indexNumber: number): Promise<boolean> {
    return await (this.costCenterChips.get(indexNumber)).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isErrorDisplayedInCostCenter(): Promise<boolean> {
    return await this.costCenterError.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isSettingsPanelDisplayed(): Promise<boolean> {
    return await this.settingsPanel.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isCostCenterFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.costCenterTextBorderBottom.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isCostCenterFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.costCenterTextBorderBottom.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async getCostTabDescription(indexNumber: number): Promise<string> {
    return await this.costFieldPlaceholder.get(indexNumber).getText();
  };

  async retrieveCostCenterChipCountBeforeAdditionDeletion(): Promise<number> {
    await this.retrieveCostCenterChipCount().then(() => {
      ItemsPageGlobals.costCenterChipCountBeforeAdditionDeletion = ItemsPageGlobals.retrievedCount;
    })
    return ItemsPageGlobals.costCenterChipCountBeforeAdditionDeletion;
  }

  async retrieveCostCenterChipCount(): Promise<number> {
    await this.costCenterChips.count().then((count) => {
      ItemsPageGlobals.retrievedCount = count;
    })
    return ItemsPageGlobals.retrievedCount;
  }


  async retrieveCostCenterChipCountAfterAdditionDeletion(): Promise<number> {
    await this.retrieveCostCenterChipCount().then(() => {
      ItemsPageGlobals.costCenterChipCountAfterAdditionDeletion = ItemsPageGlobals.retrievedCount;
    })
    return ItemsPageGlobals.costCenterChipCountAfterAdditionDeletion;
  }

  public async isKeystrokeStopOnReachingMaxLengthPlusOneCharInCostCenterField(indexNumber: number): Promise<boolean> {
    await this.getCostCenterText(indexNumber);
    if (ItemsPageGlobals.costCenterName.length === 31) {
      return true;
    }

    else {
      return false;
    }
  };

  public async getLaborFieldLabelTexts(): Promise<any> {
    ItemsPageGlobals.laborFieldLabelTexts = await new Array();
    await this.costTabLaborFieldLabels.each(async (laborFieldLabel) => {
      await browser.actions().mouseMove(laborFieldLabel).perform();
      const laborFields = await laborFieldLabel.getText();
      await ItemsPageGlobals.laborFieldLabelTexts.push(laborFields);
    });
    return ItemsPageGlobals.laborFieldLabelTexts;
  };

  public async getMaterialFieldLabelTexts(): Promise<any> {
    ItemsPageGlobals.materialFieldLabelTexts = await new Array();
    await this.costTabMaterialFieldLabels.each(async (materialFieldLabel) => {
      await browser.actions().mouseMove(materialFieldLabel).perform();
      const materialField = await materialFieldLabel.getText();
      await ItemsPageGlobals.materialFieldLabelTexts.push(materialField);
    });
    return ItemsPageGlobals.materialFieldLabelTexts;
  };

  public async calculateLaborUnitCostForGivenProductivityAndRate(productivity: number, rate: number) {
    await this.laborProductivity.sendKeys(productivity);
    await this.laborRate.sendKeys(rate, protractor.Key.ENTER);
    const laborUnitCost = productivity * rate;
    return laborUnitCost;
  };

  public async calculateLaborProductivityForGivenUnitCostAndRate(unitCost: number, rate: number) {
    await this.laborUnitCost.sendKeys(unitCost);
    await this.laborRate.sendKeys(rate, protractor.Key.ENTER);
    const laborProductivity = unitCost / rate;
    return laborProductivity;
  };

  public async getLaborUnitCost(): Promise<any> {
    return ItemsPageGlobals.laborUnitCost = await this.laborUnitCost.first().getAttribute("title");
  };

  public async getLaborProductivity(): Promise<any> {
    return ItemsPageGlobals.laborProductivity = await this.laborProductivity.getAttribute("title");
  };

  // public async clearLaborConversionField() {
  //   for (let i = 10; i > 0; i--) {
  //     await this.laborProductivity.sendKeys(protractor.Key.BACK_SPACE);
  //     await this.laborProductivity.sendKeys(protractor.Key.DELETE);
  //   }
  // };

  // public async editLaborConversionField(indexNumber: number) {
  //   await this.clearLaborConversionField();
  //   await this.laborProductivity.sendKeys(indexNumber, protractor.Key.ENTER);
  // };

  public async getEquipmentFieldLabelTexts(): Promise<any> {
    ItemsPageGlobals.equipmentFieldLabelTexts = await new Array();
    await this.costTabEquipmentFieldLabels.each(async (equipmentFieldLabel) => {
      await browser.actions().mouseMove(equipmentFieldLabel).perform();
      const equipmentFields = await equipmentFieldLabel.getText();
      await ItemsPageGlobals.equipmentFieldLabelTexts.push(equipmentFields);
    });
    return ItemsPageGlobals.equipmentFieldLabelTexts;
  };

  public async calculateEquipmentUnitCostForGivenProductivityAndRate(productivity: number, rate: number) {
    await this.equipmentProductivity.sendKeys(productivity);
    await this.equipmentRate.sendKeys(rate, protractor.Key.ENTER);
    const equipmentUnitCost = productivity * rate;
    return equipmentUnitCost;
  };

  public async calculateEquipmentProductivityForGivenUnitCostAndRate(unitCost: number, rate: number) {
    await this.equipmentUnitCost.sendKeys(unitCost);
    await this.equipmentRate.sendKeys(rate, protractor.Key.ENTER);
    const equipmentProductivity = unitCost / rate;
    console.log(equipmentProductivity);
    return equipmentProductivity;
  };

  public async getEquipmentUnitCost(): Promise<any> {
    return ItemsPageGlobals.equipmentUnitCost = await this.equipmentUnitCost.first().getAttribute("title");
  };

  public async getEquipmentProductivity(): Promise<any> {
    return ItemsPageGlobals.equipmentProductivity = await this.equipmentProductivity.getAttribute("title");
  };


  public async getTheLaborEquipmentValueOfProductivityRateUnitCostGrandUnitCost(index: number): Promise<any[]> {
    let arr: number[] = await [];
    const result1 = await this.conversionTextInput.get(index).getAttribute("title");
    const result2 = await this.rateTextInput.get(index).getAttribute("title");
    const result3 = await this.unitCostInput.get(index).getAttribute("title");
    const result4 = await this.grandUnitCostInput.get(index).getAttribute("title");

    arr = await [Number(result1), Number(result2), Number(result3), Number(result4)];
    return await arr;
  };

  public async getTheMaterialValueOfPriceConversionWasteUnitCost(index: number): Promise<any[]> {
    let arr: number[] = await [];
    const result1 = await this.rateTextInput.get(index).getAttribute("title");
    const result2 = await this.conversionTextInput.get(index).getAttribute("title");
    const result3 = await this.unitCostInput.get(index).getAttribute("title");
    const result4 = await this.grandUnitCostInput.get(index).getAttribute("title");

    arr = await [Number(result1), Number(result2), Number(result3), Number(result4)];
    return await arr;
  };

  public async getThesubcontractorValueOfProductivityUnitCostGrandUnitCost(index: number): Promise<any[]> {
    let arr: number[] = await [];
    const result1 = await this.conversionTextInput.get(index).getAttribute("title");
    const result2 = await this.unitCostInput.get(index).getAttribute("title");
    const result3 = await this.grandUnitCostInput.get(index).getAttribute("title");

    arr = await [Number(result1), Number(result2), Number(result3)];
    return await arr;
  };

  // public async calculateMaterialUnitCostForGivenRateConversionAndWaste(indexRate: number, indexConversion: number, indexWaste: number, price: number, converstion: number, waste: number) {
  //   await this.rateTextInput.get(indexRate).sendKeys(price);
  //   await this.conversionTextInput.get(indexConversion).sendKeys(converstion, protractor.Key.ENTER);
  //   await this.materialWaste.get(indexWaste).sendKeys(waste);
  //   const materialUnitCost = price * converstion * (1 + waste / 100);
  //   console.log(materialUnitCost + "Valuessssss");
  //   return materialUnitCost;
  // };

  // public async calculateMaterialProductivityForGivenUnitCostRateAndWaste(conversion: number, waste: number, unitCost: number) {
  //   await this.materialConversion.sendKeys(conversion);
  //   await this.materialWaste.sendKeys(waste);
  //   await this.materialUnitCost.sendKeys(unitCost, protractor.Key.ENTER);
  //   const materialProductivity = 
  //   console.log(materialProductivity);
  //   return materialProductivity;
  // };

  public async getMaterialUnitCost(): Promise<any> {
    return ItemsPageGlobals.materialUnitCost = await this.materialUnitCost.first().getAttribute("title");
  };

  public async getSubcontractorFieldLabelTexts(): Promise<any> {
    ItemsPageGlobals.subcontractorFieldLabelTexts = await new Array();
    await this.costTabSubcontractorFieldLabels.each(async (subcontractorFieldLabel) => {
      await browser.actions().mouseMove(subcontractorFieldLabel).perform();
      const subcontractorFields = await subcontractorFieldLabel.getText();
      await ItemsPageGlobals.subcontractorFieldLabelTexts.push(subcontractorFields);
    });
    return ItemsPageGlobals.subcontractorFieldLabelTexts;
  };

  public async enterSubcontractorConversion(conversion: number): Promise<any> {
    await this.subcontractorConversion.sendKeys(conversion, protractor.Key.ENTER);
  };

  public async getSubcontractorProductivity(): Promise<any> {
    return ItemsPageGlobals.subcontractorProductivity = await this.subcontractorConversion.getAttribute("title");
  };

  public async calculateSubcontractorProductivityForGivenUnitCost(unitCost: number) {
    await this.subcontractorUnitCost.sendKeys(unitCost, protractor.Key.ENTER);
    const subcontractorProductivity = unitCost;
    return subcontractorProductivity;
  };


  public async getSubcontractorUnitCost(): Promise<any> {
    return ItemsPageGlobals.subcontractorUnitCost = await this.subcontractorUnitCost.first().getAttribute("title");
  };

  public async addAllCostCategoryUnitCosts(): Promise<any> {
    await this.getLaborUnitCost();
    await this.getEquipmentUnitCost();
    await this.getMaterialUnitCost();
    await this.getSubcontractorUnitCost();
    const grandUnitCost = ItemsPageGlobals.laborUnitCost + ItemsPageGlobals.equipmentUnitCost + ItemsPageGlobals.materialUnitCost + ItemsPageGlobals.subcontractorUnitCost;
    return grandUnitCost;
  };

  public async getGrandUnitCost(): Promise<any> {
    return ItemsPageGlobals.grandUnitCost = await this.grandUnitCost.getAttribute("title");
  };

  // verifyNewccChipCannotBeAddedWhenThereIsErrorMessageInChipTextField(): void {
  //   common.borderBottomRed(this.borderBottomCCChip);
  //   common.retrieveStringAndCompareItWithExpected(this.costCenterErrorMsg, jsonCostLibraryCreationWizard.errorString.duplicationErrorCC);
  //   browser.driver.switchTo().activeElement().clear();
  //   this.retrieveCostCenterChipCountAfterAdditionDeletion().then(() => {
  //     expect(this.costCenterChips.count()).toEqual(MyGlobals.costCenterChipCountAfterAdditionDeletion);
  //   })
  // }

  public async addCostCenterFromSettingsPanel() {
    await this.clickGearIcon();
    await this.clickMultiPricingToggle();
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.costCenter1, protractor.Key.ENTER);
    await browser.sleep(2000);
    await this.clickCostCenterFieldLabelText();
    // await this.clickConfirmationModalOkRemoveButton();
  };

  public async addMultipleCostCenterChipsToACostLibrary(noOfCCesToBeAdded: number) {
    for (let i = 0; i < noOfCCesToBeAdded; i++) {
      await this.clickAddCostCenterButton();
      await browser.sleep(2000);
      await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(25), protractor.Key.ENTER);
      await browser.sleep(3000);
    }
  };

  public async isCCContainerExpandCollapseIconDisplayed(): Promise<boolean> {
    return await this.expandCollapseCCContainer.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };


  public async clickMoreButton(indexNumber: number) {
    await this.moreButton.get(indexNumber).click();
    await browserWaitUntilVisibilityOf(this.moreMenu.get(indexNumber), ItemsPage.timeout);
  };

  public async selectDeselectCcChip(indexNumber: number) {
    await this.costCenterChips.get(indexNumber).click();
  };

  public async selectDeselectWBSChip(indexNumber: number) {
    await this.wbsChips.get(indexNumber).click();
  };

  public async clickSnackBarUndoButton() {
    await browserWaitUntilVisibilityOf(this.snackbarUndoButton, ItemsPage.timeout);
    await this.snackbarUndoButton.click();
  };

  public async clickWBSTab() {
    await this.wbsTab.click();
    await browser.sleep(4000);
  };

  public async clickCostsTab() {
    await this.costTypeTab.click();
  };

  async getItemRowCount(): Promise<number> {
    return await this.itemRow.count();
  }


  public async clearTheItemCodeField(indexNumber: number) {
    await this.clickItemCodeField(indexNumber);

    for (let i = 31; i > 0; i--) {
      await this.itemCodeInputText.sendKeys(protractor.Key.BACK_SPACE);
      await this.itemCodeInputText.sendKeys(protractor.Key.DELETE);
    }
  };

  public async enterNewItemCode(itemCode: string = generateUniqueName(4)) {
    await this.newItemCodeInputText.sendKeys(itemCode);

  };

  public async editItemCode(indexNumber: number, itemCode: string = generateUniqueName(4)) {
    await this.clearTheItemCodeField(indexNumber);
    await this.itemCodeInputText.get(indexNumber).sendKeys(itemCode);
  };


  public async clearTheDescriptionField(indexNumber: number) {
    await this.clickDescriptionField(indexNumber);

    for (let i = 301; i > 0; i--) {
      await this.itemDescriptionInputText.sendKeys(protractor.Key.BACK_SPACE);
      await this.itemDescriptionInputText.sendKeys(protractor.Key.DELETE);
    }
  };

  public async enterNewDescription(indexNumber: number, itemDescription: string = generateUniqueName(4)) {
    await this.itemDescriptionInputText.get(indexNumber).sendKeys(itemDescription);
  };

  public async editDescription(indexNumber: number, itemDescription: string = generateUniqueName(4)) {
    await this.clearTheDescriptionField(indexNumber);
    await this.enterNewDescription(indexNumber, itemDescription);
  };

  public async getItemCode(indexNumber: number): Promise<string> {
    return ItemsPageGlobals.itemCode = await this.itemCodeInputText.get(indexNumber).getAttribute("title");
  };

  public async getDescriptionText(indexNumber: number): Promise<string> {
    return ItemsPageGlobals.itemDescription = await this.itemDescriptionInputText.get(indexNumber).getAttribute("title");
  };;

  public async getCostCategoryComboBoxValue(indexNumber: number): Promise<string[]> {
    ItemsPageGlobals.costCategoryComboboxValue = await new Array();
    const costCategory = await this.costCategoryComboboxValue.get(indexNumber).getAttribute("title");
    let result = await costCategory.split(', ');
    ItemsPageGlobals.costCategoryComboboxValue = await result;
    return await ItemsPageGlobals.costCategoryComboboxValue;
  };

  public async getWbsChipText(indexNumber: number): Promise<string> {
    return ItemsPageGlobals.wbsChipText = await this.wbsChips.get(indexNumber).getAttribute("title");
  };

  public async getWbsTabLabelTexts(): Promise<string[]> {
    await this.clickWBSTab();
    ItemsPageGlobals.wbsTabFieldLabeltexts = await new Array();
    await this.wbsTabLabel.each(async (fieldLabel) => {
      await browser.actions().mouseMove(fieldLabel).perform();
      const wbs = await fieldLabel.getText();
      await ItemsPageGlobals.wbsTabFieldLabeltexts.push(wbs);
    });
    return ItemsPageGlobals.wbsTabFieldLabeltexts;
  };

  public async addItem(indexNumber: number, itemCode: string = generateUniqueName(4)) {
    await this.clickAddItemButton();
    await browserWaitUntilVisibilityOf(this.newItemCodeInputText, ItemsPage.timeout);
    await this.enterNewItemCode(itemCode);
    await this.getItemCode(indexNumber);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browserWaitUntilVisibilityOf(this.snackbar, ItemsPage.timeout);
    await waitForTextToBePresentInElement(this.snackbar, jsonItems.snackbar.add);
    await browser.sleep(5000);
  };

  public async assignUnAssignAllCostCategories(): Promise<any> {
    ItemsPageGlobals.costCategoryDropdownListItems = await new Array();
    await this.costCategoryDropdownListItem.each(async (item) => {
      await browser.actions().mouseMove(item).perform();
      const costCategory = await item.getText();
      // await costCategory.split(',');
      await item.click();
      await browser.sleep(4000);
      await ItemsPageGlobals.costCategoryDropdownListItems.push(costCategory);
    });
    return ItemsPageGlobals.costCategoryDropdownListItems;
  };

  public async assignUnassignCostCategoryToAnItem(indexNumber: number): Promise<any> {
    await browser.sleep(2000);
    await this.clickCostCategoryCombobox(indexNumber);
    await browser.actions().mouseMove(this.costCategoryDropdownListItem.last()).perform();
    await this.costCategoryDropdownListItem.last().click();
    await this.clickItemCodeField(indexNumber);
  };

  public async getCostCategoryDropdownListItemTexts(): Promise<any> {
    ItemsPageGlobals.costCategoryDropdownListItems = await new Array();
    await this.costCategoryDropdownListItem.each(async (item) => {
      await browser.actions().mouseMove(item).perform();
      const costCategory = await item.getText();
      await ItemsPageGlobals.costCategoryDropdownListItems.push(costCategory);
    });
    return await ItemsPageGlobals.costCategoryDropdownListItems;
  };

  public async getUnitsDropdownListItemTexts(): Promise<any> {
    ItemsPageGlobals.unitsDropdownListItems = await new Array();
    await this.unitsComboboxListItems.each(async (item) => {
      await browser.actions().mouseMove(item).perform();
      const units = await item.getText();
      await ItemsPageGlobals.unitsDropdownListItems.push(units.toLocaleLowerCase());
    });
    return ItemsPageGlobals.unitsDropdownListItems.sort();
  };

  public async getCostsTabFieldLabelTexts(): Promise<any> {
    ItemsPageGlobals.costsTabFieldLabelTexts = await new Array();
    await this.costTypeTabLabel.each(async (fieldLabel) => {
      await browser.actions().mouseMove(fieldLabel).perform();
      const costCategory = await fieldLabel.getText();
      await ItemsPageGlobals.costsTabFieldLabelTexts.push(costCategory);
    });
    return ItemsPageGlobals.costsTabFieldLabelTexts;
  };

  public async getListOfItemCodes(): Promise<string[]> {
    const arr = await [];
    await this.itemCodeInputText.each(async (item) => {
      const text = await item.getAttribute('title');
      await arr.push(text);
    })
    return arr;
  };

  public async clickGearIcon() {
    await this.gearIcon.click();
    await browser.sleep(1000);
  };

  public async removeCCOrWBS(costCenterOrWBSName: string) {
    const title = await costCenterOrWBSName
    const chipDeleteIcon = await element(by.xpath("//div[@title='" + title + "']/parent::div/child::mat-icon"));
    await browserWaitUntilVisibilityOf(chipDeleteIcon, ItemsPage.timeout);
    await chipDeleteIcon.click();
    await browserWaitUntilVisibilityOf(this.removeConfDialog, ItemsPage.timeout);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.remove, protractor.Key.ENTER);
  };

  public async selectTheNewlyCreatedCCFromTheDropdown() {
    if (await this.getItemRowCount() <= 0) {
      await this.addItem(0);
    }
    await this.clickCostCategoryCombobox(0);
    await this.selectDesiredCostCategory(CostTypeTableGlobals.costCategoryName);
  }

  public async selectDesiredCostCategory(costType) {
    await this.costCategoryDropdownListItem.filter(async (item) => {
      const text = await item.getText();
      return text === costType;
    }).click();
  };

  public async clickWBSTypeDropdown(wbsName: string, indexNumber: number) {
    const wbs = await wbsName;
    const wbsTypeDropdown = element.all(by.xpath("//div[contains(@id,'hierwbsType')]//child::div[@class='hierarchy-name'][contains(text(),'" + wbs + "')]//ancestor::div[contains(@id,'hierwbsType')]//child::div[@class='wbs-cell']"));
    await wbsTypeDropdown.get(indexNumber).click();
  };

  public async getListOFAddedWBSesFromTheWBSContainer(): Promise<string[]> {
    const arr = await [];
    await this.wbsChipText.each(async (chip) => {
      const text = await chip.getText();
      await arr.push(text);
    });
    return await arr;
  };

  public async getWBSTypeDropdownLabelsOfGivenWBSTable(wbsName): Promise<string[]> {
    const arr = await [];
    const wbs = await wbsName;
    const wbsTypeDropdownLabels = element.all(by.xpath("//div[@class='hierarchy-name'][contains(text(), '" + wbs + "')]//ancestor::div[@class='wbs-row']//child::div[@class='wbs-type-name']"));
    await wbsTypeDropdownLabels.each(async (type) => {
      const text = await type.getText();
      await arr.push(text);
    });
    return await arr;
  };

  public async getSelectedWBSTypeDropdownValuesOfGivenWBSTable(wbsName): Promise<string[]> {
    const arr = await [];
    const wbs = await wbsName;
    const selectedWBSTypeDropdownValues = element.all(by.xpath("//div[@class='hierarchy-name'][contains(text(), '" + wbs + "')]//ancestor::div[@class='wbs-row']//child::div[@class='wbs-cell']"));
    await selectedWBSTypeDropdownValues.each(async (dropdown) => {
      const text = await dropdown.getText();
      await arr.push(text);
    });
    return await arr;
  };

  public async isCLItemAssignedToTheGivenWBSTable(wbsName): Promise<boolean> {
    let arr = await [];
    arr = await this.getSelectedWBSTypeDropdownValuesOfGivenWBSTable(wbsName);
    return await arr.every(x => x !== '');
  };

  public async isNoWBSInfoAvailableWatermarkDisplayedInWBSTab(): Promise<boolean> {
    return await this.noWBSInfoAvailable.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async clickAddWBSButton() {
    await this.addWBSButton.click();
  };

  public async addMultipleWBSesToACostLibrary(noOfWBSesToBeAdded: number) {
    await this.clickAddWBSButton();
    await this.getAddWBSSuggestions();

    for (let i = 0; i < noOfWBSesToBeAdded; i++) {

      if (i > 0) {
        await this.clickAddWBSButton();
      }

      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
      const selectedWBS = await ItemsPageGlobals.addWBSSuggestions[i];
      await waitForTextToBePresentInElement(this.wbsChipsWBSContainer.get(i), selectedWBS);
    }
  };

  public async isAddWBSTextInputDisplayed(): Promise<boolean> {
    return await this.addWBSTextInput.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getAddWBSSuggestions(): Promise<string[]> {
    ItemsPageGlobals.addWBSSuggestions = await [];
    await this.addWBSSuggestionOptions.each(async (option) => {
      const text = await option.getText();
      await ItemsPageGlobals.addWBSSuggestions.push(text.toLocaleUpperCase());
    })
    return await ItemsPageGlobals.addWBSSuggestions;
  };

  public async clickAddWBSTextInput() {
    await this.addWBSTextInput.click();
  };

  public async getAddWBSTextInputValue(): Promise<string> {
    return await this.addWBSTextInput.getText();
  };

  public async clearAddWBSTextInput() {
    await this.clickAddWBSTextInput();
    await browser.sleep(1000);

    const text = await this.getAddWBSTextInputValue();

    for (let i = text.length; i > 0; i--) {
      await this.unitsComboBox.sendKeys(protractor.Key.BACK_SPACE);
      await this.unitsComboBox.sendKeys(protractor.Key.DELETE);
    }
  };

  public async getAddWBSSuggestionsForGivenSearchTerm(searchTerm: string): Promise<string[]> {
    ItemsPageGlobals.addWBSSuggestionsForGivenSearchTerm = await [];
    await this.getAddWBSSuggestions();
    ItemsPageGlobals.addWBSSuggestionsForGivenSearchTerm = await ItemsPageGlobals.addWBSSuggestions.filter(x => x.toString().includes(searchTerm));
    return await ItemsPageGlobals.addWBSSuggestionsForGivenSearchTerm;
  };

  public async addWBSToACostLibrary(wbsToBeAdded: string) {
    await this.addWBSSuggestionOptions.filter(async (option) => {
      const suggestion = await option.getText();
      return suggestion === wbsToBeAdded;
    }).click();
    await browser.sleep(2000);
  };

  public async clickAWBSChip(wbsName: string) {
    const wbs = await wbsName;
    const wbsChip = element(by.xpath("//div[contains(@id,'panelWbsTypes-')][@title='" + wbs + "']"));
    await wbsChip.click();
    await this.bcrumbCLName.click();
    await browser.sleep(1000);
  };

  public async isSelectedWBSAddedToACL(wbsSelected: string): Promise<boolean> {
    const selectedWBS = await wbsSelected;
    const wbsChip = element(by.xpath("//div[contains(@id,'panelWbsTypes-')][@title='" + selectedWBS + "']"));
    return await wbsChip.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isNewlyAddedWBSInSelectedState(newlyAddedWBS: string): Promise<boolean> {
    const newWBS = await newlyAddedWBS;
    const wbsChip = element(by.xpath("//div[contains(@id,'panelWbsTypes-')][@title='" + newWBS + "']"));
    let result = await wbsChip.getCssValue("background-color");

    if (result === jsonItems.colorCodeRgb.chipSelected) {
      return true;
    }

    else if (result === jsonItems.colorCodeRgba.chipSelected) {
      return true;
    }

    else {
      return false;
    };
  };

  public async isNewlyAddedWBSInDeselectedState(newlyAddedWBS: string): Promise<boolean> {
    const newWBS = await newlyAddedWBS;
    const wbsChip = element(by.xpath("//div[contains(@id,'panelWbsTypes-')][@title='" + newWBS + "']"));
    let result = await wbsChip.getCssValue("background-color");

    if (result === jsonItems.colorCodeRgb.chipDeselected) {
      return true;
    }

    else if (result === jsonItems.colorCodeRgba.chipDeselected) {
      return true;
    }

    else {
      return false;
    };
  };

  public async isNewlyAddedWBSDisplayedInTheGearPanel(newlyAddedWBS: string) {
    const newWBS = await newlyAddedWBS;
    const wbsChip = element(by.xpath("//div[contains(@id,'-wbsType-label')][@title='" + newWBS + "']"));
    return await wbsChip.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getWBSTypesUnderAWBSTableBackend(wbsHeaderName: string) {
    await wbsService.getWBSHierarchy(wbsHeaderName);

    WBSGlobals.wbsTypesUnderAWBSTable = await [];

    for (let i = 1; i < WBSGlobals.wbsTypesHierarchy.length; i++) {
      await WBSGlobals.wbsTypesUnderAWBSTable.push(WBSGlobals.wbsTypesHierarchy[i].name);
    };

    return await WBSGlobals.wbsTypesUnderAWBSTable;
  };

  public async compareUserDefinedWBSTypeDropdownLabelsAgainstExpected(userDefinedWBS: string): Promise<boolean> {
    const userDefinedWBSTypeDropdownLabels = await this.getWBSTypeDropdownLabelsOfGivenWBSTable(userDefinedWBS);

    if (JSON.stringify(userDefinedWBSTypeDropdownLabels) === JSON.stringify(WBSGlobals.wbsLevelNames)) {
      return true;
    }

    else {
      return false;
    }
  };

  public async compareDefaultWBSTypeDropdownLabelsAgainstExpected(defaultWBS: string): Promise<boolean> {
    const defaultWBSTypeDropdownLabels = await this.getWBSTypeDropdownLabelsOfGivenWBSTable(defaultWBS);
    await this.getWBSTypesUnderAWBSTableBackend(defaultWBS);

    if (JSON.stringify(defaultWBSTypeDropdownLabels) === JSON.stringify(WBSGlobals.wbsTypesUnderAWBSTable)) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isWBSTabUpdatedWithTheNewlyAddedWBSTypeDropdownLabels(userDefinedWBS: string, defaultWBS: string): Promise<boolean> {
    let arr: boolean[] = [];
    const result1 = await this.compareUserDefinedWBSTypeDropdownLabelsAgainstExpected(userDefinedWBS);
    const result2 = await this.compareDefaultWBSTypeDropdownLabelsAgainstExpected(defaultWBS);
    arr = await [result1, result2];
    return await arr.every(result => result);
  };

  public async clickWBSContainerExpandCollapseIcon() {
    await this.expandCollapseWBSContainer.click();
  };

  public async isWBSContainerExpanded(): Promise<boolean> {
    const result = await this.expandCollapseWBSContainer.getAttribute("class");

    if (result === "ticons expando-row-btn ticons-unfold_less") {
      return true;
    }

    else {
      return true;
    }
  };

  public async isWBSContainerCollapsed(): Promise<boolean> {
    const result = await this.expandCollapseWBSContainer.getAttribute("class");

    if (result === "ticons expando-row-btn ticons-unfold_more") {
      return true;
    }

    else {
      return true;
    }
  };

  public async getWBSTypeDropDownSuggestions(wbsName: string, wbsTypeDropdownIndex: number): Promise<string[]> {
    const arr1 = await [];
    const arr2 = await [];
    let str;
    const resultantArr = await [];

    await this.clickWBSTypeDropdown(wbsName, wbsTypeDropdownIndex);
    await this.wbsCombobox.get(wbsTypeDropdownIndex).click();
    await this.wbsDropdownListItems.each(async (item) => {
      const text = await item.getText();
      if (text !== '(Unassigned)') {
        const results = await text.split(/ (.*)/);
        await arr1.push(results[0]);
        await arr2.push(results[1]);
      }
      else {
        str = await text;
      }
    });
    for (let i = 0; i < arr1.length; i++) {
      await resultantArr.push([arr1[i], arr2[i]]);
    };
    return await [resultantArr, str];
  };

  public async getParentWorkBreakdownIdsOfWBSesThatBelongsToASpecificWBSTypeUnderAWBSHeader(wbsName: string, wbsTypeIndex: number): Promise<string[]> {
    const arr = await [];
    WBSGlobals.parentWorkBreakdownIdsOfWBSesThatBelongsToASpecificWBSType = await [];
    await wbsService.getWBSHierarchy(wbsName);

    for (let i = 0; i < WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses.length; i++) {
      await arr.push(WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].parentWorkBreakDownId);
    };
    WBSGlobals.parentWorkBreakdownIdsOfWBSesThatBelongsToASpecificWBSType = await arr.filter((a, b) => arr.indexOf(a) === b);
    return await WBSGlobals.parentWorkBreakdownIdsOfWBSesThatBelongsToASpecificWBSType;
  };

  public async getParentWorkbreakdownIdOfAGivenWBSCodeOfSpecificWBSTypeUnderAWBSHeader(wbsName: string, wbsTypeIndex: number, code: string, name: string): Promise<string> {
    WBSGlobals.parentWorkbreakdownIdOfAGivenWBSCodeDescOfSpecificWBSType = "";
    await wbsService.getWBSHierarchy(wbsName);

    for (let i = 0; i < WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses.length; i++) {
      if ((WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].code === code) && (WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].name === name)) {
        WBSGlobals.parentWorkbreakdownIdOfAGivenWBSCodeDescOfSpecificWBSType = await WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].parentWorkBreakDownId;
      }
    };
    return await WBSGlobals.parentWorkbreakdownIdOfAGivenWBSCodeDescOfSpecificWBSType;
  };

  public async getAllTheSiblingsOfSelectedWBSTypeDropdownOption(wbsName: string, totalNoOfLevelsApplied: number, wbsTypeIndex: number, code: string, name: string): Promise<string[]> {
    await this.getParentWorkbreakdownIdOfAGivenWBSCodeOfSpecificWBSTypeUnderAWBSHeader(wbsName, wbsTypeIndex, code, name);
    const arr1 = await [];
    const arr2 = await [];
    let id;
    ItemsPageGlobals.selectedWBSTypeDropdownOptionSiblings = await [];

    for (let i = 0; i < WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses.length; i++) {
      if (WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].parentWorkBreakDownId === WBSGlobals.parentWorkbreakdownIdOfAGivenWBSCodeDescOfSpecificWBSType) {
        id = await WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].id
        for (let j = wbsTypeIndex + 1; j <= totalNoOfLevelsApplied; j++) {
          for (let k = 0; k < WBSGlobals.wbsTypesHierarchy[j].wbses.length; k++) {
            if (id === WBSGlobals.wbsTypesHierarchy[j].wbses[k].parentWorkBreakDownId) {
              if (j = totalNoOfLevelsApplied) {
                await arr1.push(WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].code);
                await arr2.push(WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].name);
              }
              id = await WBSGlobals.wbsTypesHierarchy[j].wbses[k].id;
              break;
            }
          }
        }
      }
    }

    for (let i = 0; i < arr1.length; i++) {
      await ItemsPageGlobals.selectedWBSTypeDropdownOptionSiblings.push([arr1[i], arr2[i]]);
    };
    return await ItemsPageGlobals.selectedWBSTypeDropdownOptionSiblings;
  };

  public async getWBSHierarchyForAGivenCodeInverted(wbsName: string, totalNoOfLevelsApplied: number, leastLevelWBSTypeDropdownOptionIndex: number): Promise<string[]> {
    const leastLevelWBSDropdownSuggestions = await this.getWBSTypeDropDownSuggestions(wbsName, totalNoOfLevelsApplied - 1);
    let code = await leastLevelWBSDropdownSuggestions[0][leastLevelWBSTypeDropdownOptionIndex - 1][0];
    let name = await leastLevelWBSDropdownSuggestions[0][leastLevelWBSTypeDropdownOptionIndex - 1][1];
    await this.getParentWorkbreakdownIdOfAGivenWBSCodeOfSpecificWBSTypeUnderAWBSHeader(wbsName, totalNoOfLevelsApplied, code, name);
    const arr1 = await [];
    const arr2 = await [];
    const arr3 = await [];

    for (let i = 1; i <= (totalNoOfLevelsApplied - 1); i++) {

      for (let j = 0; j < WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses.length; j++) {

        if (WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses[j].id === WBSGlobals.parentWorkbreakdownIdOfAGivenWBSCodeDescOfSpecificWBSType) {
          await arr1.push(WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses[j].code);
          await arr2.push(WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses[j].name);
          WBSGlobals.parentWorkbreakdownIdOfAGivenWBSCodeDescOfSpecificWBSType = await WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses[j].parentWorkBreakDownId;
        }

      }

    }

    for (let k = 0; k < arr1.length; k++) {
      await arr3.push([arr1[k], arr2[k]]);
    }

    await arr3.splice(0, 0, leastLevelWBSDropdownSuggestions[0][leastLevelWBSTypeDropdownOptionIndex - 1]);
    ItemsPageGlobals.wbsHierarchy = await arr3.reverse();
    return await ItemsPageGlobals.wbsHierarchy
  };

  public async attributeACLItemToWBS(wbsName: string, totalNoofLevelsApplied: number, leastLevelWBSTypeDropdownOptionIndex: number) {
    await this.getWBSHierarchyForAGivenCodeInverted(wbsName, totalNoofLevelsApplied, leastLevelWBSTypeDropdownOptionIndex);
    for (let i = 0; i < leastLevelWBSTypeDropdownOptionIndex; i++) {
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN);
    }
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    await browser.sleep(4000);
  };

  public async getExpectedWBSTypeDropdownSuggestions(wbsName: string, totalNoOfLevelsApplied: number, wbsTypeIndex: number): Promise<string[]> {
    await this.getParentWorkBreakdownIdsOfWBSesThatBelongsToASpecificWBSTypeUnderAWBSHeader(wbsName, totalNoOfLevelsApplied);

    for (let h = 1; h <= (totalNoOfLevelsApplied - wbsTypeIndex); h++) {

      ItemsPageGlobals.wbsTypeDropdownSuggestionsBackend = await [];
      const arr1 = await [];
      const arr2 = await [];
      const arr3 = await [];

      for (let i = 0; i < WBSGlobals.parentWorkBreakdownIdsOfWBSesThatBelongsToASpecificWBSType.length; i++) {

        for (let j = 0; j < WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses.length; j++) {

          if (WBSGlobals.parentWorkBreakdownIdsOfWBSesThatBelongsToASpecificWBSType[i] === WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses[j].id) {
            await arr1.push(WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses[j].code);
            await arr2.push(WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses[j].name);
            await arr3.push(WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses[j].parentWorkBreakDownId);
          }

        }

      }

      for (let k = 0; k < arr1.length; k++) {
        await ItemsPageGlobals.wbsTypeDropdownSuggestionsBackend.push([arr1[k], arr2[k]]);
      }

      WBSGlobals.parentWorkBreakdownIdsOfWBSesThatBelongsToASpecificWBSType = await arr3;
    }
    return await ItemsPageGlobals.wbsTypeDropdownSuggestionsBackend;
  };

  public async getSelectedWBSHierarchyFromTheWBSTab(wbsName: string): Promise<string[]> {
    await browser.sleep(3000);
    const arr1 = await [];
    const arr2 = await [];
    const arr3 = await [];
    const resultantArr = await [];
    const wbs = await wbsName;
    const wbsTypeComboboxes = element.all(by.xpath("//div[contains(@id,'hierwbsType')]//child::div[@class='hierarchy-name'][contains(text(),'" + wbs + "')]//ancestor::div[contains(@id,'hierwbsType')]//child::div[@class='wbs-cell']"));

    await wbsTypeComboboxes.each(async (item) => {
      const text = await item.getText();
      if (text !== '') {
        const results = await text.split(/ (.*)/);
        await arr1.push(results[0]);
        await arr2.push(results[1]);
      }
      else {
        await arr3.push(text);
      }
    })
    if ((arr1.length === 0) && (arr2.length === 0)) {
      return await arr3;
    }
    else {
      for (let i = 0; i < arr1.length; i++) {
        await resultantArr.push([arr1[i], arr2[i]]);
      };
      return await resultantArr;
    }
  };

  public async resetWBSTypeDropdown(wbsName: string, wbsTypeDropdownIndex: number) {
    await this.clickWBSTypeDropdown(wbsName, wbsTypeDropdownIndex);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_UP, protractor.Key.ENTER);
  };

  public async isAWBSTypeDropdownUnassigned(wbsName: string): Promise<boolean> {
    let arr = await [];
    arr = await this.getSelectedWBSHierarchyFromTheWBSTab(wbsName);
    return await arr.every(x => x === '');
  };
  public async clearCLNameGearPanel() {
    await this.gearPanelCLNameInput.click();
    for (let i = 101; i > 0; i--) {
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.DELETE);
    };
  };

  public async isCLNameFieldBorderBottomBlueGearPanel(): Promise<boolean> {
    let result = await this.gearPanelCLNameBar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
    };
    return false;
  };
  public async isCLNameFieldBorderBottomWhiteGearPanel(): Promise<boolean> {
    let result = await this.gearPanelCLNameBar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;

    }

    else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom1) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isCLNameFieldBorderBottomRedGearPanel(): Promise<boolean> {
    let result = await this.gearPanelCLNameBar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };
  public async getCLNameGearPanel(): Promise<string> {
    return await this.gearPanelCLNameInput.getAttribute("title");
  };


  public async getCLNameErrorStringGearPanel(): Promise<string> {
    return await this.gearPanelError.getText();
  };

  public async clickLibrarySharingToggle() {
    await this.sharingToggle.click();
    await browser.sleep(2000);
  };

  public async isCLShared(): Promise<boolean> {
    let result = await this.statusText.getText();

    if (result === jsonCommon.clStatus.online) {
      return true;
    }

    else {
      try {
        if (result === jsonCommon.clStatus.offline) {
          return false;
        }
      } catch (error) {

      }
    }
  };

  public async getCostLibraryNameGearPanel(): Promise<string> {
    return ItemsPageGlobals.costLibraryName = await this.gearPanelCLNameInput.getAttribute('title');
  };

  public async editCostLibraryNameGearPanel(name: string = generateUniqueName(4)) {
    await this.clearCLNameGearPanel();
    await this.gearPanelCLNameInput.sendKeys(name);
    await this.getCostLibraryNameGearPanel();
  };

  public async clickPencilIconGearPanel() {
    await this.pencilIconGearPanel.click();
  };

  public async isCLSharingToggleEnabled(): Promise<boolean> {
    const result1 = await this.sharingToggle.getAttribute("class");
    const result2 = await this.statusText.getText();

    if ((result1 === "ticons ticons-toggle_on") && (result2 === jsonItems.settingsPanel.costLibrarySharingToggleOnline)) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isCLSharingToggleDisabled(): Promise<boolean> {
    const result1 = await this.sharingToggle.getAttribute("class");
    const result2 = await this.statusText.getText();

    if ((result1 === "ticons ticons-toggle_off") && (result2 === jsonItems.settingsPanel.costLibrarySharingToggleOffline)) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isMultiDimensionalPricingToggleEnabled(): Promise<boolean> {
    const result1 = await this.multiPricingToggle.getAttribute("class");
    const result2 = await this.multiPricingStatusText.getText();

    if ((result1 === "ticons ticons-toggle_on") && (result2 === jsonItems.settingsPanel.multiDimensionalPricingToggleEnable)) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isMultiDimensionalPricingToggleDisabled(): Promise<boolean> {
    const result1 = await this.multiPricingToggle.getAttribute("class");
    const result2 = await this.multiPricingStatusText.getText();

    if ((result1 === "ticons ticons-toggle_off") && (result2 === jsonItems.settingsPanel.multiDimensionalPricingToggleDisable)) {
      return true;
    }

    else {
      return false;
    }
  };

  public async clickMultiPricingToggle() {
    await this.multiPricingToggle.click();
    await browser.sleep(2000);
  };

  public async isConfirmationModalDisplayed(): Promise<boolean> {
    return await this.confirmationModal.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getConfirmationModalTitle(): Promise<string> {
    return await this.confirmationModalTitle.getText();
  };

  public async getConfirmationModalDescription(indexNumber: number): Promise<string> {
    return await this.confirmationModalDescription.get(indexNumber).getText();
  };

  public async getConfirmationModalTextInputLabel(): Promise<string> {
    return await this.confirmationModalTextInputLabel.getText();
  };

  public async clickConfirmationModalCancelButton() {

    try {

      let result = await this.confirmationModal.isDisplayed();

      if (result === true) {
        await this.confirmationModalCancelButton.click();
      }

    } catch (error) {

    }
    await browser.sleep(3000);
  };

  public async clickConfirmationModalOkRemoveButton() {
    await this.confirmationModalRemoveOkButton.click();
    await browser.sleep(2000);
  };


  public async isOkRemoveButtonOnConfirmationModalEnabled(): Promise<boolean> {
    let result = await this.confirmationModalRemoveOkButton.getCssValue("background-color");

    if (result === jsonCommon.colorCodeRgb.deleteConfirmModalOkButtonEnabled) {
      return true;
    }

    else if (result === jsonCommon.colorCodeRgba.deleteConfirmModalOkButtonEnabled) {
      return true;
    }

    else {
      return false;
    };
  };
  public async isConfirmationModalTextInputBorderBottomBlue(): Promise<boolean> {

    const result = await this.confirmationModalTextInputBorderBottom.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async getTypeCostCenterOrLocationTextConfModal(): Promise<string> {
    return ItemsPageGlobals.costCenterOrLocationTextConfModal = await this.confirmationModalTextbox.getAttribute('title');
  };

  public async getTypeRemoveTextConfModal(): Promise<string> {
    return await this.confirmationModalTextbox.getAttribute("title");
  };

  public async getCostCenterChipTextGearPanel(indexNumber: number) {
    return await this.settingsPanelCostCenterChips.get(indexNumber).getText();
  };

  public async getCostCenterChipText(indexNumber: number) {
    return await this.costCenterChips.get(indexNumber).getAttribute("title");
  };

  public async clickCCChipRemoveIcon(indexNumber: number) {

    try {

      let result = await this.costCenterChipDeleteIcon.get(indexNumber).isDisplayed();

      if (result === true) {
        await this.costCenterChipDeleteIcon.get(indexNumber).click();
      }

    } catch (error) {

    }
    await browser.sleep(3000);
  };

  public async clickWBSChipRemoveIcon(indexNumber: number) {
    try {


      let result = await this.wbsChipDeleteIcon.get(indexNumber).isDisplayed();

      if (result === true) {
        await this.wbsChipDeleteIcon.get(indexNumber).click();
      }

    } catch (error) {

    }
    await browser.sleep(3000);
  };

  public async getunableToDisableMultiPricingTitle(): Promise<string> {
    return await this.unableToDisableMultiPricingTitle.getText();
  };

  public async getunableToDisableMultiPricingDescription(indexNumber: number): Promise<string> {
    return await this.unableToDisableMultiPricingDescription.get(indexNumber).getText();
  };

  public async clickunableToDisableMultiPricingOkButton() {
    await this.unableToDisableMultiPricingOkButton.click();
    await browser.sleep(2000);
  };

  public async addNewCCViaContainer() {
    await this.addCostCenter.click();
    await browser.sleep(1000);
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4), protractor.Key.ENTER);
    await browser.sleep(1500);
  };

  public async doubleClickCostCenterChip(indexNumber: number) {
    await browser.actions().doubleClick(this.settingsPanelCostCenterChips.get(indexNumber)).perform();
    await browser.sleep(6000);
  };

  public async isCCEditBarBlueInColor(): Promise<boolean> {
    let result = await this.costCenterEditBar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async isCCEditBarRedInColor(): Promise<boolean> {
    let result = await this.costCenterEditBar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async getSettingsPanelCostCenterErrorString(): Promise<string> {
    return await this.SettingsPanelcostCenterError.getText();
  };

  public async getCostCenterErrorString(): Promise<string> {
    return await this.costCenterError.first().getText();
  }

}