import { element, by, promise, browser } from "protractor";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { ItemsPage } from "../../items/pages/items.page";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { CostLibraryCreationPage } from "../../costLibraryCreationWizard/pages/cost-library-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { NavigateToCLUtil } from "../../costLibraryCards/utils/navigation-helper.util";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { protractor } from "protractor/built/ptor";
import moment = require("moment");
import { ItemsGlobals } from "../../globals/items-global";

const jsonCommon = require('../../common/testData/data.json');
const jsonCostTypeTableData = require('../testData/data.json');
const librariesPage = new CostLibraryCardsPage();
const costLibraryCreationPage = new CostLibraryCreationPage();
const systemLevelTablePage = new SystemLevelTablePage();
const leftNavigationPage = new LeftNavigationPage();
const navigateToCLUtil = new NavigateToCLUtil();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');

export class CostTypeTablePage {

  static timeout = 50000;

  pageTitle = element(by.id("title-header-text"));
  breadCrumb = element(by.id("bcrumb0"));
  bcrumbCostTypeTableName = element(by.id("bcrumb1"));
  addButton = element(by.id('Button'));
  moreButton = element.all(by.css("button[id*='cost-type-more-menu']"));
  moreButtonDropdownList = element.all(by.css("ul[id*='cost-type-more-menu']"));
  deleteOption = element.all(by.id("bsdropdown-noroute-item-Delete"));
  duplicateOption = element.all(by.id("bsdropdown-noroute-item-Duplicate"));
  newRowDeleteOption = element(by.id("cost-type-more-menuundefinedList"));
  addButtonText = element(by.css("button[id='Button'] span:nth-child(2)"));
  costCategoryNameBar = element(by.id("nameBar"));
  existingCostCategoryInputField = element.all(by.css("input[id*='costcategory-name']"));
  existingCostCategoryInputBar = element.all(by.css("div[id*='costcategory-name']"));
  newRowCostCategoryInputField = element(by.id("costcategory-name-undefined"));
  existingCostTypeFields = element.all(by.css("button[id*='costtype']"));
  newCostCategoryRow = element(by.css("div[class='row-header-new']"));
  newlyAddedCostCategoryInputBar = element(by.id("costcategory-name-undefinedBar"));
  newlyAddedRowCostTypeDropDown = element(by.id("costtype-undefinedButton"));
  existingCostTypeDropdown = element.all(by.css("button[id*='costtype']"));
  newlyAddedRowCostTypeDropDownList = element(by.id("costtype-undefinedList"));
  newlyAddedRowCostTypeDropDownListItems = element.all(by.css("ul[id='costtype-undefinedList'] a[class='dropdown-item useEllipses centerVertical']")) //ul[id='costtype-undefinedList']
  existingCostTypeDropdownListItems = element.all(by.css("ul[id*='costtype'] a[class='dropdown-item useEllipses centerVertical']"));
  existingCostTypeDropdownList = element(by.css("ul[id*='costtype']"));
  costTypeDropdownValue = element.all(by.css("span[class='selected-text']"));
  costCategoryError = element.all(by.className("speech-bubble speech-bubble-overlay"));
  costCategoryLabel = element(by.id("nameLabel"));
  costCategoryRowCount = element.all(by.id("costcategory"));
  costTypeIcon = element.all(by.css("div[class='col-1'] i"));
  dateModified = element.all(by.css("div[class*='centerVertical col-2 pr-2 date-modified']"));
  cantChangeCostTypeModal = element.all(by.css("div[id*='title-costTypeCantChangeModal']"));
  cantChangeCostTypeModalOkButton = element.all(by.css("div[id*='buttons-costTypeCantChangeModal']"));
  cantChangeCostCategoryModal = element.all(by.css("div[id*='title-costCategoryCantChangeModal']"));
  cantChangeCostCategoryModalOkButton = element.all(by.css("div[id*='buttons-costCategoryCantChangeModal']"));
  snackBar = element(by.id("snackbar-text"));
  snackBarUndo = element(by.css("table[id='snackbar'] tr td:nth-child(2) span"));


  public async isAddButtonEnabled(): Promise<boolean> {
    return await this.addButton.isEnabled();
  }

  public async getCostTypeTableRowCount(): Promise<number> {
    return await this.costCategoryRowCount.count();
  }

  public async getMoreButtonListInNewlyAddedRow(): Promise<string> {
    return await this.moreButtonDropdownList.last().getText();
  };

  public async getMoreButtonListInExistingRow(indexNumber: number): Promise<string> {
    return await this.moreButtonDropdownList.get(indexNumber).getText();
  };

  public async getCostTypeTableNameFromBreadcrumb(): Promise<string> {
    await browserWaitUntilVisibilityOf(this.bcrumbCostTypeTableName, CostTypeTablePage.timeout);
    return await this.bcrumbCostTypeTableName.getText();
  };

  public async clickBreadcrumb() {
    await browser.sleep(5000);
    await this.breadCrumb.click();
    await browserWaitUntilVisibilityOf(systemLevelTablePage.sectionHeader, CostTypeTablePage.timeout);
  };

  public async getExistingCostCategoryName(indexNumber: number): Promise<string> {
    await browser.sleep(5000);
    return CostTypeTableGlobals.existingCostCategoryName = await this.existingCostCategoryInputField.get(indexNumber).getAttribute("title");
  };

  public async isAllTheExistingCostTypeComboBoxesEnabled(): Promise<boolean> {
    const results: boolean[] = [];
    await this.existingCostTypeDropdown.each(async (costTypeDropdown) => {
      const result = await costTypeDropdown.isEnabled();
      results.push(result);
    });
    return results.every(result => (result === true));
  };

  public async isAllTheExistingCostCategoryFieldsEnabled(): Promise<boolean> {
    const results: boolean[] = [];
    await this.existingCostCategoryInputField.each(async (ccInputField) => {
      const result = await ccInputField.isEnabled();
      results.push(result);
    });
    return results.every(result => (result === true));
  };

  public async isAllTheExistingMoreButtonsEnabled(): Promise<boolean> {
    const results: boolean[] = [];
    await this.moreButton.each(async (costTypeMorebutton) => {
      const result = await costTypeMorebutton.isEnabled();
      results.push(result);
    });
    return results.every(result => (result === true));
  };

  public async clickNewlyAddedCostCategoryInputField() {
    await this.newRowCostCategoryInputField.click();
  };

  public async clickCantChangeCostTypeModalOkButton() {
    await this.cantChangeCostTypeModalOkButton.last().click();
  };

  public async clickCantChangeCostCategoryModalOkButton() {
    await this.cantChangeCostCategoryModalOkButton.last().click();
  };

  public async clickUndo() {
    await this.snackBarUndo.click();
  };

  public async clickAddButton() {
    await this.addButton.click();
    await browserWaitUntilVisibilityOf(this.newCostCategoryRow, CostTypeTablePage.timeout);
  };

  public async isNewlyAddedCostCategoryRowDisplayed(): Promise<boolean> {
    return await this.newCostCategoryRow.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  }

  public async isNewlyAddedCostTypeDropdownListDisplayed(): Promise<boolean> {
    return await this.newlyAddedRowCostTypeDropDownList.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  }

  public async clickNewlyAddedRowCostTypeDropDown() {
    await this.newlyAddedRowCostTypeDropDown.click();
    await browserWaitUntilVisibilityOf(this.newlyAddedRowCostTypeDropDownList, CostTypeTablePage.timeout);
  };

  public async clickNewlyAddedRowCostTypeDropDownListItem(indexNumber: number) {
    await this.newlyAddedRowCostTypeDropDownListItems.get(indexNumber).click();
  };

  public async clickExistingCostTypeDropDown() {
    await this.existingCostTypeDropdown.last().click();
  };

  public async clickNewlyAddedRowMoreButton() {
    await this.moreButton.last().click();
  };

  public async clickNewlyAddedRowDeleteOption() {
    await this.deleteOption.last().click();
  };

  public async deleteNewlyAddedCostCategory() {
    await this.clickNewlyAddedRowMoreButton();
    await this.clickNewlyAddedRowDeleteOption();
  };

  public async selectDesiredCostType(costType, indexNumber: number) {
    await this.existingCostTypeDropdownListItems.filter(async (item) => {
      const text = await item.getText();
      return text === costType;
    }).click();
    await this.getCostTypeValue(indexNumber);
  };

  public async clickExistingRowMoreButton(indexNumber: number) {
    await this.moreButton.get(indexNumber).click();
  };

  public async clickExistingRowDuplicateOption(indexNumber: number) {
    await this.duplicateOption.get(indexNumber).click();
  };

  public async clickExistingRowDeleteOption(indexNumber: number) {
    await this.deleteOption.get(indexNumber).click();
  };

  public async deleteExistingCostCategoryRow(indexNumber: number) {
    await this.clickExistingRowMoreButton(indexNumber);
    await this.clickExistingRowDeleteOption(indexNumber);
  };

  public async duplicateExistingCostCategoryRow(indexNumber: number) {
    await browser.sleep(2000);
    await this.clickExistingRowMoreButton(indexNumber);
    await this.clickExistingRowDuplicateOption(indexNumber);
  };

  public async getCostTypeValue(indexNumber: number): Promise<string> {
    return await this.costTypeDropdownValue.get(indexNumber).getAttribute('title');
  };

  public async clickExistingCostCategoryInputField() {
    await this.existingCostCategoryInputField.last().click();
  };

  public async getCostTypeErrorString(): Promise<string> {
    return await this.costCategoryError.last().getText();
  };

  public async getNameErrorStringForNewlyAddedCostCategory(): Promise<string> {
    return await this.costCategoryError.last().getText();
  };

  public async getCostTypeListItems(): Promise<string[]> {
    const arr = await new Array();
    await this.newlyAddedRowCostTypeDropDownListItems.each(async (item) => {
      const text = await item.getAttribute('title');
      await arr.push(text);
    })
    return await arr;
  };

  public async getCostCategoryNameList(): Promise<string[]> {
    await browser.sleep(2000);
    CostTypeTableGlobals.costCategoryNameList = await new Array();
    await this.existingCostCategoryInputField.each(async (costCategoryList) => {
      await costCategoryList.getAttribute('title').then(async (costCategoryList) => {
        await CostTypeTableGlobals.costCategoryNameList.push(costCategoryList);
      })
    })
    return await CostTypeTableGlobals.costCategoryNameList;
  };

  public async getCostCategoryName(): Promise<string> {
    return CostTypeTableGlobals.costCategoryName = await this.newRowCostCategoryInputField.getAttribute("title");
  };

  public async getSnackBarText(): Promise<string> {
    return await this.snackBar.getText();
  };

  public async getCostTypeIcon(): Promise<string> {
    return await this.costTypeIcon.last().getAttribute('class');
  };

  public async isSnackbarDisplayed(): Promise<boolean> {
    return await this.snackBar.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isCantChangeCostTypeModalDisplayed(): Promise<boolean> {
    await browser.sleep(3000);
    return await this.cantChangeCostTypeModal.last().isDisplayed();
  };

  public async isCantChangeCostCategoryModalDisplayed(): Promise<boolean> {
    await browser.sleep(3000);
    return await this.cantChangeCostCategoryModal.last().isDisplayed();
  };

  public async getPageHeaderText(): Promise<string> {
    return await this.pageTitle.getText();
  };

  public async isKeystrokeStopsOnReachingMaxLengthPlusOneName(): Promise<boolean> {
    await this.getCostCategoryName();
    if (CostTypeTableGlobals.costCategoryName.length === 36) {
      return true;
    }

    else {
      return false;
    }
  };

  public async clearTheNewlyAddedCostCategoryInputField() {
    await this.clickNewlyAddedCostCategoryInputField();
    for (let i = 36; i > 0; i--) {
      await this.newRowCostCategoryInputField.sendKeys(protractor.Key.BACK_SPACE);
      await this.newRowCostCategoryInputField.sendKeys(protractor.Key.DELETE);
    }
  };

  public async clearTheExistingCostCategoryName() {
    await this.clickExistingCostCategoryInputField();
    for (let i = 36; i > 0; i--) {
      await this.existingCostCategoryInputField.sendKeys(protractor.Key.BACK_SPACE);
      await this.existingCostCategoryInputField.sendKeys(protractor.Key.DELETE);
    }
  };

  public async enterCostCategoryNameForNewRow(name: string = generateUniqueName()) {
    await this.clickNewlyAddedCostCategoryInputField();
    await this.newRowCostCategoryInputField.sendKeys(name);
  };

  public async enterCostCategoryNameForExistingRow(name: string = generateUniqueName()) {
    await this.existingCostCategoryInputField.last().sendKeys(name);
  };

  public async createACostCategory() {
    await this.clickAddButton();
    await this.enterCostCategoryNameForNewRow();
    await this.getCostCategoryName();
    await this.clickNewlyAddedRowCostTypeDropDown();
    await this.selectDesiredCostType(jsonCostTypeTableData.expectedText.costTypeListItems[1], 1);
    await browserWaitUntilVisibilityOf(this.snackBar, CostTypeTablePage.timeout);
    await browser.sleep(5000);
  };

  public async editCostCategoryNameNewRow(newName: string = generateUniqueName()) {
    await this.clearTheNewlyAddedCostCategoryInputField();
    await this.enterCostCategoryNameForNewRow(newName);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await this.getCostCategoryName();
  };

  public async editExistingRowCostCategoryName(newName: string = generateUniqueName()) {
    await this.clearTheExistingCostCategoryName();
    await this.enterCostCategoryNameForExistingRow(newName);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  };

  public async isNewlyAddedCostCategoryFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.newlyAddedCostCategoryInputBar.getCssValue("border-bottom-color");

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

  public async isNewlyAddedCostCategoryFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.newlyAddedCostCategoryInputBar.getCssValue("border-bottom-color");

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

  public async isExistingCostCategoryFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    const result = await this.existingCostCategoryInputBar.get(indexNumber).getCssValue("border-bottom-color");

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

  public async isExistingCostCategoryFieldBorderBottomRed(indexNumber: number): Promise<boolean> {
    const result = await this.existingCostCategoryInputBar.get(indexNumber).getCssValue("border-bottom-color");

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

  public async isExistingCostTypeFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    const result = await this.existingCostTypeFields.get(indexNumber).getCssValue("border-bottom-color");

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

  public async isNewlyAddedCostTypeFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.newlyAddedRowCostTypeDropDown.getCssValue("border-bottom-color");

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

  public async isNewlyAddedCostTypeFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.newlyAddedRowCostTypeDropDown.getCssValue("border-bottom-color");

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

  public async deleteAllExistingCostCategory() {
    await browser.sleep(5000);
    await this.costCategoryRowCount.count().then(async (ccCount) => {
      if (ccCount > 1) {
        for (let i = ccCount; i > 1; i--) {
          await this.clickExistingRowMoreButton(0);
          await this.clickExistingRowDeleteOption(0);
          await waitForTextToBePresentInElement(this.snackBar, jsonCostTypeTableData.snackBarText.costCategoryDeleted);
          await browser.sleep(5000);
        };
      }
    });
  };

  public async editExistingCostType(type) {
    this.clickExistingCostTypeDropDown();
    this.selectDesiredCostType(type, 1);
  }

  // public async methodToCreateItem(): Promise<any> {
  //   await browser.sleep(5000);
  //   await itemsPage.clickAddItemButton();
  //   await itemsPage.isNewItemRowDisplayed();
  //   await itemsPage.clickItemCodeField(0);
  //   await itemsPage.enterItemCode(0);
  // }

  // public async verifyTheCostCategoryIsAvailableInTheDropdown() {
  //   await itemsPage.clickCostCategoryCombobox(0);
  //   await itemsPage.getCostCategoryDropdownListItemTexts();
  // }

  // public async assignCostCategoryToAnItem(indexNumber: number): Promise<any> {
  //   await itemsPage.clickCostCategoryCombobox(indexNumber);
  //   await itemsPage.selectDesiredCostType(CostTypeTableGlobals.costCategoryName);
  //   await itemsPage.clickCostCategoryDropdownListItemLast();
  //   await itemsPage.clickItemCodeField(indexNumber);
  // }


  // public async duplicateTheNewlyAddedItemRow(indexNumber: number) {
  //   await itemsPage.clickMoreButton(indexNumber);
  //   await itemsPage.clickDuplicate(indexNumber);
  //   await itemsPage.enterItemCode(indexNumber);
  // }

  // public async removeTheSelectedCCFromDropdown() {
  //   await this.selectDesiredComboBoxText(CostTypeTableGlobals.costCategoryName);
  //   await itemsPage.selectDesiredCostCategory(CostTypeTableGlobals.costCategoryName);
  // }

  // public async selectTheNewlyCreatedCCFromTheDropdown() {
  //   await itemsPage.getItemRowCount();
  //   if (ItemsGlobals.retrievedRowCount === 0) {
  //     await this.methodToCreateItem();
  //     await itemsPage.clickCostCategoryCombobox(0);
  //     await itemsPage.selectDesiredCostCategory(CostTypeTableGlobals.costCategoryName);
  //   }
  //   else {
  //     await itemsPage.clickCostCategoryCombobox(0);
  //     await itemsPage.selectDesiredCostCategory(CostTypeTableGlobals.costCategoryName);
  //   }
  // }

  // public async selectDesiredComboBoxText(costCategory) {
  //   await itemsPage.costCategoryComboBoxText.filter(async (item) => {
  //     const text = await item.getText();
  //     return text === costCategory;
  //   }).click();
  // }

  public async navigateToCTTAndEditTheCT(type) {
    await systemLevelTablePage.expandCostTypes();
    await systemLevelTablePage.clickCostTypeTable();
    await this.editExistingCostType(type);
  }


}