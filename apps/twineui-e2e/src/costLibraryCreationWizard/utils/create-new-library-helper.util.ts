import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { CostTypeTablePage } from "../../costTypeTable/pages/cost-type-table.page";
import { browser } from "protractor";
import { WBSGlobals } from "../../globals/wbs-global";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { get } from "https";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const costTypeTablePage = new CostTypeTablePage();
const itemsPage = new ItemsPage();

export class CreateNewLibraryUtil {

  public async createNewLibraryWithAUserDefinedWBSCostCenterAndEnableLibrarySharing(wbsName: string = WBSGlobals.wbsName): Promise<void> {

    await costLibraryCardsPage.costLibraryCards.count().then(async (cardsCount) => {
      if (cardsCount <= 1) {
        for (let i = cardsCount; i < 2; i++) {
          await costLibraryCardsPage.clickAddCostLibraryButton();
          await costLibraryCreationPage.getCostLibraryName();
          await costLibraryCreationPage.selectDeselectDesiredWBSChip(wbsName);
          await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
          await costLibraryCreationPage.addNewCC();
          await costLibraryCreationPage.clickCostLibraryCreateButton();
          await itemsPage.clickBreadCrumb();
          await costLibraryCardsPage.clickEnableDisableLibrarySharing(0);
        };
      }
    });
  };

  public async createNewLibraryWithACostCenterAndWBS() {
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.enterCostLibraryname();
    await costLibraryCreationPage.selectDeselectAWBSChip(0);
    await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
    await costLibraryCreationPage.addNewCC();
    await costLibraryCreationPage.clickCostLibraryCreateButton();
  };

  public async createNewLibraryWithNoWBSAndCC() {
    await browser.sleep(2000);
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.getCostLibraryName();
    await costLibraryCreationPage.clickCostLibraryCreateButton();
    await itemsPage.clickBreadCrumb();
  };


  public async createNewCostCategoryAndAssignItToACLItem() {
    await costTypeTablePage.createACostCategory();
    await costTypeTablePage.clickBreadcrumb();
    await this.createNewLibraryWithNoWBSAndCC();
    await itemsPage.addItem(0);
    await itemsPage.assignUnassignCostCategoryToAnItem(0);
    await itemsPage.clickBreadCrumb();
  };


  public async createNewLibraryWithAWBS() {
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.enterCostLibraryname();
    await costLibraryCreationPage.getCostLibraryName();
    await costLibraryCreationPage.selectDeselectAWBSChip(0);
    await costLibraryCreationPage.clickCostLibraryCreateButton();
  };
}