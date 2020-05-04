import { element, by, protractor, browser } from "protractor";
import { ItemsPageGlobals } from "../../globals/items-page-global";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { async } from "q";

const jsonCommon = require('../../common/testData/data.json');
const jsonItems = require('../../itemsPage/testData/data.json');

export class ItemsPage {
  static timeout = 60000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbCLName = element(by.id("bcrumb1"));
  gearIcon = element(by.id("settingsButton"));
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
  costCenterError = element(by.id("panelCostCentersError"));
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
  costCenterChips = element.all(by.css("chip > div[id*='panelCostCenters-']"));
  ccChipContainerLabel = element(by.id("panelCostCenters-title"));
  costCenterTextBox = element(by.id("panelCostCenters-editor"));
  costTypeTab = element(by.css("div[class='tab-headers'] [id*='-tab1']"));
  costFieldPlaceholder = element.all(by.css("div[class='nocost-text']")).get(0);
  wbsCombobox = element.all(by.className("wbs-cell"));
  wbsDropdownList = element.all(by.css("ul[class='wbs-droplist-container'][id*='droplist']"));
  wbsDropdownListItem = element.all(by.css("li[class='wbs-droplist-item'][id*='droplistitem']"));
  wbsChipText = element.all(by.css("div[class='chip-text useEllipses'][id*='panelWbsTypes-']"));
  settingsPanel = element(by.id("panel"));
  costTabLaborFieldLabels = element(by.css("label[class*='magic-label'][id*=':cost:Labor:']"));
  laborConversion = element(by.css("input[id*='cost:Labor:conversion']"));
  laborRate = element(by.css("input[id*='cost:Labor:rate']"));
  laborUnitCost = element(by.css("input[id*='cost:Labor:unitCost']"));
  costTabEquipmentFieldLabels = element(by.css("label[class*='magic-label'][id*=':cost:Equipment:']"));
  equipmentConversion = element(by.css("input[id*='cost:Equipment:conversion']"));
  equipmentRate = element(by.css("input[id*='cost:Equipment:rate']"));
  equipmentUnitCost = element(by.css("input[id*='cost:Equipment:unitCost']"));
  costTabMaterialFieldLabels = element(by.css("label[class*='magic-label'][id*=':cost:Material:']"));
  materialConversion = element(by.css("input[id*='cost:Material:conversion']"));
  materialRate = element(by.css("input[id*='cost:Material:rate']"));
  materialWaste = element(by.css("input[id*='cost:Material:quantityAdjustment']"));
  materialUnitCost = element(by.css("input[id*='cost:Material:unitCost']"));
  costTabSubcontractorFieldLabels = element(by.css("label[class*='magic-label'][id*=':cost:Subcontractor:']"));
  subcontractorConversion = element(by.css("input[id*='cost:Subcontractor:conversion']"));
  subcontractorUnitCost = element(by.css("input[id*='cost:Subcontractor:unitCost']"));
  grandUnitCost = element(by.css("[id='grow-'] div:nth-child(2) input[id*=':unitCost']"));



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

  public async isNoCostFieldsDisplayed(): Promise<boolean> {
    return await this.costFieldPlaceholder.isDisplayed().then(() => {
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
  };

  public async clickUnitsCombobox(indexNumber: number) {
    await this.unitsComboBox.get(indexNumber).click();
  };

  public async clickUnitsExpandIcon(indexNumber: number) {
    await this.unitsComboboxDropdownIcon.get(indexNumber).click();
  };

  public async assignUnassignACostCategory(indexNumber: number) {
    await this.clickCostCategoryCombobox(indexNumber);
    await this.costCategoryDropdownListItem.get(indexNumber).click();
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

  public async clickCostCenterFieldLabelText() {
    await this.ccChipContainerLabel.click();
  };

  public async clickAddCostCenterButton() {
    await this.addCostCenterButton.click();
  };

  public async clickCostCenterTextBox() {
    await this.costCenterTextBox.click();
  };


  public async addNewCostCenter(indexNumber: number) {
    await this.clickAddCostCenterButton();
    await browser.driver.switchTo().activeElement().sendKeys(jsonItems.inputText.costCenter1, protractor.Key.ENTER);
    return ItemsPageGlobals.costCenterName = await this.costCenterChips.get(indexNumber).getAttribute("title");

  };

  public async isCostCenterTextBoxDisplayed(): Promise<boolean> {
    return await this.costCenterTextBox.isDisplayed().then(() => {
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

  public async getCostCenterErrorString(): Promise<string> {
    return await this.costCenterError.getText();
  };

  public async isCostCenterFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.costCenterTextBox.getCssValue("border-bottom-color");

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
    const result = await this.costCenterTextBox.getCssValue("border-bottom-color");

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

  public async calculateUnitCostForLabor(productivity: number, rate: number) {
    await this.laborConversion.sendKeys(productivity);
    await this.laborRate.sendKeys(rate, protractor.Key.ENTER);
    const laborUnitCost = productivity * rate;
    console.log(laborUnitCost);
    return laborUnitCost;
  };

  public async getLaborUnitCost(): Promise<any> {
    return ItemsPageGlobals.laborUnitCost = await this.laborUnitCost.getAttribute("title");
  };

  public async clearLaborConversionField() {
    for (let i = 10; i > 0; i--) {
      await this.laborConversion.sendKeys(protractor.Key.BACK_SPACE);
      await this.laborConversion.sendKeys(protractor.Key.DELETE);
    }
  };

  public async editLaborConversionField(indexNumber: number) {
    await this.clearLaborConversionField();
    await this.laborConversion.sendKeys(indexNumber, protractor.Key.ENTER);
  };

  public async getEquipmentFieldLabelTexts(): Promise<any> {
    ItemsPageGlobals.equipmentFieldLabelTexts = await new Array();
    await this.costTabEquipmentFieldLabels.each(async (equipmentFieldLabel) => {
      await browser.actions().mouseMove(equipmentFieldLabel).perform();
      const equipmentFields = await equipmentFieldLabel.getText();
      await ItemsPageGlobals.equipmentFieldLabelTexts.push(equipmentFields);
    });
    return ItemsPageGlobals.equipmentFieldLabelTexts;
  };

  public async calculateUnitCostForEquipment(productivity: number, rate: number) {
    await this.equipmentConversion.sendKeys(productivity);
    await this.equipmentRate.sendKeys(rate, protractor.Key.ENTER);
    const equipmentUnitCost = productivity * rate;
    console.log(equipmentUnitCost);
    return equipmentUnitCost;
  };

  public async getEquipmentUnitCost(): Promise<any> {
    return ItemsPageGlobals.equipmentUnitCost = await this.equipmentUnitCost.getAttribute("title");
  };

  public async getMaterialFieldLabelTexts(): Promise<any> {
    ItemsPageGlobals.materialFieldLabelTexts = await new Array();
    await this.costTabMaterialFieldLabels.each(async (materialFieldLabel) => {
      await browser.actions().mouseMove(materialFieldLabel).perform();
      const materialFields = await materialFieldLabel.getText();
      await ItemsPageGlobals.materialFieldLabelTexts.push(materialFields);
    });
    return ItemsPageGlobals.materialFieldLabelTexts;
  };

  public async calculateUnitCostForMaterial(price: number, converstion: number, waste: number) {
    await this.materialRate.sendKeys(price);
    await this.materialConversion.sendKeys(converstion, protractor.Key.ENTER);
    await this.materialWaste.sendKeys(waste);
    const materialUnitCost = price * converstion *(1 + waste / 100);
    console.log(materialUnitCost);
    return materialUnitCost;
  };

  public async getMaterialUnitCost(): Promise<any> {
    return ItemsPageGlobals.materialUnitCost = await this.materialUnitCost.getAttribute("title");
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

  public async getSubcontractorUnitCost(): Promise<any> {
    return ItemsPageGlobals.subcontractorUnitCost = await this.subcontractorUnitCost.getAttribute("title");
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

  public async clickWbsTab() {
    await this.wbsTab.click();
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
    await this.clickWbsTab();
    await browser.sleep(2000);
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
    await browser.sleep(7000);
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

  public async clickWBSDropdown(indexNumber: number) {
    await this.wbsCombobox.get(indexNumber).click();
  };

  public async associateOrDissociateACLItemToAWBS(dropdownIndex: number, listItemIndex: number): Promise<any> {
    await this.clickWbsTab();
    await browserWaitUntilVisibilityOf(this.wbsCombobox.get(dropdownIndex), ItemsPage.timeout);
    await this.clickWBSDropdown(dropdownIndex);
    await browserWaitUntilVisibilityOf(this.wbsDropdownList.get(dropdownIndex), ItemsPage.timeout);
    await this.wbsDropdownListItem.get(listItemIndex).click();
    await browser.sleep(2000);
  };

  public async getListOFAddedWBSesFromTheWBSContainer(): Promise<string[]> {
    const arr = await [];
    await this.wbsChipText.each(async (chip) => {
      const text = await chip.getText();
      await arr.push(text);
    });
    return await arr;
  }

}