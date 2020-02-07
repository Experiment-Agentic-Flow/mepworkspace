import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { LibrariesPage } from "../../libraries/pages/libraries.page";

const costLibraryCreationPage = new CostLibraryCreationPage();
const librariesPage = new LibrariesPage();

export class CreateNewCLUtil {

  public async createNewCL() {
    await librariesPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.clearCostLibraryName();
    await costLibraryCreationPage.enterCostLibraryname();
    await costLibraryCreationPage.selectDeselectAWBSChip(0);
    await costLibraryCreationPage.enableDisableMultiDimensionalPricing();
    await costLibraryCreationPage.enterCostCentername();
    await costLibraryCreationPage.clickAddCostCenterOption();
    await costLibraryCreationPage.clickCostLibraryCreateButton();
  };

};
import { CostLibraryCreationPage } from "../../costLibraryCreationWizard/pages/cost-library-creation.page"
const costLibraryCreationPage = new CostLibraryCreationPage();

export class CreateNewCostLibraryUtil {

  public async createNewCostLibrary() {
    await costLibraryCreationPage.enterCostLibraryname();
    await costLibraryCreationPage.clickCostLibraryCreateButton();
  };

};