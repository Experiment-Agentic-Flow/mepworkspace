import { NavigateToCLUtil } from "../../costLibraryCards/utils/navigation-helper.util";
import { ItemsPage } from "../pages/items-page.page";

const navigateToCLUtil = new NavigateToCLUtil();
const itemsPage = new ItemsPage();

export class RemoveCostCenterOrWBS {
  static timeout = 30000;
  
  public async removeCCOrWBSFromTheSettingsPanelOfANewlyCreatedCL(costCenterOrWBSNameToBeRemoved: string): Promise<void> {
    await navigateToCLUtil.navigateToNewlyCreatedCostLibrary();
    await itemsPage.clickGearIcon();
    await itemsPage.removeCCOrWBS(costCenterOrWBSNameToBeRemoved);
    await itemsPage.clickLibrariesBreadCrumb();  
  };
}