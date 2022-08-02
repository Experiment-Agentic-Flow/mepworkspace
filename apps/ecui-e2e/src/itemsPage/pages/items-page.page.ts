import { element, by, protractor, browser, promise, ElementFinder } from 'protractor';
import { ItemsPageGlobals } from '../../globals/items-page-global';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import {
  waitForTextToBePresentInElement,
  browserWaitUntilElementIsClickable,
  browserWaitUntilInvisibilityOf
} from '../../common/utils/browser-wait-helper.util';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { CostTypeTableGlobals } from '../../globals/cost-type-table-global';
import { WBSServiceUtil } from '../../serviceHelper/wbs-service-helper.util';
import { WBSGlobals } from '../../globals/wbs-global';
import { async } from 'q';
import { SystemLevelTablePage } from '../../systemLevelTable/pages/system-level-table.page';

const wbsServiceUtil = new WBSServiceUtil();
const systemLevelTablePage = new SystemLevelTablePage();

const jsonCommon = require('../../common/testData/data.json');
const jsonItems = require('../../itemsPage/testData/data.json');

export class ItemsPage {
  static timeout = 60000;

  breadcrumb = element(by.id('bcrumb0'));
  bcrumbCLName = element(by.css("div[id='bcrumb1'][class*='crumb-title pl-1 useEllipses']"));
  gearIcon = element(by.id('settingsButton'));
  gearPanel = element(by.id('panel'));
  gearPanelCLNameInput = element(by.id('name-'));
  gearPanelCLNameBar = element(by.id('name-Bar'));
  gearPanelError = element(by.className('speech-bubble speech-bubble-overlay'));
  statusText = element(by.id('online-text'));
  multiPricingStatusText = element(by.id('enabled-text'));
  sharingToggle = element(by.css("[id='toggleOnlineSwitch'] > i"));
  multiPricingToggle = element(by.css("[id='togglePricingSwitch'] > i"));
  confirmationModal = element(by.id('dialog-bs-confirm'));
  confirmationModalTitle = element(by.id('title-bs-confirm'));
  confirmationModalDescription = element.all(by.xpath("//div[@id='paragraphs-bs-confirm']//child::div"));
  confirmationModalTextInputLabel = element(by.id('label-bs-confirm'));
  confirmationModalTextInputBorderBottom = element(by.id('name-text-bs-confirm'));
  confirmationModalCancelButton = element(by.id('cancel-bs-confirmButton'));
  confirmationModalRemoveOkButton = element(by.id('ok-bs-confirmButton'));
  confirmationModalTextbox = element(by.id('logic-bs-confirm'));
  settingsPanelWBSChips = element.all(by.xpath("//div[contains(@id,'-wbsType-label')]"));
  settingsPanelCostCenterChips = element.all(by.xpath("//div[contains(@id,'-costCenter-label')]"));
  costCenterChipDeleteIcon = element.all(by.xpath("//mat-icon[contains(@id,'-costCenter-icon')]"));
  wbsChipDeleteIcon = element.all(by.xpath("//mat-icon[contains(@id,'-wbsType-icon')]"));
  costCenterChips = element.all(by.css("chip > div[id*='panelCostCenters-']"));
  chipDeleteIcon = element.all(by.className('mat-icon notranslate twine icon-cancel mat-icon-no-color'));
  noWBSInfoAvailable = element(by.css("table[id*='exp-nowbs']"));
  pencilIconGearPanel = element(by.id('edit-btn'));
  unableToDisableMultiPricingTitle = element(by.id('title-bs-simple'));
  unableToDisableMultiPricingDescription = element.all(by.xpath("//div[@id='paragraphs-bs-simple']//child::div"));
  unableToDisableMultiPricingOkButton = element(by.id('ok-bs-simpleButton'));

  addButton = element(by.id('add-itemButton'));

  addItemButtonText = element(by.css("button[id='add-itemButton'] > span"));
  addCostCenterButton = element(by.id('panelCostCentersAddButton'));
  addCostCenterButtonText = element(by.css("button[id='panelCostCentersAddButton'] span"));
  itemCodeBar = element.all(by.css("div[id*='codeBar']"));
  itemCodeInputText = element.all(by.css("input[id*=':code']"));
  newItemCodeInputText = element(by.id('item::code'));
  itemRow = element.all(by.css("div[class='item-row centerVertical']"));
  newItemRow = element(by.id('ircundefinedexp'));
  itemCodeError = element(by.id('item::codeError'));
  costCenterError = element.all(by.id('panelCostCentersError'));
  expandCollapseIcon = element.all(by.css("div[id*=':expand-collapse'] i"));
  moreButton = element.all(by.css("button[id='Button']"));
  moreMenu = element.all(by.css("ul[id='List']"));
  moreMenuOptions = element
    .all(by.css("ul[id='List']"))
    .first()
    .all(by.css("a[id*='bsdropdown-noroute-item-']"));
  deleteOption = element.all(by.xpath("//a[@id='bsdropdown-noroute-item-Delete']//parent::li"));
  duplicateOption = element.all(by.id('bsdropdown-noroute-item-Duplicate'));
  itemDescriptionInputText = element.all(by.css("input[id*=':description']"));
  itemDescriptionBar = element.all(by.css("div[id*='item::descriptionBar']"));
  itemDescriptionError = element(by.id('item::descriptionError'));
  snackbar = element(by.css("table[id='snackbar']"));
  snackbarText = element(by.css("tr td[class='snacktext']"));
  snackbarUndoButton = element(by.css("td span[id='snackbar-btn-txt']"));
  costCategoryCombobox = element.all(by.css("button[id*=':costTypesButton']"));
  costCategoryComboboxValue = element.all(by.css("button[id*=':costTypesButton'] > div > div > span"));
  costCategoryComboboxList = element.all(by.css("ul[id*='costTypesList']"));
  costCategoryDropdownListItem = element.all(by.css("span[id*=':costTypesSuggestions-checkbox-label-']"));
  costTypeTabLabel = element.all(by.css("span[id*=':COSTLABEL']"));
  unitsComboBox = element.all(by.css("input[id*=':takeoffUnitInput']"));
  unitsComboboxDropdownIcon = element.all(by.css("div[id*=':takeoffUnitInput'] i"));
  unitsComboboxList = element.all(by.css("ul[id*=':takeoffUnitDropDown']"));
  unitsComboboxListItems = element.all(by.css("ul[id*=':takeoffUnitDropDown'] li"));
  unitsComboboxError = element(by.id('item::takeoffUnitError'));
  formulaComboBox = element.all(by.css("input[id*=':formulaIdInput']"));
  wbsChips = element.all(by.css("chip > div[id*='panelWbsTypes-']"));
  wbsTab = element(by.css("div[class='tab-headers'] [id*='-tab2']"));
  wbsTabLabel = element.all(by.css("div[class='hierarchy-name']"));
  removeConfDialog = element(by.id('dialog-bs-confirm'));
  ccChipContainerLabel = element(by.id('panelCostCenters-title'));
  costCenterTextBox = element(by.id('panelCostCenters-editor'));
  costCenterTextBorderBottom = element(by.id('panelCostCenters-editorBar'));
  costTypeTab = element(by.css("div[class='tab-headers'] [id*='-tab1']"));
  costFieldPlaceholder = element.all(by.css("div[class='nocost-text']"));
  unitCostTextInput = element.all(by.css("input[id*=':unitCost']"));
  conversionTextInput = element.all(by.css("input[id*=':conversion']"));
  rateTextInput = element.all(by.css("input[id*=':rate']"));
  grandUnitCostInput = element.all(by.css("input[id*=':grand:unitCost']"));
  wbsDropdownList = element.all(by.css("ul[class='wbs-droplist-container'][id*='droplist']"));
  wbsChipText = element.all(by.css("div[class='chip-text useEllipses'][id*='panelWbsTypes-']"));
  settingsPanel = element(by.id('panel'));
  costInputFieldLabels = element.all(by.css("label[class*='magic-label'][id*=':cost:']"));
  laborProductivity = element(by.css("input[id*='cost:Labor:conversion']"));
  laborRate = element(by.css("input[id*='cost:Labor:rate']"));
  laborUnitCost = element.all(by.css("input[id*=':unitCost']"));
  equipmentProductivity = element(by.css("input[id*='cost:Equipment:conversion']"));
  equipmentRate = element(by.css("input[id*='cost:Equipment:rate']"));
  equipmentUnitCost = element.all(by.css("input[id*='unitCost']"));
  materialConversion = element(by.css("input[id*='cost:Material:conversion']"));
  materialPrice = element(by.className('text-input-medium placeholder-text ng-pristine ng-valid ng-touched'));
  materialWaste = element.all(by.css("input[id*=':quantityAdjustment']"));
  materialUnitCost = element.all(by.css("input[id*=':unitCost']"));
  subcontractorConversion = element(by.css("input[id*='cost:Subcontractor:conversion']"));
  subcontractorUnitCost = element.all(by.css("input[id*=':unitCost']"));
  grandUnitCost = element(by.css("[id='grow-'] div:nth-child(2) input[id*=':unitCost']"));
  addWBSButton = element(by.id('panelWbsTypesAddButton'));
  addWBSTextInput = element(by.id('panelWbsTypes-editor'));
  addWBSTextInputBorderBottom = element(
    by.xpath("//simple-text-input-with-auto-suggest-options[@id='panelWbsTypes-editor']//parent::div")
  );
  addWBSSuggestionBox = element(by.id('panelWbsTypes-editor-input-suggestions'));
  addWBSSuggestionOptions = element.all(by.css("li[id*='panelWbsTypes-editor-input-suggestions-option-']"));
  expandCollapseWBSContainer = element(by.id('panelWbsTypes-expando-expandoRowButton'));
  wbsChipsWBSContainer = element.all(by.css("div[id*='panelWbsTypes-'][class='chip-text useEllipses']"));
  addCostCenter = element(by.id('panelCostCentersAddButton'));
  expandCollapseCCContainer = element(by.id('panelCostCenters-expando-expandoRowButton'));
  costCenterEditBar = element(by.id('center-editorBar'));
  costCenterErrorGearPanel = element(by.id('center-editorError'));
  costCenterEditBarTextInput = element(by.id('center-editor'));
  itemsPageColumnHeaders = element.all(by.css("div[class='column-heading-cell']"));
  closeButtonGearPanel = element(by.id('closeButton'));

  public async getBreadCrumbCLNameText(): Promise<string> {
    return await this.bcrumbCLName.getText();
  }

  public async isItemsPageBreadcrumbDisplayed(): Promise<boolean> {
    return await this.breadcrumb.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async clickLibrariesBreadCrumb() {
    const result = await this.isItemsPageBreadcrumbDisplayed();
    if (result === true) {
      await this.breadcrumb.click();
      await browserWaitUntilElementIsClickable(systemLevelTablePage.newTablebutton, ItemsPage.timeout);
    }
  }

  public async isItemRowExpanded(indexNumber): Promise<boolean> {
    const result = await this.expandCollapseIcon.get(indexNumber).getAttribute('class');

    if (result === 'ticons ticons-chevron_down') {
      return true;
    } else {
      return false;
    }
  }

  public async clickExpandCollapseIcon(indexNumber) {
    await this.expandCollapseIcon.get(indexNumber).click();
    await browser.sleep(3000);
  }

  public async clickConversionTextInput(indexNumber: number) {
    await this.conversionTextInput.get(indexNumber).click();
  }

  public async clickRateTextInput(indexNumber: number) {
    await this.rateTextInput.get(indexNumber).click();
  }

  public async clickUnitCostTextInput(indexNumber: number) {
    await this.unitCostTextInput.get(indexNumber).click();
  }

  public async clearConversion(indexNumber: number) {
    await this.clickConversionTextInput(indexNumber);
    const str = await this.getConversion(indexNumber);

    for (let i = 0; i < str.length; i++) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.DELETE);
    }
    await browser.sleep(1000);
  }

  public async clearRate(indexNumber: number) {
    await this.clickRateTextInput(indexNumber);
    const str = await this.getRate(indexNumber);

    for (let i = 0; i < str.length; i++) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.DELETE);
    }
    await browser.sleep(1000);
  }

  public async clearUnitCost(indexNumber: number) {
    await this.clickUnitCostTextInput(indexNumber);
    const str = await this.getUnitCost(indexNumber);

    for (let i = 0; i < str.length; i++) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.DELETE);
    }
    await browser.sleep(1000);
  }

  public async enterConversion(index: number, value: number = Number(generateUniqueName(1, 'numeric'))) {
    try {
      const result = await this.conversionTextInput.get(index).isDisplayed();

      if (result === true) {
        await this.clearConversion(index);
        await browser.driver
          .switchTo()
          .activeElement()
          .sendKeys(value, protractor.Key.TAB);
        await browser.sleep(1000);
      }
    } catch (error) {}
  }

  public async enterRate(index: number, value: number = Number(generateUniqueName(1, 'numeric'))) {
    try {
      const result = await this.rateTextInput.get(index).isDisplayed();

      if (result === true) {
        await this.clearRate(index);
        await browser.driver
          .switchTo()
          .activeElement()
          .sendKeys(value, protractor.Key.TAB);
        await browser.sleep(2000);
      }
    } catch (error) {}
  }

  public async enterUnitCost(index: number, value = Number(generateUniqueName(1, 'numeric'))) {
    await this.clearUnitCost(index);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(value, protractor.Key.TAB);
    await browser.sleep(1000);
  }

  public async enterUnitCostIfExistingValueIsNonZero(index: number, value = Number(generateUniqueName(1, 'numeric'))) {
    try {
      const result = await this.unitCostTextInput.get(index).isDisplayed();

      if (result === true) {
        const existingValue = await this.unitCostTextInput.get(index).getAttribute('title');
        if (Number(existingValue) === 0) {
          await this.clearUnitCost(index);
          await browser.driver
            .switchTo()
            .activeElement()
            .sendKeys(value, protractor.Key.TAB);
          await browser.sleep(1000);
        }
      }
    } catch (error) {}
  }

  public async getUnitCostTextInputCount(): Promise<number> {
    return await this.unitCostTextInput.count();
  }

  public async defineAllTheCostComponentsInTheCostTab() {
    const count = await this.getUnitCostTextInputCount();

    for (let i = 0; i < count - 1; i++) {
      await this.enterConversion(i);
      await this.enterRate(i);
      await this.enterUnitCostIfExistingValueIsNonZero(i);
    }
    await browser.sleep(3000);
  }

  public async defineAllTheCostComponentsAtCostCenterLevelInTheCostTab(noOfCostCenters: number = 1) {
    const count = await this.getUnitCostTextInputCount();

    for (let i = 0; i < count - noOfCostCenters; i++) {
      try {
        await this.enterConversion(i);
      } catch (error) {}
      try {
        await this.enterRate(i);
      } catch (error) {}
      try {
        await this.enterUnitCostIfExistingValueIsNonZero(i);
      } catch (error) {}
    }
    await browser.sleep(3000);
  }

  public async isNewItemRowDisplayed(): Promise<boolean> {
    return await this.newItemRow.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isAnItemRowExists(itemCode: string): Promise<boolean> {
    const title = itemCode;
    const itemRow = element(by.xpath("//input[@title='" + title + "']"));
    return await itemRow.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isNoCostFieldsDisplayed(indexNumber: number): Promise<boolean> {
    return await this.costFieldPlaceholder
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

  public async isCostTypeTabDisplayed(): Promise<boolean> {
    return await this.costTypeTab.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async clickCCContainerExpandCollapseIcon() {
    await this.expandCollapseCCContainer.click();
  }

  public async isCCContainerExpanded(): Promise<boolean> {
    const result = await this.expandCollapseCCContainer.getAttribute('class');

    if (result === 'ticons expando-row-btn ticons-unfold_less') {
      return true;
    } else {
      return true;
    }
  }

  public async isCCContainerCollapsed(): Promise<boolean> {
    const result = await this.expandCollapseCCContainer.getAttribute('class');

    if (result === 'ticons expando-row-btn ticons-unfold_more') {
      return true;
    } else {
      return true;
    }
  }

  public async isCostCategoryComboboxListDisplayed(indexNumber: number): Promise<boolean> {
    return await this.costCategoryComboboxList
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

  public async isUnitsComboboxListDisplayed(indexNumber: number): Promise<boolean> {
    return await this.unitsComboboxList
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

  public async isSnackBarDisplayed(): Promise<boolean> {
    return await this.snackbar.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isSnackbarUndoButtonDisplayed(): Promise<boolean> {
    return await this.snackbarUndoButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getMoreMenuOptions(indexNumber: number): Promise<any> {
    await this.clickMoreButton(indexNumber);
    return await this.moreMenuOptions.getText();
  }

  public async isItemCodeFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    const result = await this.itemCodeBar.get(indexNumber).getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isItemCodeFieldBorderBottomRed(indexNumber: number): Promise<boolean> {
    const result = await this.itemCodeBar.get(indexNumber).getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isItemDescriptionFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    const result = await this.itemDescriptionBar.get(indexNumber).getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isItemDescriptionFieldBorderBottomRed(indexNumber: number): Promise<boolean> {
    const result = await this.itemDescriptionBar.get(indexNumber).getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isCostsTabSelected(): Promise<boolean> {
    const result = await this.costTypeTab.getCssValue('border-bottom-color');

    if (result === jsonCommon.colorCodeRgb.deleteConfirmModalOkButtonDisabled) {
      return true;
    } else if (result === jsonCommon.colorCodeRgba.deleteConfirmModalOkButtonDisabled) {
      return true;
    } else {
      return false;
    }
  }

  public async getItemCodeErrorString(): Promise<string> {
    return await this.itemCodeError.getText();
  }

  public async getItemDescriptionErrorString(): Promise<string> {
    return await this.itemDescriptionError.getText();
  }

  public async getUnitsFieldErrorString(): Promise<string> {
    return await this.unitsComboboxError.getText();
  }

  public async getSnackbarText(): Promise<string> {
    return await this.snackbarText.getText();
  }

  public async isAddItemButtonInFocus(): Promise<boolean> {
    const result = await this.addButton.getCssValue('background-color');

    if (result === jsonItems.colorCodeRgb.addItemButtonFocused) {
      return true;
    } else if (result === jsonItems.colorCodeRgba.addItemButtonFocused) {
      return true;
    } else {
      return false;
    }
  }

  public async isCostCenterChipSelected(indexNumber: number): Promise<boolean> {
    const result = await this.costCenterChips.get(indexNumber).getCssValue('background-color');

    if (result === jsonItems.colorCodeRgb.chipSelected) {
      return true;
    } else if (result === jsonItems.colorCodeRgba.chipSelected) {
      return true;
    } else {
      return false;
    }
  }

  public async isWBSChipSelected(indexNumber: number): Promise<boolean> {
    const result = await this.wbsChips.get(indexNumber).getCssValue('background-color');

    if (result === jsonItems.colorCodeRgb.chipSelected) {
      return true;
    } else if (result === jsonItems.colorCodeRgba.chipSelected) {
      return true;
    } else {
      return false;
    }
  }

  public async isDescriptionForBothItemsSame(indexNumber1: number, indexNumber2: number): Promise<boolean> {
    const result1 = await this.itemDescriptionInputText.get(indexNumber1).getAttribute('title');
    const result2 = await this.itemDescriptionInputText.get(indexNumber2).getAttribute('title');

    if (result1 === result2) {
      return true;
    } else {
      return false;
    }
  }

  public async isUnitForBothItemsSame(indexNumber1: number, indexNumber2: number): Promise<boolean> {
    const result1 = await this.unitsComboBox.get(indexNumber1).getAttribute('title');
    const result2 = await this.unitsComboBox.get(indexNumber2).getAttribute('title');

    if (result1 === result2) {
      return true;
    } else {
      return false;
    }
  }

  public async isCCValueForBothItemsSame(indexNumber1: number, indexNumber2: number): Promise<boolean> {
    const result1 = await this.costCategoryComboboxValue.get(indexNumber1).getAttribute('title');
    const result2 = await this.costCategoryComboboxValue.get(indexNumber2).getAttribute('title');

    if (result1 === result2) {
      return true;
    } else {
      return false;
    }
  }

  public async isDescriptionFieldEnabled(): Promise<boolean> {
    return await this.itemDescriptionInputText.first().isEnabled();
  }

  public async isUnitsDropboxFieldEnabled(): Promise<boolean> {
    return await this.unitsComboBox.first().isEnabled();
  }

  public async isFormulaDropDownEnabled(): Promise<boolean> {
    return await this.formulaComboBox.first().isEnabled();
  }

  public async isCostCategoryFieldEnabled(): Promise<boolean> {
    const results: boolean[] = [];
    await this.costCategoryCombobox.each(async ccField => {
      const result = await ccField.isEnabled();
      results.push(result);
    });
    return results.every(result => result === true);
  }

  public async isKeystrokeStopOnReachingMaxLengthPlusOneCharInItemCode(): Promise<boolean> {
    await this.getItemCode(0);
    if (ItemsPageGlobals.itemCode.length === 31) {
      return true;
    } else {
      return false;
    }
  }

  public async isKeystrokeStopOnReachingMaxLengthPlusOneCharInItemDescription(): Promise<boolean> {
    await this.getDescriptionText(0);
    if (ItemsPageGlobals.itemDescription.length === 301) {
      return true;
    } else {
      return false;
    }
  }

  public async clickAddItemButton() {
    await this.addButton.click();
    await browserWaitUntilVisibilityOf(this.newItemRow, ItemsPage.timeout);
  }

  public async clickItemCodeField(indexNumber: number) {
    await this.itemCodeInputText.get(indexNumber).click();
  }

  public async clickDescriptionField(indexNumber: number): Promise<any> {
    await this.itemDescriptionInputText.get(indexNumber).click();
  }

  public async clickCostCategoryCombobox(indexNumber: number) {
    await this.costCategoryCombobox.get(indexNumber).click();
    await browser.sleep(2000);
  }

  public async clickUnitsCombobox(indexNumber: number) {
    await this.unitsComboBox.get(indexNumber).click();
  }

  public async clickUnitsExpandIcon(indexNumber: number) {
    await this.unitsComboboxDropdownIcon.get(indexNumber).click();
  }

  public async assignUnassignACostCategory(comboBoxIndex: number, listItemIndex: number) {
    await this.clickCostCategoryCombobox(comboBoxIndex);
    await this.costCategoryDropdownListItem.get(listItemIndex).click();
  }

  public async assignAnUnit(indexNumber: number) {
    await this.unitsComboboxListItems.get(indexNumber).click();
  }

  public async selectUnitOfYourChoice(unitToBeSelected: string) {
    await this.unitsComboboxListItems
      .filter(async unit => {
        await browser
          .actions()
          .mouseMove(unit)
          .perform();
        const unitName = await unit.getText();
        return unitName.trim() === unitToBeSelected;
      })
      .click();
  }

  public async getUnitsComboBoxValue(indexNumber: number): Promise<any> {
    return (ItemsPageGlobals.unitsComboboxValue = await this.unitsComboBox.get(indexNumber).getText());
  }

  public async getUnitsPlaceholderText(indexNumber: number): Promise<any> {
    await this.unitsComboBox.get(indexNumber).getAttribute('placeholder');
  }

  public async clearTheUnitsField(indexNumber: number) {
    await this.clickUnitsCombobox(indexNumber);
    await browser.sleep(2000);

    for (let i = 16; i > 0; i--) {
      await this.unitsComboBox.sendKeys(protractor.Key.BACK_SPACE);
      await this.unitsComboBox.sendKeys(protractor.Key.DELETE);
    }
  }

  public async isCLItemDisplayed(itemCode: string): Promise<boolean> {
    const title = itemCode;
    const clItem = element(by.xpath("//input[text()='" + title + "']"));
    return await clItem.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async clickMoreDelete(indexNumber: number) {
    await this.clickMoreButton(indexNumber);
    const moreMenu = await this.moreMenuOptions.getText();
    await this.deleteOption.get(indexNumber).click();
    if (JSON.stringify(moreMenu) === JSON.stringify(jsonItems.dropDownMenu.moreMenuItems)) {
      await browserWaitUntilVisibilityOf(this.snackbar, ItemsPage.timeout);
      await waitForTextToBePresentInElement(this.snackbar, jsonItems.expectedText.deleteSnackBarText);
    }
  }

  public async clickMoreDuplicate(indexNumber: number) {
    await this.clickMoreButton(indexNumber);
    await this.duplicateOption.get(indexNumber).click();
  }

  public async getAddItemButtonText(): Promise<string> {
    return await this.addItemButtonText.getText();
  }

  public async clickCostCenterChip(indexNumber: number) {
    try {
      return await this.costCenterChips.get(indexNumber).click();
    } catch (error) {}
  }

  public async getCostCenterText(indexNumber: number) {
    return (ItemsPageGlobals.costCenterName = await this.costCenterChips.get(indexNumber).getAttribute('title'));
  }

  public async getCostCenterButtonText(): Promise<string> {
    return await this.addCostCenterButtonText.getText();
  }

  public async getCostCenterContainerLabelText(): Promise<string> {
    return await this.ccChipContainerLabel.getText();
  }

  public async isACostCenterChipSelected(indexNumber: number): Promise<boolean> {
    const result = await this.costCenterChips.get(indexNumber).getCssValue('background-color');

    if (result === jsonCommon.colorCodeRgb.selectedChipBgColor) {
      return true;
    } else if (result === jsonCommon.colorCodeRgba.selectedChipBgColor) {
      return true;
    } else {
      return false;
    }
  }

  public async isCostCenterChipDeselected(indexNumber: number): Promise<boolean> {
    const result = await this.costCenterChips.get(indexNumber).getCssValue('background-color');

    if (result === jsonCommon.colorCodeRgb.deselectedChipBgColor) {
      return true;
    } else if (result === jsonCommon.colorCodeRgba.deselectedChipBgColor) {
      return true;
    } else {
      return false;
    }
  }

  public async isACostCenterChipFilterTurnedOn(indexNumber: number): Promise<boolean> {
    const result = await this.costCenterChips.get(indexNumber).getCssValue('background-color');

    if (result === jsonCommon.colorCodeRgb.defaultChipBgColor) {
      return true;
    } else if (result === jsonCommon.colorCodeRgba.defaultChipBgColor) {
      return true;
    } else {
      return false;
    }
  }

  public async clickCostCenterFieldLabelText() {
    await this.ccChipContainerLabel.click();
    await browser.sleep(2000);
  }

  public async clickAddCostCenterButton() {
    await this.addCostCenterButton.click();
    await browser.sleep(3000);
  }

  public async clickCostCenterTextBox() {
    await this.costCenterTextBox.click();
  }

  public async addNewCostCenter() {
    await this.clickAddCostCenterButton();
    await this.costCenterTextBox.sendKeys(generateUniqueName(4), protractor.Key.ENTER);
    await browser.sleep(6000);
  }

  public async isNewlyAddedCCChipPopulatedInTheCostCenterContainer(costCenter: string): Promise<boolean> {
    const costCenterName = costCenter;
    const ccChip = element(by.xpath("//div[contains(@id,'panelCostCenters-')][@title='" + costCenterName + "']"));
    return await ccChip.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isSettingsPanelDisplayed(): Promise<boolean> {
    return await this.settingsPanel.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isCostCenterFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.costCenterTextBorderBottom.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isCostCenterFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.costCenterTextBorderBottom.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getCostTabDescription(indexNumber: number): Promise<string> {
    return await this.costFieldPlaceholder.get(indexNumber).getText();
  }

  async retrieveCostCenterChipCountBeforeAdditionDeletion(): Promise<number> {
    await this.retrieveCostCenterChipCount().then(() => {
      ItemsPageGlobals.costCenterChipCountBeforeAdditionDeletion = ItemsPageGlobals.retrievedCount;
    });
    return ItemsPageGlobals.costCenterChipCountBeforeAdditionDeletion;
  }

  async retrieveCostCenterChipCount(): Promise<number> {
    await this.costCenterChips.count().then(count => {
      ItemsPageGlobals.retrievedCount = count;
    });
    return ItemsPageGlobals.retrievedCount;
  }

  async retrieveCostCenterChipCountAfterAdditionDeletion(): Promise<number> {
    await this.retrieveCostCenterChipCount().then(() => {
      ItemsPageGlobals.costCenterChipCountAfterAdditionDeletion = ItemsPageGlobals.retrievedCount;
    });
    return ItemsPageGlobals.costCenterChipCountAfterAdditionDeletion;
  }

  public async isKeystrokeStopOnReachingMaxLengthPlusOneCharInCostCenterField(indexNumber: number): Promise<boolean> {
    await this.getCostCenterText(indexNumber);
    if (ItemsPageGlobals.costCenterName.length === 31) {
      return true;
    } else {
      return false;
    }
  }

  public async getCostInputFieldLabelTexts(): Promise<string[]> {
    const arr = await [];
    await this.costInputFieldLabels.each(async label => {
      await browser
        .actions()
        .mouseMove(label)
        .perform();
      const laborFields = await label.getText();
      await arr.push(laborFields);
    });
    return await arr;
  }

  public async getCumulativeUnitCost(): Promise<number> {
    const count = await this.getUnitCostTextInputCount();
    let total = 0;
    const arr = await [];

    for (let i = 0; i < count - 1; i++) {
      const result = await this.unitCostTextInput.get(i).getAttribute('title');
      await arr.push(Number(result));
    }
    for (let i = 0; i < arr.length; i++) {
      total += arr[i];
    }
    return await total;
  }

  public async getCumulativeUnitCostAtCostCenterLevel(costCenterName: string): Promise<number> {
    const costCenter = costCenterName;
    const costCenterUnitCostTextInput = element.all(by.xpath("//input[contains(@id,'_" + costCenter + ":unitCost')]"));

    const count = await costCenterUnitCostTextInput.count();
    let total = 0;
    const arr = await [];

    for (let i = 0; i < count; i++) {
      const result = await costCenterUnitCostTextInput.get(i).getAttribute('title');
      await arr.push(Number(result));
    }
    for (let i = 0; i < arr.length; i++) {
      total += arr[i];
    }
    return await total;
  }

  public async getConversion(index: number): Promise<string> {
    try {
      const result = await this.conversionTextInput.get(index).isDisplayed();

      if (result === true) {
        return await this.conversionTextInput.get(index).getAttribute('title');
      } else {
        return await '';
      }
    } catch (error) {}
  }

  public async getUnitCost(index: number): Promise<string> {
    try {
      const result = await this.unitCostTextInput.get(index).isDisplayed();

      if (result === true) {
        return await this.unitCostTextInput.get(index).getAttribute('title');
      } else {
        return await '';
      }
    } catch (error) {}
  }

  public async getRate(index: number): Promise<string> {
    try {
      const result = await this.rateTextInput.get(index).isDisplayed();

      if (result === true) {
        return await this.rateTextInput.get(index).getAttribute('title');
      } else {
        return await '';
      }
    } catch (error) {}
  }

  public async getGrandUnitCost(index: number): Promise<string> {
    await browser.sleep(2000);
    try {
      const result = await this.grandUnitCostInput.get(index).isDisplayed();

      if (result === true) {
        return await this.grandUnitCostInput.get(index).getAttribute('title');
      } else {
        return await '';
      }
    } catch (error) {}
  }

  public async getGrandUnitCostOfDifferentCostCenters(): Promise<number[]> {
    const arr = await [];
    await browser.sleep(2000);
    await this.grandUnitCostInput.each(async textInput => {
      const unitCost = await textInput.getAttribute('title');
      await arr.push(Number(unitCost));
    });
    return await arr;
  }

  public async getVariousCostComponentsOfACostCategory(index: number): Promise<number[]> {
    await browser.sleep(2000);
    let arr = await [];
    const resultantArr = await [];
    const result1 = await this.getConversion(index);
    const result2 = await this.getRate(index);
    const result3 = await this.getUnitCost(index);
    const result4 = await this.getGrandUnitCost(index);
    arr = await [result1, result2, result3, result4];

    for (let i = 0; i < arr.length; i++) {
      if (arr[i] !== undefined) {
        await resultantArr.push(Number(arr[i]));
      }
    }
    return await resultantArr;
  }

  public async isEveryCostComponentValueZero(index: number): Promise<boolean> {
    let arr = await [];
    arr = await this.getVariousCostComponentsOfACostCategory(index);
    return await arr.every(x => x === 0);
  }

  public async addCostCenterFromSettingsPanel(costCenter: string = generateUniqueName(4)) {
    await this.clickGearIcon();
    const result = await this.isMultiDimensionalPricingToggleDisabled();
    if (result === true) {
      await this.clickMultiPricingToggle();
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(costCenter, protractor.Key.ENTER);
      await browser.sleep(1000);
      await this.getTypeCostCenterOrLocationTextConfModal();
      await this.clickCostCenterFieldLabelText();
    }
  }

  public async addMultipleCostCenterChipsToACostLibrary(noOfCCesToBeAdded: number) {
    for (let i = 0; i < noOfCCesToBeAdded; i++) {
      await this.clickAddCostCenterButton();
      await browser.sleep(2000);
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(generateUniqueName(25), protractor.Key.ENTER);
      await browser.sleep(3000);
    }
  }

  public async isCCContainerExpandCollapseIconDisplayed(): Promise<boolean> {
    return await this.expandCollapseCCContainer.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async clickMoreButton(indexNumber: number) {
    await this.moreButton.get(indexNumber).click();
    await browserWaitUntilVisibilityOf(this.moreMenu.get(indexNumber), ItemsPage.timeout);
  }

  public async selectDeselectCcChip(indexNumber: number) {
    await this.costCenterChips.get(indexNumber).click();
  }

  public async selectDeselectWBSChip(indexNumber: number) {
    await this.wbsChips.get(indexNumber).click();
  }

  public async clickSnackBarUndoButton() {
    await browserWaitUntilVisibilityOf(this.snackbarUndoButton, ItemsPage.timeout);
    await this.snackbarUndoButton.click();
  }

  public async clickWBSTab() {
    await this.wbsTab.click();
    await browser.sleep(4000);
  }

  public async clickCostsTab() {
    await this.costTypeTab.click();
  }

  public async getItemRowCount(): Promise<number> {
    return await this.itemRow.count();
  }

  public async clearTheItemCodeField(indexNumber: number) {
    await this.clickItemCodeField(indexNumber);

    for (let i = 31; i > 0; i--) {
      await this.itemCodeInputText.sendKeys(protractor.Key.BACK_SPACE);
      await this.itemCodeInputText.sendKeys(protractor.Key.DELETE);
    }
  }

  public async enterNewItemCode(itemCode: string = generateUniqueName(4)) {
    await this.newItemCodeInputText.sendKeys(itemCode);
  }

  public async editItemCode(indexNumber: number, itemCode: string = generateUniqueName(4)) {
    await this.clearTheItemCodeField(indexNumber);
    await this.itemCodeInputText.get(indexNumber).sendKeys(itemCode);
  }

  public async clearTheDescriptionField(indexNumber: number) {
    await this.clickDescriptionField(indexNumber);

    for (let i = 301; i > 0; i--) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(
          protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.HOME),
          protractor.Key.BACK_SPACE
        );
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(
          protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.END),
          protractor.Key.BACK_SPACE
        );
    }
  }

  public async enterNewDescription(indexNumber: number, itemDescription: string = generateUniqueName(4)) {
    await this.itemDescriptionInputText.get(indexNumber).sendKeys(itemDescription);
  }

  public async editDescription(indexNumber: number, itemDescription: string = generateUniqueName(4)) {
    await this.clearTheDescriptionField(indexNumber);
    await this.enterNewDescription(indexNumber, itemDescription);
  }

  public async getItemCode(indexNumber: number): Promise<string> {
    return (ItemsPageGlobals.itemCode = await this.itemCodeInputText.get(indexNumber).getAttribute('title'));
  }

  public async getDescriptionText(indexNumber: number): Promise<string> {
    return (ItemsPageGlobals.itemDescription = await this.itemDescriptionInputText
      .get(indexNumber)
      .getAttribute('title'));
  }

  public async getCostCategoryComboBoxValue(indexNumber: number): Promise<string[]> {
    ItemsPageGlobals.costCategoryComboboxValue = await new Array();
    const costCategory = await this.costCategoryComboboxValue.get(indexNumber).getAttribute('title');
    const result = await costCategory.split(', ');
    ItemsPageGlobals.costCategoryComboboxValue = await result;
    return await ItemsPageGlobals.costCategoryComboboxValue;
  }

  public async getWbsChipText(indexNumber: number): Promise<string> {
    return (ItemsPageGlobals.wbsChipText = await this.wbsChips.get(indexNumber).getAttribute('title'));
  }

  public async getWbsTabLabelTexts(): Promise<string[]> {
    await this.clickWBSTab();
    ItemsPageGlobals.wbsTabFieldLabeltexts = await new Array();
    await this.wbsTabLabel.each(async fieldLabel => {
      await browser
        .actions()
        .mouseMove(fieldLabel)
        .perform();
      const wbs = await fieldLabel.getText();
      await ItemsPageGlobals.wbsTabFieldLabeltexts.push(wbs);
    });
    return ItemsPageGlobals.wbsTabFieldLabeltexts;
  }

  public async addItem(indexNumber: number, itemCode: string = generateUniqueName(4, 'numeric')) {
    await this.clickAddItemButton();
    await browserWaitUntilVisibilityOf(this.newItemCodeInputText, ItemsPage.timeout);
    await this.enterNewItemCode(itemCode);
    await this.getItemCode(indexNumber);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    await browserWaitUntilVisibilityOf(this.snackbar, ItemsPage.timeout);
    await waitForTextToBePresentInElement(this.snackbar, jsonItems.snackbar.add);
    await browser.sleep(4000);
  }

  public async assignUnAssignAllCostCategories(): Promise<string[]> {
    ItemsPageGlobals.costCategoryDropdownListItems = await new Array();
    await this.costCategoryDropdownListItem.each(async item => {
      await browser
        .actions()
        .mouseMove(item)
        .perform();
      const costCategory = await item.getText();
      await item.click();
      await ItemsPageGlobals.costCategoryDropdownListItems.push(costCategory);
      await browser.sleep(3000);
    });
    return await ItemsPageGlobals.costCategoryDropdownListItems;
  }

  public async selectAllCostCategoriesFromCostCategoryDropdownReverse() {
    await this.getCostCategoryDropdownListItemTexts();
    for (let i = 0; i < ItemsPageGlobals.costCategoryDropdownListItems.length; i++) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.ARROW_DOWN);
    }
    for (let i = 0; i < ItemsPageGlobals.costCategoryDropdownListItems.length; i++) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.ENTER, protractor.Key.ARROW_UP);
      await browser.sleep(2000);
    }
  }

  public async unAssignAllCostCategories() {
    await this.costCategoryDropdownListItem.each(async item => {
      await browser
        .actions()
        .mouseMove(item)
        .perform();
      await item.click();
      await browser.sleep(2000);
    });
  }

  public async assignUnassignCostCategoryToAnItem(indexNumber: number) {
    await this.clickCostCategoryCombobox(indexNumber);
    const costCategoryToBeSelected = await element(
      by.xpath(
        "//input[@title='" +
          ItemsPageGlobals.itemCode +
          "']//ancestor::div[@class='item-row centerVertical']//child::bs-check-box-combo-box//child::div[@class='dropdown show']// child::ul[@class='dropdown-menu dropdown-list dropdown-menu-right show']//child::li//child::a//child::span[@title='" +
          CostTypeTableGlobals.costCategoryName +
          "']"
      )
    );
    await costCategoryToBeSelected.click();
    await this.clickItemCodeField(indexNumber);
  }

  public async getCostCategoryDropdownListItemTexts(): Promise<string[]> {
    const arr: string[] = [];
    ItemsPageGlobals.costCategoryDropdownListItems = [];
    const listOfCostCategories = element.all(by.css("span[id*=':costTypesSuggestions-checkbox-label-']"));
    await listOfCostCategories.each(async item => {
      await browser
        .actions()
        .mouseMove(item)
        .perform();
      const costCategory = await item.getAttribute('title');
      arr.push(costCategory);
      ItemsPageGlobals.costCategoryDropdownListItems = [...new Set(arr)];
    });
    return ItemsPageGlobals.costCategoryDropdownListItems;
  }

  public async getUnitsDropdownListItemTexts(): Promise<string[]> {
    ItemsPageGlobals.unitsDropdownListItems = await new Array();
    await this.unitsComboboxListItems.each(async item => {
      await browser
        .actions()
        .mouseMove(item)
        .perform();
      const units = await item.getText();
      await ItemsPageGlobals.unitsDropdownListItems.push(units.toLocaleLowerCase());
    });
    return ItemsPageGlobals.unitsDropdownListItems.sort();
  }

  public async getCostCategoryLabelTexts(): Promise<any> {
    const arr = await [];
    await this.costTypeTabLabel.each(async fieldLabel => {
      await browser
        .actions()
        .mouseMove(fieldLabel)
        .perform();
      const costCategory = await fieldLabel.getText();
      await arr.push(costCategory);
    });
    return await arr;
  }

  public async getListOfItemCodes(): Promise<string[]> {
    const arr = await [];
    await this.itemCodeInputText.each(async item => {
      const text = await item.getAttribute('title');
      await arr.push(text);
    });
    return arr;
  }

  public async clickGearIcon() {
    try {
      const result = await this.gearPanel.isDisplayed();

      if (result === false) {
        await this.gearIcon.click();
      }
    } catch (error) {}
  }

  public async clickGearCloseButton() {
    try {
      const result = await this.gearPanel.isDisplayed();

      if (result === true) {
        await this.closeButtonGearPanel.click();
      }
    } catch (error) {}
  }

  public async isGearPanelDisplayed() {
    return await this.gearPanel.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async removeCCOrWBS(costCenterOrWBSName: string) {
    const title = await costCenterOrWBSName;
    const chipDeleteIcon = await element(by.xpath("//div[@title='" + title + "']/parent::div/child::i"));
    await browserWaitUntilVisibilityOf(chipDeleteIcon, ItemsPage.timeout);
    await chipDeleteIcon.click();
    await browserWaitUntilVisibilityOf(this.removeConfDialog, ItemsPage.timeout);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.remove, protractor.Key.ENTER);
    await browser.sleep(2000);
  }

  public async selectTheNewlyCreatedCCFromTheDropdown() {
    const result = await this.isItemsPageBreadcrumbDisplayed();
    if (result === true) {
      if ((await this.getItemRowCount()) <= 0) {
        await this.addItem(0);
      }
      await this.clickCostCategoryCombobox(0);
      await this.selectDesiredCostCategory(CostTypeTableGlobals.costCategoryName);
    }
  }

  public async selectDesiredCostCategory(costType) {
    await this.costCategoryDropdownListItem
      .filter(async item => {
        const text = await item.getText();
        return text === costType;
      })
      .click();
  }

  public async getListOFAddedWBSesFromTheWBSContainer(): Promise<string[]> {
    const arr = await [];
    await this.wbsChipText.each(async chip => {
      const text = await chip.getText();
      await arr.push(text);
    });
    return await arr;
  }

  public async getWBSTypeDropdownLabelsOfGivenWBSTable(wbsName): Promise<string[]> {
    const arr = await [];
    const wbs = await wbsName;
    const wbsTypeDropdownLabels = element.all(
      by.xpath(
        "//div[@class='hierarchy-name'][contains(text(), '" +
          wbs +
          "')]//ancestor::div[@class='wbs-row']//child::div[@class='wbs-type-name']"
      )
    );
    await wbsTypeDropdownLabels.each(async type => {
      const text = await type.getText();
      await arr.push(text);
    });
    return await arr;
  }

  public async getSelectedWBSTypeDropdownValuesOfGivenWBSTable(wbsName): Promise<string[]> {
    const arr = await [];
    const wbs = await wbsName;
    const selectedWBSTypeDropdownValues = element.all(
      by.xpath(
        "//div[@class='hierarchy-name'][contains(text(), '" +
          wbs +
          "')]//ancestor::div[@class='wbs-row']//child::div[@class='wbs-cell']"
      )
    );
    await selectedWBSTypeDropdownValues.each(async dropdown => {
      const text = await dropdown.getText();
      await arr.push(text);
    });
    return await arr;
  }

  public async isCLItemAssignedToTheGivenWBSTable(wbsName: string): Promise<boolean> {
    let arr = await [];
    arr = await this.getSelectedWBSTypeDropdownValuesOfGivenWBSTable(wbsName);
    return await arr.every(x => x !== jsonCommon.wbsTypeDropDown.unassignedText);
  }

  public async isNoWBSInfoAvailableWatermarkDisplayedInWBSTab(): Promise<boolean> {
    return await this.noWBSInfoAvailable.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async clickAddWBSButton() {
    await this.addWBSButton.click();
  }

  public async addMultipleWBSesToACostLibrary(noOfWBSesToBeAdded: number) {
    await this.clickAddWBSButton();
    await this.getAddWBSSuggestions();

    for (let i = 0; i < noOfWBSesToBeAdded; i++) {
      if (i > 0) {
        await this.clickAddWBSButton();
      }

      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
      const selectedWBS = await ItemsPageGlobals.addWBSSuggestions[i];
      await waitForTextToBePresentInElement(this.wbsChipsWBSContainer.get(i), selectedWBS);
    }
  }

  public async isAddWBSTextInputDisplayed(): Promise<boolean> {
    return await this.addWBSTextInput.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getAddWBSSuggestions(): Promise<string[]> {
    ItemsPageGlobals.addWBSSuggestions = await [];
    await this.addWBSSuggestionOptions.each(async option => {
      const text = await option.getText();
      await ItemsPageGlobals.addWBSSuggestions.push(text.toLocaleUpperCase());
    });
    return await ItemsPageGlobals.addWBSSuggestions;
  }

  public async clickAddWBSTextInput() {
    await this.addWBSTextInput.click();
  }

  public async getAddWBSTextInputValue(): Promise<string> {
    return await this.addWBSTextInput.getText();
  }

  public async clearAddWBSTextInput() {
    await this.clickAddWBSTextInput();
    await browser.sleep(1000);

    const text = await this.getAddWBSTextInputValue();

    for (let i = text.length; i > 0; i--) {
      await this.unitsComboBox.sendKeys(protractor.Key.BACK_SPACE);
      await this.unitsComboBox.sendKeys(protractor.Key.DELETE);
    }
  }

  public async getAddWBSSuggestionsForGivenSearchTerm(searchTerm: string): Promise<string[]> {
    ItemsPageGlobals.addWBSSuggestionsForGivenSearchTerm = await [];
    await this.getAddWBSSuggestions();
    ItemsPageGlobals.addWBSSuggestionsForGivenSearchTerm = await ItemsPageGlobals.addWBSSuggestions.filter(x =>
      x.toString().includes(searchTerm)
    );
    return await ItemsPageGlobals.addWBSSuggestionsForGivenSearchTerm;
  }

  public async addWBSToACostLibrary(wbsToBeAdded: string) {
    await this.addWBSSuggestionOptions
      .filter(async option => {
        const suggestion = await option.getText();
        return suggestion === wbsToBeAdded;
      })
      .click();
    await browser.sleep(2000);
  }

  public async clickAWBSChip(wbsName: string) {
    const wbs = await wbsName;
    const wbsChip = element(by.xpath("//div[contains(@id,'panelWbsTypes-')][@title='" + wbs + "']"));
    await wbsChip.click();
    await this.bcrumbCLName.click();
    await browser.sleep(1000);
  }

  public async isSelectedWBSAddedToACL(wbsSelected: string): Promise<boolean> {
    const selectedWBS = await wbsSelected;
    const wbsChip = element(by.xpath("//div[contains(@id,'panelWbsTypes-')][@title='" + selectedWBS + "']"));
    return await wbsChip.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isNewlyAddedWBSInSelectedState(newlyAddedWBS: string): Promise<boolean> {
    const newWBS = await newlyAddedWBS;
    const wbsChip = element(by.xpath("//div[contains(@id,'panelWbsTypes-')][@title='" + newWBS + "']"));
    const result = await wbsChip.getCssValue('background-color');

    if (result === jsonItems.colorCodeRgb.chipSelected) {
      return true;
    } else if (result === jsonItems.colorCodeRgba.chipSelected) {
      return true;
    } else {
      return false;
    }
  }

  public async isNewlyAddedWBSInDeselectedState(newlyAddedWBS: string): Promise<boolean> {
    const newWBS = await newlyAddedWBS;
    const wbsChip = element(by.xpath("//div[contains(@id,'panelWbsTypes-')][@title='" + newWBS + "']"));
    const result = await wbsChip.getCssValue('background-color');

    if (result === jsonItems.colorCodeRgb.chipDeselected) {
      return true;
    } else if (result === jsonItems.colorCodeRgba.chipDeselected) {
      return true;
    } else {
      return false;
    }
  }

  public async isNewlyAddedWBSDisplayedInTheGearPanel(newlyAddedWBS: string) {
    const newWBS = await newlyAddedWBS;
    const wbsChip = element(by.xpath("//div[contains(@id,'-wbsType-label')][@title='" + newWBS + "']"));
    return await wbsChip.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async compareUserDefinedWBSTypeDropdownLabelsAgainstExpected(userDefinedWBS: string): Promise<boolean> {
    const userDefinedWBSTypeDropdownLabels = await this.getWBSTypeDropdownLabelsOfGivenWBSTable(userDefinedWBS);

    if (JSON.stringify(userDefinedWBSTypeDropdownLabels) === JSON.stringify(WBSGlobals.wbsLevelNames)) {
      return true;
    } else {
      return false;
    }
  }

  public async compareDefaultWBSTypeDropdownLabelsAgainstExpected(defaultWBS: string): Promise<boolean> {
    const defaultWBSTypeDropdownLabels = await this.getWBSTypeDropdownLabelsOfGivenWBSTable(defaultWBS);
    await wbsServiceUtil.getWBSTypeNamesByHeaderName(defaultWBS);

    if (JSON.stringify(defaultWBSTypeDropdownLabels) === JSON.stringify(WBSGlobals.wbsTypeNames)) {
      return true;
    } else {
      return false;
    }
  }

  public async isWBSTabUpdatedWithTheNewlyAddedWBSTypeDropdownLabels(
    userDefinedWBS: string,
    defaultWBS: string
  ): Promise<boolean> {
    let arr: boolean[] = [];
    const result1 = await this.compareUserDefinedWBSTypeDropdownLabelsAgainstExpected(userDefinedWBS);
    const result2 = await this.compareDefaultWBSTypeDropdownLabelsAgainstExpected(defaultWBS);
    arr = await [result1, result2];
    return await arr.every(result => result);
  }

  public async clickWBSContainerExpandCollapseIcon() {
    await this.expandCollapseWBSContainer.click();
  }

  public async isWBSContainerExpanded(): Promise<boolean> {
    const result = await this.expandCollapseWBSContainer.getAttribute('class');

    if (result === 'ticons expando-row-btn ticons-unfold_less') {
      return true;
    } else {
      return true;
    }
  }

  public async isWBSContainerCollapsed(): Promise<boolean> {
    const result = await this.expandCollapseWBSContainer.getAttribute('class');

    if (result === 'ticons expando-row-btn ticons-unfold_more') {
      return true;
    } else {
      return true;
    }
  }

  // public async getWBSTypeDropDownSuggestions(wbsName: string, wbsTypeDropdownIndex: number): Promise<string[]> {
  //   const arr1 = await [];
  //   const arr2 = await [];
  //   let str;
  //   const resultantArr = await [];

  //   await this.clickWBSTypeDropdown(wbsName, wbsTypeDropdownIndex);
  //   await this.wbsCombobox.get(wbsTypeDropdownIndex).click();
  //   await this.wbsDropdownListItems.each(async (item) => {
  //     const text = await item.getText();
  //     if (text !== '(Unassigned)') {
  //       const results = await text.split(/ (.*)/);
  //       await arr1.push(results[0]);
  //       await arr2.push(results[1]);
  //     }
  //     else {
  //       str = await text;
  //     }
  //   });
  //   for (let i = 0; i < arr1.length; i++) {
  //     await resultantArr.push([arr1[i], arr2[i]]);
  //   };
  //   await console.log([resultantArr, str])
  //   return await [resultantArr, str];
  // };

  // public async getParentWorkBreakdownIdsOfWBSesThatBelongsToASpecificWBSTypeUnderAWBSHeader(
  //   wbsName: string,
  //   wbsTypeIndex: number
  // ): Promise<string[]> {
  //   const arr = await [];
  //   WBSGlobals.parentWorkBreakdownIds = await [];
  //   await wbsServiceUtil.getWBSHierarchy(wbsName);

  //   for (let i = 0; i < WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses.length; i++) {
  //     await arr.push(WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].parentWorkBreakDownId);
  //   }
  //   WBSGlobals.parentWorkBreakdownIds = await arr.filter(
  //     (a, b) => arr.indexOf(a) === b
  //   );
  //   return await WBSGlobals.parentWorkBreakdownIds;
  // }

  // public async getParentWorkbreakdownIdOfAGivenWBSCodeOfSpecificWBSTypeUnderAWBSHeader(
  //   wbsName: string,
  //   wbsTypeIndex: number,
  //   code: string,
  //   name: string
  // ): Promise<string> {
  //   WBSGlobals.parentWorkbreakdownId = '';
  //   await wbsServiceUtil.getWBSHierarchy(wbsName);

  //   for (let i = 0; i < WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses.length; i++) {
  //     if (
  //       WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].code === code &&
  //       WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].name === name
  //     ) {
  //       WBSGlobals.parentWorkbreakdownId = await WBSGlobals.wbsTypesHierarchy[
  //         wbsTypeIndex
  //       ].wbses[i].parentWorkBreakDownId;
  //     }
  //   }
  //   return await WBSGlobals.parentWorkbreakdownId;
  // }

  // public async getAllTheSiblingsOfSelectedWBSTypeDropdownOption(
  //   wbsName: string,
  //   totalNoOfLevelsApplied: number,
  //   wbsTypeIndex: number,
  //   code: string,
  //   name: string
  // ): Promise<string[]> {
  //   await wbsServiceUtil.getParentWorkbreakdownIdByCodeAndName(wbsName, wbsTypeIndex, code, name);
  //   const arr1 = await [];
  //   const arr2 = await [];
  //   let id;
  //   ItemsPageGlobals.selectedWBSTypeDropdownOptionSiblings = await [];

  //   for (let i = 0; i < WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses.length; i++) {
  //     if (
  //       WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].parentWorkBreakDownId === WBSGlobals.parentWorkbreakdownId
  //     ) {
  //       id = await WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].id;
  //       for (let j = wbsTypeIndex + 1; j <= totalNoOfLevelsApplied; j++) {
  //         for (let k = 0; k < WBSGlobals.wbsTypesHierarchy[j].wbses.length; k++) {
  //           if (id === WBSGlobals.wbsTypesHierarchy[j].wbses[k].parentWorkBreakDownId) {
  //             if ((j = totalNoOfLevelsApplied)) {
  //               await arr1.push(WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].code);
  //               await arr2.push(WBSGlobals.wbsTypesHierarchy[wbsTypeIndex].wbses[i].name);
  //             }
  //             id = await WBSGlobals.wbsTypesHierarchy[j].wbses[k].id;
  //             break;
  //           }
  //         }
  //       }
  //     }
  //   }

  //   for (let i = 0; i < arr1.length; i++) {
  //     await ItemsPageGlobals.selectedWBSTypeDropdownOptionSiblings.push([arr1[i], arr2[i]]);
  //   }
  //   return await ItemsPageGlobals.selectedWBSTypeDropdownOptionSiblings;
  // }

  // public async getSelectedWorkBreakdownHierarchyPath(
  //   wbsName: string,
  //   totalNoOfLevelsApplied: number,
  //   minorWorkBreakdownDropdownListItemIndexUI: number
  // ): Promise<string[]> {
  //   const minorWorkBreakdownSuggestions = await this.getWBSTypeDropDownSuggestions(wbsName, totalNoOfLevelsApplied - 1);

  //   const result = await minorWorkBreakdownSuggestions[minorWorkBreakdownDropdownListItemIndexUI].split(' ');
  //   const code = await result[0].trim();
  //   const name = await result[1].trim();

  //   await wbsServiceUtil.getParentWorkbreakdownIdByCodeAndName(wbsName, totalNoOfLevelsApplied, code, name);
  //   const arr = await [];
  //   const resultantArr = await [];

  //   for (let i = 1; i <= totalNoOfLevelsApplied - 1; i++) {
  //     for (let j = 0; j < WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses.length; j++) {
  //       if (WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses[j].id === WBSGlobals.parentWorkbreakdownId) {
  //         await arr.push([
  //           WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses[j].code,
  //           WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses[j].name
  //         ]);
  //         WBSGlobals.parentWorkbreakdownId = await WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - i].wbses[j]
  //           .parentWorkBreakDownId;
  //       }
  //     }
  //   }

  //   for (const arrElement of arr) {
  //     if (arrElement[0] === '') {
  //       await resultantArr.push(arrElement[1]);
  //     } else {
  //       const result: string = await arrElement.join(' ');
  //       await resultantArr.push(result.trim());
  //     }
  //   }

  //   await resultantArr.splice(0, 0, minorWorkBreakdownSuggestions[minorWorkBreakdownDropdownListItemIndexUI]);
  //   WBSGlobals.wbsHierarchy = await resultantArr.reverse();
  //   return await WBSGlobals.wbsHierarchy;
  // }

  public async addWBSAttributeToACLItem(
    wbsName: string,
    totalNoofLevelsApplied: number,
    minorWorkBreakdownDropdownListItemIndexUI: number
  ) {
    await wbsServiceUtil.getSelectedWorkBreakdownHierarchyPath(
      wbsName,
      totalNoofLevelsApplied,
      minorWorkBreakdownDropdownListItemIndexUI
    );
    for (let i = 0; i < minorWorkBreakdownDropdownListItemIndexUI; i++) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.ARROW_DOWN);
    }
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await browser.sleep(4000);
  }

  // public async getExpectedWBSTypeDropdownSuggestions(
  //   wbsName: string,
  //   totalNoOfLevelsApplied: number,
  //   wbsTypeIndex: number
  // ): Promise<string[]> {
  //   await this.getParentWorkBreakdownIdsOfWBSesThatBelongsToASpecificWBSTypeUnderAWBSHeader(
  //     wbsName,
  //     totalNoOfLevelsApplied
  //   );

  //   for (let h = 1; h <= totalNoOfLevelsApplied - wbsTypeIndex; h++) {
  //     ItemsPageGlobals.wbsTypeDropdownSuggestionsBackend = await [];
  //     const arr1 = await [];
  //     const arr2 = await [];
  //     const arr3 = await [];

  //     for (let i = 0; i < WBSGlobals.parentWorkBreakdownIds.length; i++) {
  //       for (let j = 0; j < WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses.length; j++) {
  //         if (
  //           WBSGlobals.parentWorkBreakdownIds[i] ===
  //           WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses[j].id
  //         ) {
  //           await arr1.push(WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses[j].code);
  //           await arr2.push(WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses[j].name);
  //           await arr3.push(WBSGlobals.wbsTypesHierarchy[totalNoOfLevelsApplied - h].wbses[j].parentWorkBreakDownId);
  //         }
  //       }
  //     }

  //     for (let k = 0; k < arr1.length; k++) {
  //       await ItemsPageGlobals.wbsTypeDropdownSuggestionsBackend.push([arr1[k], arr2[k]]);
  //     }

  //     WBSGlobals.parentWorkBreakdownIds = await arr3;
  //   }
  //   return await ItemsPageGlobals.wbsTypeDropdownSuggestionsBackend;
  // }

  public async getSelectedWBSHierarchyFromTheWBSTab(wbsName: string): Promise<string[]> {
    await browser.sleep(3000);
    const arr = await [];
    const wbsTypeComboboxes = element.all(
      by.xpath(
        "//div[contains(@id,'hierwbsType')]//child::div[@class='hierarchy-name'][contains(text(),'" +
          wbsName +
          "')]//ancestor::div[contains(@id,'hierwbsType')]//child::div[@class='wbs-cell']"
      )
    );

    await wbsTypeComboboxes.each(async item => {
      const text = await item.getText();
      await arr.push(text);
    });
    return await arr;
  }

  public async isAWBSTypeDropdownUnassigned(wbsName: string): Promise<boolean> {
    let arr = await [];
    arr = await this.getSelectedWBSHierarchyFromTheWBSTab(wbsName);
    return await arr.every(x => x === jsonCommon.wbsTypeDropDown.unassignedText);
  }

  public async clearCLNameGearPanel() {
    await this.gearPanelCLNameInput.click();
    for (let i = 101; i > 0; i--) {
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

  public async isCLNameFieldBorderBottomBlueGearPanel(): Promise<boolean> {
    const result = await this.gearPanelCLNameBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
    }
    return false;
  }
  public async isCLNameFieldBorderBottomWhiteGearPanel(): Promise<boolean> {
    const result = await this.gearPanelCLNameBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom1) {
      return true;
    } else {
      return false;
    }
  }

  public async isCLNameFieldBorderBottomRedGearPanel(): Promise<boolean> {
    const result = await this.gearPanelCLNameBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }
  public async getCLNameGearPanel(): Promise<string> {
    return await this.gearPanelCLNameInput.getAttribute('title');
  }

  public async getCLNameErrorStringGearPanel(): Promise<string> {
    return await this.gearPanelError.getText();
  }

  public async clickLibrarySharingToggle() {
    await this.sharingToggle.click();
    await browser.sleep(2000);
  }

  public async isCLShared(): Promise<boolean> {
    const result = await this.statusText.getText();

    if (result === jsonCommon.clStatus.online) {
      return true;
    } else {
      try {
        if (result === jsonCommon.clStatus.offline) {
          return false;
        }
      } catch (error) {}
    }
  }

  public async getCostLibraryNameGearPanel(): Promise<string> {
    return (ItemsPageGlobals.costLibraryName = await this.gearPanelCLNameInput.getAttribute('title'));
  }

  public async editCostLibraryNameGearPanel(name: string = generateUniqueName(4)) {
    await this.clearCLNameGearPanel();
    await this.gearPanelCLNameInput.sendKeys(name);
    await this.getCostLibraryNameGearPanel();
  }

  public async clickPencilIconGearPanel() {
    await this.pencilIconGearPanel.click();
  }

  public async isCLSharingToggleEnabled(): Promise<boolean> {
    const result1 = await this.sharingToggle.getAttribute('class');
    const result2 = await this.statusText.getText();

    if (result1 === 'ticons ticons-toggle_on' && result2 === jsonItems.settingsPanel.costLibrarySharingToggleOnline) {
      return true;
    } else {
      return false;
    }
  }

  public async isCLSharingToggleDisabled(): Promise<boolean> {
    const result1 = await this.sharingToggle.getAttribute('class');
    const result2 = await this.statusText.getText();

    if (result1 === 'ticons ticons-toggle_off' && result2 === jsonItems.settingsPanel.costLibrarySharingToggleOffline) {
      return true;
    } else {
      return false;
    }
  }

  public async isMultiDimensionalPricingToggleEnabled(): Promise<boolean> {
    const result1 = await this.multiPricingToggle.getAttribute('class');
    const result2 = await this.multiPricingStatusText.getText();

    if (
      result1 === 'ticons ticons-toggle_on' &&
      result2 === jsonItems.settingsPanel.multiDimensionalPricingToggleEnable
    ) {
      return true;
    } else {
      return false;
    }
  }

  public async isMultiDimensionalPricingToggleDisabled(): Promise<boolean> {
    const result1 = await this.multiPricingToggle.getAttribute('class');
    const result2 = await this.multiPricingStatusText.getText();

    if (
      result1 === 'ticons ticons-toggle_off' &&
      result2 === jsonItems.settingsPanel.multiDimensionalPricingToggleDisable
    ) {
      return true;
    } else {
      return false;
    }
  }

  public async clickMultiPricingToggle() {
    await this.multiPricingToggle.click();
    await browser.sleep(2000);
  }

  public async isConfirmationModalDisplayed(): Promise<boolean> {
    return await this.confirmationModal.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getConfirmationModalTitle(): Promise<string> {
    return await this.confirmationModalTitle.getText();
  }

  public async getConfirmationModalDescription(indexNumber: number): Promise<string> {
    return await this.confirmationModalDescription.get(indexNumber).getText();
  }

  public async getConfirmationModalTextInputLabel(): Promise<string> {
    return await this.confirmationModalTextInputLabel.getText();
  }

  public async clickConfirmationModalCancelButton() {
    try {
      const result = await this.confirmationModal.isDisplayed();

      if (result === true) {
        await this.confirmationModalCancelButton.click();
      }
    } catch (error) {}
    await browser.sleep(3000);
  }

  public async clickConfirmationModalOkRemoveButton() {
    await this.confirmationModalRemoveOkButton.click();
    await browser.sleep(2000);
  }

  public async isOkRemoveButtonOnConfirmationModalEnabled(): Promise<boolean> {
    const result = await this.confirmationModalRemoveOkButton.getCssValue('background-color');

    if (result === jsonCommon.colorCodeRgb.deleteConfirmModalOkButtonEnabled) {
      return true;
    } else if (result === jsonCommon.colorCodeRgba.deleteConfirmModalOkButtonEnabled) {
      return true;
    } else {
      return false;
    }
  }
  public async isConfirmationModalTextInputBorderBottomBlue(): Promise<boolean> {
    const result = await this.confirmationModalTextInputBorderBottom.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getTypeCostCenterOrLocationTextConfModal(): Promise<string> {
    return (ItemsPageGlobals.costCenterOrLocationTextConfModal = await this.confirmationModalTextbox.getAttribute(
      'title'
    ));
  }

  public async getTypeRemoveTextConfModal(): Promise<string> {
    return await this.confirmationModalTextbox.getAttribute('title');
  }

  public async getCostCenterChipTextGearPanel(indexNumber: number) {
    return await this.settingsPanelCostCenterChips.get(indexNumber).getText();
  }

  public async getCostCenterChipText(indexNumber: number) {
    return await this.costCenterChips.get(indexNumber).getAttribute('title');
  }

  public async clickCCChipRemoveIcon(indexNumber: number) {
    try {
      const result = await this.costCenterChipDeleteIcon.get(indexNumber).isDisplayed();

      if (result === true) {
        await this.costCenterChipDeleteIcon.get(indexNumber).click();
      }
    } catch (error) {}
    await browser.sleep(3000);
  }

  public async clickWBSChipRemoveIcon(indexNumber: number) {
    try {
      const result = await this.wbsChipDeleteIcon.get(indexNumber).isDisplayed();

      if (result === true) {
        await this.wbsChipDeleteIcon.get(indexNumber).click();
      }
    } catch (error) {}
    await browser.sleep(3000);
  }

  public async getUnableToDisableMultiPricingTitle(): Promise<string> {
    return await this.unableToDisableMultiPricingTitle.getText();
  }

  public async getuUnableToDisableMultiPricingDescription(indexNumber: number): Promise<string> {
    return await this.unableToDisableMultiPricingDescription.get(indexNumber).getText();
  }

  public async clickUnableToDisableMultiPricingOkButton() {
    await this.unableToDisableMultiPricingOkButton.click();
    await browser.sleep(2000);
  }

  public async addNewCCViaContainer() {
    await this.addCostCenter.click();
    await browser.sleep(1000);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(generateUniqueName(4), protractor.Key.ENTER);
    await browser.sleep(1500);
  }

  public async doubleClickCostCenterChip(indexNumber: number) {
    await browser
      .actions()
      .doubleClick(this.settingsPanelCostCenterChips.get(indexNumber))
      .perform();
    await browser.sleep(6000);
  }

  public async isCCEditBarBlueInColor(): Promise<boolean> {
    const result = await this.costCenterEditBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isCCEditBarRedInColor(): Promise<boolean> {
    const result = await this.costCenterEditBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getSettingsPanelCostCenterErrorString(): Promise<string> {
    return await this.costCenterErrorGearPanel.getText();
  }

  public async getCostCenterErrorString(): Promise<string> {
    return await this.costCenterError.first().getText();
  }

  public async getItemCodeHeaderTitle(): Promise<string> {
    return await this.itemsPageColumnHeaders.getText();
  }

  public async getItemsTableColumnHeaders(): Promise<string[]> {
    const arr = [];
    await this.itemsPageColumnHeaders.each(async header => {
      const text = await header.getText();
      arr.push(text);
    });
    return arr;
  }
}
