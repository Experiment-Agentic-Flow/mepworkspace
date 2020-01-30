import { WBSCreationPage } from "../pages/wbs-creation.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";

const wbsCreationPage = new WBSCreationPage();
const systemLevelTablePage = new SystemLevelTablePage();

export class CreateNewWBSUtil {

  public async createNewWBS(levelsToBeApplied: number) {
    await systemLevelTablePage.clickNewTableButton();
    await systemLevelTablePage.selectWBSFromNewTable();
    await wbsCreationPage.editWBSName();
    await wbsCreationPage.editWBSHierarchyLevels(levelsToBeApplied);
    await wbsCreationPage.clickCreateButton();
  };

};