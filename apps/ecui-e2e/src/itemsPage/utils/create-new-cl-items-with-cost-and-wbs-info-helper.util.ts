import { ItemsPage } from '../pages/items-page.page';
import { browser, protractor } from 'protractor';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { ItemsPageGlobals } from '../../globals/items-page-global';
import { WBSGlobals } from '../../globals/wbs-global';
import { EstimateCreationPage } from '../../estimateCreationWizard/pages/estimate-creation.page';

const itemsPage = new ItemsPage();
const estimateCreationPage = new EstimateCreationPage();
export class CreateCLItems {
  static timeout = 30000;

  public async createCLItemsWithCostAndWBSInfoAssociated(
    wbsName: string,
    totalNoOfLevelsApplied: number,
    leastLevelWBSTypeDropdownOptionIndex: number,
    noOfCLItemsToBeAdded: number,
    unitOfYourChoice?: string
  ) {
    for (let i = 0; i < noOfCLItemsToBeAdded; i++) {
      await itemsPage.addItem(0);
      await itemsPage.enterNewDescription(0, generateUniqueName(4));
      await itemsPage.getDescriptionText(0);
      await itemsPage.clickUnitsCombobox(0);
      if (unitOfYourChoice === null) {
        await itemsPage.assignAnUnit(i);
      }
      else {
        await itemsPage.selectUnitOfYourChoice(unitOfYourChoice);
      }
      await itemsPage.getUnitsComboBoxValue(0);
      if (i === 0) {
        await itemsPage.getCostCategoryDropdownListItemTexts();
      }
      if (i > ItemsPageGlobals.costCategoryDropdownListItems.length - 1) {
        let diff = i - ItemsPageGlobals.costCategoryDropdownListItems.length;
        if (diff >= ItemsPageGlobals.costCategoryDropdownListItems.length) {
          diff = diff % ItemsPageGlobals.costCategoryDropdownListItems.length;
        }
        await itemsPage.assignUnassignACostCategory(0, diff);
      } else {
        await itemsPage.assignUnassignACostCategory(0, i);
      }
      await itemsPage.enterConversion(0);
      await itemsPage.enterRate(0);
      await itemsPage.enterUnitCostIfExistingValueIsNonZero(0);

      await itemsPage.clickWBSTab();
      await itemsPage.addWBSAttributeToACLItem(wbsName, totalNoOfLevelsApplied, leastLevelWBSTypeDropdownOptionIndex);
    }
  }

}