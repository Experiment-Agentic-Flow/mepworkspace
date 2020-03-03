import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { CostLibraryCardsPage } from "../../costLibraryCards/pages/cost-library-cards.page";
import { WBSGlobals } from "../../globals/wbs-global";
import { ItemsPage } from "../../itemsPage/pages/items-page.page";

const costLibraryCreationPage = new CostLibraryCreationPage();
const costLibraryCardsPage = new CostLibraryCardsPage();
const itemsPage = new ItemsPage();

export class CreateNewLibraryUtil {

  public async createNewLibraryWithDesiredWBSAndEnableLibrarySharing(wbsName: string = WBSGlobals.wbsName): Promise<void> {

    await costLibraryCardsPage.costLibraryCards.count().then(async (cardsCount) => {
      if (cardsCount <= 1) {
        for (let i = cardsCount; i < 2; i++) {
          await costLibraryCardsPage.clickAddCostLibraryButton();
          await costLibraryCreationPage.getCostLibraryName();
          await costLibraryCreationPage.selectDeselectDesiredWBSChip(wbsName);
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

  public async createNewLibraryWithAWBS() {
    await costLibraryCardsPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.enterCostLibraryname();
    await costLibraryCreationPage.selectDeselectAWBSChip(0);
    await costLibraryCreationPage.clickCostLibraryCreateButton();
  };
}