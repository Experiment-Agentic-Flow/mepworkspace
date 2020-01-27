import { CostLibraryCreationPage } from "../pages/cost-library-creation.page";
import { LibrariesPage } from "../../libraries/pages/libraries.page";

const costLibraryCreationPage = new CostLibraryCreationPage();
const librariesPage = new LibrariesPage();

export class CreateNewCLUtil {

  public async createNewCL() {
    await librariesPage.clickAddCostLibraryButton();
    await costLibraryCreationPage.clearTheCLName();
    await costLibraryCreationPage.enterCostLibraryname();
    await costLibraryCreationPage.clickOnWBSChip();
    await costLibraryCreationPage.clickMultiPricingToggle();
    await costLibraryCreationPage.enterCostCentername();
    await costLibraryCreationPage.clickOnAddNewCostCenter();
    await costLibraryCreationPage.clickOnCreateButton();
  };

};