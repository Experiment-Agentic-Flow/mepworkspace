import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { CostTypeTablePage } from "../../costTypeTable/pages/cost-type-table.page";
import { browser } from "protractor";
import { WBSGlobals } from "../../globals/wbs-global";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";
import { get } from "https";
import { CreateCLItems } from "../../itemsPage/utils/create-new-cl-items-with-cost-and-wbs-info-helper.util";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const costTypeTablePage = new CostTypeTablePage();
const itemsPage = new ItemsPage();
const createCLItems = new CreateCLItems();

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

  public async createNewLibraryWithAUserDefinedWBSCostCenter(wbsName: string = WBSGlobals.wbsName): Promise<void> {

    await costLibraryCardsPage.costLibraryCards.count().then(async (cardsCount) => {
      if (cardsCount <= 1) {
        for (let i = cardsCount; i < 2; i++) {
          await costLibraryCardsPage.clickAddCostLibraryButton();
          await costLibraryCreationPage.getCostLibraryName();
          await costLibraryCreationPage.selectDeselectDesiredWBSChip(wbsName);
          await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
          await costLibraryCreationPage.addNewCC();
          await costLibraryCreationPage.clickCostLibraryCreateButton();
          await browser.sleep(4000);
        };
      }
    });
  };

  public async createNewLibraryWithNoWBSesAndCostCenters() {
    await browser.sleep(2000);
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.getCostLibraryName();
    await costLibraryCreationPage.clickCostLibraryCreateButton();
  };


  public async createNewCostCategoryAndAssignItToACLItem() {
    await costTypeTablePage.createACostCategory();
    await costTypeTablePage.clickBreadcrumb();
    await this.createNewLibraryWithNoWBSesAndCostCenters();
    await itemsPage.addItem(0);
    await itemsPage.assignUnassignCostCategoryToAnItem(0);
    await itemsPage.clickBreadCrumb();
  };

  public async createNewLibraryWithUserDefinedWBS(wbsName: string = WBSGlobals.wbsName) {
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.enterCostLibraryname();
    await costLibraryCreationPage.getCostLibraryName();
    await costLibraryCreationPage.selectDeselectDesiredWBSChip(wbsName);
    await costLibraryCreationPage.clickCostLibraryCreateButton();
  };

  public async createWithNewCLWithCLItems(wbsName: string = WBSGlobals.wbsName, totalNoOfLevelsApplied: number = 3, leastLevelWBSTypeDropdownOptionIndex: number = 1, noOfCLItemsToBeAdded: number = 5) {
    await this.createNewLibraryWithUserDefinedWBS(wbsName);
    await createCLItems.createCLItemsWithCostAndWBSInfoAssociated(wbsName, totalNoOfLevelsApplied, leastLevelWBSTypeDropdownOptionIndex, noOfCLItemsToBeAdded);
    await itemsPage.clickGearIcon();
    await itemsPage.clickLibrarySharingToggle();
    await itemsPage.clickBreadCrumb();
  };
}