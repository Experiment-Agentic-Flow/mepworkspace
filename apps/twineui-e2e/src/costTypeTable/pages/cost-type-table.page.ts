import { element, by, promise, browser } from "protractor";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { waitForElementNotToBeClickable } from "../../common/utils/browser-wait-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { pageScrollBottom } from "../../common/utils/page-scroll-helper.util";
import { CostTypeTableGlobals } from "../../globals/cost-type-table-global";
import { protractor } from "protractor/built/ptor";

const jsonCommon = require('../../common/testData/data.json');
const systemLevelTablePage = new SystemLevelTablePage();

export class CostTypeTablePage {

  static timeout = 60000;

  pageTitle = element(by.id("title-header-text"));
  breadCrumb = element(by.id("bcrumb0"));
  addButton = element(by.id('Button'));
  moreButton = element.all(by.className("dropdown-toggle d-flex flex-row more-button"));
  deleteOption = element.all(by.id("bsdropdown-noroute-item-Delete"));
  addButtonText = element(by.css("button[id='Button'] span:nth-child(2)"));
  costTypeTableName = element(by.id('name'));
  costCategoryBar = element(by.id("nameBar"));
  existingCostCategoryInputField = element.all(by.css("input[placeholder='Enter a cost category name...']"));
  existingCostCategoryBar = element.all(by.className("text-input-div-medium text-input-div-noborder"));
  costCategoryInputField = element(by.id("costcategory-name-undefined"));
  existingCostCategoryFields = element(by.className("col-4 disabledExistingRows"));
  existingCostTypeFields = element(by.className("div[class='disabledExistingRows']"));
  undefinedCostCategoryRow = element(by.className("row-header-new"));
  undefinedCostCategoryBar = element(by.id("costcategory-name-undefinedBar"));
  undefinedCostTypeBar = element(by.id("costtype-undefined"));
  undefinedCostTypeDropDown = element(by.id("costtype-undefinedButton"));
  existingCostTypeDropdown = element.all(by.className("dropdown-toggle bs-combo comboClass bs-combo-no-border"));
  undefinedCostTypeDropdownList = element(by.id("costtype-undefinedList"));
  existingCostTypeDropdownList = element(by.className("dropdown-menu dropdown-list dropdown-menu-right show"));
  //costCategoryError = element(by.id("costcategory-name-undefinedError"));
  costCategoryError = element.all(by.className("speech-bubble speech-bubble-overlay"));
  costCategoryLabel = element(by.id("nameLabel"));
  costCategoryRowCount = element.all(by.className("row align-items-center w-100 cost-type-rows m-0"));


  public async isAddButtonEnabled(): Promise<boolean> {
    return await this.addButton.isEnabled().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getCount(): Promise<any> {
    return await this.costCategoryRowCount;
  };

  public async getRowCountOfCostTypeTable(): Promise<any> {
    let result = await this.costCategoryRowCount.count();
    return await result;
  }

  public async getTheNameOfAnyExistingCostCategoryName(): Promise<string> {
   // await browser.actions().mouseMove(this.existingCostCategoryInputField.first());
    return CostTypeTableGlobals.anyExistingCostCategoryName = await this.existingCostCategoryInputField.first().getAttribute("title");
  };

  public async isExistingCostTypesEnabled(): Promise<boolean> {
    return await this.existingCostTypeFields.isEnabled().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isExistingCostCategorriesEnabled(): Promise<boolean> {
    return await this.existingCostCategoryFields.isEnabled().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async clickOnCostTypesBreadCrumb(): Promise<void> {
    await this.breadCrumb.click();
  };

  public async clickOnAddButton(): Promise<void> {
    await browser.sleep(3000);
    await this.addButton.click();
    await CostTypeTablePage.timeout;
  };

  public async clickOnUndefinedDropDown(): Promise<void> {
    await this.undefinedCostTypeDropDown.click();
  };

  public async clickOnExistingCostTypeDropDown(): Promise<void> {
    await this.existingCostTypeDropdown.last().click();
  };

  public async deleteUndefinedRow(): Promise<void> {
    await this.moreButton.last().click();
    await this.deleteOption.last().click();
  };

  public async getNameErrorString(): Promise<string> {
    await this.existingCostCategoryInputField.last().click();
    return await this.costCategoryError.last().getText();
  };

 

  public async getBreadCrumbColor(): Promise<any> {
    return await this.breadCrumb.getCssValue("color");
  };

  public async getUndefinedRowColor(): Promise<any> {
    await browserWaitUntilVisibilityOf(this.undefinedCostCategoryRow, CostTypeTablePage.timeout);
    return await this.undefinedCostCategoryRow.getCssValue("background-color");
  };

  public async getBreadCrumbOnhoverState(): Promise<any> {
    return await this.breadCrumb.getCssValue("color");
  };

  public async getCostTypeTableTextInExpandedState(): Promise<string> {
    return await systemLevelTablePage.costTypesSubMenu.getText();
  };

  public async getAddButtonText(): Promise<string> {
    return await this.addButtonText.getText();
  };

  public async getUndefinedCostTypeDropdownList(): Promise<any> {
    return await this.undefinedCostTypeDropdownList.isDisplayed();
  };

  public async getExistingCostTypeDropdownList(): Promise<any> {
    return await this.existingCostTypeDropdownList.isDisplayed();
  };

  public async getPageHeaderText(): Promise<string> {
    return await this.pageTitle.getText();
  };

  public async enterCostCategoryName(name: string): Promise<void> {
    await this.costCategoryInputField.click();
    await this.costCategoryInputField.clear();
    await this.costCategoryInputField.sendKeys(name);
  };

  public async enterUniqueCostCategoryName(): Promise<void> {
    await this.costCategoryInputField.click();
    await this.costCategoryInputField.clear();
    await this.costCategoryInputField.sendKeys(generateUniqueName());
  };

  public async createCostCategory(): Promise<void> {
    await this.costCategoryInputField.clear();
    await this.costCategoryInputField.sendKeys(generateUniqueName());
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER, protractor.Key.ARROW_DOWN, protractor.Key.ENTER);
    await browser.sleep(5000);
  };

  public async getCostCategoryName(): Promise<string> {
    return CostTypeTableGlobals.costCategoryName = await this.costCategoryInputField.getAttribute("title");
  };

  public async editCostCategoryName(newName: string = generateUniqueName()) {
    await this.enterCostCategoryName(newName);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await this.getCostCategoryName();
  };

  public async clearTheCostCategoryName() {
    await this.existingCostCategoryInputField.last().click();

    for (let i = 36; i > 0; i--) {
      await this.existingCostCategoryInputField.last().sendKeys(protractor.Key.BACK_SPACE);
    }
  };

  public async isCostCategoryFieldBorderBottomBlue(): Promise<boolean> {
     let result = await this.undefinedCostCategoryBar.getCssValue("border-bottom-color");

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
    let result = await this.undefinedCostCategoryBar.getCssValue("border-bottom-color");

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

  public async isExistingCostCategoryFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.existingCostCategoryBar.last().getCssValue("border-bottom-color");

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

 public async isExistingCostCategoryFieldBorderBottomRed(): Promise<boolean> {
   let result = await this.existingCostCategoryBar.last().getCssValue("border-bottom-color");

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

  public async isCostTypeFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.undefinedCostTypeBar.getCssValue("border-bottom-color");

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
   let result = await this.undefinedCostTypeBar.getCssValue("border-bottom-color");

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

}