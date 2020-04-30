import { ItemsPage } from "../pages/items-page.page";
import { browser, protractor } from "protractor";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const itemsPage = new ItemsPage();

export class CreateCLItems {
  static timeout = 30000;

  public async createCLItemsWithCostAndWBSInfoAssociated(wbsName: string, totalNoOfLevelsApplied: number, leastLevelWBSTypeDropdownOptionIndex: number, noOfCLItemsToBeAdded: number) {
    for (let i = 0; i < leastLevelWBSTypeDropdownOptionIndex; i++) {
      await itemsPage.addItem(0);
      await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4), protractor.Key.TAB);
      await itemsPage.clickWBSTab();
      await itemsPage.attributeACLItemToWBS(wbsName, totalNoOfLevelsApplied, leastLevelWBSTypeDropdownOptionIndex);
    };
  };
};