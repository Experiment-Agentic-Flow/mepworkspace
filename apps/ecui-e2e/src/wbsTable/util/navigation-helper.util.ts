import { WBSItemsPage } from "../pages/wbs-items.page";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browserWaitUntilElementIsClickable } from "../../common/utils/browser-wait-helper.util";

const wbsItemsPage = new WBSItemsPage();
const systemLevelTablePage = new SystemLevelTablePage();

export class NavigateToSLTFromWBSUtil {
  static timeout = 60000;

  public async clickBreadcrumb() {
    await wbsItemsPage.breadcrumb.click();
    await browserWaitUntilElementIsClickable(systemLevelTablePage.newTablebutton, NavigateToSLTFromWBSUtil.timeout);
  };

};