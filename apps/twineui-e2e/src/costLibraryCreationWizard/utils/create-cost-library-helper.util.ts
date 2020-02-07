import { CostLibraryCreationPage } from "../../costLibraryCreationWizard/pages/cost-library-creation.page"
const costLibraryCreationPage = new CostLibraryCreationPage();

export class CreateNewCostLibraryUtil {

  public async createNewCostLibrary() {
    await costLibraryCreationPage.enterCostLibraryname();
    await costLibraryCreationPage.clickCostLibraryCreateButton();
  };

};