import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";

const systemLevelTablePage = new SystemLevelTablePage();

export class CostTypeTablePage {

  static timeout = 60000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbCostTypeTableName = element(by.id("bcrumb1"));

  public async getCostTypeTableNameFromBreadcrumb(): Promise<string> {
    await browserWaitUntilVisibilityOf(this.bcrumbCostTypeTableName, CostTypeTablePage.timeout);
    return await this.bcrumbCostTypeTableName.getText();
  };

  public async clickBreadcrumb(): Promise<void> {
    await this.breadcrumb.click();
    await browserWaitUntilVisibilityOf(systemLevelTablePage.sectionHeader, CostTypeTablePage.timeout);
  };
}
import { element, by, promise, browser } from "protractor";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { ItemsPage } from "../../items/pages/items.page";
import { LibrariesPage } from "../../libraries/pages/libraries.page";
import { CostLibraryCreationPage } from "../../costLibraryCreationWizard/pages/cost-library-creation.page";
import { LeftNavigationPage } from "../../leftNavigationPanel/pages/left-navigation.page";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { protractor } from "protractor/built/ptor";
import moment = require("moment");

const jsonCommon = require('../../common/testData/data.json');
const jsonCostTypeTableData = require('../testData/data.json');
const librariesPage = new LibrariesPage();
const costLibraryCreationPage = new CostLibraryCreationPage();
const systemLevelTablePage = new SystemLevelTablePage();
const leftNavigationPage = new LeftNavigationPage();
const itemsPage = new ItemsPage();

const jsonItems = require('../../items/testData/data.json');

export class CostTypeTablePage {

  static timeout = 30000;

  pageTitle = element(by.id("title-header-text"));
  breadCrumb = element(by.id("bcrumb0"));
  addButton = element(by.id('Button'));
  moreButton = element.all(by.css("button[id*='cost-type-more-menu']"));
  moreButtonDropdownList = element.all(by.css("ul[id*='cost-type-more-menu']"));
  deleteOption = element.all(by.id("bsdropdown-noroute-item-Delete"));
  duplicateOption = element.all(by.id("bsdropdown-noroute-item-Duplicate"));
  newlyAddedDeleteOption = element.all(by.id("cost-type-more-menuundefinedList"));
  addButtonText = element(by.css("button[id='Button'] span:nth-child(2)"));
  costCategoryNameBar = element(by.id("nameBar"));
  existingCostCategoryInputField = element.all(by.css("input[id*='costcategory-name']"));
  existingCostCategoryBar = element.all(by.css("div[id*='costcategory-name']"));
  newlyAddedCostCategoryInputField = element(by.id("costcategory-name-undefined"));
  existingCostTypeFields = element.all(by.css("button[id*='costtype']"));
  newlyAddedCostCategoryRow = element(by.css("div[class='row-header-new']"));
  newlyAddedCostCategoryBar = element(by.id("costcategory-name-undefinedBar"));
  newlyAddedCostTypeDropDown = element(by.id("costtype-undefinedButton"));
  existingCostTypeDropdown = element.all(by.css("button[id*='costtype']"));
  newlyAddedCostTypeDropdownList = element(by.id("costtype-undefinedList"));
  newlyAddedCostTypeDropdownListItems = element.all(by.css("ul[id='costtype-undefinedList'] a[class='dropdown-item useEllipses centerVertical']"))
  existingCostTypeDropdownListItems = element.all(by.css("ul[id*='costtype'] a[class='dropdown-item useEllipses centerVertical']"));
  existingCostTypeDropdownList = element(by.css("ul[id*='costtype']"));
  costTypeDropdownTextField = element.all(by.css("span[class='selected-text']"));
  costCategoryError = element.all(by.className("speech-bubble speech-bubble-overlay"));
  costCategoryLabel = element(by.id("nameLabel"));
  costCategoryRowCount = element.all(by.id("costcategory"));
  costTypeIcon = element.all(by.css("div[class='col-1'] i"));
  dateModified = element.all(by.css("div[class*='centerVertical col-2 pr-2 date-modified']"));
  costTypeChangePopUp = element.all(by.css("div[id*='title-costTypeCantChangeModal']"));
  oKButtonCostTypeChangePopUp = element.all(by.css("div[id*='buttons-costTypeCantChangeModal']"));
  snackBar = element(by.id("snackbar-text"));
  snackBarUndo = element(by.css("table[id='snackbar'] tr td:nth-child(2) span"));


  createButton = element(by.id('createButton'));
  addItemButton = element(by.id("add-itemButton"));
  itemCodeInputField = element(by.id("item::code"));


  public async isAddButtonEnabled(): Promise<boolean> {
    return await this.addButton.isEnabled();
  }

  public async getRowCountOfCostTypeTable(): Promise<number> {
    return await this.costCategoryRowCount.count();
  }

  public async getMoreButtonListInNewlyAddedRow(): Promise<string> {
    return await this.moreButtonDropdownList.last().getText();
  };

  public async getMoreButtonListInExistingRow(indexNumber: number): Promise<string> {
    return await this.moreButtonDropdownList.get(indexNumber).getText();
  };

  //Method to retrieve cost category count before adding a new cost category
  public async retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication(): Promise<number> {
    await this.getRowCountOfCostTypeTable().then((retrievedCount) => {
      CostTypeTableGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication = retrievedCount;
    })
    return CostTypeTableGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication;
  }

  //Method to retrieve cost category count before adding a new cost category
  public async retrieveCostCategoryRowCountAfterAdditionDeletionDuplication(): Promise<number> {
    await browser.sleep(3000);
    await this.getRowCountOfCostTypeTable().then((retrievedCount) => {
      CostTypeTableGlobals.costCategoryRowCountAfterAdditionDeletionDuplication = retrievedCount;
    })
    return CostTypeTableGlobals.costCategoryRowCountAfterAdditionDeletionDuplication;
  }

  public async getExistingCostCategoryName(): Promise<string> {
    await browser.sleep(5000);
    return CostTypeTableGlobals.existingCostCategoryName = await this.existingCostCategoryInputField.first().getAttribute("title");
  };

  public async getExistingCostCategoryNameOfLastOne(): Promise<string> {
    await browser.sleep(5000);
    return CostTypeTableGlobals.existingCostCategoryNameOfLast = await this.existingCostCategoryInputField.last().getAttribute("title");
  };

  public async isExistingCostTypesEnabled(indexNumber: number): Promise<boolean> {
    return await this.existingCostTypeDropdown.get(indexNumber).isEnabled();
  };

  public async isExistingCostCategorriesEnabled(indexNumber: number): Promise<boolean> {
    return await this.existingCostCategoryInputField.get(indexNumber).isEnabled();
  };

  public async clickCostTypesBreadCrumb(): Promise<void> {
    await browser.sleep(4000);
    await this.breadCrumb.click();
  };

  public async clickNewlyAddedCostCategoryInputField(): Promise<void> {
    await this.newlyAddedCostCategoryInputField.click();
  };

  public async clickOKButtonCostTypeChangePopUp(): Promise<void> {
    await this.oKButtonCostTypeChangePopUp.last().click();
  };

  public async clickUndo(): Promise<void> {
    await this.snackBarUndo.click();
  };

  public async clickAddButton(): Promise<void> {
    await browser.sleep(6000);
    await this.addButton.click();
    await browser.sleep(5000);
    await browserWaitUntilVisibilityOf(this.newlyAddedCostCategoryRow, CostTypeTablePage.timeout);
  };

  public async clickNewlyAddedCostTypeDropDown(): Promise<void> {
    await this.newlyAddedCostTypeDropDown.click();
    await browserWaitUntilVisibilityOf(this.newlyAddedCostTypeDropdownList, CostTypeTablePage.timeout);
  };

  public async clickNewlyAddedDropdownListItem(indexNumber: number): Promise<void> {
    await this.newlyAddedCostTypeDropdownListItems.get(indexNumber).click();
  };

  public async clickExistingDropdownListItem(): Promise<void> {
    await this.existingCostTypeDropdownListItems.last().click();
  };

  public async clickExistingCostTypeDropDown(indexNumber: number): Promise<void> {
    await this.existingCostTypeDropdown.get(indexNumber).click();
  };

  public async clickExistingCostTypeDropDownLast(): Promise<void> {
    await this.existingCostTypeDropdown.last().click();
  };

  public async isOnlyDeleteOptionIsDisplayedInNewlyAddedRow(): Promise<boolean> {
    return await this.deleteOption.last().isDisplayed();
  };

  public async clickNewlyAddedMoreButton(): Promise<void> {
    await this.moreButton.last().click();
  };

  public async clickNewlyAddedDeleteOption(): Promise<void> {
    await this.deleteOption.last().click();
  };

  public async deleteNewlyAddedRow(): Promise<void> {
    await this.moreButton.last().click();
    await this.deleteOption.last().click();
  };

  public async clickExistingMoreButton(indexNumber: number): Promise<void> {
    await browser.sleep(3000);
    await this.moreButton.get(indexNumber).click();
  };

  public async clickExistingDuplicateOption(indexNumber: number): Promise<void> {
    await browser.sleep(2000);
    await this.duplicateOption.get(indexNumber).click();
  };

  public async clickExistingDeleteOption(indexNumber: number): Promise<void> {
    await browser.sleep(2000);
    await this.deleteOption.get(indexNumber).click();
  };

  public async deleteExistingCostCategoryRow(indexNumber: number): Promise<void> {
    await browser.sleep(5000);
    await this.moreButton.get(indexNumber).click();
    await this.deleteOption.get(indexNumber).click();
  };

  public async deleteExistingCostCategoryRowLast(): Promise<void> {
    await browser.sleep(5000);
    await this.moreButton.last().click();
    await this.deleteOption.last().click();
  };

  public async duplicateExistingCostCategoryRow(indexNumber: number): Promise<void> {
    await browser.sleep(2000);
    await this.moreButton.get(indexNumber).click();
    await this.duplicateOption.get(indexNumber).click();
  };

  public async getCostTypeNameLast(): Promise<string> {
    await browser.sleep(2000);
    return CostTypeTableGlobals.existingCostTypeNameLast = await this.costTypeDropdownTextField.last().getAttribute('title');
  }

  public async getCostTypeNameFirst(): Promise<string> {
    return CostTypeTableGlobals.existingCostTypeNameFirst = await this.costTypeDropdownTextField.first().getAttribute('title');
  }

  public async getNameErrorString(indexNumber: number): Promise<string> {
    await this.existingCostCategoryInputField.get(indexNumber).click();
    return await this.costCategoryError.get(indexNumber).getText();
  };

  public async getCostTypeErrorString(): Promise<string> {
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SHIFT, protractor.Key.TAB);
    return await this.costCategoryError.last().getText();
  };

  public async getNameErrorStringForNewlyAddedCostCategory(): Promise<string> {
    await this.newlyAddedCostCategoryInputField.click();
    return await this.costCategoryError.last().getText();
  };

  public async getUndefinedRowColor(): Promise<string> {
    return await this.newlyAddedCostCategoryRow.getCssValue("background-color");
  };

  public async getCostTypeListItems(): Promise<any> {
    CostTypeTableGlobals.costTypeListItemNames = await new Array();
    await this.newlyAddedCostTypeDropdownListItems.each(async (costTypeListItems) => {
      await costTypeListItems.getAttribute('title').then(async (costTypeListItems) => {
        await CostTypeTableGlobals.costTypeListItemNames.push(costTypeListItems);
      })
    })
    return await CostTypeTableGlobals.costTypeListItemNames;
  };

  public async getCostCategoryNameList(): Promise<any> {
    await browser.sleep(4000);
    CostTypeTableGlobals.costCategoryNameList = await new Array();
    await this.existingCostCategoryInputField.each(async (costCategoryList) => {
      await costCategoryList.getAttribute('title').then(async (costCategoryList) => {
        await CostTypeTableGlobals.costCategoryNameList.push(costCategoryList);
      })
    })
    return await CostTypeTableGlobals.costCategoryNameList;
  };

  public async getAddButtonText(): Promise<string> {
    return await this.addButtonText.getText();
  };

  public async getCostTypeIcon(): Promise<string> {
    browser.sleep(3000);
    return await this.costTypeIcon.last().getAttribute('class');
  };

  // public async getWBSHierarchyLevels(): Promise<number> {
  //   let result = await this.wbsHierarchyLevelsInput.getAttribute("title");
  //   return WBSGlobals.wbsHierarchyLevels = await Number.parseInt(result);
  // };

  public async verifyRecordedModifiedDateForNewlyAddedRow(): Promise<any> {
    await this.dateModified.last().getText().then(async (recordedDate) => {
      const result = await moment(recordedDate, "MMM DD YYYY hh:mm A").isBetween(moment(CostTypeTableGlobals.subtractedSysTime, "MMM DD YYYY hh:mm A"), moment(CostTypeTableGlobals.addedSysTime, "MMM DD YYYY hh:mm A"))
      expect(result).toBeTruthy();
    })
  }

  public async verifyRecordedModifiedForUpdatingExistingCostCategory(): Promise<any> {
    await this.dateModified.first().getText().then(async (recordedDate) => {
      const result = await moment(recordedDate, "MMM DD YYYY hh:mm A").isBetween(moment(CostTypeTableGlobals.subtractedSysTime, "MMM DD YYYY hh:mm A"), moment(CostTypeTableGlobals.addedSysTime, "MMM DD YYYY hh:mm A"))
      expect(result).toBeTruthy();
    })
  }

  //Method to retrieve current system time
  public async retrieveCurrentSystemDate(): Promise<string> {
    const today = await new Date(),
      currentSystemTime = await today.getMonth() + 1 + ' ' + today.getDate() + ' ' + today.getFullYear() + ' ' + today.getHours() + ':' + today.getMinutes();
    CostTypeTableGlobals.retrievedSystemTime = await moment(currentSystemTime, "M D YYYY hh:mm").format("MMM DD YYYY hh:mm A");
    return await CostTypeTableGlobals.retrievedSystemTime;
  }

  //Method to subtract a minute from system time
  public async retrieveCurrentSysDateAndSubtractOneMinuteFromIt(): Promise<any> {
    const today = await new Date(),
      currentSystemTime = await today.getMonth() + 1 + ' ' + today.getDate() + ' ' + today.getFullYear() + ' ' + today.getHours() + ':' + today.getMinutes();
    const subtractedTime = await moment(currentSystemTime, "M D YYYY hh:mm").subtract(1, 'minutes');
    CostTypeTableGlobals.subtractedSysTime = await moment(subtractedTime, "M D YYYY hh:mm").format("MMM DD YYYY hh:mm A");
    return await CostTypeTableGlobals.subtractedSysTime;
  }

  //Method to add a minute to the system time
  public async retrieveCurrentSysDateAndAddAMinuteToIt(): Promise<any> {
    const today = await new Date(),
      currentSystemTime = await today.getMonth() + 1 + ' ' + today.getDate() + ' ' + today.getFullYear() + ' ' + today.getHours() + ':' + today.getMinutes();
    const addedTime = await moment(currentSystemTime, "M D YYYY hh:mm").add(1, 'minutes');
    CostTypeTableGlobals.addedSysTime = await moment(addedTime, "M D YYYY hh:mm").format("MMM DD YYYY hh:mm A");
    return await CostTypeTableGlobals.addedSysTime;
  }

  //Method to verify date modified
  public async getDateModifiedForNewlyAddedRow(): Promise<void> {
    await browser.sleep(3000);
    await this.retrieveCurrentSystemDate();
    await this.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
    await this.retrieveCurrentSysDateAndAddAMinuteToIt();
    await this.verifyRecordedModifiedDateForNewlyAddedRow();
  }

  public async getDateModifiedForUpdatingCostCategoryField(): Promise<void> {
    await this.existingCostCategoryInputField.first().sendKeys(jsonCommon.textInput.singleChar, protractor.Key.TAB);
    await browser.sleep(3000);
    await this.retrieveCurrentSystemDate();
    await this.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
    await this.retrieveCurrentSysDateAndAddAMinuteToIt();
    await this.verifyRecordedModifiedForUpdatingExistingCostCategory();
  }

  public async duplicateOptionShouldNotAvailableWhenErrorMessageThrown(): Promise<void> {
    await this.clearTheExistingCostCategoryName(0);
    await this.existingCostCategoryInputField.sendKeys(jsonCostTypeTableData.textInput.twoChar, protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER);
    await browser.sleep(2000);
  }

  public async isSnackbarDisplayed(): Promise<boolean> {
    await browserWaitUntilVisibilityOf(this.snackBar, CostTypeTablePage.timeout);
    return await this.snackBar.isDisplayed();
  };

  public async isNewlyAddedCostTypeDropdownListDisplayed(): Promise<boolean> {
    return await this.newlyAddedCostTypeDropdownList.isDisplayed();
  };

  public async isDateModifiedForNewlyAddedCostCategoryDisplayed(): Promise<boolean> {
    await browser.sleep(2000);
    return await this.dateModified.last().isDisplayed();
  };

  public async isDateModifiedForExistingCostCategoryDisplayed(): Promise<boolean> {
    return await this.dateModified.first().isDisplayed();
  };

  public async isExistingCostTypeDropdownListDisplayed(): Promise<boolean> {
    return await this.existingCostTypeDropdownList.isDisplayed();
  };

  public async isCostTypeChangePopUpDisplayed(): Promise<boolean> {
    return await this.costTypeChangePopUp.isDisplayed();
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
      await this.newlyAddedCostCategoryInputField.sendKeys(protractor.Key.BACK_SPACE);
      await this.newlyAddedCostCategoryInputField.sendKeys(protractor.Key.DELETE);
    }
  };

  public async clearTheExistingCostCategoryName(indexNumber: number) {
    await browser.sleep(2000);
    await this.existingCostCategoryInputField.get(indexNumber).click();
    await this.existingCostCategoryInputField.get(indexNumber).clear();

    // for (let i = 36; i > 0; i--) {
    // //  await this.existingCostCategoryInputField.sendKeys(protractor.Key.BACK_SPACE);
    //    await this.existingCostCategoryInputField.sendKeys(protractor.Key.DELETE);
    //  }
    await browser.sleep(2000);
  };

  public async enterCostCategoryName(name: string): Promise<void> {
    await this.clearTheNewlyAddedCostCategoryInputField();
    await this.newlyAddedCostCategoryInputField.sendKeys(name);
  };

  public async enterExistingCostCategoryName(indexNumber: number, name: string): Promise<void> {
    await this.existingCostCategoryInputField.get(indexNumber).sendKeys(name);
  };

  public async enterCostCategoryNameForMin(name: string): Promise<void> {
    await this.clickNewlyAddedCostCategoryInputField();
    await this.newlyAddedCostCategoryInputField.sendKeys(name);
  };

  public async enterUniqueCostCategoryName(): Promise<void> {
    await this.clearTheNewlyAddedCostCategoryInputField();
    await this.newlyAddedCostCategoryInputField.sendKeys(generateUniqueName());
  };

  public async createCostCategory(): Promise<void> {
    await this.clickAddButton();
    await this.newlyAddedCostCategoryInputField.clear();
    await this.newlyAddedCostCategoryInputField.sendKeys(generateUniqueName());
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    await browser.sleep(5000);
  };

  public async getCostCategoryName(): Promise<string> {
    return CostTypeTableGlobals.costCategoryName = await this.newlyAddedCostCategoryInputField.getAttribute("title");
  };

  public async editCostCategoryName(newName: string = generateUniqueName()) {
    await this.enterCostCategoryName(newName);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await this.getCostCategoryName();
  };

  public async editExistingCostCategoryName(newName: string = generateUniqueName()) {
    await browser.sleep(5000);
    await this.clearTheExistingCostCategoryName(0);
    await this.enterExistingCostCategoryName(0, newName);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  };

  public async clearTheCostCategoryName() {
    await this.newlyAddedCostCategoryInputField.click();

    for (let i = 36; i > 0; i--) {
      await this.newlyAddedCostCategoryInputField.sendKeys(protractor.Key.BACK_SPACE);
      await this.newlyAddedCostCategoryInputField.sendKeys(protractor.Key.DELETE);
    }
  };

  public async isCostCategoryFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.newlyAddedCostCategoryBar.getCssValue("border-bottom-color");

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

  public async isCostCategoryFieldBorderBottomRed(): Promise<boolean> {
    let result = await this.newlyAddedCostCategoryBar.getCssValue("border-bottom-color");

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

  public async isCostCategoryFieldBorderBottomWhite(): Promise<boolean> {
    await browser.sleep(2000);
    let result = await this.newlyAddedCostCategoryBar.getCssValue("border-bottom-color");

    if (result === jsonCostTypeTableData.colourCodeRgb.whiteBorderBottom) {
      return true;
    }

    else {
      return false;
    }

  };

  public async isExistingCostCategoryFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    let result = await this.existingCostCategoryBar.get(indexNumber).getCssValue("border-bottom-color");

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
    let result = await this.existingCostCategoryBar.get(indexNumber).getCssValue("border-bottom-color");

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
    let result = await this.existingCostTypeFields.get(indexNumber).getCssValue("border-bottom-color");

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

  public async isCostTypeFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.newlyAddedCostTypeDropDown.getCssValue("border-bottom-color");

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

  public async isCostTypeFieldBorderBottomRed(): Promise<boolean> {
    let result = await this.newlyAddedCostTypeDropDown.getCssValue("border-bottom-color");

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

  //Method to delete all the cost category and ensure 
  public async MakeSureMoreButtonHasOnlyDuplicateOptionWhenRowCountIsOne(): Promise<any> {
    await this.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
    if (CostTypeTableGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication > 1) {
      for (let i = CostTypeTableGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication; i > 1; i--) {
        await this.clickExistingMoreButton(0).then(async () => {
          await this.deleteOption.first().click().then(async () => {
            await browser.sleep(5000);
          })
        })
      }
      await this.clickExistingMoreButton(0);
    }
    else if (CostTypeTableGlobals.costCategoryRowCountBeforeAdditionDeletionDuplication === 1) {
      await this.clickExistingMoreButton(0);
    }
  }

  public async verifyTheCountAfterDuplicating(): Promise<void> {
    await this.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
    await this.duplicateExistingCostCategoryRow(0);
    await this.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
  }

  public async verifyTheCountAfterDuplicatingAnAlreadyDuplicatedCostCategory(): Promise<void> {
    await this.retrieveCostCategoryRowCountBeforeAdditionDeletionDuplication();
    await this.duplicateExistingCostCategoryRow(0);
    await this.retrieveCostCategoryRowCountAfterAdditionDeletionDuplication();
  }

  public async verifyTheDetailsOfDuplicatedCostCategory(): Promise<any> {
    await this.getExistingCostCategoryName();
    await this.getExistingCostCategoryNameOfLastOne();
    await this.getCostTypeNameFirst();
    await this.getCostTypeNameLast();
  }

  public async methodToCreateCostLibrary(): Promise<any> {
    await librariesPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.clickCostLibraryCreateButton();
  }

  public async methodToCreateItem(): Promise<any> {
    await browser.sleep(5000);
    await itemsPage.clickAddItemButton();
    await itemsPage.isNewItemRowDisplayed();
    await itemsPage.clickItemCodeField(0);
    await itemsPage.enterItemCode(0);
  }

  public async verifyTheCostCategoryIsAvailableInTheDropdown(): Promise<any> {
    await itemsPage.clickCostCategoryCombobox(0);
    await itemsPage.getCostCategoryDropdownListItemTexts();
  }

  public async assignCostCategoryToAnItem(): Promise<any> {
    await itemsPage.clickCostCategoryDropdownListItemLast();
    await itemsPage.clickItemCodeField(0);
  }

  public async verifyTheCostCategoryAssociatedToItem(): Promise<any> {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
    await this.clickExistingCostTypeDropDownLast();
    await this.clickExistingDropdownListItem();
  }

  public async deleteCostCategoryWhichUsedByCLItems(): Promise<void> {
    await leftNavigationPage.selectCostLibrariesFromLeftNav();
    await systemLevelTablePage.clickOnCostTypes();
    await systemLevelTablePage.clickOnCostTypeTableSubMenu();
    await this.deleteExistingCostCategoryRowLast();
    await this.getCostCategoryNameList();
  }

}