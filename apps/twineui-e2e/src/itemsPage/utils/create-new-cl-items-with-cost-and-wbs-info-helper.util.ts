import { ItemsPage } from "../pages/items-page.page";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { ItemsPageGlobals } from "../../globals/items-page-global";

const itemsPage = new ItemsPage();

export class CreateCLItems {
  static timeout = 30000;

  public async createCLItemsWithCostAndWBSInfoAssociated(wbsName: string, totalNoOfLevelsApplied: number, leastLevelWBSTypeDropdownOptionIndex: number, noOfCLItemsToBeAdded: number) {
    for (let i = 0; i < noOfCLItemsToBeAdded; i++) {
      await itemsPage.addItem(0);
      await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4), protractor.Key.TAB);
      if (i === 0) {
        await itemsPage.getCostCategoryDropdownListItemTexts();
      }
      if (i > ItemsPageGlobals.costCategoryDropdownListItems.length - 1) {
        let diff = i - ItemsPageGlobals.costCategoryDropdownListItems.length;
        if (diff >=  ItemsPageGlobals.costCategoryDropdownListItems.length) {
          diff = diff % ItemsPageGlobals.costCategoryDropdownListItems.length;
        }
        await itemsPage.assignUnassignACostCategory(0, diff);
      }
      else {
        await itemsPage.assignUnassignACostCategory(0, i);
      }
      await itemsPage.enterConversion(0);
      await itemsPage.enterRate(0);
      await itemsPage.enterUnitCostIfExistingValueIsNonZero(0);
      
      await itemsPage.clickWBSTab();
      await itemsPage.attributeACLItemToWBS(wbsName, totalNoOfLevelsApplied, leastLevelWBSTypeDropdownOptionIndex);
    };
  };
};