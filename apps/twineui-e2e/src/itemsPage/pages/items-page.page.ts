import { element, by, protractor, browser } from "protractor";
import { ItemsPageGlobals } from "../../globals/items-page-global";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const jsonCommon = require('../../common/testData/data.json');
const jsonItems = require('../../itemsPage/testData/data.json');

export class ItemsPage {
  static timeout = 60000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbCLName = element(by.id("bcrumb1"));
  gearIcon = element(by.id("settingsButton"));
  addItemButton = element(by.id("add-itemButton"));
  addItemButtonText = element(by.css("button[id='add-itemButton'] > span"));
  itemCodeBar = element.all(by.css("div[id*='codeBar']"));
  itemCodeInputText = element.all(by.css("input[id*=':code']"));
  itemRow = element.all(by.css("div[class='item-row centerVertical']"));
  newItemRow = element(by.id("ircundefinedexp"));
  itemCodeError = element(by.id("item::codeError"));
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
  formulaComboBox = element.all(by.id("item::formulaIdSel"));
  wbsChips = element.all(by.css("chip > div[id*='panelWbsTypes-']"));
  wbsTab = element.all(by.css("div[id*='-tab2']"));
  wbsTabLabel = element.all(by.css("div[class='hierarchy-name']"));
  // wbsChips = element.all(by.css("div[id*='panelWbsTypes'][class='chip-text useEllipses']"));
  // gearIcon = element(by.id("settingsButton"));
  removeConfDialog = element(by.id("dialog-bs-confirm"));
  costCenterChips = element.all(by.css("chip > div[id*='panelCostCenters-']"));
  costTypeTab = element.all(by.css("div[id*='-tab1']"));
  costFieldPlaceholder1 = element.all(by.css("div[class='nocost-text']")).get(0);

  public async getBreadCrumbCLNameText(): Promise<string> {
    return await this.bcrumbCLName.getText();
  };

  public async clickBreadCrumb(): Promise<void> {
    await this.breadcrumb.click();
    await browser.sleep(2000);
  };

  public async isItemRowExpanded(indexNumber): Promise<boolean> {
    let result = await this.expandCollapseIcon.get(indexNumber).getAttribute("class");

    if (result === "ticons ticons-chevron_down") {
      return true;
    }
    else {
      return false;
    };
  };

  public async isItemRowCollapsed(indexNumber): Promise<boolean> {
    let result = await this.expandCollapseIcon.get(indexNumber).getAttribute("class");

    if (result === "ticons ticons-chevron_right") {
      return true;
    }
    else {
      return false;
    };
  };

  public async clickExpandCollapseIcon(indexNumber): Promise<void> {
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

  public async isItemRowDisplayed(): Promise<boolean> {
    return await this.itemRow.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isCostsTabPlaceholderDisplayed(): Promise<boolean> {
    return await this.costFieldPlaceholder1.isDisplayed().then(() => {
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

  public async isMoreMenuDisplayed(indexNumber: number): Promise<boolean> {
    return await this.moreMenu.get(indexNumber).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  // public async getDropDownListItemTextOfNewlyAddedItemRow(): Promise<string> {
  //   return await this.moreButtonDropDownListItems.first().getText();
  // };

  public async getMoreMenuOptions(): Promise<any> {
    return await this.moreMenuOptions.getText();
  };


  // public async retrieveAddItemButtonText(): Promise<any> {
  //   await this.addItemButton.getText().then(async (text) => {
  //     const retrievedText = await text;
  //     const a = await retrievedText.split('+');
  //     await console.log(a);
  //     const b = await a[1];
  //     return b;
  //   })
  // }

  public async isItemCodeFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    let result = await this.itemCodeBar.get(indexNumber).getCssValue("border-bottom-color");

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
    let result = await this.itemCodeBar.get(indexNumber).getCssValue("border-bottom-color");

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
    let result = await this.itemDescriptionBar.get(indexNumber).getCssValue("border-bottom-color");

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
    let result = await this.itemDescriptionBar.get(indexNumber).getCssValue("border-bottom-color");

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


  public async isCostsTabSelected(indexNumber: number): Promise<boolean> {
    let result = await this.costTypeTab.get(indexNumber).getCssValue("border-bottom-color");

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
    let result = await this.addItemButton.getCssValue("background-color");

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

  public async isChipInSelectedState(indexNumber: number): Promise<boolean> {
    let result = await this.costCenterChips.get(indexNumber).getCssValue("background-color");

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

  public async isChipInUnSelectedState(indexNumber: number): Promise<boolean> {
    let result = await this.costCenterChips.get(indexNumber).getCssValue("background-color");

    if (result === jsonItems.colorCodeRgb.chipUnselected) {
      return true;
    }

    else if (result === jsonItems.colorCodeRgba.chipUnselected) {
      return true;
    }

    else {
      return false;
    }
  };


  public async compareDuplicateDescriptionValue(indexNumber1: number, indexNumber2: number): Promise<boolean> {
    let result1 = this.itemDescriptionInputText.get(indexNumber1).getAttribute("title");
    console.log(result1);
    let result2 = this.itemDescriptionInputText.get(indexNumber2).getAttribute("title");
    console.log(result2);

    if (result1 === result2) {
      return true
    }

    else {
      return false;
    }
  }

  public async compareDuplicateUnitsValue(indexNumber1: number, indexNumber2: number): Promise<boolean> {
    let result1 = this.unitsComboBox.get(indexNumber1).getAttribute("title");
    let result2 = this.unitsComboBox.get(indexNumber2).getAttribute("title");

    if (result1 === result2) {
      return true
    }

    else {
      return false;
    }
  }

  public async compareDuplicateCCValue(indexNumber1: number, indexNumber2: number): Promise<boolean> {
    let result1 = this.costCategoryComboboxValue.get(indexNumber1).getAttribute("title");
    let result2 = this.costCategoryComboboxValue.get(indexNumber2).getAttribute("title");

    if (result1 === result2) {
      return true
    }

    else {
      return false;
    }
  }

  public async isDescriptionFieldEnabled(): Promise<boolean> {
    let results: boolean[] = [];
    await this.itemDescriptionInputText.each(async (descriptionInputField) => {
      let result = await descriptionInputField.isEnabled();
      results.push(result);
    });
    return results.every(result => (result === true));
  };

  public async isUnitsDropboxFieldEnabled(): Promise<boolean> {
    let results: boolean[] = [];
    await this.unitsComboBox.each(async (unitsField) => {
      let result = await unitsField.isEnabled();
      results.push(result);
    });
    return results.every(result => (result === true));
  };

  public async isFormulaDropboxFieldEnabled(): Promise<boolean> {
    let results: boolean[] = [];
    await this.formulaComboBox.each(async (formulaField) => {
      let result = await formulaField.isEnabled();
      results.push(result);
    });
    return results.every(result => (result === true));
  };

  public async isCostCategoryFieldEnabled(): Promise<boolean> {
    let results: boolean[] = [];
    await this.costCategoryCombobox.each(async (ccField) => {
      let result = await ccField.isEnabled();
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
    await this.getItemCode(0);
    if (ItemsPageGlobals.itemCode.length === 301) {
      return true;
    }

    else {
      return false;
    }
  };

  public async clickAddItemButton(): Promise<void> {
    await this.addItemButton.click();
    await browserWaitUntilVisibilityOf(this.newItemRow, ItemsPage.timeout);
  };

  public async clickItemCodeField(indexNumber: number): Promise<void> {
    await this.itemCodeInputText.get(indexNumber).click();
  };

  public async clickDescriptionField(indexNumber: number): Promise<any> {
    await this.itemDescriptionInputText.get(indexNumber).click();
  };

  public async clickCostCategoryCombobox(indexNumber: number): Promise<void> {
    await this.costCategoryCombobox.get(indexNumber).click();
  };

  public async clickUnitsCombobox(indexNumber: number): Promise<void> {
    await this.unitsComboBox.get(indexNumber).click();
  };

  public async clickUnitsExpandIcon(indexNumber: number): Promise<void> {
    await this.unitsComboboxDropdownIcon.get(indexNumber).click();
  };

  public async assignUnassignACostCategory(indexNumber: number): Promise<void> {
    await this.costCategoryDropdownListItem.get(indexNumber).click();
  };

  public async assignAnUnit(indexNumber: number): Promise<void> {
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

  // public async clickMoreDelete(indexNumber: number): Promise<void> {
  //   await this.clickMoreButton(indexNumber);
  //   let moreMenuOptions = await this.moreMenuOptions.getText();
  //   await this.deleteOption.get(indexNumber).click();
  //   if (moreMenuOptions === jsonItems.dropDownMenu.moreMenuItems) {
  //     try {
  //       await waitForTextToBePresentInElement(this.snackbarText, jsonItems.expectedText.deleteSnackBarText);
  //     } catch (error) {

  //     }
  //   }
  // };

  public async clickMoreDelete(indexNumber: number): Promise<void> {
    await this.clickMoreButton(indexNumber);
    await this.deleteOption.get(indexNumber).click();
    await browserWaitUntilVisibilityOf(this.snackbar, ItemsPage.timeout);
    await waitForTextToBePresentInElement(this.snackbar, jsonItems.expectedText.deleteSnackBarText);
  };

  public async clickMoreDuplicate(indexNumber: number): Promise<void> {
    await this.clickMoreButton(indexNumber);
    await this.duplicateOption.get(indexNumber).click();
  };

  public async getAddItemButtonText(): Promise<string> {
    return await this.addItemButtonText.getText();
  };

  public async clickMoreButton(indexNumber: number): Promise<void> {
    await this.moreButton.get(indexNumber).click();
    await browserWaitUntilVisibilityOf(this.moreMenu.get(indexNumber), ItemsPage.timeout);
  };

  public async selectUnselectCcChip(indexNumber: number): Promise<void> {
    await this.costCenterChips.get(indexNumber).click();
  };

  public async clickSnackBarUndoButton(): Promise<void> {
    await browserWaitUntilVisibilityOf(this.snackbarUndoButton, ItemsPage.timeout);
    await this.snackbarUndoButton.click();
  };

  public async clickWbsTab(indexNumber: number): Promise<void> {
    await this.wbsTab.get(indexNumber).click();
  };

  public async clickCostsTab(indexNumber: number): Promise<void> {
    await this.costTypeTab.get(indexNumber).click();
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

  public async enterNewItemCode(indexNumber: number, itemCode: string = generateUniqueName()) {
    await this.clearTheItemCodeField(indexNumber);
    await this.itemCodeInputText.sendKeys(itemCode);
  };


  public async clearTheDescriptionField(indexNumber: number) {
    await this.clickDescriptionField(indexNumber);

    for (let i = 301; i > 0; i--) {
      await this.itemDescriptionInputText.sendKeys(protractor.Key.BACK_SPACE);
      await this.itemDescriptionInputText.sendKeys(protractor.Key.DELETE);
    }
  };

  public async enterNewDescription(indexNumber: number, itemDescription: string = generateUniqueName()) {
    await this.clearTheDescriptionField(indexNumber);
    await this.itemDescriptionInputText.sendKeys(itemDescription);
  };

  public async getItemCode(indexNumber: number): Promise<string> {
    return ItemsPageGlobals.itemCode = await this.itemCodeInputText.get(indexNumber).getAttribute("title");
  };

  public async getDescriptionText(indexNumber: number): Promise<string> {
    return ItemsPageGlobals.itemDescription = await this.itemDescriptionInputText.get(indexNumber).getAttribute("title");
  };

  // public async getCostCategoryDropdownListItemText(): Promise<void> {
  //   this.costCategoryComboboxValue.first().getText().then((costLabel) => {
  //     ItemsPageGlobals.costTypeTabLabel = costLabel;
  //   })
  // };

  public async getCostCategoryComboBoxValue(indexNumber: number): Promise<string[]> {
    ItemsPageGlobals.costCategoryComboboxValue = await [];
    let costCategory = await this.costCategoryComboboxValue.get(indexNumber).getAttribute("title");
    await costCategory.split(',');
    await ItemsPageGlobals.costCategoryComboboxValue.push(costCategory);
    return ItemsPageGlobals.costCategoryComboboxValue;
  };

  public async getWbsChipText(indexNumber: number): Promise<string> {
    return ItemsPageGlobals.wbsChipText = await this.wbsChips.get(indexNumber).getAttribute("title");
  };

  public async getWbsTabLabelText(indexNumber: number): Promise<string> {
    await browser.sleep(3000);
    await this.clickWbsTab(0);
    return ItemsPageGlobals.wbsLabel = await this.wbsTabLabel.get(indexNumber).getText();
  };

  public async addItem(indexNumber: number, itemCode: string = generateUniqueName()): Promise<void> {
    await this.clickAddItemButton();
    await browser.sleep(2000);
    await this.enterNewItemCode(indexNumber, itemCode);
    await this.getItemCode(indexNumber);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await browserWaitUntilVisibilityOf(this.snackbar, ItemsPage.timeout);
    await waitForTextToBePresentInElement(this.snackbar, jsonItems.expectedText.addSnackBarText);
    await browser.sleep(5000);
  };

  public async assignUnAssignAllCostCategories(): Promise<any> {
    ItemsPageGlobals.costCategoryDropdownListItems = await new Array();
    await this.costCategoryDropdownListItem.each(async (item) => {
      await browser.actions().mouseMove(item).perform();
      let costCategory = await item.getText();
      // await costCategory.split(',');
      await item.click();
      await browser.sleep(4000);
      await ItemsPageGlobals.costCategoryDropdownListItems.push(costCategory);
    });
    return ItemsPageGlobals.costCategoryDropdownListItems;
  };

  public async getCostCategoryDropdownListItemTexts(): Promise<any> {
    ItemsPageGlobals.costCategoryDropdownListItems = await new Array();
    await this.costCategoryDropdownListItem.each(async (item) => {
      await browser.actions().mouseMove(item).perform();
      let costCategory = await item.getAttribute("title");
      await ItemsPageGlobals.costCategoryDropdownListItems.push(costCategory);
    });
    return ItemsPageGlobals.costCategoryDropdownListItems;
  };

  public async getUnitsDropdownListItemTexts(): Promise<any> {
    ItemsPageGlobals.unitsDropdownListItems = await new Array();
    await this.unitsComboboxListItems.each(async (item) => {
      await browser.actions().mouseMove(item).perform();
      let units = await item.getText();
      await ItemsPageGlobals.unitsDropdownListItems.push(units.toLocaleLowerCase());
    });
    return ItemsPageGlobals.unitsDropdownListItems.sort();
  };

  public async getCostsTabFieldLabelTexts(): Promise<any> {
    ItemsPageGlobals.costsTabFieldLabelTexts = await new Array();
    await this.costTypeTabLabel.each(async (fieldLabel) => {
      await browser.actions().mouseMove(fieldLabel).perform();
      let costCategory = await fieldLabel.getText();
      await ItemsPageGlobals.costsTabFieldLabelTexts.push(costCategory);
    });
    return ItemsPageGlobals.costsTabFieldLabelTexts;
  };

  public async getListOfItemCodes(): Promise<string[]> {
    let arr = await [];
    await this.itemCodeInputText.each(async (item) => {
      let text = await item.getAttribute('title');
      await arr.push(text);
    })
    return arr;
  };

  public async navigateToCostTypeTable(): Promise<void> {
    await this.costCategoryDropdownListItem.each(async (values) => {
      await browser.actions().mouseMove(values).perform();
      await values.click();
      await browser.sleep(1000);
    })
  };

  // public async ensureChangesMadeToCLNameGetsReflectedInBreadcrumbAndCLTile(): void {
  //   expect(this.bcrumbCLName.getText()).toBe();
  //   this.costLibrariesBreadcrumb.click().then(() => {
  //     browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
  //     browser.sleep(2000);
  //     expect(libraries.newlyCreatedCostLibraryName.getText()).toBe(editedCLName);
  //   })
  // };

  // public async clickOnComboBoxToOpenOrCloseDropDownList(comboBox, dropDownList): void {
  //   this.clickCostCategoryField();
  //   browserWaitHelper.waitForElement(dropDownList);
  //   browser.driver.switchTo().activeElement().click();
  //   browserWaitHelper.waitForInvisibilityOfElement(dropDownList);
  // }

  public async clickGearIcon(): Promise<void> {
    await this.gearIcon.click();
  };

  public async removeCCOrWBS(costCenterOrWBSName: string): Promise<void> {
    let title = await costCenterOrWBSName
    let chipDeleteIcon = await element(by.xpath("//div[@title='" + title + "']/parent::div/child::mat-icon"));
    await browserWaitUntilVisibilityOf(chipDeleteIcon, ItemsPage.timeout);
    await chipDeleteIcon.click();
    await browserWaitUntilVisibilityOf(this.removeConfDialog, ItemsPage.timeout);
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.remove, protractor.Key.ENTER);
  };

}