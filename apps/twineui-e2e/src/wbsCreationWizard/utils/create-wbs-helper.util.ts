import { WBSCreationPage } from "../pages/wbs-creation.page";

const wbsCreationPage = new WBSCreationPage();

export class CreateNewWBSUtil {

  public async createNewWBS(levelsToBeApplied: number) {
    await wbsCreationPage.editWBSName();
    await wbsCreationPage.editWBSHierarchyLevels(levelsToBeApplied);
    await wbsCreationPage.clickCreateButton();
  };

};